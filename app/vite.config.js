import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

const DEFAULT_BACKEND = 'https://hamzet-wasl-backend.onrender.com'

function originOf(url, fallback) {
  try { return new URL(url).origin } catch { return fallback }
}

// Production-only security headers as <meta> tags (static hosting cannot set response headers).
// The dev server is left alone because Vite's HMR client relies on inline scripts.
function securityHeaders(env) {
  const apiOrigin = originOf(env.VITE_API_BASE_URL || `${DEFAULT_BACKEND}/api/v1`, DEFAULT_BACKEND)
  const google = 'https://accounts.google.com'
  const csp = [
    "default-src 'self'",
    `script-src 'self' ${google}/gsi/client`,
    `style-src 'self' 'unsafe-inline' ${google}/gsi/style`,
    `connect-src 'self' ${apiOrigin} ${google}/gsi/`,
    "img-src 'self' data: blob: https:",
    `media-src 'self' blob: ${apiOrigin} https:`,
    "font-src 'self' data:",
    `frame-src ${google}/gsi/`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests',
  ].join('; ')
  return {
    name: 'security-headers',
    apply: 'build',
    transformIndexHtml() {
      return [
        { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' },
        { tag: 'meta', attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' }, injectTo: 'head-prepend' },
      ]
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, '')
  const backend = env.VITE_API_PROXY_TARGET || DEFAULT_BACKEND
  const base = env.VITE_APP_BASE || '/hamzet-wasel-demo/'
  const proxyTarget = { target: backend, changeOrigin: true, secure: true, timeout: 65000, proxyTimeout: 65000 }
  const proxy = { '/api': proxyTarget, '/media': proxyTarget, '/uploads': proxyTarget }
  const httpHeaders = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(self), microphone=(self), geolocation=(self), payment=(), usb=()',
    'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
  }
  return {
    base,
    plugins: [react(), tailwindcss(), securityHeaders(env)],
    resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
    // Development calls go to /api/v1 on the dev server and are forwarded to the backend,
    // so the browser never makes a cross-origin request while developing.
    server: { proxy, headers: httpHeaders },
    preview: { proxy, headers: httpHeaders },
    build: { sourcemap: false },
  }
})
