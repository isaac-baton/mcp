import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Single-page marketing site: never restore a prior scroll position on reload.
// Always open at the top — there's no real multi-page history to restore, and
// browser scroll-restoration otherwise reopens the page scrolled deep down.
if (typeof history !== 'undefined' && 'scrollRestoration' in history) {
  history.scrollRestoration = 'manual'
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
