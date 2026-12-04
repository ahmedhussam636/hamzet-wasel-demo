// Apply the saved theme before first paint (no light flash in dark mode).
// A separate file rather than an inline script, because the production CSP only allows 'self' scripts.
try {
  var t = localStorage.getItem('hw-theme')
  if (t === 'dark' || ((!t || t === 'system') && matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark')
  }
} catch (e) {}
