import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

// Emits dist/sw.js with a precache list of every built file, so the app
// keeps working offline after the first visit (weak internet on phones).
function offlineServiceWorker(): Plugin {
  return {
    name: 'offline-service-worker',
    apply: 'build',
    closeBundle() {
      const root = path.resolve('dist');
      const files: string[] = [];
      const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) walk(full);
          else files.push('./' + path.relative(root, full).split(path.sep).join('/'));
        }
      };
      walk(root);
      const list = files.filter((f) => f !== './sw.js' && f !== './index.html');
      const version = crypto.createHash('sha1').update(list.join('|')).digest('hex').slice(0, 10);
      const sw = `const VERSION = 'zb-${version}';
const PRECACHE = ${JSON.stringify(['./', './index.html', ...list], null, 0)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html').then((hit) => hit || caches.match('./')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((hit) => {
      if (hit) return hit;
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
`;
      fs.writeFileSync(path.join(root, 'sw.js'), sw);
      console.log(`[offline-service-worker] sw.js written with ${PRECACHE_LENGTH(list)} precached files`);
    },
  };
}

function PRECACHE_LENGTH(list: string[]) {
  return list.length + 2;
}

export default defineConfig({
  base: './',
  plugins: [react(), offlineServiceWorker()],
  build: {
    target: 'es2019',
    outDir: 'dist',
    assetsInlineLimit: 4096,
  },
});
