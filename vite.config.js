import { existsSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const resume = 'Hemnath_Gokul_Resume.pdf'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    'import.meta.env.RESUME_FILE': JSON.stringify(
      existsSync(new URL('./public/' + resume, import.meta.url)) ? resume : '',
    ),
  },
})
