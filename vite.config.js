import { existsSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { buildHeadTags, buildNoscriptHtml } from './src/utils/seo.js'

const resume = 'Hemnath_Gokul_Resume.pdf'

function seoPlugin() {
  return {
    name: 'portfolio-seo',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        if (ctx?.filename?.includes('experiments') || ctx?.path?.includes('experiments')) return html
        return html
          .replace('<!-- seo:head -->', buildHeadTags())
          .replace('<!-- seo:noscript -->', buildNoscriptHtml())
      },
    },
  }
}

export default defineConfig({
  // Relative links, so one build works at any address, including a subpath.
  base: './',
  plugins: [react(), tailwindcss(), seoPlugin()],
  build: {
    rolldownOptions: {
      input: ['index.html', 'experiments/portfolio-3d.html'],
      output: {
        codeSplitting: {
          groups: [{ name: 'three', test: /node_modules[\\/]three[\\/]/ }],
        },
      },
    },
  },
  define: {
    'import.meta.env.RESUME_FILE': JSON.stringify(
      existsSync(new URL('./public/' + resume, import.meta.url)) ? resume : '',
    ),
  },
})
