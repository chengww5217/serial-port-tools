import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

// Apply theme before first paint to avoid flash
try {
  const t = localStorage.getItem('spt.theme');
  const pref = t === 'light' || t === 'dark' || t === 'auto' ? t : 'auto';
  const resolved =
    pref === 'auto'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : pref;
  document.documentElement.setAttribute('data-theme', resolved);
  document.documentElement.setAttribute('data-theme-pref', pref);
} catch {
  document.documentElement.setAttribute('data-theme', 'light');
  document.documentElement.setAttribute('data-theme-pref', 'auto');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
