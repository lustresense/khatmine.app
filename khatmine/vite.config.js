import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const appsScriptUrl = env.APPS_SCRIPT_URL || env.VITE_APPS_SCRIPT_URL

  return {
    plugins: [react()],
    server: {
      port: 7738,
      strictPort: true,
      host: true,
      headers: {
        'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
      },
      proxy: appsScriptUrl
        ? {
            '/api/apps-script': {
              target: appsScriptUrl,
              changeOrigin: true,
              secure: true,
              rewrite: (path) => path.replace(/^\/api\/apps-script/, ''),
            },
          }
        : undefined,
    },
    build: {
      chunkSizeWarningLimit: 600,
      rollupOptions: {
        output: {
          manualChunks: {
            // Split Firebase into its own chunk
            'firebase-core': ['firebase/app', 'firebase/auth'],
            // Split lucide icons into its own chunk
            'lucide': ['lucide-react'],
            // React core
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          },
        },
      },
    },
  }
})
