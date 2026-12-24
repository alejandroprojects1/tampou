// Guarda o aplicativo no aparelho para abrir mesmo com internet fraca na sala de aula.
const CACHE = 'tampou-v10';
const CORE = ['./', './index.html', './three.min.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const RAIZ = new URL('./', self.location).pathname;
self.addEventListener('install', e => {
  // cache: 'reload' → nunca guarda uma cópia velha que o navegador tinha
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('tampou-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// só guarda resposta boa e do próprio site (nada de página de erro ou tela de login do Wi-Fi)
const guarda = (chave, res) => { if (res.ok && !res.redirected && res.type === 'basic') { const c = res.clone(); caches.open(CACHE).then(k => k.put(chave, c)); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin || u.pathname.endsWith('.pdf')) return;
  if (r.mode === 'navigate') {
    if (u.pathname !== RAIZ && u.pathname !== RAIZ + 'index.html') return; // outras páginas e imagens seguem direto
    // o jogo: tenta a rede (pega atualizações), mas não espera mais de 4 segundos se já tiver a cópia guardada
    const copia = () => caches.match('./index.html', { cacheName: CACHE });
    const rede = fetch(r).then(res => guarda('./index.html', res));
    const boa = rede.then(res => res.ok ? res : null, () => null);
    const demora = new Promise(ok => setTimeout(ok, 4000)).then(copia);
    e.waitUntil(boa);
    e.respondWith(Promise.race([boa.then(res => res || copia()), demora.then(res => res || boa)]).then(res => res || rede));
    return;
  }
  // resto (3D, ícones): usa a cópia guardada e atualiza por trás
  e.respondWith(caches.match(r, { cacheName: CACHE }).then(hit => {
    const net = fetch(r).then(res => guarda(r, res));
    if (hit) { net.catch(() => {}); return hit; }
    return net;
  }));
});
