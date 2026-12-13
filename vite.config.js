import { existsSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const resume = 'Hemnath_Gokul_Resume.pdf'

export default defineConfig({
  // Relative links, so one build works at any address, including a subpath.
  base: './',
  plugins: [react(), tailwindcss()],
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
