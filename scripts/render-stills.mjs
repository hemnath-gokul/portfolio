import { Buffer } from 'node:buffer'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const largeOut = new URL('../src/assets/pavilion.webp', import.meta.url)
const smallOut = new URL('../src/assets/pavilion-small.webp', import.meta.url)
const previewOut = new URL('../public/preview.jpg', import.meta.url)

// Renders the opening plaza frame directly from the real Three.js scene so the
// poster and the 3D canvas align pixel-for-pixel before 3D initializes, plus the
// 1200x630 social preview image in public/preview.jpg.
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

    const { large, small, preview } = await page.evaluate(async () => {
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

      // 1200x630 Open Graph card cropped cleanly around the architectural pavilion and nameplate.
      const ogCanvas = document.createElement('canvas')
      ogCanvas.width = 1200
      ogCanvas.height = 630
      const og = ogCanvas.getContext('2d')
      og.drawImage(canvas, 320, 820, 2560, 1344, 0, 0, 1200, 630)
      const grad = og.createLinearGradient(0, 410, 0, 630)
      grad.addColorStop(0, 'rgba(17, 24, 32, 0)')
      grad.addColorStop(0.55, 'rgba(17, 24, 32, 0.76)')
      grad.addColorStop(1, 'rgba(17, 24, 32, 0.94)')
      og.fillStyle = grad
      og.fillRect(0, 410, 1200, 220)
      og.fillStyle = '#c9a66b'
      og.font = '500 18px "DM Mono", monospace'
      og.fillText('THE ENGINEERING PAVILION', 56, 514)
      og.fillStyle = '#f5f5f0'
      og.font = '700 44px "Sora", sans-serif'
      og.fillText('Hemnath Gokul · Java Full-Stack Developer', 56, 566)
      og.fillStyle = '#c4cad0'
      og.font = '400 22px "Sora", sans-serif'
      og.fillText('2026 B.E. CSE Graduate · Spring Boot, React, TypeScript, MySQL & AI/ML', 56, 602)
      const previewData = ogCanvas.toDataURL('image/jpeg', 0.88)

      await world.dispose()
      return { large: largeData, small: smallData, preview: previewData }
    })

    const save = (target, dataUrl) => {
      const buf = Buffer.from(dataUrl.split(',')[1], 'base64')
      writeFileSync(target, buf)
      return buf.length
    }
    const largeBytes = save(largeOut, large)
    const smallBytes = save(smallOut, small)
    const previewBytes = save(previewOut, preview)
    console.log(
      `Rendered pavilion.webp (${largeBytes} B), pavilion-small.webp (${smallBytes} B), preview.jpg (${previewBytes} B)`,
    )
  } finally {
    await browser.close()
    await server.close()
  }
}

render()
