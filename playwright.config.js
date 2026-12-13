import { defineConfig } from '@playwright/test'
import { WITHOUT_RESUME_PDF } from './tests/e2e/helpers.js'

const url = 'http://127.0.0.1:4174'
const noPdfDir = 'node_modules/.cache/without-resume-pdf'

// Browser tests run against a fresh production build, in the Chrome installed on this computer.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 4,
  reporter: 'list',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: url,
    channel: 'chrome',
    viewport: { width: 1440, height: 900 },
    // Test with a scrollbar, as most desktop visitors have one.
    launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] },
  },
  webServer: [
    {
      command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4174 --strictPort',
      url,
    },
    // Vite allows one preview per project unless told otherwise. This second one has its own
    // folder and port.
    {
      command: `npm run build -- --outDir ${noPdfDir} --emptyOutDir && npm run preview -- --outDir ${noPdfDir} --host 127.0.0.1 --port 4175 --strictPort --bypass-lock`,
      url: WITHOUT_RESUME_PDF,
      env: { WITHOUT_RESUME_PDF: '1' },
    },
  ],
})
