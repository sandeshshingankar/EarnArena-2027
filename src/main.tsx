import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

declare global {
  interface Window {
    __EA_SPLASH_TIMER__?: number;
  }
}

function dismissBootSplash() {
  if (typeof window.__EA_SPLASH_TIMER__ === 'number') {
    window.clearTimeout(window.__EA_SPLASH_TIMER__);
    window.__EA_SPLASH_TIMER__ = undefined;
  }
  const splash = document.getElementById('ea-boot-splash');
  if (!splash) return;
  splash.classList.add('is-ready');
  window.setTimeout(() => {
    splash.remove();
  }, 320);
}

const rootEl = document.getElementById('root')!;
createRoot(rootEl).render(<App />);

// Wait two frames so Tailwind styles and the intro reveal overlay are painted before fading the boot splash out
window.requestAnimationFrame(() => {
  window.requestAnimationFrame(() => {
    dismissBootSplash();
  });
});
