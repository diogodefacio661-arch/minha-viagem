/* Faz o app abrir sem internet. Não precisa mudar versão a cada ajuste: a cada abertura ele confere os
   arquivos e troca os que mudaram. O endereço é dividido com outros apps do dono, por isso só mexe no que é dele. */
const CACHE = 'minha-viagem-1';
const ARQUIVOS = [
  './', 'estilo.css', 'carregar.js', 'painel.js', 'manifest.webmanifest',
  'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png', 'icones/icone-mascara-512.png'
];
const url = a => new URL(a, self.registration.scope).href;
const DO_APP = new Set(ARQUIVOS.map(url));
const PRECOS = url('precos.json');

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(ARQUIVOS.map(a => new Request(url(a), { cache: 'reload' })));
    try { await c.add(new Request(PRECOS, { cache: 'reload' })); } catch (err) { /* sem os preços o app abre igual */ }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('minha-viagem-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin) return;
  const limpo = u.origin + u.pathname;
  if (limpo === PRECOS) { e.respondWith(precos()); return; }
  if (r.mode === 'navigate' && (limpo === url('./') || limpo === url('index.html'))) {
    e.respondWith(guardado(url('./')));
    e.waitUntil(renovar());
    return;
  }
  if (DO_APP.has(limpo)) e.respondWith(guardado(limpo));
});

/* "no-store" na resposta: sem isso o navegador reaproveita por 10 minutos a cópia antiga da memória dele
   e a versão nova não entra nem recarregando */
const semMemoria = r => { const h = new Headers(r.headers); h.set('Cache-Control', 'no-store'); return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h }); };
async function guardado(chave) {
  const c = await caches.open(CACHE), tem = await c.match(chave);
  if (tem) return semMemoria(tem);
  const r = await fetch(new Request(chave, { cache: 'no-cache' }));
  if (!r.ok) return r;
  await c.put(chave, r.clone());
  return semMemoria(r);
}

/* preços: tenta a internet por 6 segundos; se não vier, usa os últimos que chegaram */
async function precos() {
  const c = await caches.open(CACHE), velho = await c.match(PRECOS);
  const rede = fetch(new Request(PRECOS, { cache: 'no-cache' })).then(async r => { if (r.ok) await c.put(PRECOS, r.clone()); return r; });
  if (!velho) return rede;
  const limite = new Promise(ok => setTimeout(() => ok(velho), 6000));
  try { const r = await Promise.race([rede, limite]); return r.ok ? r : velho; } catch (err) { return velho; }
}

/* troca os arquivos do app quando há versão nova; se um falhar, não troca nenhum */
let renovando = null;
function renovar() {
  if (!renovando) renovando = trocarArquivos().catch(() => { }).finally(() => { renovando = null; });
  return renovando;
}
async function trocarArquivos() {
  const c = await caches.open(CACHE), novos = [];
  for (const a of ARQUIVOS) {
    const r = await fetch(new Request(url(a), { cache: 'no-cache' }));
    if (!r.ok) return;
    const velho = await c.match(url(a));
    if (!velho || !iguais(await velho.arrayBuffer(), await r.clone().arrayBuffer())) novos.push([a, r]);
  }
  if (!novos.length) return;
  for (const [a, r] of novos) await c.put(url(a), r);
  for (const cli of await self.clients.matchAll({ type: 'window' })) cli.postMessage('versao-nova');
}
function iguais(a, b) {
  if (a.byteLength !== b.byteLength) return false;
  const x = new Uint8Array(a), y = new Uint8Array(b);
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
  return true;
}
