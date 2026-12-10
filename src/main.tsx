import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

function tryReloadOnStaleChunk() {
  try {
    const lastReload = Number(sessionStorage.getItem('horus_chunk_reload') || '0');
    const now = Date.now();
    if (!lastReload || now - lastReload > 15000) {
      sessionStorage.setItem('horus_chunk_reload', String(now));
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
}

window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  tryReloadOnStaleChunk();
});

window.addEventListener('unhandledrejection', (event) => {
  const msg = String((event.reason as { message?: string } | undefined)?.message || event.reason || '');
  if (
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('ChunkLoadError')
  ) {
    event.preventDefault();
    tryReloadOnStaleChunk();
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
