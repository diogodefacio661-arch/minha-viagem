/* Minha Viagem: abre a viagem guardada neste aparelho e junta os preços públicos do dia (precos.json). */
(function () {
  'use strict';
  window.MODO = 'site';
  const PLANO = 'monitorViagem.plano.v1', SIM = 'monitorViagem.sim.v3';

  // ---------- guarda no aparelho (IndexedDB)
  const abrirBanco = () => new Promise((ok, no) => {
    const r = indexedDB.open('minha-viagem', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('guarda');
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  async function noBanco(modo, f) {
    const b = await abrirBanco();
    try {
      return await new Promise((ok, no) => {
        const t = b.transaction('guarda', modo), q = f(t.objectStore('guarda'));
        t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error);
      });
    } finally { b.close(); }
  }

  async function usar(x, trocarMarcas) {
    await noBanco('readwrite', s => s.put({ dados: x.dados, planilha: x.planilha || null, quando: x.quando }, 'viagem'));
    if (trocarMarcas || !localStorage.getItem(PLANO)) {
      localStorage.setItem(PLANO, JSON.stringify(x.plano || {})); localStorage.setItem(SIM, JSON.stringify(x.simulador || {}));
    }
    if (navigator.storage && navigator.storage.persist) { try { await navigator.storage.persist(); } catch (e) { } }
    location.reload();
  }
  async function apagar() {
    await noBanco('readwrite', s => s.clear());
    Object.keys(localStorage).filter(k => k.indexOf('monitorViagem.') === 0).forEach(k => localStorage.removeItem(k));
    try { sessionStorage.removeItem('mv.visita'); } catch (e) { }
    location.reload();
  }
  window.VIAGEM = { usar, apagar };

  // ---------- junta: em cada preço vale a leitura mais nova (a do arquivo do PC ou a que o app buscou)
  function precoNovo(o, preco, quando) {
    const a = (o.agencias || []).find(x => /clube/i.test(x.agencia)) || (o.agencias || [])[0]; if (!a) return;
    if (a.precos.Interna !== preco) (a.hist = a.hist || []).push([quando.slice(0, 10), preco]);
    a.precos.Interna = preco; a.lido = quando; a.ok = true; a.msg = '';
    const l = o.agencias.filter(x => x.ok && x.precos.Interna != null).map(x => x.precos.Interna);
    o.siteAgora = Math.min.apply(null, l); o.deltaPP = o.siteAgora - o.siteBase; o.tarifaPP = o.tarifaPlanilhaPP + o.deltaPP;
  }
  function juntarPrecos(d, p) {
    d.origem = 'pc';
    if (!p || !p.gerado) return d;
    if (p.gerado > d.gerado) {
      d.origem = 'site'; d.gerado = p.gerado;
      ['EUR', 'USD'].forEach(m => {
        const n = p.cambio && p.cambio[m], v = d.cambio[m] || {}; if (!n || !n.comercial) return;
        n.meta = v.meta; ['serie', 'serieTur'].forEach(k => { if (!n[k] || !n[k].length) n[k] = v[k]; });
        d.cambio[m] = n;
      });
      if (p.promos && p.promos.length) {
        d.promos = p.promos;
        d.promos.forEach(x => { const alvo = d.alvos && d.alvos[x.categoria]; x.alvo = !!(alvo && x.preco && x.preco <= alvo); });
      }
      if (p.aereo && p.aereo.hist && p.aereo.hist.length) d.aereo.hist = p.aereo.hist;
      if (p.fontes && p.fontes.length) d.fontes = p.fontes;
    }
    (d.calendario || []).forEach(n => {
      const q = (p.calendario || []).find(x => x.slug === n.slug);
      if (!q || !q.saidas.length || !(q.quando > n.quando)) return;
      n.saidas = q.saidas; n.quando = q.quando;
      d.opcoes.concat((d.brasil || {}).opcoes || []).filter(o => (n.opcoes || []).indexOf(o.id) >= 0).forEach(o => {
        const s = n.saidas.find(x => x.d === o.embarque && x.n === 7); if (s) precoNovo(o, s.p, n.quando);
      });
    });
    return d;
  }

  // ---------- primeira vez: pede o arquivo
  // no Android, o navegador avisa que dá para instalar: vira um botão na tela de entrada
  let instalar = null;
  window.addEventListener('beforeinstallprompt', e => {
    if (!document.body.classList.contains('sem-viagem')) return;
    e.preventDefault(); instalar = e; const b = document.getElementById('instalar'); b.hidden = false;
    b.onclick = () => { b.hidden = true; if (instalar) instalar.prompt(); instalar = null; };
  });
  function pedirArquivo(aviso) {
    document.getElementById('sub').textContent = 'Preços de cruzeiros, câmbio e promoções, com a sua viagem só neste aparelho.';
    document.getElementById('entrada').hidden = false;
    const erro = document.getElementById('erroEntrada'); erro.textContent = aviso || '';
    document.getElementById('arqEntrada').addEventListener('change', async ev => {
      const f = ev.target.files[0]; if (!f) return; erro.textContent = '';
      let x = null; try { x = JSON.parse(await f.text()); } catch (e) { }
      if (!x || x.tipo !== 'monitor-viagem') erro.textContent = 'Este arquivo não é do Monitor da Viagem.';
      else if (!x.dados) erro.textContent = 'Este arquivo é antigo e não tem os dados da viagem. Exporte de novo no PC.';
      else { try { await usar(x, true); return; } catch (e) { erro.textContent = 'Não consegui guardar neste aparelho: ' + (e && e.message || e) + '. Em janela anônima o navegador não deixa guardar.'; } }
      ev.target.value = '';
    });
  }

  function avisarNovidade(texto) {
    if (document.getElementById('versao')) return;
    const b = document.createElement('button'); b.id = 'versao'; b.type = 'button'; b.textContent = '🔄 ' + texto + ': toque para atualizar';
    b.addEventListener('click', () => location.reload()); document.body.appendChild(b);
  }
  // os últimos preços que chegaram a este aparelho
  async function precosGuardados() {
    try { const r = await caches.match(new URL('precos.json', location.href).href); return r ? await r.json() : null; } catch (e) { return null; }
  }

  const pronta = new Promise(r => { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', r, { once: true }); else r(); });
  (async function () {
    const lendo = fetch('precos.json').then(r => r.ok ? r.json() : null).catch(() => null);
    let v = null, aviso = '';
    try { v = await noBanco('readonly', s => s.get('viagem')); } catch (e) { aviso = 'Este navegador não está deixando guardar dados (janela anônima?).'; }
    await pronta;
    if (!v || !v.dados) { pedirArquivo(aviso); return; }
    // com sinal fraco não espera: abre com os últimos preços e avisa se chegarem mais novos
    let p = await Promise.race([lendo, new Promise(r => setTimeout(r, 1500, 'demorou'))]);
    if (p === 'demorou') { p = await precosGuardados(); const tinha = p ? p.gerado : ''; lendo.then(n => { if (n && n.gerado > tinha) avisarNovidade('Preços novos'); }); }
    window.DADOS_PC = v.dados;
    window.DADOS = juntarPrecos(JSON.parse(JSON.stringify(v.dados)), p); window.PLANILHA = v.planilha;
    document.body.classList.remove('sem-viagem');
    window.abrirPainel();
  })();

  // ---------- funciona sem internet e avisa quando há versão nova
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => { });
    navigator.serviceWorker.addEventListener('message', e => {
      if (e.data === 'versao-nova') avisarNovidade('Versão nova');
    });
  }
})();
