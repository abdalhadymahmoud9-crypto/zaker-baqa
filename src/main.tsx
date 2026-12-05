import React from 'react';
import { createRoot } from 'react-dom/client';
import { FileRouter } from './platform';
import { App } from './App';
import './style.css';

createRoot(document.getElementById('root')!).render(
  <FileRouter>
    <App />
  </FileRouter>
);

// Offline support: the built site ships a generated sw.js that precaches the
// whole app, so it opens with no internet after the first visit.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* offline support is a bonus, never a blocker */
    });
  });
}
