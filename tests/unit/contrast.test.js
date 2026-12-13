import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8')

// Returns [red, green, blue, alpha] for #rrggbb or rgb(r g b / a).
function color(value) {
  if (value.startsWith('#')) return [1, 3, 5].map((n) => parseInt(value.slice(n, n + 2), 16)).concat(1)
  const [r, g, b, a = 1] = value.match(/[\d.]+/g).map(Number)
  return [r, g, b, a]
}
const over = ([r, g, b, a], behind) => [r, g, b].map((v, n) => v * a + behind[n] * (1 - a))
function luminance(rgb) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}
const token = (block, name) => {
  const value = block.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1]
  assert.ok(value, `tokens.css has no --${name}`)
  return color(value)
}

// The two blocks that set the colors of each tone.
const blocks = [...css.matchAll(/\{([^{}]*--scrim:[^{}]*)\}/g)].map(([, block]) => block)

test('there is one set of colors for night and one for day', () => {
  assert.equal(blocks.length, 2)
})

for (const [n, tone] of ['night', 'day'].entries()) {
  test(`${tone}: text stays readable whatever the 3D scene shows behind the scrim`, () => {
    const scrim = token(blocks[n], 'scrim')
    for (const [name, behind] of [
      ['black', [0, 0, 0]],
      ['white', [255, 255, 255]],
    ]) {
      const surface = over(scrim, behind)
      for (const [text, least] of [
        ['ink', 7],
        ['muted', 4.5],
        ['mark', 3],
      ]) {
        const ratio = contrast(token(blocks[n], text), surface)
        assert.ok(ratio >= least, `--${text} over ${name} is ${ratio.toFixed(2)}:1, below ${least}:1`)
      }
    }
  })
}

test('button text is readable on the accent color', () => {
  assert.ok(contrast(token(css, 'dark'), token(css, 'accent')) >= 4.5)
})
