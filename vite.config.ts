import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { createAuthApi } from './server/auth/router.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    plugins: [
      react(),
      {
        name: 'expense-tracker-auth',
        configureServer(server) { server.middlewares.use(createAuthApi(env)) },
        configurePreviewServer(server) { server.middlewares.use(createAuthApi(env)) },
      },
    ],
  }
})
