import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Load web fonts asynchronously so the initial render is never blocked on slow networks.
if (typeof document !== 'undefined') {
  const fontLink = document.createElement('link');
  fontLink.rel = 'stylesheet';
  fontLink.href =
    'https://fonts.googleapis.com/css2?family=Alexandria:wght@500;600;700;800;900&family=Cairo:wght@400;500;600;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap';
  document.head.appendChild(fontLink);
}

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
