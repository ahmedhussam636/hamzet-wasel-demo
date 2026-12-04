import { createContext, useContext, useEffect, useState } from 'react'

// Theme preference: 'light' | 'dark' | 'system'. index.html applies the stored
// choice before React loads, so the first paint is already in the right theme.
const KEY = 'hw-theme'
const THEMES = ['light', 'dark', 'system']
const Theme = createContext(null)
const media = () => window.matchMedia('(prefers-color-scheme: dark)')

function readStored() {
  try {
    const v = localStorage.getItem(KEY)
    return THEMES.includes(v) ? v : 'system'
  } catch { return 'system' }
}

function apply(resolved, animate) {
  const root = document.documentElement
  if (root.classList.contains('dark') === (resolved === 'dark')) return
  // Cross-fade colors for the switch only, so ordinary hovers keep their own timing
  if (animate && !root.classList.contains('rm')) {
    root.classList.add('theme-switching')
    window.setTimeout(() => root.classList.remove('theme-switching'), 260)
  }
  root.classList.toggle('dark', resolved === 'dark')
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readStored)
  const [systemDark, setSystemDark] = useState(() => media().matches)
  const resolved = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme

  useEffect(() => {
    const mq = media()
    const onChange = e => setSystemDark(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => { apply(resolved, true) }, [resolved])

  // Keep tabs in step with each other
  useEffect(() => {
    const onStorage = e => { if (e.key === KEY) setThemeState(readStored()) }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const setTheme = next => {
    if (!THEMES.includes(next)) return
    setThemeState(next)
    try { localStorage.setItem(KEY, next) } catch { /* storage blocked */ }
  }

  return (
    <Theme.Provider value={{ theme, resolved, setTheme }}>
      {children}
    </Theme.Provider>
  )
}

export const useTheme = () => useContext(Theme)
