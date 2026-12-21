/* عامل خدمة بسيط عشان الموقع ينضاف كتطبيق. ما يخزن شي، فالتحديثات توصل على طول */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
