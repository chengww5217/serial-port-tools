import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

// Apply theme before first paint to avoid flash
try {
  const t = localStorage.getItem('spt.theme');
  document.documentElement.setAttribute(
    'data-theme',
    t === 'light' || t === 'dark' || t === 'auto' ? t : 'auto',
  );
} catch {
  document.documentElement.setAttribute('data-theme', 'auto');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
