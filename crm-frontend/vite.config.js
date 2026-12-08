import path from 'path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import frappeui from 'frappe-ui/vite'

export default defineConfig({
  plugins: [
    frappeui({
      frontendRoute: '/knaps-crm',
      buildConfig: {
        outDir: path.resolve(__dirname, '../dhanada/public/crm'),
        baseUrl: '/assets/dhanada/crm/',
        indexHtmlPath: path.resolve(__dirname, '../dhanada/www/knaps_crm.html'),
      },
    }),
    vue(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
})
