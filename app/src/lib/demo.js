// Prefilled values for the sign-up flows, so a demo can move through every step quickly.
// Emails get a short random tag so each run creates a new account instead of hitting "already registered".
const tag = () => Math.random().toString(36).slice(2, 6)

export const demoEmail = base => `${base}.${tag()}@example.com`
export const DEMO_PASSWORD = 'demo1234'
export const demoFile = name => ({ name, preview: null })
