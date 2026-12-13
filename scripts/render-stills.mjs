import { Buffer } from 'node:buffer'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const largeOut = new URL('../src/assets/pavilion.webp', import.meta.url)
const smallOut = new URL('../src/assets/pavilion-small.webp', import.meta.url)

// Renders the opening plaza frame directly from the real Three.js scene so the
// poster and the 3D canvas align pixel-for-pixel before 3D initializes.
async function render() {
  const server = await createServer({
    root,
    logLevel: 'silent',
    server: { host: '127.0.0.1', port: 0, strictPort: false },
  })
  await server.listen()
  const address = server.httpServer.address()
  const url = `http://127.0.0.1:${address.port}/`

  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    await page.goto(url, { waitUntil: 'domcontentloaded' })
    await page.evaluate(() => document.fonts.ready)

    const { large, small } = await page.evaluate(async () => {
      const [{ buildWarehouse }, { STOPS }] = await Promise.all([
        import('/src/warehouse/scene/index.js'),
        import('/src/warehouse/config.js'),
      ])
      const canvas = document.createElement('canvas')
      canvas.width = 3200
      canvas.height = 3200
      const world = buildWarehouse(canvas, STOPS, {
        tier: 'high',
        dprCap: 1,
        minDpr: 1,
        shadows: true,
        shadowSize: 2048,
        reflections: true,
        anisotropy: 8,
        atlasSize: 2048,
      })
      const frames = STOPS.map(() => ({ x: 1600, y: 1600, w: 1120, h: 800 }))
      world.resize(3200, 3200, frames)
      await world.prepare(new AbortController().signal)
      world.draw({ i: 0, t: 0, u: 0 })

      const largeData = canvas.toDataURL('image/webp', 0.46)

      const smallCanvas = document.createElement('canvas')
      smallCanvas.width = 1600
      smallCanvas.height = 1600
      const ctx = smallCanvas.getContext('2d')
      ctx.drawImage(canvas, 0, 0, 1600, 1600)
      const smallData = smallCanvas.toDataURL('image/webp', 0.46)

      await world.dispose()
      return { large: largeData, small: smallData }
    })

    const save = (target, dataUrl) => {
      const buf = Buffer.from(dataUrl.split(',')[1], 'base64')
      writeFileSync(target, buf)
      return buf.length
    }
    const largeBytes = save(largeOut, large)
    const smallBytes = save(smallOut, small)
    console.log(`Rendered pavilion.webp (${largeBytes} B) and pavilion-small.webp (${smallBytes} B)`)
  } finally {
    await browser.close()
    await server.close()
  }
}

render()
