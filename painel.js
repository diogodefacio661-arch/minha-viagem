/* Gerado por celular\montar.py a partir do painel do PC. */
window.abrirPainel = function () {
'use strict';
const D = window.DADOS, P = window.PLANILHA;
// onde o painel está aberto: 'pc' (arquivo local), 'claude' (cópia privada no claude.ai) ou 'site' (app do celular)
const txt = (k, padrao) => (D.textos && D.textos[k]) || padrao;   // textos da pesquisa de vocês vêm do config.json
const estreito = () => window.innerWidth <= 640; // celular em pé
const MODO = window.MODO || 'pc', NO_PC = MODO === 'pc', NO_CLAUDE = MODO === 'claude', NO_SITE = MODO === 'site';
if (!D) { document.querySelector('main').innerHTML = '<p>Sem dados ainda. Rode VERIFICAR_AGORA.bat.</p>'; return; }
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NF = [0, 1, 2, 3, 4].map(n => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: n, maximumFractionDigits: n }));
const num = (v, c) => NF[c || 0].format(v);
const R = (v, c) => 'R$ ' + num(v, c || 0);
const Rs = v => (v < 0 ? '−' : '+') + 'R$ ' + num(Math.abs(v), 0);
const dt = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : '';
const dtc = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) : '';
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
// no PC o painel é refeito a cada hora; no celular os dados podem ser de outro dia, então vale o relógio do aparelho
const relogio = new Date(), diaLocal = relogio.getFullYear() + '-' + String(relogio.getMonth() + 1).padStart(2, '0') + '-' + String(relogio.getDate()).padStart(2, '0');
const hojeISO = NO_PC || diaLocal < D.gerado.slice(0, 10) ? D.gerado.slice(0, 10) : diaLocal;
const agora = NO_PC ? Date.parse(D.gerado) : Math.max(Date.parse(D.gerado), relogio.getTime());
const okURL = u => /^https?:\/\//i.test(u || '');

// ---------------------------------------------------------------- estado do simulador (fica salvo neste navegador)
let aoMudar = null;                       // no claude.ai, guarda na conta a cada mudança
const mudou = () => { if (aoMudar) aoMudar(); };
const CHAVE = 'monitorViagem.sim.v3';
const PADRAO = () => ({ opcao: D.opcoes.length ? D.opcoes[0].id : null, taxas: 'planilha', nivel: D.cartao.padrao, forma: D.formas[0].id, aereo: {}, hotel: {}, seguro: {}, extras: 0, promo: null, spread0: false,
  quem: '5', cabines: 'A', terceiro: 'nao', varanda: 'nenhuma', jantares: '0', programa: 'completo', bebidas: 'avulso', dataCruz: '', euroSim: null, reserva: '0' });
let S = PADRAO();
try { Object.assign(S, JSON.parse(localStorage.getItem(CHAVE) || '{}')); } catch (e) { }
if (!D.opcoes.some(o => o.id === S.opcao) && D.opcoes.length) S.opcao = D.opcoes[0].id;
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) { } mudou(); };
const opcao = id => D.opcoes.find(o => o.id === id) || D.opcoes[0];
const forma = id => D.formas.find(f => f.id === id) || D.formas[0];

// ---------------------------------------------------------------- cálculo do total (mesma conta do monitor)
const chaveOp = (op, st) => op.id + (st.quem === 'casal' ? ':casal' : '');
function calcula(op, st) {
  const fm = forma(st.forma), eur = D.cambio.EUR || {};
  const eurHoje = eur.comercial || D.cambioPlanilha, com = st.euroSim || eurHoje;
  const taxa = (fm.taxa === 'turismo' && eur.turismo) ? eur.turismo * com / eurHoje : com;
  const spread = (st.spread0 && fm.taxa !== 'turismo') ? 0 : fm.spread / 100;
  const conv = (1 + spread) * (1 + fm.iof / 100) - 1;
  const es = op.escolhas || {}, casal = st.quem === 'casal' && !!op.casal;
  const base = casal ? op.casal : op, pessoas = casal ? op.casal.pessoas : D.pessoas, k = chaveOp(op, st);
  const cab = (!casal && es.cabines && es.cabines.length) ? (es.cabines.find(c => c.id === st.cabines) || es.cabines[0]) : null;
  let fator = casal ? op.casal.fator : (cab ? cab.fator : op.fator);
  const promo3 = !casal && st.terceiro === 'sim' && (!cab || cab.id === 'A');
  if (promo3) fator = D.fatorPromo3o;
  const linhas = []; let somaEur = 0, total = 0;
  const add = x => { if (x.eur) somaEur += x.v; total += x.v; linhas.push(x); };
  const fmtE = e => '€ ' + num(e) + ' × ' + R(taxa, 4);
  for (const l of base.linhas) {
    let v = 0, det = '', vivo = false, mudou = false, eurL = false;
    if (l.tipo === 'cruzeiro') {
      let pp = op.tarifaPP; vivo = op.siteAgora != null; const sd = saidaEscolhida(op, st);
      if (sd) { pp = sd.p - (op.deducaoPP || 0); mudou = true; }
      if (st.taxas === 'separadas') { pp += op.deducaoPP || 0; mudou = true; }
      let extra = '';
      if (st.promo && st.promo.tipo === 'desconto' && st.promo.alvo === 'cruzeiro') { pp *= 1 - st.promo.pct / 100; extra = ', com ' + st.promo.pct + '% de desconto'; mudou = true; }
      if (Math.abs(fator - base.fator) > 0.001) mudou = true;
      v = pp * fator; det = R(pp) + ' por tarifa × ' + num(fator, 2) + ' tarifas' + (promo3 ? ' (3º hóspede grátis)' : '') + extra + (sd ? ' · saída de ' + dt(sd.d) : '');
    } else if (l.tipo === 'aereo') {
      const pp = st.aereo[op.id] != null ? st.aereo[op.id] : op.aereoPP; mudou = st.aereo[op.id] != null;
      v = pp * pessoas; det = R(pp) + ' por pessoa × ' + pessoas;
    } else if (l.tipo === 'cartao') {
      const dia = D.cartao.niveis[st.nivel] != null ? D.cartao.niveis[st.nivel] : D.cartao.niveis[D.cartao.padrao];
      const e = dia * D.cartao.dias * pessoas; v = e * taxa; eurL = true; vivo = true; mudou = st.nivel !== D.cartao.padrao;
      det = '€ ' + dia + '/dia × ' + D.cartao.dias + ' dias × ' + pessoas + ' = ' + fmtE(e);
    } else if (l.id === 'hotel' && st.hotel[k] != null) { v = st.hotel[k]; det = 'valor que você digitou'; mudou = true; }
    else if (l.id === 'seguro' && st.seguro[k] != null) { v = st.seguro[k]; det = 'valor que você digitou'; mudou = true; }
    else if (l.moeda === 'EUR') { const e = l.euros != null ? l.euros : l.planilha / D.cambioPlanilha; v = e * taxa; eurL = true; vivo = true; det = fmtE(e); }
    else { v = l.planilha; det = 'valor da planilha'; }
    if (st.promo && st.promo.tipo === 'desconto' && st.promo.alvo === l.id && l.tipo !== 'cruzeiro') { v *= 1 - st.promo.pct / 100; det += ', com ' + st.promo.pct + '% de desconto'; mudou = true; }
    add({ id: l.id, nome: l.nome, planilha: l.planilha, v, det, vivo, mudou, novo: l.novo, nota: l.nota, eur: eurL });
  }
  // escolhas do simulador (na planilha valem zero)
  const extraEur = (id, nome, e, det, nota) => add({ id, nome, planilha: 0, v: e * taxa, det: fmtE(e) + (det ? ' · ' + det : ''), vivo: true, mudou: true, nota, eur: true });
  if (cab && cab.hotelExtraEur) extraEur('quarto_extra', 'Quarto de hotel a mais em Barcelona', cab.hotelExtraEur, '3 quartos em vez de 2', 'Da aba ACOMODACAO: com 3 cabines são 3 quartos de hotel nas 2 noites antes do embarque.');
  if (st.varanda !== 'nenhuma' && es.varandaPP) {
    const n = (st.varanda === 'casal' || casal) ? 2 : fator;
    add({ id: 'varanda', nome: n === 2 ? 'Varanda na cabine do casal' : 'Varanda em todas as cabines', planilha: 0, v: es.varandaPP * n, det: R(es.varandaPP) + ' a mais por tarifa × ' + num(n, 2), vivo: true, mudou: true, nota: 'Diferença de hoje entre a cabine com varanda e a interna, nas agências.' });
  }
  const jt = (es.jantares || []).find(j => j.id === st.jantares);
  if (jt && jt.eur) extraEur('jantares', 'Jantares pagos: ' + jt.nome.toLowerCase(), jt.eur * pessoas / D.pessoas, pessoas + ' pessoas', jt.nota);
  const pgs = es.programa || [], pg = pgs.find(p => p.id === st.programa), pg0 = pgs.find(p => p.padrao);
  if (pg && pg0 && pg.id !== pg0.id) extraEur('programa', 'Programa em terra ' + pg.nome.toLowerCase() + ' (em vez do completo)', (pg.eurPP - pg0.eurPP) * pessoas, '€ ' + num(pg.eurPP, 2) + ' por pessoa nos 5 portos', pg.sub);
  const bb = (es.bebidas || []).find(b => b.id === st.bebidas);
  if (bb && bb.eurPP) extraEur('bebidas', 'Pacote de bebidas (no lugar das avulsas)', bb.eurPP * pessoas, '€ ' + num(bb.eurPP) + ' a mais por pessoa', bb.sub);
  const vc = somaEur * conv;
  add({ id: 'conversao', nome: 'IOF + spread nas despesas em euro', planilha: base.iofPlanilha || 0, v: vc, det: fm.nome + ': IOF ' + num(fm.iof, 1) + '% + spread ' + num(spread * 100, 1) + '% sobre ' + R(somaEur), vivo: true, mudou: st.forma !== D.formas[0].id || !!st.spread0, nota: 'Desde 2025 o IOF é 3,5% em cartão, conta global e espécie. O spread é quanto a instituição cobra acima do câmbio comercial; a planilha só conta o IOF.', eur: false });
  if (st.extras) add({ id: 'extras', nome: 'Extras que você incluiu', planilha: 0, v: st.extras, det: '', mudou: true });
  if (+st.reserva) add({ id: 'reserva', nome: 'Reserva para imprevistos (' + st.reserva + '%)', planilha: 0, v: total * st.reserva / 100, det: st.reserva + '% de ' + R(total), mudou: true });
  return { total, linhas, taxa, pessoas, planilha: linhas.reduce((a, l) => a + (l.planilha || 0), 0) };
}
const totalPadrao = op => calcula(op, Object.assign(PADRAO(), { opcao: op.id })).total;

// ---------------------------------------------------------------- estatística e vereditos
const ultimoAno = s => (s || []).filter(p => Date.parse(p[0]) >= agora - 365 * 864e5);
function quantil(a, q) { const b = a.slice().sort((x, y) => x - y); if (!b.length) return null; const p = (b.length - 1) * q, i = Math.floor(p); return b[i + 1] !== undefined ? b[i] + (p - i) * (b[i + 1] - b[i]) : b[i]; }
const fracAbaixo = (a, v) => a.length ? a.filter(x => x < v).length / a.length : null;
function veredCambio(m) {
  const c = D.cambio[m]; if (!c || !c.comercial) return null;
  const vals = ultimoAno(c.serie).map(p => p[1]); if (vals.length < 30) return null;
  const f = fracAbaixo(vals, c.comercial), lo = quantil(vals, .25), hi = quantil(vals, .75);
  const base = { vals, lo, hi, min: Math.min(...vals, c.comercial), max: Math.max(...vals, c.comercial) };
  if (c.comercial <= lo) return Object.assign(base, { cls: 'bom', ico: '🟢', txt: 'Barato', exp: 'Mais barato que ' + Math.round((1 - f) * 100) + '% dos dias do último ano.' });
  if (c.comercial >= hi) return Object.assign(base, { cls: 'caro', ico: '🔴', txt: 'Caro', exp: 'Mais caro que ' + Math.round(f * 100) + '% dos dias do último ano.' });
  return Object.assign(base, { cls: 'normal', ico: '🟡', txt: 'Normal', exp: 'No meio da faixa do último ano (' + Math.round(f * 100) + '% dos dias foram mais baratos).' });
}
const aereoAno = () => (D.aereo.hist || []).filter(h => Date.parse(h.d) >= agora - 365 * 864e5);
function veredAereo(preco, op) {
  const vals = aereoAno().map(h => h.preco), f = fracAbaixo(vals, preco), orc = op.aereoPP;
  if (preco <= orc) return { cls: 'bom', ico: '🟢', txt: 'Bom preço', exp: 'Abaixo do orçamento de ' + R(orc) + ' por pessoa' + (f != null && vals.length >= 10 ? ' e mais barato que ' + Math.round((1 - f) * 100) + '% das promoções do ano.' : '.') };
  if (f != null && vals.length >= 10 && f <= .35) return { cls: 'normal', ico: '🟡', txt: 'Razoável', exp: 'Acima do orçamento (' + R(orc) + '), mas entre as promoções mais baratas do ano.' };
  return { cls: 'caro', ico: '🔴', txt: 'Caro', exp: 'Acima do orçamento de ' + R(orc) + ' por pessoa.' };
}
function veredCruzeiro(op) {
  if (op.siteAgora == null) return null;
  const d = op.siteAgora - op.siteBase;
  if (d < -1) return { cls: 'bom', ico: '🟢', txt: 'Mais barato que a planilha', exp: R(-d) + ' a menos por pessoa do que quando o orçamento foi feito.' };
  if (d > 1) return { cls: 'caro', ico: '🔴', txt: 'Mais caro que a planilha', exp: R(d) + ' a mais por pessoa do que quando o orçamento foi feito.' };
  return { cls: 'normal', ico: '🟡', txt: 'Igual à planilha', exp: 'Mesmo preço de quando o orçamento foi feito.' };
}
function veredTotal(t) {
  const d = t - D.referencia;
  if (d <= 0) return { cls: 'bom', ico: '🟢', txt: R(-d) + ' abaixo da referência' };
  if (d <= D.referencia * .05) return { cls: 'normal', ico: '🟡', txt: R(d) + ' acima da referência' };
  return { cls: 'caro', ico: '🔴', txt: R(d) + ' acima da referência' };
}
const pill = (v, peq) => v ? '<span class="pill ' + v.cls + (peq ? ' peq' : '') + '">' + v.ico + ' ' + esc(v.txt) + '</span>' : '<span class="pill neutro' + (peq ? ' peq' : '') + '">sem dados ainda</span>';

// ---------------------------------------------------------------- gráficos (SVG, passe o mouse para ver cada ponto)
function grafico(o) {
  const pts = (o.pts || []).filter(p => p && p[1] != null);
  if (pts.length < 2) return '<p class="vazio">' + (o.vazio || 'O histórico aparece com o passar dos dias.') + '</p>';
  const cel = estreito(), W = o.w || (cel ? 350 : 680), H = o.h || 220, mini = o.mini, L = mini ? 4 : cel ? 46 : 58, Rr = mini ? 8 : cel ? 50 : 68, T = mini ? 8 : 18, B = mini ? 8 : 28;
  const ts = pts.map(p => Date.parse(p[0])), vs = pts.map(p => p[1]);
  if (Math.max(...ts) === Math.min(...ts)) return '<p class="vazio">' + (o.vazio || 'O histórico aparece com o passar dos dias.') + '</p>';
  let mn = Math.min(...vs), mx = Math.max(...vs);
  const faixa0 = (mx - mn) || Math.abs(mx) * .02 || 1;
  const usaMeta = !mini && o.meta && o.meta.v > mn - faixa0 && o.meta.v < mx + faixa0;
  if (usaMeta) { mn = Math.min(mn, o.meta.v); mx = Math.max(mx, o.meta.v); }
  if (o.banda) { mn = Math.min(mn, o.banda[0]); mx = Math.max(mx, o.banda[1]); }
  if (o.min && mx - mn < o.min) { const meio = (mx + mn) / 2; mn = meio - o.min / 2; mx = meio + o.min / 2; } // variação pequena não pode parecer um tombo
  const fx = (mx - mn) || 1; mn -= fx * .1; mx += fx * .1;
  const t0 = Math.min(...ts), t1 = Math.max(...ts), pw = W - L - Rr, ph = H - T - B;
  const X = t => L + (t - t0) / ((t1 - t0) || 1) * pw, Y = v => T + (1 - (v - mn) / (mx - mn)) * ph;
  const cas = o.casas || 0, pre = o.pref || '';
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.titulo || 'Histórico') + '">';
  if (o.banda) s += '<rect class="bd" x="' + L + '" width="' + pw + '" y="' + Y(o.banda[1]).toFixed(1) + '" height="' + (Y(o.banda[0]) - Y(o.banda[1])).toFixed(1) + '"/>';
  if (!mini) {
    [.15, .5, .85].forEach(k => { const v = mn + (mx - mn) * k, y = Y(v).toFixed(1); s += '<line class="gr" x1="' + L + '" x2="' + (W - Rr) + '" y1="' + y + '" y2="' + y + '"/><text class="tx" x="' + (L - 6) + '" y="' + (+y + 4) + '" text-anchor="end">' + num(v, cas) + '</text>'; });
    s += '<line class="ax" x1="' + L + '" x2="' + (W - Rr) + '" y1="' + (H - B) + '" y2="' + (H - B) + '"/>';
    const nDias = (t1 - t0) / 864e5, curto = nDias < 100, utc = String(pts[0][0]).length <= 10, nT = Math.max(2, Math.min(cel ? 4 : 5, Math.floor(nDias) + 1)), p2 = n => String(n).padStart(2, '0'); for (let i = 0; i < nT; i++) { const t = t0 + (t1 - t0) * i / (nT - 1), d = new Date(t); s += '<text class="tx" x="' + X(t).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="' + (i === 0 ? 'start' : i === nT - 1 ? 'end' : 'middle') + '">' + (curto ? p2(utc ? d.getUTCDate() : d.getDate()) + '/' + p2((utc ? d.getUTCMonth() : d.getMonth()) + 1) : MES[d.getMonth()] + '/' + String(d.getFullYear()).slice(2)) + '</text>'; }
    if (usaMeta) { const y = Y(o.meta.v).toFixed(1); s += '<line class="mtl" x1="' + L + '" x2="' + (W - Rr) + '" y1="' + y + '" y2="' + y + '"/><text class="tx" x="' + (L + 6) + '" y="' + (y - 6) + '">' + esc(o.meta.rot) + '</text>'; }
  }
  const dados = [];
  if (o.pontos) {
    pts.forEach((p, i) => { const x = X(ts[i]), y = Y(p[1]); s += '<circle class="ptv" r="' + (mini ? 3 : 4.5) + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '"/>'; dados.push([+x.toFixed(1), +y.toFixed(1), dt(p[0]) + ' · ' + pre + num(p[1], cas) + (p[2] ? ' · ' + p[2] : '')]); });
  } else {
    s += '<polyline class="ln" points="' + pts.map((p, i) => X(ts[i]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ') + '"/>';
    pts.forEach((p, i) => dados.push([+X(ts[i]).toFixed(1), +Y(p[1]).toFixed(1), dt(p[0]) + ' · ' + pre + num(p[1], cas)]));
    const xl = X(ts[ts.length - 1]), yl = Y(vs[vs.length - 1]);
    s += '<circle class="pt" r="4.5" cx="' + xl.toFixed(1) + '" cy="' + yl.toFixed(1) + '"/>';
    if (!mini) s += '<text class="tv" x="' + (xl + 9).toFixed(1) + '" y="' + (yl + 4).toFixed(1) + '">' + num(vs[vs.length - 1], cas) + '</text>';
  }
  s += '<line class="cz" x1="0" x2="0" y1="' + T + '" y2="' + (H - B) + '" style="display:none"/><circle class="pt hov" r="5" cx="0" cy="0" style="display:none"/></svg>';
  return '<div class="graf" data-pts="' + esc(JSON.stringify(dados)) + '"' + (mini ? ' style="max-width:' + W + 'px"' : '') + '><div class="dica"></div>' + s + '</div>';
}
function ativarGraficos(raiz) {
  $$('.graf', raiz).forEach(g => {
    if (g.dataset.on) return; g.dataset.on = 1;
    const svg = $('svg', g), dica = $('.dica', g); if (!svg) return;
    const pts = JSON.parse(g.dataset.pts || '[]'), vb = svg.viewBox.baseVal, cz = $('.cz', svg), hv = $('.hov', svg);
    svg.addEventListener('mousemove', ev => {
      const r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) * vb.width / r.width, y = (ev.clientY - r.top) * vb.height / r.height;
      let b = 0, bd = 1e12; pts.forEach((p, i) => { const d = Math.pow(p[0] - x, 2) + Math.pow((p[1] - y) * .15, 2); if (d < bd) { bd = d; b = i; } });
      const p = pts[b]; if (!p) return;
      cz.setAttribute('x1', p[0]); cz.setAttribute('x2', p[0]); cz.style.display = '';
      hv.setAttribute('cx', p[0]); hv.setAttribute('cy', p[1]); hv.style.display = '';
      dica.textContent = p[2]; dica.style.display = 'block';
      dica.style.left = Math.min(Math.max(p[0] * r.width / vb.width, 80), r.width - 80) + 'px'; dica.style.top = (p[1] * r.height / vb.height - 10) + 'px';
    });
    svg.addEventListener('mouseleave', () => { cz.style.display = 'none'; hv.style.display = 'none'; dica.style.display = 'none'; });
  });
}
// régua: barato | normal | caro, com o valor de hoje marcado
function regua(o) {
  const a = o.min, b = o.max, pos = v => Math.max(0, Math.min(100, (v - a) / ((b - a) || 1) * 100));
  const p1 = pos(o.lo), p2 = pos(o.hi), r = o.rot || ['barato', 'normal', 'caro'];
  const z = (cls, ini, larg, txt) => '<span class="z ' + cls + '" style="left:' + ini + '%;width:' + larg + '%">' + (larg >= 14 ? '<em>' + txt + '</em>' : '') + '</span>';
  let s = '<div class="regua"><div class="trilho">' + z('bom', 0, p1, r[0]) + z('normal', p1, p2 - p1, r[1]) + z('caro', p2, 100 - p2, r[2]);
  const lado = p => p > 76 ? ' fim' : p < 24 ? ' ini' : '';   // perto da ponta, o texto vira para dentro
  (o.marcas || []).forEach(m => { s += '<span class="marca' + lado(pos(m.v)) + '" style="left:' + pos(m.v) + '%"><span>' + esc(m.rot) + '</span></span>'; });
  s += '<span class="marcador' + lado(pos(o.v)) + '" style="left:' + pos(o.v) + '%"><b>' + esc(o.fmt(o.v)) + '</b></span></div>';
  const rmin = o.rmin != null ? o.rmin : 'mín. do ano', rmax = o.rmax != null ? o.rmax : 'máx. do ano';
  s += '<div class="extremos"' + ((o.marcas || []).length ? ' style="margin-top:34px"' : '') + '><span>' + esc(o.fmt(a)) + ' ' + rmin + '</span><span>' + esc(o.fmt(b)) + ' ' + rmax + '</span></div></div>';
  return s;
}

// ---------------------------------------------------------------- abas
function mostrarAba(id) {
  if (!$('#aba-' + id)) id = 'resumo';
  $$('.aba').forEach(a => a.classList.toggle('ativa', a.id === 'aba-' + id));
  $$('.abas button').forEach(b => b.classList.toggle('ativo', b.dataset.aba === id));
  if (location.hash !== '#' + id) { try { history.replaceState(null, '', '#' + id); } catch (e) { } }
  if (pendente[id] !== false) renderAba(id); else ativarGraficos($('#aba-' + id));
}
$$('.abas button').forEach(b => b.addEventListener('click', () => { mostrarAba(b.dataset.aba); window.scrollTo(0, 0); }));

// ---------------------------------------------------------------- cabeçalho
(function () {
  const v = D.viagem || {}; const emb = v.embarque ? Math.round((Date.parse(v.embarque) - Date.parse(hojeISO)) / 864e5) : null;
  $('#sub').innerHTML = esc(v.nome || '') + (emb != null ? ' · faltam <b>' + emb + ' dias</b> para o embarque' : '') +
    '<br>' + (NO_PC ? 'Atualizado em ' + dt(D.gerado) + ' às ' + D.gerado.slice(11, 16) + ' · próxima verificação por volta das ' + D.proxima.slice(11, 16) + ' (com o PC ligado)' :
      NO_CLAUDE ? '📌 Cópia de ' + dt(D.gerado) + ' às ' + D.gerado.slice(11, 16) + ' · os preços ficam parados até a próxima cópia' :
      'Preços de ' + dt(D.gerado) + ' às ' + D.gerado.slice(11, 16) + (D.origem === 'site' ? ' · buscados pelo próprio app' : ' · do arquivo que veio do PC'));
})();

// ---------------------------------------------------------------- RESUMO
const GRUPOS = [
  { nome: 'Cruzeiro', ids: ['tarifa', 'taxas'], cor: 'var(--c1)' },
  { nome: 'Aéreo', ids: ['aereo'], cor: 'var(--c2)' },
  { nome: 'Em terra', ids: ['hotel', 'comida', 'transfers', 'excursoes'], cor: 'var(--c3)' },
  { nome: 'Documentos e seguro', ids: ['seguro', 'passaportes', 'etias'], cor: 'var(--c4)' },
  { nome: 'Cartão de gastos + IOF', ids: ['cartao', 'conversao', 'extras', 'reserva'], cor: 'var(--c5)' }];
function blocoOpcoes(alvo) {
  return '<div class="opcoes" data-alvo="' + alvo + '">' + D.opcoes.map(o => '<button data-op="' + esc(o.id) + '" class="' + (o.id === S.opcao ? 'ativo' : '') + '">' + esc(o.curto) + '<small>' + esc(o.nome) + '</small></button>').join('') + '</div>';
}
function ligarOpcoes(raiz) {
  $$('.opcoes button', raiz).forEach(b => b.addEventListener('click', () => { S.opcao = b.dataset.op; salvar(); renderTudo(); }));
}
function renderResumo() {
  const el = $('#aba-resumo'), op = opcao(S.opcao);
  if (!op) { el.innerHTML = '<p class="vazio">A planilha ainda não foi lida.</p>'; return; }
  const c = calcula(op, Object.assign(PADRAO(), { opcao: op.id })), vt = veredTotal(c.total);
  const sim = calcula(op, S), difPl = c.total - op.totalPlanilhaComCartao;
  // causas da diferença em relação à planilha
  const causas = c.linhas.map(l => ({ nome: l.nome, d: l.v - (l.planilha || 0) })).filter(x => Math.abs(x.d) >= 50).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 4);
  let s = blocoGuia() + blocoOpcoes('resumo') + blocoNovidades(op);
  s += '<div class="card"><div class="heroi"><div>';
  s += '<div class="rotulo">Quanto a viagem custa hoje · ' + esc(op.curto) + '</div>';
  s += '<div class="gigante">' + R(c.total) + '</div>';
  s += '<div style="margin:8px 0 6px">' + pill(vt) + '</div>';
  s += '<div class="linha">Referência: <b>' + R(D.referencia) + '</b> · teto original: ' + R(D.teto) + ' · planilha: ' + R(op.totalPlanilhaComCartao) + ' (' + Rs(difPl) + ')</div>';
  if (causas.length) s += '<div class="linha">O que mudou desde a planilha: ' + causas.map(x => esc(x.nome.split(/ \(|,|:/)[0]) + ' <b class="' + (x.d < 0 ? 'desce' : 'sobe') + '">' + Rs(x.d) + '</b>').join(' · ') + '</div>';
  if (Math.abs(sim.total - c.total) >= 1) s += '<div class="aviso" style="margin-top:12px">🧮 Na sua simulação: <b>' + R(sim.total) + '</b> (' + Rs(sim.total - c.total) + '). <a href="#simulador" data-ir="simulador">Ver simulação</a></div>';
  // barra de composição
  const tot = c.total, grp = GRUPOS.map(g => ({ g, v: c.linhas.filter(l => g.ids.includes(l.id)).reduce((a, l) => a + l.v, 0) }));
  s += '<div class="barra" aria-hidden="true">' + grp.map(x => '<span title="' + esc(x.g.nome + ': ' + R(x.v)) + '" style="width:' + (x.v / tot * 100) + '%;background:' + x.g.cor + '"></span>').join('') + '</div>';
  s += '<div class="legenda">' + grp.map(x => '<span><i style="background:' + x.g.cor + '"></i>' + esc(x.g.nome) + ' <b>' + R(x.v) + '</b></span>').join('') + '</div>';
  s += '<div class="mt"><button class="btn" data-ir="simulador">🧮 Simular mudanças</button></div>';
  s += '</div><div>';
  s += '<div class="rotulo">Onde o total está</div>';
  const mn = Math.min(D.teto, c.total) * .85, mx = Math.max(D.referencia * 1.25, c.total * 1.08);
  s += regua({ min: mn, max: mx, lo: D.teto, hi: D.referencia, v: c.total, fmt: v => 'R$ ' + num(v / 1000, 1) + ' mil', rot: estreito() ? ['no teto', 'na referência', 'acima'] : ['dentro do teto', 'até a referência', 'acima'], rmin: '', rmax: '', marcas: [] });
  const th = (D.totaisHist || {})[op.id] || [];
  s += '<div class="rotulo mt">Total estimado ao longo do tempo</div>' + grafico({ pts: th, pref: 'R$ ', casas: 0, h: 150, min: 4000, titulo: 'Total da viagem', vazio: 'A linha do total aparece a partir de amanhã.' });
  s += '<p class="dica-txt">Soma tudo: cruzeiro, aéreo, hotel, comida, passeios, seguro, passaportes, ETIAS, cartão de gastos e IOF. O preço do cruzeiro e o câmbio se atualizam sozinhos a cada hora.</p>';
  s += '</div></div></div>';
  // a maior dúvida do orçamento (só no Costa: no MSC as duas agências mostram o mesmo total com taxas)
  if (op.navio === 'toscana' && op.deducaoPP) {
    const extra = op.deducaoPP * op.fator, comTaxas = calcula(op, Object.assign(PADRAO(), { opcao: op.id, taxas: 'separadas' })).total;
    s += '<div class="aviso atencao mt">⚠️ <b>A maior dúvida do orçamento: as taxas do Costa.</b> ' + esc(txt('taxas_resumo', 'As agências não concordam se os {preco} por pessoa já incluem as taxas.').replace('{preco}', R(op.siteAgora != null ? op.siteAgora : op.siteBase))) + ' Se as taxas vierem por fora, o grupo paga <b>' + R(extra) + ' a mais</b> (total ' + R(comTaxas) + '). É a primeira coisa a perguntar à agência. <button class="btn sec peq" data-taxas="separadas">Ver no simulador</button></div>';
  }
  s += blocoAgora(op) + blocoSinais(op) + blocoComparar(op);
  // termômetros
  s += '<h2 class="mt" style="font-size:18px">Está barato ou caro agora?</h2><p class="dica-txt">🟢 barato = entre os 25% menores preços do último ano · 🟡 normal = a metade do meio · 🔴 caro = entre os 25% maiores. Cruzeiro e aéreo são comparados com a planilha e com as promoções do ano.</p>';
  s += '<div class="grade g2">';
  ['EUR', 'USD'].forEach(m => {
    const cx = D.cambio[m]; if (!cx || !cx.comercial) { s += '<div class="card"><h3>' + (m === 'EUR' ? '💶 Euro' : '💵 Dólar') + '</h3><p class="vazio">Sem cotação agora.</p></div>'; return; }
    const v = veredCambio(m);
    s += '<div class="card termo"><div class="topo-t"><h3>' + (m === 'EUR' ? '💶 Euro' : '💵 Dólar') + '</h3>' + pill(v) + '</div>';
    s += '<div class="grande">' + R(cx.comercial, 4) + ' <span class="' + (cx.var < 0 ? 'desce' : 'sobe') + '" style="font-size:14px">' + (cx.var < 0 ? '▼' : '▲') + ' ' + num(Math.abs(cx.var), 2) + '% hoje</span></div>';
    s += '<div class="linha">' + (v ? esc(v.exp) : '') + '</div>';
    if (v) s += regua({ min: v.min, max: v.max, lo: v.lo, hi: v.hi, v: cx.comercial, fmt: x => num(x, 2), marcas: cx.meta ? [{ v: cx.meta, rot: 'orçamento ' + num(cx.meta, 2) }] : [] });
    s += '<div class="linha">Turismo (casa de câmbio): <b>' + (cx.turismo ? R(cx.turismo, 4) : '—') + '</b>' + (cx.turismoEst ? ' (estimado)' : '') + ' · câmbio da planilha: ' + (cx.meta ? R(cx.meta, 2) : '—') + '</div></div>';
  });
  // cruzeiro
  const vc = veredCruzeiro(op);
  s += '<div class="card termo"><div class="topo-t"><h3>🚢 ' + esc(op.nome) + '</h3>' + pill(vc) + '</div>';
  s += '<div class="grande">' + (op.siteAgora != null ? R(op.siteAgora) + ' <span class="linha" style="font-size:14px">por pessoa, interna</span>' : '—') + '</div>';
  s += '<div class="linha">' + (vc ? esc(vc.exp) : 'Preço ainda não lido.') + ' Preço na época da planilha: ' + R(op.siteBase) + '.</div>';
  const porDia = {}; op.agencias.forEach(a => (a.hist || []).forEach(p => { if (porDia[p[0]] == null || p[1] < porDia[p[0]]) porDia[p[0]] = p[1]; }));
  const hc = Object.keys(porDia).sort().map(k => [k, porDia[k]]);
  s += grafico({ pts: hc, pref: 'R$ ', h: 120, min: 600, titulo: 'Preço do cruzeiro', vazio: 'O gráfico do cruzeiro aparece quando o preço tiver alguns dias de leitura.' });
  s += '<div class="linha">' + op.agencias.map(a => '<a href="' + esc(a.url) + '" target="_blank" rel="noopener">' + esc(a.agencia) + '</a>: ' + (a.precos.Interna != null ? R(a.precos.Interna) : '—')).join(' · ') + '</div></div>';
  // aéreo
  const ano = aereoAno(), rec = ano.filter(h => Date.parse(h.d) >= agora - 30 * 864e5).sort((a, b) => a.preco - b.preco)[0];
  const ref = rec || ano.slice().sort((a, b) => b.d < a.d ? -1 : 1)[0];
  const va = ref ? veredAereo(ref.preco, op) : null;
  s += '<div class="card termo"><div class="topo-t"><h3>✈️ Passagens para Barcelona/Espanha</h3>' + pill(va) + '</div>';
  if (ref) {
    s += '<div class="grande">' + R(ref.preco) + ' <span class="linha" style="font-size:14px">ida e volta, por pessoa</span></div>';
    s += '<div class="linha">' + (rec ? 'Melhor promoção dos últimos 30 dias' : 'Última promoção vista') + ' (' + dt(ref.d) + '): <a href="' + esc(ref.link) + '" target="_blank" rel="noopener">' + esc(ref.titulo) + '</a></div>';
    const vals = ano.map(h => h.preco);
    if (vals.length >= 5) {
      const q0 = vals.length >= 12 ? quantil(vals, .05) : Math.min(...vals), q1 = vals.length >= 12 ? quantil(vals, .95) : Math.max(...vals);
      s += regua({ min: Math.min(q0, ref.preco, op.aereoPP), max: Math.max(q1, ref.preco, op.aereoPP), lo: quantil(vals, .25), hi: quantil(vals, .75), v: ref.preco, fmt: x => R(x), marcas: [{ v: op.aereoPP, rot: 'orçamento ' + R(op.aereoPP) }], rmin: 'mais barata', rmax: 'mais cara' });
    }
    s += '<div class="linha">' + ano.length + ' promoções para Barcelona/Madri/Espanha no último ano · orçamento desta opção: <b>' + R(op.aereoPP) + '</b> por pessoa.</div>';
  } else s += '<p class="vazio">Ainda juntando o histórico de promoções (leva algumas horas na primeira vez).</p>';
  s += '</div></div>';
  // prazos
  s += '<h2 class="mt" style="font-size:18px">Prazos</h2><div class="prazos">' + (D.prazos || []).map(p => { const n = Math.round((Date.parse(p.data) - Date.parse(hojeISO)) / 864e5); return '<div class="prazo ' + (n < 0 ? 'passou' : n <= 60 ? 'perto' : '') + '"><b>' + (n > 1 ? num(n) + ' dias' : n === 1 ? 'amanhã' : n === 0 ? 'hoje' : 'já passou') + '</b><span>' + esc(p.nome) + ' · ' + dt(p.data) + '</span>' + (n >= 0 ? '<a href="' + linkAgenda(p.nome, p.data) + '" target="_blank" rel="noopener">📅 pôr na agenda</a>' : '') + '</div>'; }).join('') + '</div>';
  // destaques
  const dest = D.promos.filter(p => (p.foco || p.alvo) && Date.parse(p.quando) >= agora - 7 * 864e5).slice(0, 6);
  s += '<div class="card mt dest"><h2>⭐ Promoções em destaque (últimos 7 dias)</h2><p class="dica-txt">Clique em 🧮 Simular para ver quanto a viagem fica com a promoção.</p>' + (dest.length ? dest.map(p => promoHTML(p, op)).join('') : '<p class="vazio">Nenhum destaque nos últimos 7 dias.</p>') + '</div>';
  el.innerHTML = s;
  ligarOpcoes(el); ligarPromos(el); ligarIr(el); ligarComuns(el, op);
  $$('[data-taxas]', el).forEach(b => b.addEventListener('click', () => { S.taxas = b.dataset.taxas; salvar(); renderTudo(); mostrarAba('simulador'); window.scrollTo(0, 0); }));
}

// ---------------------------------------------------------------- PREÇOS NO ANO
function renderPrecos() {
  const el = $('#aba-precos'), op = opcao(S.opcao);
  let s = blocoOpcoes('precos') + blocoCalendario(op) + '<h2 class="sec">💱 Câmbio, agências e passagens</h2><p class="dica-txt">A faixa azul clara é o "normal" do último ano (metade dos dias). Abaixo dela está barato; acima, caro. Passe o mouse nos gráficos.</p><div class="grade g2">';
  ['EUR', 'USD'].forEach(m => {
    const cx = D.cambio[m] || {}, v = veredCambio(m), serie = ultimoAno(cx.serie);
    if (cx.comercial && serie.length) serie.push([hojeISO, cx.comercial]);
    s += '<div class="card"><div class="topo-t" style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><h2>' + (m === 'EUR' ? '💶 Euro' : '💵 Dólar') + ' — último ano</h2>' + pill(v) + '</div>';
    s += '<div class="linha">Hoje <b>' + (cx.comercial ? R(cx.comercial, 4) : '—') + '</b> (comercial) · turismo ' + (cx.turismo ? R(cx.turismo, 4) + (cx.turismoEst ? ' (estimado)' : '') : '—') + (v ? ' · mín. ' + R(v.min, 2) + ' · máx. ' + R(v.max, 2) : '') + '</div>';
    s += grafico({ pts: serie, banda: v ? [v.lo, v.hi] : null, meta: cx.meta ? { v: cx.meta, rot: 'câmbio da planilha ' + num(cx.meta, 2) } : null, pref: 'R$ ', casas: 2, titulo: 'Câmbio' });
    if (cx.serieTur && cx.serieTur.length) s += '<details><summary>Ver o turismo (casa de câmbio) no ano</summary>' + grafico({ pts: cx.serieTur, pref: 'R$ ', casas: 2, h: 160 }) + '</details>';
    s += '<div class="linha">Fonte: Banco Central (PTAX diária) e AwesomeAPI (agora e turismo).</div></div>';
  });
  s += '</div>';
  // cruzeiros
  s += '<div class="card mt"><h2>🚢 Preço do cruzeiro nas agências</h2><p class="dica-txt">Por pessoa, cabine dupla. Avisa quando o preço muda, quando a cabine some ou quando a página passa a falar em promoção.</p><div class="rolar"><table><tr><th>Agência</th><th class="num">Interna</th><th class="num">Varanda</th><th class="num">Taxas</th><th>Desde o início</th><th>Histórico (interna)</th><th>Lido</th></tr>';
  D.opcoes.forEach(o => {
    s += '<tr class="grupo"><td colspan="7">' + esc(o.nome) + ' — planilha: ' + R(o.tarifaPlanilhaPP) + ' de tarifa + ' + R(o.deducaoPP || 0) + ' de taxas = ' + R(o.siteBase) + ' no site' + ' ' + pill(veredCruzeiro(o), true) + '</td></tr>';
    o.agencias.forEach(a => {
      const i0 = a.primeiro.Interna, i1 = a.precos.Interna;
      const desde = (i0 != null && i1 != null) ? (i1 < i0 ? '<span class="desce">▼ ' + R(i0 - i1) + '</span>' : i1 > i0 ? '<span class="sobe">▲ ' + R(i1 - i0) + '</span>' : '= igual') + (a.desde ? ' desde ' + dtc(a.desde) : '') : '—';
      s += '<tr><td><a href="' + esc(a.url) + '" target="_blank" rel="noopener">' + esc(a.agencia) + '</a></td><td class="num">' + (i1 != null ? R(i1) : '—') + '</td><td class="num">' + (a.precos.Varanda != null ? R(a.precos.Varanda) : '—') + '</td><td class="num">' + (a.precos.Taxas != null ? R(a.precos.Taxas) : '—') + '</td><td>' + desde + '</td><td style="width:170px">' + grafico({ pts: a.hist, mini: true, w: 160, h: 38, pref: 'R$ ', vazio: '—' }) + '</td><td>' + (a.ok ? '<span class="ok">ok</span> ' + (a.lido ? dtc(a.lido) + ' ' + a.lido.slice(11, 16) : '') : '<span class="erro">erro</span> ' + esc(a.msg)) + '</td></tr>';
    });
  });
  s += '</table></div><p class="nota">⚠️ ' + esc(txt('taxas_agencias', 'No Costa, as agências não concordam se o preço já inclui as taxas: no Simulador dá para ver a conta dos dois jeitos.')) + '</p></div>';
  // aéreo
  const ano = aereoAno().slice().sort((a, b) => a.d < b.d ? -1 : 1);
  const vals = ano.map(h => h.preco);
  s += '<div class="card mt"><h2>✈️ Promoções de passagem para Barcelona/Madri/Espanha — último ano</h2><p class="dica-txt">Cada ponto é uma promoção publicada (ida e volta, por pessoa, origens variadas). A linha tracejada é o orçamento da opção escolhida (' + esc(op.curto) + ': ' + R(op.aereoPP) + ').</p>';
  s += grafico({ pts: ano.map(h => [h.d, h.preco, h.titulo]), pontos: true, banda: vals.length >= 8 ? [quantil(vals, .25), quantil(vals, .75)] : null, meta: { v: op.aereoPP, rot: 'orçamento ' + R(op.aereoPP) }, pref: 'R$ ', titulo: 'Promoções de passagem', vazio: 'Juntando o histórico (a primeira carga leva algumas horas).' });
  if (vals.length) s += '<div class="linha">' + vals.length + ' promoções · mais barata ' + R(Math.min(...vals)) + ' · mediana ' + R(quantil(vals, .5)) + ' · mais cara ' + R(Math.max(...vals)) + ' · faixa de mercado da planilha: ' + esc(D.aereo.faixa || '') + '</div>';
  const top = ano.slice().sort((a, b) => a.preco - b.preco).slice(0, 8);
  if (top.length) s += '<details class="mt"><summary>As 8 mais baratas do ano</summary><table>' + top.map(h => '<tr><td>' + dt(h.d) + '</td><td class="num">' + R(h.preco) + '</td><td><a href="' + esc(h.link) + '" target="_blank" rel="noopener">' + esc(h.titulo) + '</a></td></tr>').join('') + '</table></details>';
  s += '</div>' + blocoAereoMes(op);
  el.innerHTML = s;
  ligarOpcoes(el); ligarCalendario(el, op);
}

// ---------------------------------------------------------------- SIMULADOR
const CENARIOS = [
  { nome: 'Como na planilha', sub: 'tudo no padrão', v: {} },
  { nome: 'Melhor caminho da planilha', sub: 'Toscana em março + 3 jantares especiais', v: { opcao: 'toscana-mar', jantares: '3' } },
  { nome: 'Economizar sem perder passeio', sub: 'programa em terra misto', v: { programa: 'misto' } },
  { nome: 'Caprichado', sub: '7 jantares pagos, varanda do casal e pacote de bebidas', v: { jantares: '7', varanda: 'casal', bebidas: 'pacote' } },
  { nome: 'Só o casal', sub: 'a mesma viagem só para vocês dois', v: { quem: 'casal' } }];
function quemVai() {
  const l = (D.viajantes || []).filter(v => !/casal/i.test(v)).map(v => v.toLowerCase());
  return 'o casal' + (l.length ? ' + ' + l.join(', ').replace(/, ([^,]*)$/, ' e $1') : '');
}
function seg(campo, itens, titulo, ajuda) {
  const op = opcao(S.opcao), atual = calcula(op, S).total;
  let s = '<div class="campo"><span class="rotulo">' + esc(titulo) + '</span>' + (ajuda ? '<div class="nota ajuda">' + esc(ajuda) + '</div>' : '') + '<div class="seg">';
  itens.filter(it => !it.off).forEach(it => {
    const ativo = String(S[campo]) === String(it.v);
    const d = ativo ? 0 : calcula(op, Object.assign({}, S, { [campo]: it.v })).total - atual;
    s += '<button type="button" data-campo="' + campo + '" data-v="' + esc(it.v) + '" class="' + (ativo ? 'ativo' : '') + '"><b>' + esc(it.nome) + '</b>' + (it.sub ? '<small>' + esc(it.sub) + '</small>' : '') +
      '<span class="dif' + (ativo ? '' : d < -0.5 ? ' desce' : d > 0.5 ? ' sobe' : '') + '">' + (ativo ? '✓ escolhido' : Math.abs(d) < 1 ? 'mesmo total' : Rs(d) + ' no total') + '</span></button>';
  });
  return s + '</div></div>';
}
function renderSimulador() {
  const el = $('#aba-simulador'), op = opcao(S.opcao);
  if (!op) { el.innerHTML = '<p class="vazio">A planilha ainda não foi lida.</p>'; return; }
  const c = calcula(op, S), vt = veredTotal(c.total), pad = totalPadrao(op), es = op.escolhas || {}, casal = S.quem === 'casal' && !!op.casal, k = chaveOp(op, S);
  let s = '<p class="dica-txt">Clique nas opções: o total muda na hora e cada botão mostra quanto ele muda a conta. Para testar uma promoção, use 🧮 Simular na aba Promoções. Suas escolhas ficam salvas ' + (NO_CLAUDE ? 'na sua conta' : NO_SITE ? 'neste aparelho' : 'neste computador') + '.</p>';
  if (S.promo) s += '<div class="aviso">🧮 Simulando: <b>' + esc(S.promo.titulo || '') + '</b>' + (S.promo.fonte ? ' (' + esc(S.promo.fonte) + ')' : '') + '. Confira se a promoção vale para as suas datas. <button class="btn sec peq" id="tiraPromo">Remover</button></div>';
  // cenários prontos (cada um mostra o total que dá)
  s += '<div class="rotulo">Cenários prontos</div><div class="seg cen">' + CENARIOS.map((cn, i) => {
    const st = Object.assign(PADRAO(), { opcao: S.opcao }, cn.v), o2 = D.opcoes.find(o => o.id === st.opcao);
    if (!o2 || (st.quem === 'casal' && !o2.casal)) return '';
    return '<button type="button" data-cen="' + i + '"><b>' + esc(cn.nome) + '</b><small>' + esc(cn.sub + (cn.v.opcao ? '' : ' · ' + o2.curto)) + '</small><span class="dif">' + R(calcula(o2, st).total) + '</span></button>';
  }).join('') + '</div>';
  s += blocoOpcoes('simulador');
  s += '<div class="sim"><div>';
  const bd = blocoDatas(op); if (bd) s += '<div class="card"><h3>📅 Data do cruzeiro</h3>' + bd + '<button type="button" class="btn sec peq" data-ir="precos">Ver o calendário do ano inteiro</button></div>';
  // quem vai e cabines
  s += '<div class="card' + (bd ? ' mt' : '') + '"><h3>👥 Quem vai e onde dormem</h3>';
  if (op.casal) s += seg('quem', [{ v: '5', nome: D.pessoas + ' pessoas', sub: quemVai() + ' (planilha)' }, { v: 'casal', nome: 'Só o casal', sub: 'mesma viagem, só vocês dois' }], 'Quem vai');
  if (!casal && es.cabines) s += seg('cabines', es.cabines.map(cb => ({ v: cb.id, nome: cb.nome, sub: cb.sub + ' · ' + num(cb.fator, 2) + ' tarifas' })), 'Cabines no navio');
  if (!casal) s += seg('terceiro', [{ v: 'nao', nome: 'Sem a promoção', sub: 'o 3º hóspede da tripla paga ~65% (planilha)' }, { v: 'sim', nome: '3º hóspede grátis', sub: 'se a agência tiver a promoção', off: S.cabines !== 'A' }],
    'Promoção de 3º e 4º hóspede grátis', S.cabines !== 'A' ? 'Só vale com a cabine tripla.' : 'Com a promoção, a tripla paga 2 tarifas e o grupo cai de 4,65 para ' + num(D.fatorPromo3o, 2) + ' tarifas. É a primeira pergunta a fazer à agência.');
  if (es.varandaPP) s += seg('varanda', [{ v: 'nenhuma', nome: 'Todas internas', sub: 'como na planilha' }, { v: 'casal', nome: 'Varanda para o casal', sub: R(es.varandaPP) + ' a mais por pessoa' }, { v: 'todos', nome: 'Varanda para todos', sub: 'as duas cabines', off: casal }], 'Cabine com varanda', 'Diferença de hoje entre a varanda e a interna, nas agências.');
  s += seg('taxas', [{ v: 'planilha', nome: 'Como na planilha', sub: 'o preço do site já inclui ' + R(op.deducaoPP || 0) + ' de taxas por pessoa' }, { v: 'separadas', nome: 'À parte (Intercruzeiros)', sub: 'as taxas vêm por fora do preço do site' }], 'Taxas do cruzeiro', 'As agências não concordam sobre isso. Confirme com a sua.');
  s += '</div>';
  // a bordo
  s += '<div class="card mt"><h3>🍽️ A bordo</h3>';
  if (es.jantares && es.jantares.length > 1) s += seg('jantares', es.jantares.map(j => ({ v: j.id, nome: j.nome, sub: j.sub })), 'Jantares em restaurante pago', 'O jantar incluso é no restaurante principal, com mesa e horário marcados.');
  if (es.bebidas) s += seg('bebidas', es.bebidas.map(b => ({ v: b.id, nome: b.nome, sub: b.sub })), 'Bebidas', 'A planilha conta 2 bebidas por dia por pessoa, pagas avulsas e já dentro do cartão de gastos.');
  s += '</div>';
  // em terra
  s += '<div class="card mt"><h3>🏛️ Em terra</h3>';
  if (es.programa && es.programa.length) s += seg('programa', es.programa.map(p => ({ v: p.id, nome: p.nome + (p.padrao ? ' (planilha)' : ''), sub: '€ ' + num(p.eurPP, 2) + ' por pessoa · ' + p.sub })), 'Programa nos 5 portos', 'Almoço, transporte e entradas. Do completo para o misto o corte é no almoço: nenhuma entrada fica de fora.');
  const hot = c.linhas.find(l => l.id === 'hotel'), sg = c.linhas.find(l => l.id === 'seguro');
  if (hot) s += '<div class="campo"><label class="rotulo" for="inHotel">Hotel em Barcelona, 2 noites, total (R$)</label><input type="number" id="inHotel" min="0" step="10" value="' + Math.round(hot.v) + '"> <button type="button" class="btn sec peq" data-zera="hotel">usar a planilha</button><div class="nota">' + R(hot.planilha) + ' na planilha · <a href="' + esc(D.linkHotel || '#') + '" target="_blank" rel="noopener">ver preços no Booking</a></div></div>';
  if (sg) s += '<div class="campo"><label class="rotulo" for="inSeguro">Seguro viagem, total (R$)</label><input type="number" id="inSeguro" min="0" step="10" value="' + Math.round(sg.v) + '"> <button type="button" class="btn sec peq" data-zera="seguro">usar a planilha</button><div class="nota">' + R(sg.planilha) + ' na planilha · mínimo de € 30 mil de cobertura (Schengen)</div></div>';
  s += '</div>';
  // aéreo
  const ano = aereoAno(), vals = ano.map(h => h.preco), rec = ano.filter(h => Date.parse(h.d) >= agora - 30 * 864e5).sort((a, b) => a.preco - b.preco)[0];
  const aer = S.aereo[op.id] != null ? S.aereo[op.id] : op.aereoPP;
  const botAer = [{ v: Math.round(op.aereoPP), nome: 'Orçamento', sub: 'valor da planilha para ' + op.curto }];
  if (vals.length >= 5) botAer.push({ v: Math.round(quantil(vals, .5)), nome: 'Promoção típica', sub: 'mediana das promoções para Barcelona/Madri no ano' });
  if (rec) botAer.push({ v: Math.round(rec.preco), nome: 'Melhor dos últimos 30 dias', sub: 'promoção de ' + dt(rec.d) });
  s += '<div class="card mt"><h3>✈️ Aéreo</h3><div class="campo"><span class="rotulo">Passagem ida e volta, por pessoa</span><div class="seg">' +
    botAer.map(b => { const at = Math.abs(aer - b.v) < 1, d = (b.v - aer) * c.pessoas; return '<button type="button" data-aereo="' + b.v + '" class="' + (at ? 'ativo' : '') + '"><b>' + esc(b.nome) + ' · ' + R(b.v) + '</b><small>' + esc(b.sub) + '</small><span class="dif' + (at ? '' : d < 0 ? ' desce' : ' sobe') + '">' + (at ? '✓ escolhido' : Rs(d) + ' no total') + '</span></button>'; }).join('') +
    '</div><div style="margin-top:8px"><label class="nota" for="inAereo">ou digite o preço que você achou: </label><input type="number" id="inAereo" min="0" step="10" value="' + Math.round(aer) + '"></div></div></div>';
  // dinheiro
  s += '<div class="card mt"><h3>💳 Dinheiro na viagem</h3>';
  s += seg('nivel', Object.keys(D.cartao.niveis).map(n => ({ v: n, nome: n + ' — € ' + D.cartao.niveis[n] + '/dia', sub: '€ ' + num(D.cartao.niveis[n] * D.cartao.dias * c.pessoas) + ' no total' + (n === D.cartao.padrao ? ' (planilha)' : '') })), 'Cartão de gastos (dinheiro livre por pessoa)', 'O enxuto não paga nem as entradas dos passeios; o confortável fica no limite certo (aba ONDE COMER).');
  s += seg('forma', D.formas.map(f => ({ v: f.id, nome: f.nome, sub: (f.taxa === 'turismo' ? 'câmbio turismo' : 'câmbio comercial') + (f.spread ? ' + spread ' + num(f.spread, 1) + '%' : '') + ' + IOF ' + num(f.iof, 1) + '%' })), 'Como pagar o que é em euro');
  s += seg('spread0', [{ v: false, nome: 'Com spread normal', sub: 'como a instituição cobra hoje' }, { v: true, nome: 'Conversão sem spread', sub: 'promoção de "taxa zero"' }], 'Spread do câmbio');
  const eh = (D.cambio.EUR || {}).comercial || D.cambioPlanilha, es1 = S.euroSim || eh;
  s += '<div class="campo"><label class="rotulo" for="inEuro">E se o euro mudar? <span id="lbEuro">R$ ' + num(es1, 2) + (S.euroSim ? '' : ' (hoje)') + '</span></label><input type="range" id="inEuro" min="' + (Math.floor(eh * 8) / 10).toFixed(2) + '" max="' + (Math.ceil(eh * 13) / 10).toFixed(2) + '" step="0.05" value="' + es1.toFixed(2) + '"><div class="nota">Arraste para testar o orçamento com o euro mais caro ou mais barato. ' + (S.euroSim ? '<button type="button" class="btn sec peq" id="euroHoje">Voltar ao euro de hoje</button>' : '') + '</div></div>';
  s += seg('reserva', [{ v: '0', nome: 'Sem reserva', sub: 'como na planilha' }, { v: '5', nome: '5% de reserva', sub: 'folga pequena' }, { v: '10', nome: '10% de reserva', sub: 'o mais usado em planejamento de viagem' }], 'Reserva para imprevistos');
  s += '<div class="campo"><label class="rotulo" for="inExtras">Extras (compras, presentes, outros) (R$)</label><input type="number" id="inExtras" min="0" step="50" value="' + (S.extras || 0) + '"></div>';
  s += '<button type="button" class="btn sec" id="limpa">↺ Voltar tudo ao padrão</button></div>';
  s += '</div>';
  // total (fica parado ao rolar)
  s += '<div class="fixo"><div class="card"><div class="rotulo">Total simulado · ' + esc(op.curto) + (casal ? ' · só o casal' : '') + '</div><div class="gigante">' + R(c.total) + '</div><div style="margin:8px 0">' + pill(vt) + '</div>';
  s += '<div class="linha">Sem mudanças (preços de hoje): ' + R(pad) + ' · sua simulação: <b class="' + (c.total <= pad ? 'desce' : 'sobe') + '">' + Rs(c.total - pad) + '</b></div>';
  s += '<div class="linha">Planilha: ' + R(c.planilha) + ' · teto original: ' + R(D.teto) + ' (' + Rs(c.total - D.teto) + ') · por pessoa: ' + R(c.total / c.pessoas) + '</div>';
  s += '<div class="rolar mt"><table><tr><th>Item</th><th class="num">Planilha</th><th class="num">Agora</th><th class="num">Diferença</th></tr>';
  c.linhas.forEach(l => {
    const d = l.v - (l.planilha || 0);
    s += '<tr class="' + (l.mudou ? 'mudou' : '') + '"><td>' + esc(l.nome) + (l.vivo ? '<span class="selo vivo">ao vivo</span>' : '') + (l.novo ? '<span class="selo novo">novo</span>' : '') + '<div class="nota">' + esc(l.det) + '</div>' + (l.nota ? '<details><summary>de onde vem</summary><div class="nota">' + esc(l.nota) + '</div></details>' : '') + '</td><td class="num">' + (l.planilha ? R(l.planilha) : '—') + '</td><td class="num"><b>' + R(l.v) + '</b></td><td class="num ' + (d < -0.5 ? 'desce' : d > 0.5 ? 'sobe' : '') + '">' + (Math.abs(d) >= 1 ? Rs(d) : '=') + '</td></tr>';
  });
  s += '<tr class="total"><td>TOTAL ' + (casal ? 'do casal' : 'das ' + c.pessoas + ' pessoas') + '</td><td class="num">' + R(c.planilha) + '</td><td class="num">' + R(c.total) + '</td><td class="num">' + Rs(c.total - c.planilha) + '</td></tr>';
  s += '<tr><td colspan="4" class="nota">Câmbio usado: ' + R(c.taxa, 4) + ' por euro. Linhas em azul = o que você mudou.</td></tr></table></div></div></div>';
  s += '</div>';
  // no celular o total fica sempre à vista, no pé da tela
  s += '<button type="button" class="barraT"><span>Total simulado</span><b>' + R(c.total) + '</b><i class="' + (c.total < pad - 1 ? 'desce' : c.total > pad + 1 ? 'sobe' : '') + '">' + (Math.abs(c.total - pad) >= 1 ? Rs(c.total - pad) : 'sem mudança') + '</i></button>';
  el.innerHTML = s;
  $('.barraT', el).addEventListener('click', () => $('.fixo', el).scrollIntoView({ behavior: 'smooth', block: 'start' }));
  ligarOpcoes(el);
  $$('[data-campo]', el).forEach(b => b.addEventListener('click', () => { let v = b.dataset.v; if (v === 'true') v = true; else if (v === 'false') v = false; S[b.dataset.campo] = v; salvar(); renderTudo(); }));
  $$('[data-cen]', el).forEach(b => b.addEventListener('click', () => { const cn = CENARIOS[+b.dataset.cen]; S = Object.assign(PADRAO(), { opcao: S.opcao }, cn.v); salvar(); renderTudo(); }));
  $$('[data-aereo]', el).forEach(b => b.addEventListener('click', () => { const v = +b.dataset.aereo; if (Math.abs(v - op.aereoPP) < 1) delete S.aereo[op.id]; else S.aereo[op.id] = v; salvar(); renderTudo(); }));
  $$('[data-zera]', el).forEach(b => b.addEventListener('click', () => { delete S[b.dataset.zera][k]; salvar(); renderTudo(); }));
  const num0 = (id, f) => { const i = $('#' + id, el); if (i) i.addEventListener('change', () => { const v = parseFloat(i.value); f(isNaN(v) ? null : v); salvar(); renderTudo(); }); };
  num0('inAereo', v => { if (v == null || Math.abs(v - op.aereoPP) < 1) delete S.aereo[op.id]; else S.aereo[op.id] = v; });
  num0('inHotel', v => { if (v == null) delete S.hotel[k]; else S.hotel[k] = v; });
  num0('inSeguro', v => { if (v == null) delete S.seguro[k]; else S.seguro[k] = v; });
  num0('inExtras', v => { S.extras = v || 0; });
  const ie = $('#inEuro', el); if (ie) { ie.addEventListener('input', () => { const st = Object.assign({}, S, { euroSim: +ie.value }), tt = calcula(op, st).total; $('#lbEuro', el).textContent = 'R$ ' + num(+ie.value, 2) + ' · total ' + R(tt); $('.fixo .gigante', el).textContent = R(tt); $('.barraT b', el).textContent = R(tt); }); ie.addEventListener('change', () => { S.euroSim = Math.abs(+ie.value - eh) < .03 ? null : +ie.value; salvar(); renderTudo(); }); }
  const e0 = $('#euroHoje', el); if (e0) e0.addEventListener('click', () => { S.euroSim = null; salvar(); renderTudo(); });
  ligarIr(el);
  const tp = $('#tiraPromo', el); if (tp) tp.addEventListener('click', () => { if (S.promo && S.promo.tipo === 'aereo') delete S.aereo[S.opcao]; if (S.promo && S.promo.tipo === 'spread0') S.spread0 = false; S.promo = null; salvar(); renderTudo(); });
  $('#limpa', el).addEventListener('click', () => { const o = S.opcao; S = PADRAO(); S.opcao = o; salvar(); renderTudo(); });
}

// ---------------------------------------------------------------- PROMOÇÕES
let filtro = null;
function promoHTML(p, op) {
  const nova = p.nova ? '<span class="pill bom peq">NOVA</span> ' : '';
  let vered = '';
  if (p.acao && p.acao.tipo === 'aereo') vered = pill(veredAereo(p.acao.valor, op), true) + ' ';
  else if (p.alvo) vered = '<span class="pill normal peq">🔥 abaixo do preço-alvo</span> ';
  const t = okURL(p.link) ? '<a href="' + esc(p.link) + '" target="_blank" rel="noopener" title="' + esc(p.resumo || '') + '">' + esc(p.titulo) + '</a>' : esc(p.titulo);
  let botao = '';
  if (p.acao) {
    const rot = { aereo: '🧮 Simular este preço', desconto: '🧮 Simular ' + (p.acao.pct || '') + '% de desconto', spread0: '🧮 Simular sem spread' }[p.acao.tipo] || '🧮 Simular';
    botao = '<button class="btn peq" data-sim="' + esc(JSON.stringify({ a: p.acao, t: p.titulo, f: p.fonte })) + '">' + rot + '</button>';
  }
  return '<div class="promo"><div><div class="t">' + nova + vered + t + '</div><div class="m">' + esc(p.icone + ' ' + p.categoria + ' · ' + p.fonte + ' · ' + quando(p.quando)) + (p.preco ? ' · ' + R(p.preco) : '') + (p.foco ? ' · 🎯 do seu interesse' : '') + '</div></div><div class="acoes">' + botao + (okURL(p.link) ? '<a class="btn sec peq" href="' + esc(p.link) + '" target="_blank" rel="noopener">Abrir ↗</a>' : '') + '</div></div>';
}
function quando(s) { const m = (agora - Date.parse(s)) / 6e4; if (m < 60) return 'há ' + Math.max(1, Math.floor(m)) + ' min'; if (m < 1440) return 'há ' + Math.floor(m / 60) + ' h'; if (m < 2880) return 'ontem'; return dtc(s); }
function ligarPromos(raiz) {
  $$('[data-sim]', raiz).forEach(b => b.addEventListener('click', () => {
    const x = JSON.parse(b.dataset.sim), a = x.a;
    S.promo = { tipo: a.tipo, alvo: a.alvo, pct: a.pct, valor: a.valor, titulo: x.t, fonte: x.f };
    if (a.tipo === 'aereo') S.aereo[S.opcao] = a.valor;
    if (a.tipo === 'spread0') S.spread0 = true;
    salvar(); renderTudo(); mostrarAba('simulador'); window.scrollTo(0, 0);
  }));
}
function ligarIr(raiz) { $$('[data-ir]', raiz).forEach(b => b.addEventListener('click', ev => { ev.preventDefault(); mostrarAba(b.dataset.ir); window.scrollTo(0, 0); })); }
function renderPromocoes() {
  const el = $('#aba-promocoes'), op = opcao(S.opcao), lista = D.promos;
  const cats = []; lista.forEach(p => { if (!cats.includes(p.categoria)) cats.push(p.categoria); });
  const nDest = lista.filter(p => p.foco || p.alvo).length;
  if (filtro == null) filtro = nDest ? '!' : '*';
  let s = '<p class="dica-txt">Promoções e notícias das últimas semanas. ⭐ Destaques = do seu interesse (Barcelona, Espanha, Costa, Mediterrâneo...) ou abaixo do preço-alvo. Nas passagens, o selo diz se o preço é bom para a opção ' + esc(op.curto) + '.</p>';
  s += '<div class="chips"><button data-f="!" class="' + (filtro === '!' ? 'ativo' : '') + '">⭐ Destaques (' + nDest + ')</button><button data-f="*" class="' + (filtro === '*' ? 'ativo' : '') + '">Todas (' + lista.length + ')</button>' +
    cats.map(c => { const p0 = lista.find(p => p.categoria === c); return '<button data-f="' + esc(c) + '" class="' + (filtro === c ? 'ativo' : '') + '">' + esc(p0.icone + ' ' + c) + ' (' + lista.filter(p => p.categoria === c).length + ')</button>'; }).join('') + '</div>';
  const vis = lista.filter(p => filtro === '*' || (filtro === '!' ? (p.foco || p.alvo) : p.categoria === filtro));
  s += '<div class="card">' + (vis.length ? vis.map(p => promoHTML(p, op)).join('') : '<p class="vazio">Nada aqui ainda.</p>') + '</div>';
  el.innerHTML = s;
  $$('.chips button', el).forEach(b => b.addEventListener('click', () => { filtro = b.dataset.f; renderPromocoes(); }));
  ligarPromos(el);
}

// ---------------------------------------------------------------- PLANILHA
let abaXls = 0;
function renderPlanilha() {
  const el = $('#aba-planilha');
  if (!P || !P.abas) { el.innerHTML = '<p class="vazio">A planilha ainda não foi lida.</p>'; return; }
  let s = '<p class="dica-txt">Cópia de leitura de <b>' + esc(P.arquivo) + '</b> (salva em ' + dt(P.modificado) + ' ' + String(P.modificado).slice(11, 16) + '). Para mudar, edite o Excel no PC' + (NO_PC ? ' e salve: o monitor relê sozinho na próxima verificação.' : NO_CLAUDE ? ' e peça uma cópia nova.' : ' e traga o arquivo de novo (Ajustes).') + '</p>';
  s += '<div class="xls-abas">' + P.abas.map((a, i) => '<button data-i="' + i + '" class="' + (i === abaXls ? 'ativo' : '') + '">' + esc(a.nome) + '</button>').join('') + '</div>';
  const a = P.abas[abaXls] || P.abas[0];
  const mapa = {}, coberto = {}, porLinha = {};
  a.celulas.forEach(c => { mapa[c.r + ',' + c.c] = c; porLinha[c.r] = 1; for (let i = 0; i < (c.rs || 1); i++) for (let j = 0; j < (c.cs || 1); j++) if (i || j) { coberto[(c.r + i) + ',' + (c.c + j)] = 1; porLinha[c.r + i] = 1; } });
  let t = '<div class="card rolar"><table class="xls"><colgroup>' + (a.larguras || []).map(w => '<col style="width:' + Math.round(Math.min(w, 80) * 7 + 10) + 'px">').join('') + '</colgroup>';
  for (let r = 1; r <= a.linhas; r++) {
    if (!porLinha[r]) { t += '<tr class="vazia"><td colspan="' + a.colunas + '"></td></tr>'; continue; }
    t += '<tr>';
    for (let c = 1; c <= a.colunas; c++) {
      const k = r + ',' + c; if (coberto[k]) continue;
      const x = mapa[k]; if (!x) { t += '<td></td>'; continue; }
      const cls = (x.b ? 'b ' : '') + (x.v != null ? 'n' : '');
      let cor = '';
      if (/^#[0-9A-F]{6}$/i.test(x.f || '') && x.f.toUpperCase() !== '#FFFFFF') {
        const n = parseInt(x.f.slice(1), 16), lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
        cor = ' style="background:' + x.f + ';color:' + (lum < 0.55 ? '#ffffff' : '#191919') + '"';
      }
      t += '<td' + (x.rs > 1 ? ' rowspan="' + x.rs + '"' : '') + (x.cs > 1 ? ' colspan="' + x.cs + '"' : '') + ' class="' + cls + '"' + cor + '>' + esc(x.t).replace(/\n/g, '<br>') + '</td>';
    }
    t += '</tr>';
  }
  s += t + '</table></div>';
  el.innerHTML = s;
  $$('.xls-abas button', el).forEach(b => b.addEventListener('click', () => { abaXls = +b.dataset.i; renderPlanilha(); }));
}

// ---------------------------------------------------------------- FONTES E AJUDA
function renderFontes() {
  const el = $('#aba-fontes'), fs = D.fontes || [];
  let s = blocoAjustes() + '<div class="card mt"><h2>O que o monitor verifica' + (NO_SITE && D.origem === 'site' ? ', 4 vezes por dia' : ', a cada hora') + '</h2><div class="rolar"><table><tr><th>Fonte</th><th>Situação</th><th class="num">Itens</th><th>Último sucesso</th></tr>' +
    fs.map(f => '<tr><td>' + esc(f.nome) + '</td><td>' + (f.ok ? '<span class="ok">ok</span>' + (f.msg ? ' <small>' + esc(f.msg) + '</small>' : '') : '<span class="erro">erro</span> ' + esc(f.msg)) + '</td><td class="num">' + (f.itens || 0) + '</td><td>' + (f.ultimo_ok ? dt(f.ultimo_ok) + ' ' + f.ultimo_ok.slice(11, 16) : 'nunca') + '</td></tr>').join('') + '</table></div></div>';
  s += '<div class="card mt"><h2>Atalhos</h2><ul>' + (D.atalhos || []).filter(a => okURL(a.url)).map(a => '<li><a href="' + esc(a.url) + '" target="_blank" rel="noopener">' + esc(a.nome) + '</a></li>').join('') + '</ul>' +
    '<p class="dica-txt">Voos de ' + nomeMes(D.viagem.embarque) + ' só aparecem nos buscadores a partir de ~' + nomeMes(somaMes(isoMes(D.viagem.embarque), -11)) + ' (as companhias vendem cerca de 11 meses antes). Quando aparecerem, ative "Acompanhar preços" no Google Voos.</p></div>';
  s += '<div class="card mt"><h2>Como funciona</h2><div class="linha">' + (D.ajuda || []).map(x => '• ' + esc(x)).join('<br>') + '</div></div>';
  el.innerHTML = s;
  ligarAjustes(el);
}

// =====================================================================================================
// MÓDULOS v3: calendário de preços, comprar ou esperar, próximas ações, pagamentos, cofre de euros,
// documentos, cotações, roteiro com mapa, mala, versão para a família e ajustes.
// O que VOCÊ digita fica salvo só neste navegador (dá para exportar e importar na aba Ajustes);
// na cópia do claude.ai fica na sua conta.
// =====================================================================================================
const CHAVE_PLANO = 'monitorViagem.plano.v1';
const PLANO_PADRAO = () => ({ tarefas: {}, nomes: {}, docs: {}, cotacoes: [], compras: [], guardado: 0, mensal: +D.guardarMes || 0, pagar: {}, notas: {}, mala: {}, tema: '', visita: null, guia: '' });
let G = PLANO_PADRAO();
function carregarPlano(x) { G = PLANO_PADRAO(); Object.keys(G).forEach(k => { if (x && x[k] != null) G[k] = x[k]; }); }
try { carregarPlano(JSON.parse(localStorage.getItem(CHAVE_PLANO) || '{}')); } catch (e) { }
const salvarG = () => { try { localStorage.setItem(CHAVE_PLANO, JSON.stringify(G)); } catch (e) { } mudou(); };
function aplicarTema() {
  const r = document.documentElement, t = NO_CLAUDE ? { dark: 'escuro', light: 'claro' }[r.dataset.theme] || '' : G.tema;   // no claude.ai vale o tema de lá
  if (t) r.dataset.tema = t; else delete r.dataset.tema;
}
aplicarTema();
if (NO_CLAUDE) new MutationObserver(aplicarTema).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

// janelinha de aviso e de confirmação (o claude.ai bloqueia as do navegador)
function janela(texto, botoes) {
  let d = $('#janela'); if (!d) { d = document.createElement('dialog'); d.id = 'janela'; document.body.appendChild(d); }
  d.innerHTML = '<p>' + esc(texto) + '</p><div class="jb">' + botoes.map((b, i) => '<button type="button" class="btn' + (b.sec ? ' sec' : '') + '" data-j="' + i + '">' + esc(b.t) + '</button>').join('') + '</div>';
  $$('[data-j]', d).forEach(x => x.addEventListener('click', () => { d.close(); const f = botoes[+x.dataset.j].f; if (f) f(); }));
  if (!d.open) d.showModal();
}
const avisar = t => janela(t, [{ t: 'Entendi' }]);
const perguntar = (t, sim, f) => janela(t, [{ t: sim, f }, { t: 'Cancelar', sec: 1 }]);
const linkAgenda = (nome, d) => 'https://calendar.google.com/calendar/render?action=TEMPLATE&amp;text=' + encodeURIComponent('Viagem: ' + nome) + '&amp;dates=' + d.slice(0, 10).replace(/-/g, '') + '/' + somaDias(d, 1).replace(/-/g, '');

const SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const diaSem = d => SEM[new Date(d + 'T12:00').getDay()];
const isoMes = d => String(d).slice(0, 7);
function somaMes(m, n) { let y = +m.slice(0, 4), k = +m.slice(5, 7) + n; y += Math.floor((k - 1) / 12); k = ((k - 1) % 12 + 12) % 12 + 1; return y + '-' + String(k).padStart(2, '0'); }
const nomeMes = m => MES[+m.slice(5, 7) - 1] + '/' + m.slice(2, 4);
const difMes = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7));
const difDias = (a, b) => Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 864e5);
function somaDias(d, n) { const x = new Date(Date.parse(d.slice(0, 10)) + n * 864e5); return x.toISOString().slice(0, 10); }
const fimMes = m => somaDias(somaMes(m, 1) + '-01', -1);
const mesHoje = isoMes(hojeISO);
const plural = (n, s, p) => n + ' ' + (n === 1 ? s : p);
function copiar(txt, b) {
  const ok = () => { if (b) { const t = b.textContent; b.textContent = '✓ Copiado'; setTimeout(() => { b.textContent = t; }, 1800); } };
  const plano = () => { const a = document.createElement('textarea'); a.value = txt; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok(); } catch (e) { } a.remove(); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, plano); else plano();
}
const textoMensagem = op => String(D.mensagem || '').replace('{saida}', op.nome.replace(' · ', ', '));

// ---------------------------------------------------------------- apresentação (fica até clicar em "Entendi")
function blocoGuia() {
  if (G.guia || !NO_PC) return '';
  const nv = (D.calendario || []).length, nt = (D.tarefas || []).length, it = [
    ['📅', 'Calendário de preços', 'Todas as saídas de ' + nv + ' navios, da mais barata à mais cara. Clique numa data e a viagem é refeita nela.', 'precos'],
    ['🎚️', 'Simulador ampliado', 'Outra data, reserva para imprevistos e "e se o euro subir?", com o total mudando na hora.', 'simulador'],
    ['💰', 'Plano de pagamento', 'Quanto guardar por mês, em que mês cada conta pesa e o cofre dos euros comprados.', 'pagamentos'],
    ['✅', 'Preparar', nt + ' tarefas, prazos na agenda do celular, documentos dos 5, cotações lado a lado e mensagem pronta para a agência.', 'preparar'],
    ['🧭', 'Roteiro', 'Mapa, dia a dia com horário e clima, dinheiro por porto, mala e versão sem preços para a família.', 'roteiro'],
    ['⚙️', 'Ajustes', 'Tema escuro, cópia de segurança do que você marcou e a situação de cada fonte.', 'fontes']];
  return '<div class="card mt guia"><div class="gt"><h2>✨ O que há de novo</h2><button type="button" class="btn sec peq" data-guia="1">Entendi, pode esconder</button></div><div class="gd">' +
    it.map(x => '<button type="button" class="it" data-ir="' + x[3] + '"><b>' + x[0] + ' ' + x[1] + '</b><span>' + x[2] + '</span></button>').join('') + '</div></div>';
}

// ---------------------------------------------------------------- o que mudou desde a última visita
const VISITA = (function () {
  let v = null; try { v = JSON.parse(sessionStorage.getItem('mv.visita') || 'null'); } catch (e) { }
  if (!v) {
    v = G.visita || {}; try { sessionStorage.setItem('mv.visita', JSON.stringify(v)); } catch (e) { }
    const tot = {}, site = {}; D.opcoes.forEach(o => { tot[o.id] = totalPadrao(o); site[o.id] = o.siteAgora; });
    G.visita = { ger: D.gerado, tot, site }; salvarG();
  }
  return v && v.ger && v.ger !== D.gerado ? v : null;
})();
function blocoNovidades(op) {
  if (!VISITA) return '';
  const it = [], t = totalPadrao(op), a = VISITA.tot && VISITA.tot[op.id], sa = VISITA.site && VISITA.site[op.id];
  if (a != null) { const d = t - a; it.push('Total da viagem: ' + (Math.abs(d) < 1 ? 'igual' : '<b class="' + (d < 0 ? 'desce">▼ ' : 'sobe">▲ ') + R(Math.abs(d)) + '</b>')); }
  if (sa != null && op.siteAgora != null) { const d = op.siteAgora - sa; it.push('Cruzeiro: ' + (d === 0 ? 'mesmo preço' : '<b class="' + (d < 0 ? 'desce">▼ ' : 'sobe">▲ ') + R(Math.abs(d)) + ' por pessoa</b>')); }
  const nv = D.promos.filter(p => p.quando > VISITA.ger), im = nv.filter(p => p.foco || p.alvo).length;
  it.push(nv.length ? plural(nv.length, 'promoção nova', 'promoções novas') + (im ? ' (<b>' + im + ' do seu interesse</b>)' : '') : 'nenhuma promoção nova');
  return '<div class="aviso">👋 <b>Desde a sua última visita</b> (' + dtc(VISITA.ger) + ' às ' + VISITA.ger.slice(11, 16) + '): ' + it.join(' · ') + '.</div>';
}

// ---------------------------------------------------------------- calendário de preços do cruzeiro
let calSlug = null, calSel = null;
function navioDaOpcao(op) { return (D.calendario || []).find(n => (n.opcoes || []).indexOf(op.id) >= 0); }
function saidaEscolhida(op, st) {
  if (!st.dataCruz || String(st.dataCruz).indexOf(op.id + '|') !== 0) return null;
  const nv = navioDaOpcao(op), d = String(st.dataCruz).split('|')[1];
  return nv ? (nv.saidas.find(s => s.d === d && s.n === 7) || null) : null;
}
const urlSaida = (slug, s) => 'https://clubedoscruzeiros.com.br/cruzeiro/' + slug + '-barcelona-' + s.d + '-' + s.n + '/';
const RAMPA = ['#dbeafd', '#b6d5f8', '#84b9f3', '#519ced', '#2370cd', '#0f4a96'];
function limite10x(op) { return fimMes(somaMes(isoMes(somaDias(op.embarque, -41)), -10)); } // última parcela 31+ dias antes do embarque
function emCimaDaHora(nv) { return nv ? nv.saidas.filter(s => s.n === 7 && difDias(hojeISO, s.d) > 3 && difDias(hojeISO, s.d) <= 75).map(s => s.p) : []; }
function blocoCalendario(op) {
  const cal = D.calendario || []; if (!cal.length) return '';
  const nv = cal.find(n => n.slug === calSlug) || navioDaOpcao(op) || cal[0];
  const fut = nv.saidas.filter(s => s.n >= 6 && s.n <= 8 && difDias(hojeISO, s.d) > 3);
  const vals = fut.map(s => s.p).sort((a, b) => a - b), rk = p => vals.filter(v => v < p).length / Math.max(1, vals.length - 1);
  const minP = vals[0], meu = (nv.opcoes || []).indexOf(op.id) >= 0 ? op.embarque : null, meuP = (fut.find(s => s.d === meu) || {}).p;
  const porMes = {}; fut.forEach(s => { (porMes[isoMes(s.d)] = porMes[isoMes(s.d)] || []).push(s); });
  let s = '<div class="card mt" id="cal"><h2>📅 Calendário de preços do cruzeiro</h2><p class="dica-txt">Todas as saídas de Barcelona do Clube dos Cruzeiros, por pessoa em cabine interna. Azul claro = barato para este navio; azul escuro = caro. Clique numa data para ver a nota e simular.</p>';
  s += '<div class="chips">' + cal.map(n => '<button type="button" data-cal="' + esc(n.slug) + '" class="' + (n.slug === nv.slug ? 'ativo' : '') + '">' + esc(n.nome) + ' <small>(' + esc(n.ano) + ')</small></button>').join('') + '</div>';
  if (!fut.length) return s + '<p class="vazio">Sem saídas de Barcelona à venda para este navio.</p></div>';
  s += '<div class="escala">' + RAMPA.map(c => '<i style="background:' + c + '"></i>').join('') + ' mais barato → mais caro · ' + fut.length + ' saídas · lido em ' + (nv.quando ? dt(nv.quando) + ' ' + nv.quando.slice(11, 16) : '—') + '</div><div class="cal">';
  Object.keys(porMes).sort().forEach(m => {
    s += '<div class="calm"><b>' + nomeMes(m) + '</b><div class="cels">' + porMes[m].map(x => {
      const i = Math.max(0, Math.min(5, Math.floor(rk(x.p) * 5.999))), sel = calSel === nv.slug + '|' + x.d + '|' + x.n;
      return '<button type="button" class="cel' + (sel ? ' sel' : '') + (x.d === meu ? ' minha' : '') + (x.p === minP ? ' menor' : '') + '" data-sai="' + esc(nv.slug + '|' + x.d + '|' + x.n) + '" style="background:' + RAMPA[i] + ';color:' + (i >= 3 ? '#fff' : '#0b2545') + '" title="' + dt(x.d) + ' (' + diaSem(x.d) + ')"><span>' + diaSem(x.d) + ' ' + dtc(x.d) + (x.n !== 7 ? ' · ' + x.n + ' n' : '') + '</span><b>' + num(x.p) + '</b></button>';
    }).join('') + '</div></div>';
  });
  s += '</div>';
  const sel = calSel && calSel.indexOf(nv.slug + '|') === 0 ? fut.find(x => calSel === nv.slug + '|' + x.d + '|' + x.n) : null;
  if (sel) {
    const nota = Math.round((1 - rk(sel.p)) * 100), base = meuP != null ? meuP : (op.siteAgora || op.siteBase), d = sel.p - base;
    s += '<div class="detalhe"><b>' + esc(nv.nome) + ', ' + dt(sel.d) + ' (' + diaSem(sel.d) + '), ' + plural(sel.n, 'noite', 'noites') + ': ' + R(sel.p) + ' por pessoa</b><div class="linha">Nota do preço: <b>' + nota + ' de 100</b> (100 = a saída mais barata deste navio) · contra a sua opção (' + esc(op.curto) + '): <b class="' + (d < 0 ? 'desce' : d > 0 ? 'sobe' : '') + '">' + (d === 0 ? 'mesmo preço' : Rs(d) + ' por pessoa, ' + Rs(d * op.fator) + ' no grupo') + '</b>' +
      (sel.ant ? ' · antes custava ' + R(sel.ant) + ' (mudou em ' + dtc(sel.dt) + ')' : '') + '</div><div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">' +
      (meu != null && sel.n === 7 ? '<button type="button" class="btn peq" data-simdata="' + sel.d + '">🧮 Simular a viagem nesta data</button>' : '') + '<a class="btn sec peq" href="' + esc(urlSaida(nv.slug, sel)) + '" target="_blank" rel="noopener">Abrir na agência ↗</a></div></div>';
  }
  const eh = emCimaDaHora(nv);
  if (eh.length >= 3) s += '<p class="nota mt">Em cima da hora (saídas dos próximos 75 dias deste navio): de ' + R(Math.min(...eh)) + ' a ' + R(Math.max(...eh)) + ', mediana ' + R(quantil(eh, .5)) + '. Serve para saber se esperar costuma baratear.</p>';
  // ranking entre navios
  const cont = {}, top = [];
  const emb0 = D.opcoes.map(o => o.embarque).sort()[0], de = somaMes(isoMes(emb0), -2) + '-01', ate = emb0.slice(0, 4) + '-12-31';
  cal.forEach(n => n.saidas.forEach(x => { if (x.n >= 6 && x.n <= 8 && x.d >= de && x.d <= ate) top.push({ n, x }); }));
  top.sort((a, b) => a.x.p - b.x.p);
  const lst = top.filter(t => (cont[t.n.slug] = (cont[t.n.slug] || 0) + 1) <= 3).slice(0, 12), ref = op.siteAgora || op.siteBase;
  s += '<h3 class="mt">🏆 Mais baratas de Barcelona, ' + nomeMes(de) + ' a ' + nomeMes(ate) + ' (até 3 por navio)</h3><div class="rolar"><table><tr><th>Navio</th><th>Data</th><th class="num">Noites</th><th class="num">Por pessoa</th><th>Taxas</th><th class="num">Contra a sua opção</th><th></th></tr>' +
    lst.map(t => { const d = t.x.p - ref; return '<tr><td>' + esc(t.n.nome) + ' <span class="nota">(' + esc(t.n.ano) + ')</span></td><td>' + dt(t.x.d) + '</td><td class="num">' + t.x.n + '</td><td class="num"><b>' + R(t.x.p) + '</b></td><td>' + (t.n.cia === 'MSC' ? 'já incluídas' : '<span class="sobe">em dúvida</span>') + '</td><td class="num ' + (d < 0 ? 'desce' : d > 0 ? 'sobe' : '') + '">' + (d === 0 ? 'igual' : Rs(d)) + '</td><td><a href="' + esc(urlSaida(t.n.slug, t.x)) + '" target="_blank" rel="noopener">abrir ↗</a></td></tr>'; }).join('') + '</table></div>';
  s += '<p class="nota">' + esc(txt('taxas_navios', 'No MSC, o preço da agência já vem com taxas. No Costa, isso está em dúvida: confirme antes de comparar.')) + ' Navios e roteiros são diferentes: confira os portos antes de trocar.</p></div>';
  return s;
}
function ligarCalendario(el, op) {
  $$('[data-cal]', el).forEach(b => b.addEventListener('click', () => { calSlug = b.dataset.cal; calSel = null; renderAba('precos'); irAte('cal'); }));
  $$('[data-sai]', el).forEach(b => b.addEventListener('click', () => { calSel = b.dataset.sai; renderAba('precos'); const d = $('#cal .detalhe'); if (d) d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }));
  $$('[data-simdata]', el).forEach(b => b.addEventListener('click', () => { S.dataCruz = b.dataset.simdata === op.embarque ? '' : op.id + '|' + b.dataset.simdata; salvar(); renderTudo(); mostrarAba('simulador'); window.scrollTo(0, 0); }));
}
function irAte(id) { const e = document.getElementById(id); if (e) e.scrollIntoView({ block: 'start', behavior: 'instant' }); }
// botões de data no simulador: as saídas do mesmo navio perto da escolhida
function blocoDatas(op) {
  const nv = navioDaOpcao(op); if (!nv) return '';
  const base = nv.saidas.find(s => s.d === op.embarque && s.n === 7); if (!base) return '';
  const l = nv.saidas.filter(s => s.n === 7 && Math.abs(difDias(op.embarque, s.d)) <= 45), cal = l.map(s => ({ v: s.d === op.embarque ? '' : op.id + '|' + s.d, nome: diaSem(s.d) + ' ' + dt(s.d), sub: R(s.p) + ' por pessoa' + (s.d === op.embarque ? ' (a sua)' : '') }));
  return seg('dataCruz', cal, 'Data da saída (mesmo navio)', 'O aéreo fica igual aqui, mas confira o voo da data nova. Todas as datas estão no calendário da aba Preços.');
}

// ---------------------------------------------------------------- passagens: em que mês aparecem as mais baratas
function aereoPorMes() {
  const m = {}; aereoAno().forEach(h => { const k = isoMes(h.d); (m[k] = m[k] || []).push(h.preco); });
  return Object.keys(m).sort().map(k => ({ m: k, med: quantil(m[k], .5), n: m[k].length }));
}
function blocoAereoMes(op) {
  const l = aereoPorMes(); if (l.length < 4) return '';
  const mx = Math.max(...l.map(x => x.med)), mn = Math.min(...l.map(x => x.med)) * .7, melhores = l.filter(x => x.n >= 2).sort((a, b) => a.med - b.med).slice(0, 3).map(x => x.m);
  const abaixo = aereoAno().filter(h => h.preco <= op.aereoPP).length, n = aereoAno().length;
  return '<div class="card mt"><h2>🗓️ Em que mês aparecem as promoções mais baratas?</h2><p class="dica-txt">Mediana das promoções para Barcelona/Madri por mês em que foram publicadas (não o mês da viagem). Verde = os 3 meses mais baratos.</p><div class="barras">' +
    l.map(x => '<div class="bm' + (melhores.indexOf(x.m) >= 0 ? ' bom' : '') + '" title="' + nomeMes(x.m) + ': mediana ' + R(x.med) + ', ' + plural(x.n, 'promoção', 'promoções') + '"><b>' + num(x.med / 1000, 1) + 'k</b><i style="height:' + ((x.med - mn) / (mx - mn) * 82).toFixed(1) + '%"></i></div>').join('') +
    '</div><div class="barrasR">' + l.map(x => '<span>' + MES[+x.m.slice(5, 7) - 1] + '<br>' + x.n + '</span>').join('') + '</div><p class="nota">Embaixo de cada mês, quantas promoções. No ano, ' + abaixo + ' de ' + n + ' (' + Math.round(abaixo / n * 100) + '%) saíram abaixo do seu orçamento de ' + R(op.aereoPP) + '.</p></div>';
}
function extraPrecos(op) { return blocoCalendario(op) + blocoAereoMes(op); }

// ---------------------------------------------------------------- comprar agora ou esperar?
function sinais(op) {
  const out = [], nv = navioDaOpcao(op), v = op.siteAgora != null ? op.siteAgora : op.siteBase, pct = (v - op.siteBase) / op.siteBase;
  // cruzeiro
  const lim = limite10x(op), falta = difDias(hojeISO, lim), eh = emCimaDaHora(nv), med = eh.length >= 3 ? quantil(eh, .5) : null, mot = [];
  mot.push(Math.abs(pct) < .002 ? 'O preço (' + R(v) + ' por pessoa) é o mesmo do orçamento.' : 'O preço está ' + num(Math.abs(pct) * 100, 1) + '% ' + (pct < 0 ? 'abaixo' : 'acima') + ' do orçamento (' + R(op.siteBase) + ' → ' + R(v) + ').');
  if (med != null) mot.push('Quem compra em cima da hora neste navio paga hoje ' + R(med) + ' (mediana das saídas dos próximos 75 dias). ' + (med >= v * .95 ? 'Esperar não tem barateado.' : 'Já saiu mais barato, mas sem parcelar e com o risco de não ter cabine tripla.'));
  mot.push(falta >= 0 ? 'O 10x sem juros vale para quem fecha até ' + dt(lim) + ' (faltam ' + falta + ' dias).' : 'O prazo do 10x sem juros (' + dt(lim) + ') já passou: confira o parcelamento.');
  if (op.navio === 'toscana') mot.push('Antes de fechar: confirmar se as taxas estão dentro do preço.');
  const cr = pct > .05 ? { cls: 'caro', tit: '🔴 Esperar uma promoção, se o prazo deixar' } : falta < 0 ? { cls: 'normal', tit: '🟡 Acompanhar o preço' } : (falta <= 75 || pct < -.02) ? { cls: 'bom', tit: '🟢 Bom momento para fechar' } : { cls: 'normal', tit: '🟡 Acompanhar, sem pressa' };
  out.push(Object.assign(cr, { nome: '🚢 Cruzeiro', motivos: mot, botoes: [{ t: 'Calendário de preços', ir: 'precos', ate: 'cal' }, { t: '📋 Copiar pedido de cotação', msg: 1 }] }));
  // passagem
  const ida = op.vooIda || op.embarque, abre = somaDias(ida, -330), jan = [somaMes(isoMes(ida), -4), somaMes(isoMes(ida), -3)], ano = aereoAno(), ab = ano.length ? Math.round(ano.filter(h => h.preco <= op.aereoPP).length / ano.length * 100) : null;
  const m2 = [], pm = aereoPorMes().filter(x => x.n >= 2).sort((a, b) => a.med - b.med).slice(0, 3).map(x => MES[+x.m.slice(5, 7) - 1]);
  if (hojeISO < abre) m2.push('Voos para ' + dt(ida) + ' entram à venda por volta de ' + dt(abre) + ' (cerca de 330 dias antes).');
  if (ab != null) m2.push(ab + '% das promoções do último ano para Barcelona/Madri ficaram abaixo do orçamento (' + R(op.aereoPP) + ').');
  if (pm.length) m2.push('Os meses com promoções mais baratas foram ' + pm.slice(0, -1).join(', ') + (pm.length > 1 ? ' e ' : '') + pm[pm.length - 1] + '.');
  m2.push('A janela da planilha para comprar é de ' + nomeMes(jan[0]) + ' a ' + nomeMes(jan[1]) + ' (3 a 4 meses antes).');
  const rec = ano.filter(h => Date.parse(h.d) >= agora - 30 * 864e5).sort((a, b) => a.preco - b.preco)[0], naJanela = isoMes(hojeISO) >= jan[0] && isoMes(hojeISO) <= jan[1];
  const ae = hojeISO < abre ? { cls: 'neutro', tit: '⏳ Ainda não dá para comprar' } : (rec && rec.preco <= op.aereoPP) ? { cls: 'bom', tit: '🟢 Há promoção abaixo do orçamento' } : naJanela ? { cls: 'normal', tit: '🟡 Janela de compra aberta: comparar todo dia' } : { cls: 'normal', tit: '🟡 Acompanhar' };
  out.push(Object.assign(ae, { nome: '✈️ Passagem', motivos: m2, botoes: [{ t: 'Ver promoções do ano', ir: 'precos' }] }));
  // euro (só descreve; não é conselho de investimento)
  const vc = veredCambio('EUR'), cx = D.cambio.EUR, m3 = [];
  if (vc && cx) {
    m3.push(vc.exp); const s30 = (cx.serie || []).filter(p => Date.parse(p[0]) >= agora - 32 * 864e5)[0]; if (s30) { const d = (cx.comercial / s30[1] - 1) * 100; m3.push('Em 30 dias, o euro ' + (Math.abs(d) < .3 ? 'ficou parado.' : (d < 0 ? 'caiu ' : 'subiu ') + num(Math.abs(d), 1) + '%.')); }
    const pr = euros(op); m3.push('A viagem precisa de cerca de € ' + num(pr.precisa) + '; vocês registraram € ' + num(pr.tem) + '.');
    m3.push('Cada R$ 0,10 no euro muda o total em ' + R(pr.precisa * .1 * 1.045) + '.');
    out.push({ nome: '💶 Euro', cls: vc.cls, tit: vc.ico + ' ' + vc.txt + ' para o ano', motivos: m3, botoes: [{ t: 'Cofre de euros', ir: 'pagamentos', ate: 'cofre' }] });
  }
  return out;
}
function blocoSinais(op) {
  return '<h2 class="sec">🎯 Comprar agora ou esperar?</h2><p class="dica-txt">Leitura dos dados do monitor (orçamento, preços do ano, prazos). A decisão é de vocês.</p><div class="grade g3">' + sinais(op).map(x =>
    '<div class="card sinal ' + x.cls + '"><div class="rotulo">' + esc(x.nome) + '</div><h3>' + esc(x.tit) + '</h3><ul>' + x.motivos.map(m => '<li>' + esc(m) + '</li>').join('') + '</ul><div class="rodape">' + x.botoes.map(b => '<button type="button" class="btn sec peq" ' + (b.msg ? 'data-msg="1"' : 'data-ir="' + b.ir + '"' + (b.ate ? ' data-ate="' + b.ate + '"' : '')) + '>' + esc(b.t) + '</button>').join('') + '</div></div>').join('') + '</div>';
}

// ---------------------------------------------------------------- as opções lado a lado
function blocoComparar(op) {
  const c = D.opcoes.map(o => {
    const t = totalPadrao(o), rt = (D.roteiros || {})[o.navio], d1 = rt && rt.dias[0] ? lerDia(rt.dias[0], o) : null, nv = navioDaOpcao(o);
    const terra = rt ? rt.dias.map(x => { const m = String(x.util || '').match(/^(\d+)h(\d*)/); return m ? +m[1] + (+m[2] || 0) / 60 : 0; }).reduce((a, x) => a + x, 0) : null;
    return { o, t, d1, nv, terra };
  }), min = Math.min(...c.map(x => x.t));
  const L = (rot, f) => '<tr><td>' + rot + '</td>' + c.map(x => '<td class="num">' + f(x) + '</td>').join('') + '</tr>';
  return '<div class="card mt"><h2>⚖️ As opções lado a lado</h2><div class="rolar"><table><tr><th></th>' + c.map(x => '<th class="num">' + esc(x.o.curto) + (x.o.id === op.id ? ' ✓' : '') + '<div class="nota">' + dt(x.o.embarque) + '</div></th>').join('') + '</tr>' +
    L('Total hoje (' + D.pessoas + ' pessoas, tudo somado)', x => '<b>' + R(x.t) + '</b>') + L('Diferença para a mais barata', x => x.t - min < 1 ? '<span class="desce">a mais barata</span>' : Rs(x.t - min)) + L('Cruzeiro, por pessoa', x => x.o.siteAgora != null ? R(x.o.siteAgora) : '—') + L('Passagem no orçamento, por pessoa', x => R(x.o.aereoPP)) +
    L('Barcelona: máxima / mínima', x => x.d1 ? esc(x.d1.temp) : '—') + L('Escurece às (Barcelona)', x => x.d1 ? esc(x.d1.escurece) : '—') + L('Horas em terra, somando os portos', x => x.terra ? Math.floor(x.terra) + 'h' + String(Math.round(x.terra % 1 * 60)).padStart(2, '0') : '—') + L('Nota da planilha (0 a 10)', x => x.o.nota != null ? '<b>' + num(x.o.nota, 1) + '</b>' : '—') + '</table></div></div>';
}

// ---------------------------------------------------------------- próximas ações
function prazoTag(t) {
  if (!t.prazo) return t.urgente ? '<span class="prazoT urg">urgente</span>' : '';
  const n = difDias(hojeISO, t.prazo); return '<span class="prazoT' + (n < 0 ? ' tarde' : n <= 60 ? ' logo' : '') + '">' + (n < 0 ? 'venceu ' : 'até ') + dt(t.prazo) + (n >= 0 ? ' · ' + (n === 0 ? 'hoje' : n + ' d') : '') + '</span>';
}
function pendentes() {
  return (D.tarefas || []).filter(t => !G.tarefas[t.id]).sort((a, b) => ((b.urgente ? 1 : 0) - (a.urgente ? 1 : 0)) || String(a.prazo || '9999').localeCompare(String(b.prazo || '9999')));
}
function linhaTarefa(t, op) {
  const ok = !!G.tarefas[t.id];
  return '<div class="acao' + (ok ? ' feito' : '') + '"><button type="button" class="caixa' + (ok ? ' ok' : '') + '" data-tar="' + esc(t.id) + '" aria-label="marcar como feito">' + (ok ? '✓' : '') + '</button><div class="tx"><b>' + esc(t.texto) + '</b>' + (t.nota ? '<small>' + esc(t.nota) + '</small>' : '') + (ok ? '<small>feito em ' + dt(G.tarefas[t.id]) + '</small>' : '') + '</div><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;align-items:center">' + (ok ? '' : prazoTag(t)) +
    (t.acao === 'mensagem' && !ok ? '<button type="button" class="btn sec peq" data-msg="1">📋 Mensagem pronta</button>' : '') + (t.prazo && !ok ? '<a class="btn sec peq" href="' + linkAgenda(t.texto, t.prazo) + '" target="_blank" rel="noopener" title="Pôr no Google Agenda" aria-label="Pôr no Google Agenda">📅</a>' : '') + (okURL(t.link) && !ok ? '<a class="btn sec peq" href="' + esc(t.link) + '" target="_blank" rel="noopener">Abrir ↗</a>' : '') + '</div></div>';
}
function blocoAgora(op) {
  const p = pendentes().slice(0, 4), tot = (D.tarefas || []).length, f = tot - pendentes().length;
  return '<div class="card mt"><h2>👉 O que fazer agora</h2><div class="progresso"><i style="width:' + (tot ? f / tot * 100 : 0) + '%"></i></div><p class="dica-txt">' + f + ' de ' + tot + ' tarefas da viagem prontas. <a href="#preparar" data-ir="preparar">Ver a lista completa</a></p>' + (p.length ? p.map(t => linhaTarefa(t, op)).join('') : '<p class="vazio">Tudo em dia! 🎉</p>') + '</div>';
}
function ligarComuns(el, op) {
  $$('[data-tar]', el).forEach(b => b.addEventListener('click', () => { const k = b.dataset.tar; if (G.tarefas[k]) delete G.tarefas[k]; else G.tarefas[k] = hojeISO; salvarG(); renderTudo(); }));
  $$('[data-guia]', el).forEach(b => b.addEventListener('click', () => { G.guia = hojeISO; salvarG(); renderAba('resumo'); }));
  $$('[data-msg]', el).forEach(b => b.addEventListener('click', () => copiar(textoMensagem(op), b)));
  $$('[data-ate]', el).forEach(b => b.addEventListener('click', () => setTimeout(() => irAte(b.dataset.ate), 30)));
}

// ---------------------------------------------------------------- pagamentos: calendário de contas + poupança
const GP = [
  { id: 'cruzeiro', nome: 'Cruzeiro', cor: 'var(--c1)', l: ['tarifa', 'taxas', 'varanda'] },
  { id: 'aereo', nome: 'Aéreo', cor: 'var(--c2)', l: ['aereo'] },
  { id: 'euros', nome: 'Euros para gastar', cor: 'var(--c3)', l: ['cartao', 'comida', 'transfers', 'excursoes', 'programa', 'jantares', 'bebidas', 'conversao', 'extras', 'reserva'] },
  { id: 'docs', nome: 'Passaportes', cor: 'var(--c4)', l: ['passaportes'] },
  { id: 'hotel', nome: 'Hotel, seguro e ETIAS', cor: 'var(--c5)', l: ['hotel', 'quarto_extra', 'seguro', 'etias'] }];
const Rn = (v, c) => (v < 0 ? '−' : '') + R(Math.abs(v), c);
function planoPagar(op) {
  const c = calcula(op, S), prox = somaMes(mesHoje, 1), emb = isoMes(op.embarque), l10 = isoMes(somaDias(op.embarque, -41));
  const cedo = m => m < prox ? prox : m;
  const pad = { cruzeiro: { m: cedo(somaMes(l10, -9)), n: 10 }, aereo: { m: cedo(somaMes(isoMes(op.vooIda || op.embarque), -3)), n: 10 }, euros: { m: prox, n: Math.max(1, difMes(prox, emb)) }, docs: { m: prox, n: 1 }, hotel: { m: cedo(somaMes(emb, -1)), n: 1 } };
  const itens = GP.map(g => { const k = op.id + '.' + g.id, u = G.pagar[k] || {}; return { g, v: c.linhas.filter(x => g.l.indexOf(x.id) >= 0).reduce((a, x) => a + x.v, 0), m: u.m || pad[g.id].m, n: u.n || pad[g.id].n, k }; });
  let ult = emb; itens.forEach(i => { const f = somaMes(i.m, i.n - 1); if (f > ult) ult = f; });
  const meses = []; for (let m = mesHoje; m <= ult; m = somaMes(m, 1)) meses.push(m);
  const linhas = meses.map(m => { const o = { m, p: {}, tot: 0 }; itens.forEach(i => { const j = difMes(i.m, m), x = j >= 0 && j < i.n ? i.v / i.n : 0; o.p[i.g.id] = x; o.tot += x; }); return o; });
  let ac = 0, sal = +G.guardado || 0, prec = 0; linhas.forEach((o, i) => { ac += o.tot; sal += (+G.mensal || 0) - o.tot; o.saldo = sal; prec = Math.max(prec, (ac - (+G.guardado || 0)) / (i + 1)); });
  return { c, itens, linhas, precisa: Math.max(0, prec), total: c.total };
}
function barrasEmpilhadas(lin) {
  const cel = estreito(), W = cel ? 360 : 760, H = cel ? 230 : 250, L = cel ? 46 : 52, B = 30, T = 22, passo = cel ? Math.ceil(lin.length / 7) : lin.length <= 16 ? 1 : 2, mx = Math.max(...lin.map(o => o.tot), 1), pw = (W - L - 8) / lin.length, bw = Math.min(38, pw * .72), Y = v => T + (1 - v / mx) * (H - T - B);
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Pagamentos por mês" style="width:100%;height:auto;display:block">';
  [0, .5, 1].forEach(k => { const y = Y(mx * k).toFixed(1); s += '<line class="gr" x1="' + L + '" x2="' + W + '" y1="' + y + '" y2="' + y + '"/><text class="tx" x="' + (L - 6) + '" y="' + (+y + 4) + '" text-anchor="end">' + (k ? num(mx * k / 1000, 1) + ' mil' : '0') + '</text>'; });
  lin.forEach((o, i) => {
    const x = L + pw * i + (pw - bw) / 2; let y0 = H - B;
    GP.forEach(g => { const v = o.p[g.id]; if (!v) return; const h = Math.max(0, (v / mx) * (H - T - B) - 2); y0 -= (v / mx) * (H - T - B); s += '<rect x="' + x.toFixed(1) + '" y="' + (y0 + 1).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3" style="fill:' + g.cor + '"><title>' + nomeMes(o.m) + ' · ' + esc(g.nome) + ': ' + R(v) + '</title></rect>'; });
    if (o.tot && (o.tot >= mx * .999 || (!cel && lin.length <= 14))) s += '<text class="tv" x="' + (x + bw / 2).toFixed(1) + '" y="' + (Y(o.tot) - 6).toFixed(1) + '" text-anchor="middle" style="font-size:11px">' + num(o.tot / 1000, 1) + ' mil</text>';
    if (i % passo === 0) s += '<text class="tx" x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 9) + '" text-anchor="middle">' + nomeMes(o.m) + '</text>';
  });
  return s + '</svg>';
}
function renderPagamentos() {
  const el = $('#aba-pagamentos'), op = opcao(S.opcao); if (!op) return;
  const p = planoPagar(op), pior = p.linhas.slice().sort((a, b) => b.tot - a.tot)[0], neg = p.linhas.filter(o => o.saldo < -1), fim = p.linhas.find(o => o.m === isoMes(op.embarque)) || p.linhas[p.linhas.length - 1];
  let s = blocoOpcoes('pagamentos');
  s += '<div class="card"><h2>💰 Plano de pagamento</h2><p class="dica-txt">Usa o total da sua simulação (' + R(p.total) + ', ' + esc(op.curto) + (S.quem === 'casal' ? ', só o casal' : '') + '). Mude o mês e as parcelas de cada conta: o gráfico e a meta mensal acompanham.</p>';
  s += '<div class="linhaf"><label>Já guardamos (R$)<input type="number" id="inGuard" min="0" step="100" value="' + Math.round(+G.guardado || 0) + '"></label><label>Guardamos por mês (R$' + (D.guardarMes ? '; a planilha sugere ' + num(D.guardarMes) : '') + ')<input type="number" id="inMensal" min="0" step="50" value="' + Math.round(+G.mensal || 0) + '"></label></div>';
  s += '<div class="kpis"><div class="kpi"><small>Para fechar no azul, guardar por mês</small><b>' + R(p.precisa) + '</b></div><div class="kpi"><small>Mês mais pesado</small><b>' + nomeMes(pior.m) + ' · ' + R(pior.tot) + '</b></div><div class="kpi"><small>Saldo no mês do embarque</small><b class="' + (fim.saldo < 0 ? 'sobe' : 'desce') + '">' + Rn(fim.saldo) + '</b></div></div>';
  s += neg.length ? '<div class="aviso atencao mt">⚠️ Com ' + R(+G.mensal || 0) + ' por mês, o dinheiro acaba em <b>' + nomeMes(neg[0].m) + '</b> (faltam ' + R(-neg[0].saldo) + '). Aumente a poupança para cerca de ' + R(p.precisa) + ', dilua as parcelas ou veja o que cortar no Simulador.</div>' : '<div class="aviso mt">✅ Com esse ritmo, dá para pagar tudo sem ficar no vermelho.</div>';
  s += '<div class="legenda mt">' + p.itens.map(i => '<span><i style="background:' + i.g.cor + '"></i>' + esc(i.g.nome) + ' <b>' + R(i.v) + '</b></span>').join('') + '</div>' + barrasEmpilhadas(p.linhas);
  s += '<details><summary>Ver mês a mês</summary><div class="rolar"><table><tr><th>Mês</th>' + GP.map(g => '<th class="num">' + esc(g.nome) + '</th>').join('') + '<th class="num">Total</th><th class="num">Saldo</th></tr>' + p.linhas.map(o => '<tr><td>' + nomeMes(o.m) + '</td>' + GP.map(g => '<td class="num">' + (o.p[g.id] ? num(o.p[g.id]) : '—') + '</td>').join('') + '<td class="num"><b>' + num(o.tot) + '</b></td><td class="num ' + (o.saldo < 0 ? 'sobe' : '') + '">' + (o.saldo < 0 ? '−' : '') + num(Math.abs(o.saldo)) + '</td></tr>').join('') + '</table></div></details>';
  s += '<h3 class="mt">Quando e em quantas vezes</h3>' + p.itens.map(i => '<div class="pg"><div><b>' + esc(i.g.nome) + '</b><div class="nota">' + R(i.v) + (i.n > 1 ? ' em ' + i.n + 'x de ' + R(i.v / i.n) : ' à vista') + '</div></div><select data-pm="' + esc(i.k) + '" aria-label="Primeiro pagamento">' + Array.from({ length: 24 }, (_, j) => somaMes(mesHoje, j)).map(m => '<option value="' + m + '"' + (m === i.m ? ' selected' : '') + '>' + (m === mesHoje ? 'agora' : 'a partir de ' + nomeMes(m)) + '</option>').join('') + '</select><div class="parc">' + [1, 3, 6, 10, 12].map(n => '<button type="button" data-pn="' + esc(i.k) + '" data-n="' + n + '" class="' + (i.n === n ? 'ativo' : '') + '">' + (n === 1 ? 'à vista' : n + 'x') + '</button>').join('') + (([1, 3, 6, 10, 12].indexOf(i.n) < 0) ? '<button type="button" class="ativo" disabled>' + i.n + ' partes</button>' : '') + '</div></div>').join('');
  s += '<p class="nota">O cruzeiro em 10x precisa terminar até 31 dias antes do embarque (por isso começa em ' + nomeMes(p.itens[0].m) + '). As passagens parceladas podem continuar depois da viagem. "Euros para gastar" vem dividido em partes iguais até a viagem.</p></div>';
  // cofre de euros
  const e = euros(op), falta = Math.max(0, e.precisa - e.tem);
  s += '<div class="card mt" id="cofre"><h2>💶 Cofre de euros</h2><p class="dica-txt">Anote cada compra de euro. O painel calcula o preço médio de vocês e quanto falta.</p>';
  s += '<div class="progresso azul"><i style="width:' + Math.min(100, e.precisa ? e.tem / e.precisa * 100 : 0) + '%"></i></div><div class="kpis"><div class="kpi"><small>Vocês têm</small><b>€ ' + num(e.tem) + '</b></div><div class="kpi"><small>A viagem precisa de</small><b>€ ' + num(e.precisa) + '</b></div><div class="kpi"><small>Preço médio de vocês</small><b>' + (e.tem ? R(e.pago / e.tem, 3) : '—') + '</b></div><div class="kpi"><small>Hoje sairia por (' + esc(forma(S.forma).nome.split(' (')[0].split(' / ')[0].toLowerCase()) + ')</small><b>' + R(e.hoje, 3) + '</b></div></div>';
  if (falta > 0) { const mm = Math.max(1, difMes(mesHoje, isoMes(op.embarque))); s += '<p class="linha">Faltam <b>€ ' + num(falta) + '</b> (' + R(falta * e.hoje) + ' hoje). Dividido em partes iguais até a viagem: <b>€ ' + num(falta / mm) + ' por mês</b> (' + R(falta / mm * e.hoje) + ').</p>'; }
  s += '<div class="linhaf mt"><label>Data<input type="date" id="cD" value="' + hojeISO + '"></label><label>Euros (€)<input type="number" id="cE" min="0" step="10"></label><label>Total pago (R$)<input type="number" id="cR" min="0" step="10"></label><label>Onde<input type="text" id="cO" placeholder="Wise, Nomad, casa de câmbio..." style="width:200px"></label><button type="button" class="btn" id="cAdd">Adicionar compra</button></div>';
  if (G.compras.length) s += '<div class="rolar mt"><table><tr><th>Data</th><th class="num">Euros</th><th class="num">Pago</th><th class="num">Preço por euro</th><th>Onde</th><th></th></tr>' + G.compras.map((x, i) => '<tr><td>' + dt(x.d) + '</td><td class="num">€ ' + num(x.e, 2) + '</td><td class="num">' + R(x.r, 2) + '</td><td class="num">' + R(x.r / x.e, 3) + '</td><td>' + esc(x.o) + '</td><td><button type="button" class="btn sec peq" data-delc="' + i + '">apagar</button></td></tr>').join('') + '</table></div>';
  s += '<h3 class="mt">Quanto custam € 1.000 em cada forma, hoje</h3><div class="rolar"><table><tr><th>Forma</th><th class="num">€ 1.000 custam</th><th class="num">Diferença</th></tr>' + (() => { const l = D.formas.map(f => ({ f, v: calculaTaxa(f) * 1000 })).sort((a, b) => a.v - b.v); return l.map((x, i) => '<tr><td>' + esc(x.f.nome) + '</td><td class="num"><b>' + R(x.v) + '</b></td><td class="num">' + (i ? Rs(x.v - l[0].v) : 'mais barata') + '</td></tr>').join(''); })() + '</table></div><p class="nota">Com IOF e spread estimado de cada forma. Informação de preço, não é conselho de investimento.</p></div>';
  el.innerHTML = s;
  ligarOpcoes(el); ativarGraficos(el);
  const troca = (id, f) => { const i = $('#' + id, el); if (i) i.addEventListener('change', () => { f(Math.max(0, parseFloat(i.value) || 0)); salvarG(); renderAba('pagamentos'); }); };
  troca('inGuard', v => { G.guardado = v; }); troca('inMensal', v => { G.mensal = v; });
  $$('[data-pm]', el).forEach(x => x.addEventListener('change', () => { G.pagar[x.dataset.pm] = Object.assign({}, G.pagar[x.dataset.pm], { m: x.value }); salvarG(); renderAba('pagamentos'); }));
  $$('[data-pn]', el).forEach(b => b.addEventListener('click', () => { G.pagar[b.dataset.pn] = Object.assign({}, G.pagar[b.dataset.pn], { n: +b.dataset.n }); salvarG(); renderAba('pagamentos'); }));
  $('#cAdd', el).addEventListener('click', () => { const ev = parseFloat($('#cE', el).value), rv = parseFloat($('#cR', el).value), dv = $('#cD', el).value || hojeISO; if (!(ev > 0 && rv > 0)) { avisar('Preencha os euros e o total pago em reais.'); return; } G.compras.push({ d: dv, e: ev, r: rv, o: $('#cO', el).value.trim() }); G.compras.sort((a, b) => a.d < b.d ? -1 : 1); salvarG(); renderAba('pagamentos'); irAte('cofre'); });
  $$('[data-delc]', el).forEach(b => b.addEventListener('click', () => { const i = +b.dataset.delc; perguntar('Apagar esta compra de euros?', 'Apagar', () => { G.compras.splice(i, 1); salvarG(); renderAba('pagamentos'); irAte('cofre'); }); }));
}
function calculaTaxa(f) { const x = D.cambio.EUR || {}, com = x.comercial || D.cambioPlanilha, t = f.taxa === 'turismo' && x.turismo ? x.turismo : com; return t * (1 + f.spread / 100) * (1 + f.iof / 100); }
function euros(op) {
  const c = calcula(op, S), precisa = c.linhas.filter(l => l.eur).reduce((a, l) => a + l.v, 0) / c.taxa;
  return { precisa, tem: G.compras.reduce((a, x) => a + (+x.e || 0), 0), pago: G.compras.reduce((a, x) => a + (+x.r || 0), 0), hoje: calculaTaxa(forma(S.forma)) };
}

// ---------------------------------------------------------------- preparar: tarefas, documentos, cotações
const DOCS = ['Passaporte', 'CPF em dia', 'Título em dia', 'ETIAS', 'Seguro', 'Mala'];
const EST = ['a fazer', 'em andamento', '✓ pronto', 'não precisa'];
const nomeV = i => G.nomes[i] || (D.viajantes || [])[i] || 'Viajante ' + (i + 1);
function renderPreparar() {
  const el = $('#aba-preparar'), op = opcao(S.opcao); if (!op) return;
  const tar = D.tarefas || [], feitas = tar.filter(t => G.tarefas[t.id]).length, grupos = []; tar.forEach(t => { if (grupos.indexOf(t.grupo) < 0) grupos.push(t.grupo); });
  let s = '<div class="card"><h2>✅ Lista da viagem</h2><div class="progresso"><i style="width:' + (tar.length ? feitas / tar.length * 100 : 0) + '%"></i></div><p class="dica-txt">' + feitas + ' de ' + tar.length + ' prontas. ' + (NO_PC ? 'Para lembrar no celular, abra o arquivo <a href="' + esc(D.ics || '') + '">' + esc(D.ics || '') + '</a> (fica na pasta do monitor) e adicione ao Google Agenda ou ao Outlook: cada prazo avisa 7 dias e 1 dia antes. O Windows também lembra 30, 7 e 1 dia antes.' : 'Toque em 📅 para pôr o prazo no Google Agenda.') + '</p>';
  s += grupos.map(g => '<h3 class="mt">' + esc(g) + '</h3>' + tar.filter(t => t.grupo === g).map(t => linhaTarefa(t, op)).join('')).join('') + '</div>';
  // documentos por pessoa
  const nP = (D.viajantes || []).length || 5; let prontos = 0; const totD = nP * DOCS.length;
  for (let i = 0; i < nP; i++) DOCS.forEach((d, j) => { if ((G.docs[i + ':' + j] || 0) >= 2) prontos++; });
  s += '<div class="card mt"><h2>🛂 Documentos por pessoa</h2><div class="progresso"><i style="width:' + prontos / totD * 100 + '%"></i></div><p class="dica-txt">Clique no botão para mudar a situação. Clique no nome para trocar.</p><div class="rolar"><table class="docs"><tr><th>Quem</th>' + DOCS.map(d => '<th>' + esc(d) + '</th>').join('') + '</tr>' +
    Array.from({ length: nP }, (_, i) => '<tr><td><input type="text" data-nome="' + i + '" value="' + esc(nomeV(i)) + '" aria-label="nome"></td>' + DOCS.map((d, j) => { const e = G.docs[i + ':' + j] || 0; return '<td><button type="button" class="est e' + e + '" data-doc="' + i + ':' + j + '">' + EST[e] + '</button></td>'; }).join('') + '</tr>').join('') + '</table></div></div>';
  // cotações
  const comp = G.cotacoes.map((q, i) => { const o = D.opcoes.find(x => x.id === q.op) || op, f = 4 + (+q.t3 || 0), tot = (+q.tar || 0) * f + (+q.tax || 0) * 5 + (+q.srv || 0) * 5; return { q, i, o, f, tot }; }).sort((a, b) => a.tot - b.tot);
  s += '<div class="card mt"><h2>📝 Cotações das agências</h2><p class="dica-txt">Anote o que cada agência passar, sempre por pessoa. O painel coloca tudo na mesma base (' + D.pessoas + ' pessoas, nas cabines da planilha) e mostra a mais barata.</p>';
  s += '<div class="linhaf"><label>Agência<input type="text" id="qA" placeholder="CVC, Clube..." style="width:150px"></label><label>Saída<select id="qO">' + D.opcoes.map(o => '<option value="' + esc(o.id) + '"' + (o.id === op.id ? ' selected' : '') + '>' + esc(o.nome) + '</option>').join('') + '</select></label><label>Tarifa (R$)<input type="number" id="qT" min="0" step="1" style="width:120px"></label><label>Taxas (R$)<input type="number" id="qX" min="0" step="1" value="0" style="width:110px"></label><label>Serviço (R$)<input type="number" id="qS" min="0" step="1" value="0" style="width:110px"></label><label>3º hóspede paga<select id="q3"><option value="0.65">65% da tarifa</option><option value="0">nada (promoção)</option><option value="1">tarifa cheia</option></select></label><label>Parcelas<input type="number" id="qP" min="1" max="24" value="10" style="width:80px"></label><button type="button" class="btn" id="qAdd">Adicionar</button></div>';
  if (comp.length) s += '<div class="rolar mt"><table><tr><th>Agência</th><th>Saída</th><th class="num">Tarifa + taxas + serviço</th><th class="num">Grupo (5)</th><th class="num">Parcela</th><th class="num">Contra a planilha</th><th></th></tr>' + comp.map((x, n) => { const pl = x.o.linhas.filter(l => l.id === 'tarifa' || l.id === 'taxas').reduce((a, l) => a + l.planilha, 0), d = x.tot - pl; return '<tr><td><b>' + esc(x.q.ag) + '</b>' + (n === 0 && comp.length > 1 ? '<span class="selo vivo">mais barata</span>' : '') + '</td><td>' + esc(x.o.curto) + '</td><td class="num">' + num(x.q.tar) + ' + ' + num(x.q.tax) + ' + ' + num(x.q.srv) + '</td><td class="num"><b>' + R(x.tot) + '</b></td><td class="num">' + x.q.par + 'x ' + R(x.tot / Math.max(1, x.q.par)) + '</td><td class="num ' + (d <= 0 ? 'desce' : 'sobe') + '">' + Rs(d) + '</td><td><button type="button" class="btn sec peq" data-delq="' + x.i + '">apagar</button></td></tr>'; }).join('') + '</table></div>';
  s += '<h3 class="mt">Mensagem pronta para a agência</h3><textarea id="msgT">' + esc(textoMensagem(op)) + '</textarea><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button type="button" class="btn" id="msgC">📋 Copiar</button><a class="btn sec" id="msgW" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(textoMensagem(op)) + '">Abrir no WhatsApp ↗</a></div><p class="nota">O WhatsApp abre com o texto pronto para você escolher o contato e enviar. O monitor não envia nada sozinho.</p></div>';
  el.innerHTML = s; ligarComuns(el, op);
  $$('[data-nome]', el).forEach(i => i.addEventListener('change', () => { G.nomes[i.dataset.nome] = i.value.trim(); salvarG(); }));
  $$('[data-doc]', el).forEach(b => b.addEventListener('click', () => { const k = b.dataset.doc; G.docs[k] = ((G.docs[k] || 0) + 1) % 4; salvarG(); renderAba('preparar'); }));
  $('#qAdd', el).addEventListener('click', () => { const ag = $('#qA', el).value.trim(), tv = parseFloat($('#qT', el).value); if (!ag || !(tv > 0)) { avisar('Preencha a agência e a tarifa por pessoa.'); return; } G.cotacoes.push({ ag, op: $('#qO', el).value, tar: tv, tax: parseFloat($('#qX', el).value) || 0, srv: parseFloat($('#qS', el).value) || 0, t3: $('#q3', el).value, par: Math.max(1, parseInt($('#qP', el).value, 10) || 1) }); salvarG(); renderAba('preparar'); });
  $$('[data-delq]', el).forEach(b => b.addEventListener('click', () => { const i = +b.dataset.delq; perguntar('Apagar esta cotação?', 'Apagar', () => { G.cotacoes.splice(i, 1); salvarG(); renderAba('preparar'); }); }));
  const ta = $('#msgT', el); $('#msgC', el).addEventListener('click', ev => copiar(ta.value, ev.currentTarget)); ta.addEventListener('input', () => { $('#msgW', el).href = 'https://wa.me/?text=' + encodeURIComponent(ta.value); });
}

// ---------------------------------------------------------------- roteiro: mapa, dias, horários, dinheiro por porto, mala
const COSTA = { // contorno simplificado do Mediterrâneo ocidental [lon, lat]
  iberia: [[-2.6, 46], [-2.6, 36.7], [-2.2, 36.75], [-1.6, 37.2], [-.8, 37.6], [-.65, 38.0], [-.45, 38.35], [.2, 38.75], [-.05, 39.1], [-.3, 39.5], [.0, 39.95], [.5, 40.5], [.85, 40.72], [1.25, 41.08], [2.18, 41.38], [3.15, 41.9], [3.25, 42.35], [3.1, 42.6], [3.05, 43.0], [3.6, 43.35], [4.2, 43.45], [4.85, 43.37], [5.35, 43.27], [5.95, 43.08], [6.65, 43.2], [7.3, 43.7], [8.0, 43.95], [8.48, 44.3], [8.93, 44.42], [9.8, 44.08], [10.3, 43.55], [10.55, 42.93], [11.1, 42.4], [11.8, 42.08], [12.3, 41.7], [13.0, 41.25], [13.6, 41.22], [14.1, 40.82], [14.45, 40.62], [14.9, 40.6], [15.3, 40.05], [15.75, 39.95], [16.1, 39.2], [16.2, 38.75], [15.85, 38.6], [15.65, 38.2], [16.05, 37.95], [16.55, 38.35], [17.15, 38.95], [17.05, 39.45], [16.6, 39.75], [16.95, 40.45], [17.95, 40.0], [18.45, 39.85], [18.45, 40.3], [17.5, 40.85], [16.0, 41.55], [16.1, 41.95], [15.2, 41.95], [14.2, 42.55], [13.6, 43.5], [12.6, 44.05], [12.3, 44.9], [12.6, 45.5], [13.7, 45.6], [13.7, 46]],
  corsega: [[8.75, 41.55], [8.6, 42.2], [8.75, 42.55], [9.3, 42.68], [9.4, 43.0], [9.5, 42.6], [9.55, 42.1], [9.25, 41.4]],
  sardenha: [[8.2, 40.6], [8.2, 40.95], [9.15, 41.25], [9.65, 40.85], [9.75, 40.1], [9.55, 39.15], [9.0, 38.98], [8.6, 38.88], [8.4, 39.1], [8.5, 39.8]],
  sicilia: [[12.45, 37.8], [12.5, 38.05], [13.36, 38.15], [14.2, 38.03], [15.55, 38.25], [15.2, 37.55], [15.3, 37.0], [15.05, 36.68], [14.3, 37.0], [13.4, 37.25]],
  maiorca: [[2.4, 39.55], [2.75, 39.85], [3.2, 39.95], [3.45, 39.7], [3.1, 39.3], [2.7, 39.45]],
  menorca: [[3.8, 40.05], [4.3, 39.95], [4.2, 39.83], [3.85, 39.92]],
  ibiza: [[1.2, 38.9], [1.35, 39.1], [1.6, 39.02], [1.45, 38.85]],
  malta: [[14.2, 36.02], [14.45, 35.95], [14.55, 35.85], [14.35, 35.83]],
  africa: [[-2.6, 35.1], [-1.2, 35.75], [.1, 35.95], [1.6, 36.5], [3.1, 36.8], [5.2, 36.75], [7.3, 37.0], [8.7, 36.95], [9.9, 37.3], [10.9, 37.0], [10.5, 36.4], [10.6, 35.7], [10.9, 35.3], [10.7, 34.7], [-2.6, 34.7]] };
const PORTO = { barcelona: [2.18, 41.35, 'Barcelona', 'e'], palma: [2.65, 39.52, 'Palma', 's'], palermo: [13.36, 38.17, 'Palermo', 'n'], roma: [11.75, 42.05, 'Roma', 'd'], savona: [8.48, 44.26, 'Savona', 'e'], marselha: [5.37, 43.22, 'Marselha', 'n'], genova: [8.93, 44.36, 'Gênova', 'd'], napoles: [14.2, 40.78, 'Nápoles', 'd'], valletta: [14.52, 35.9, 'Valletta', 'd'] };
const ROTAS = {
  toscana: { portos: ['barcelona', 'palma', 'palermo', 'roma', 'savona', 'marselha'], dias: [1, 2, 4, 5, 6, 7], t: [[2.18, 41.35], [2.3, 40.4], [2.65, 39.52], [2.9, 38.9], [6.5, 38.5], [9.2, 38.4], [11.6, 38.45], [13.36, 38.25], [12.9, 39.6], [12.2, 41.2], [11.75, 42.05], [10.6, 42.35], [9.9, 43.2], [9.1, 43.9], [8.48, 44.26], [7.6, 43.45], [6.4, 42.85], [5.37, 43.22], [4.2, 42.3], [2.18, 41.35]] },
  seashore: { portos: ['barcelona', 'marselha', 'genova', 'napoles', 'palermo', 'valletta'], dias: [1, 2, 3, 4, 5, 6], t: [[2.18, 41.35], [3.8, 42.3], [5.37, 43.22], [6.6, 42.85], [7.8, 43.6], [8.93, 44.36], [9.75, 43.5], [10.0, 42.6], [11.3, 41.5], [13.2, 40.7], [14.2, 40.78], [14.1, 39.7], [13.36, 38.25], [12.2, 38.3], [11.9, 37.3], [13.0, 36.5], [14.52, 35.9], [12.3, 36.6], [10.9, 37.7], [8.3, 38.5], [5.6, 38.7], [3.6, 40.3], [2.18, 41.35]] } };
function mapaRota(op) {
  const rt = ROTAS[op.navio]; if (!rt) return '';
  const fz = estreito() ? 1.8 : 1, W = 760, kx = W / 20.6, ky = kx * 1.32, X = l => (l + 2.4) * kx, Y = a => (45.8 - a) * ky, H = Math.round((45.8 - 35.2) * ky);
  const pg = a => a.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ');
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Mapa da rota: ' + esc(rt.portos.map(p => PORTO[p][2]).join(', ')) + '">';
  Object.keys(COSTA).forEach(k => { s += '<polygon class="terra" points="' + pg(COSTA[k]) + '"/>'; });
  s += '<path class="rota" d="' + suave(rt.t.map(p => [X(p[0]), Y(p[1])])) + '"/>';
  rt.portos.forEach((p, i) => {
    const q = PORTO[p], x = X(q[0]), y = Y(q[1]), a = { e: [-16 * fz, 5 * fz, 'end'], d: [16 * fz, 5 * fz, 'start'], n: [0, -17 * fz, 'middle'], s: [0, 27 * fz, 'middle'] }[fz > 1 && p === 'marselha' ? 'e' : q[3]], tam = c => fz > 1 ? ' style="font-size:' + c * fz + 'px"' : '';
    s += '<circle class="portoP" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + 11 * fz + '"/><text class="portoD"' + tam(11) + ' x="' + x.toFixed(1) + '" y="' + (y + 4 * fz).toFixed(1) + '" text-anchor="middle">' + rt.dias[i] + '</text><text class="portoN"' + tam(13) + ' x="' + (x + a[0]).toFixed(1) + '" y="' + (y + a[1]).toFixed(1) + '" text-anchor="' + a[2] + '">' + esc(q[2]) + '</text>';
  });
  return '<div class="mapa">' + s + '</svg></div>';
}
function suave(p) { // curva suave passando pelos pontos (Catmull-Rom)
  let d = 'M' + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1);
  for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)], k = .16; d += 'C' + (b[0] + (c[0] - a[0]) * k).toFixed(1) + ' ' + (b[1] + (c[1] - a[1]) * k).toFixed(1) + ' ' + (c[0] - (e[0] - b[0]) * k).toFixed(1) + ' ' + (c[1] - (e[1] - b[1]) * k).toFixed(1) + ' ' + c[0].toFixed(1) + ' ' + c[1].toFixed(1); }
  return d;
}
function doMes(t, op) {
  const x = String(t || '').replace(/\s+/g, ' ').trim(), m = op.embarque.slice(5, 7); if (!/\bjan\b/i.test(x)) return x.replace(/ mar /, ' · mar ');
  const a = x.match(/\bjan\s+(.*?)\s+mar\s+(.*)$/i); return a ? (m === '01' ? a[1] : a[2]) : x;
}
const grausC = t => t.replace(/(\d+)\/(\d+) ?C?/g, '$1° / $2°').replace(/ ?C\b/g, '');
const ACENTO = {}; 'pe:pé ha:há ja:já so:só ate:até nao:não sao:são voces:vocês historico:histórico onibus:ônibus estacao:estação almoco:almoço almocam:almoçam almocar:almoçar cafe:café familia:família excursao:excursão horario:horário horarios:horários ultimo:último ultima:última unico:único unica:única tres:três terca:terça tercas:terças sabado:sábado servico:serviço ninguem:ninguém tambem:também saida:saída saidas:saídas portao:portão portugues:português propria:própria atencao:atenção antecedencia:antecedência bufe:bufê forum:fórum panteao:panteão aquario:aquário arqueologico:arqueológico palacio:palácio palacios:palácios genova:gênova napoles:nápoles america:américa agua:água manha:manhã mediterraneo:mediterrâneo maximo:máximo taxi:táxi identico:idêntico inevitavel:inevitável canhao:canhão comecando:começando comeca:começa orcamento:orçamento graca:graça joao:joão nivel:nível niveis:níveis mes:mês ai:aí poe:põe cha:chá basilica:basílica grao:grão opcao:opção minimo:mínimo hamburguer:hambúrguer preco:preço precos:preços epoca:época proximo:próximo'.split(' ').forEach(p => { const x = p.split(':'); ACENTO[x[0]] = x[1]; });
// a planilha foi escrita sem acentos: aqui eles voltam (sem mexer no Excel)
function acento(x) {
  return String(x || '').replace(/[A-Za-zÀ-ú]+/g, w => { const a = ACENTO[w.toLowerCase()]; if (!a) return w; return w === w.toUpperCase() && w.length > 1 ? a.toUpperCase() : w[0] === w[0].toUpperCase() ? a[0].toUpperCase() + a.slice(1) : a; })
    .replace(/(^|[.!?:;—]\s*)E (?=(?:o|a|os|as|de) (?:dia|melhor|sa[ií]da|porto|ponto|únic|mais))/gi, '$1É ').replace(/\b(não) e\b/gi, (x, a) => a + (x.slice(-1) === 'E' ? ' É' : ' é')).replace(/\bas (?=\d{1,2}h|ter[cç]as|segundas|quartas|quintas|sextas)/g, 'às ').replace(/\bAS (?=\d{1,2}h|TER[CÇ]AS|SEGUNDAS)/g, 'ÀS ').replace(/\besta (?=abert|fechad|inclu)/g, 'está ').replace(/\bla dentro\b/g, 'lá dentro').replace(/\bda para\b/g, 'dá para').replace(/\bDA PARA\b/g, 'DÁ PARA');
}
function lerDia(d, op) {
  const m = String(d.titulo).replace(/\s+/g, ' ').match(/DIA\s*(\d+)\s*[—–-]\s*([a-zç]+)\s+(\d\d\/\d\d)(?:\s+ou\s+(\d\d\/\d\d))?\s+(.*)/i); if (!m) return null;
  const dm = (op.embarque.slice(5, 7) !== '01' && m[4]) ? m[4] : m[3], iso = op.embarque.slice(0, 4) + '-' + dm.slice(3) + '-' + dm.slice(0, 2);
  return { n: +m[1], sem: m[2], dm, iso, porto: acento(m[5].trim()), util: acento(d.util), fazer: acento(d.fazer), horario: d.horario, temp: grausC(doMes(d.temp, op)), escurece: doMes(d.escurece, op), cuidar: acento(d.cuidar) };
}
const capit = t => String(t).toLowerCase().replace(/(^|[\s(])([a-zà-ú])/g, (x, a, b) => a + b.toUpperCase()).replace(/ (E|De|Da|Do|Das|Dos|Em|No|Na|A|O) (?=\S)/g, m => m.toLowerCase());
function diasRoteiro(op) {
  const rt = (D.roteiros || {})[op.navio]; if (!rt) return [];
  const l = rt.dias.map(d => lerDia(d, op)).filter(Boolean), extra = [];
  if (op.vooIda) {
    const ch = somaDias(op.vooIda, 1), lv = somaDias(op.vooIda, 2);
    extra.push({ n: '✈', iso: op.vooIda, sem: diaSem(op.vooIda), porto: 'Voo São Paulo → Barcelona', fazer: 'Voo noturno. Chegar ao aeroporto 3 horas antes, com passaporte, ETIAS e seguro em mãos. Dormir no voo ajuda com o fuso (Barcelona fica 4 horas à frente no inverno, 5 no verão).', voo: 1 });
    extra.push({ n: '🏨', iso: ch, sem: diaSem(ch), porto: 'Chegada em Barcelona', fazer: 'Aerobús ou metrô até o centro, check-in no hotel e um passeio leve: Rambla, Mercado da Boqueria e Bairro Gótico.', cuidar: 'Dia de fuso: nada com hora marcada. Se o voo atrasar, ainda sobra um dia antes do navio.' });
    if (lv < op.embarque) extra.push({ n: '🏛️', iso: lv, sem: diaSem(lv), porto: 'Dia livre em Barcelona', fazer: 'Sagrada Família (ingresso com hora marcada), Parque Güell ou a praia da Barceloneta. À noite, malas prontas para o embarque.', cuidar: diaSem(lv) === 'dom' ? 'É domingo: muitas lojas fecham. Comprem o que faltar no sábado.' : '' });
  }
  const ult = l.length ? l[l.length - 1].iso : op.embarque;
  return extra.concat(l).concat(op.vooVolta && op.vooVolta > ult ? [{ n: '✈', iso: op.vooVolta, sem: diaSem(op.vooVolta), porto: 'Voo Barcelona → São Paulo', fazer: 'Chegar ao aeroporto 3 horas antes.', voo: 1 }] : []);
}
// na versão para a família, tira os preços do texto sem estragar a frase
function semPreco(x) {
  return String(x || '').replace(/\bcom\s+\d+(?:,\d+)?\s*euros?\s+de\b/gi, 'com').replace(/,?\s*(?:(?:por|de|cerca de|sai|custa|em torno de)\s+)*(?:\d+(?:,\d+)?\s*(?:a|-|–)\s*)?\d+(?:,\d+)?\s*euros?(?:\s+(?:o trecho|cada|mais barato[^.;,)]*))?/gi, '').replace(/:\s*\./g, '.')
    .replace(/\(\s*[;,.]?\s*\)/g, '').replace(/\(\s*[;,]\s*/g, '(').replace(/\s+([.,;:)])/g, '$1').replace(/ {2,}/g, ' ');
}
function diaHTML(d, op, fam) {
  if (fam) d = Object.assign({}, d, { fazer: semPreco(d.fazer), cuidar: semPreco(d.cuidar) });
  const mar = /MAR\b/i.test(d.porto) && /DIA/i.test(d.porto), hoje = d.iso === hojeISO, k = op.id + ':' + d.iso;
  const tags = []; if (d.horario && !/Nenhum/i.test(d.horario)) String(d.horario).split(/\n| (?=Todos)/).forEach(x => { if (x.trim()) tags.push('🕗 ' + x.trim()); });
  if (d.util && d.util !== '—' && d.util !== '0h') tags.push('⏱️ ' + String(d.util).replace(/\n/g, ' · ') + ' em terra'); if (d.temp && d.temp !== '—') tags.push('🌡️ ' + d.temp); if (d.escurece && d.escurece !== '—') tags.push('🌙 escurece ' + d.escurece);
  return '<div class="dia' + (mar ? ' mar' : '') + (hoje ? ' hoje' : '') + '"><div class="n"><small>' + (typeof d.n === 'number' ? 'dia' : '&nbsp;') + '</small><b>' + d.n + '</b><small>' + d.sem + ' ' + dtc(d.iso) + '</small></div><div><h4>' + esc(typeof d.n === 'number' ? capit(d.porto) : d.porto) + '</h4>' + (tags.length ? '<div class="tags">' + tags.map(t => '<span>' + esc(t) + '</span>').join('') + '</div>' : '') + '<div>' + esc(d.fazer || '').replace(/\n/g, '<br>') + '</div>' + (d.cuidar ? '<div class="cuidar">⚠️ ' + esc(d.cuidar) + '</div>' : '') +
    (fam ? '' : '<textarea class="nota-dia mt" data-notad="' + esc(k) + '" placeholder="Anotações deste dia (reservas, ideias, endereços)...">' + esc(G.notas[k] || '') + '</textarea>') + '</div></div>';
}
const MALA = [
  { g: 'Documentos', i: ['Passaporte (e foto dele no celular)', 'ETIAS aprovado (impresso ou no celular)', 'Apólice do seguro viagem', 'Bilhetes do cruzeiro e etiquetas de mala', 'Passagens, reserva do hotel e dos passeios', 'Cartão pré-pago em euro e um cartão reserva', 'Um pouco de euro em espécie', 'Receitas dos remédios'] },
  { g: 'Roupa', frio: ['Casaco corta-vento e impermeável (venta no convés)', '2 blusas de frio', 'Segunda pele ou camiseta térmica', '3 calças', 'Cachecol e gorro', 'Tênis confortável e um sapato extra'], ameno: ['Jaqueta leve para o convés à noite', 'Roupa leve para 7 dias', 'Boné ou chapéu e óculos de sol', 'Tênis confortável e sandália'], i: ['Roupa íntima para 8 dias (dá para lavar no navio)', '1 ou 2 roupas arrumadas (noite de gala)', 'Pijama'] },
  { g: 'No navio', i: ['Roupa de banho (piscina aquecida e spa)', 'Remédio para enjoo', 'Bolsa pequena para os passeios', 'Garrafinha de água', 'Cadeado para a mala'] },
  { g: 'Eletrônicos e saúde', i: ['Carregador e cabo', 'Adaptador de tomada europeia (tipo C/F)', 'Bateria externa (na bagagem de mão)', 'Fones de ouvido', 'Remédios de uso contínuo na mala de mão', 'Protetor solar e hidratante', 'Kit de curativos'] }];
function listaMala(op) { const frio = ['11', '12', '01', '02', '03'].indexOf(op.embarque.slice(5, 7)) >= 0; return MALA.map(m => ({ g: m.g, i: (frio ? m.frio || [] : m.ameno || []).concat(m.i) })); }
function renderRoteiro() {
  const el = $('#aba-roteiro'), op = opcao(S.opcao); if (!op) return;
  const rt = (D.roteiros || {})[op.navio], ds = diasRoteiro(op);
  let s = blocoOpcoes('roteiro');
  if (!rt || !ds.length) { el.innerHTML = s + '<p class="vazio">O roteiro deste navio ainda não foi lido da planilha.</p>'; ligarOpcoes(el); return; }
  s += '<div class="card"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><h2>🧭 ' + esc(op.nome) + '</h2><button type="button" class="btn sec peq" id="bFam">🖨️ Versão para a família (sem preços)</button></div><p class="dica-txt">De ' + dt(ds[0].iso) + ' a ' + dt(ds[ds.length - 1].iso) + '. Horários, clima e dicas vêm da planilha.</p>' + mapaRota(op) + '</div>';
  s += '<div class="card mt"><h2>📆 Dia a dia</h2>' + ds.map(d => diaHTML(d, op)).join('') + '</div>';
  if (rt.horas && rt.horas.length) s += '<h2 class="sec">⏰ Os dias que exigem relógio</h2><div class="grade g2">' + rt.horas.map(h => '<div class="card"><h3>' + esc(capit(acento(String(h.titulo).split(' (')[0]))) + (String(h.titulo).indexOf('(') > 0 ? ' <span class="nota">(' + esc(acento(String(h.titulo).split('(')[1])) + '</span>' : '') + '</h3>' + h.itens.map(i => '<div class="hora"><b>' + esc(i.h) + '</b><div>' + esc(acento(i.t)) + '</div></div>').join('') + '</div>').join('') + '</div>';
  if (rt.portos && rt.portos.length) {
    const tx = calculaTaxa(forma(S.forma)), pes = S.quem === 'casal' ? 2 : D.pessoas, e2 = v => v == null ? '—' : '€ ' + num(v, 2);
    s += '<div class="card mt"><h2>💶 Quanto levar em cada porto</h2><p class="dica-txt">Por pessoa, no programa completo. Em reais, com o euro de hoje, IOF e spread.</p><div class="rolar"><table><tr><th>Porto</th><th class="num">Transporte</th><th>Como chegar</th><th class="num">Almoço barato</th><th class="num">Almoço sentado</th><th class="num">Entradas</th><th class="num">Por pessoa</th><th class="num">Grupo (' + pes + ')</th></tr>' +
      rt.portos.map(p => { const tt = /SOMA/i.test(p.porto); return '<tr class="' + (tt ? 'total' : '') + '"><td>' + esc(tt ? 'Total dos portos' : acento(p.porto)) + '</td><td class="num">' + e2(p.transp) + '</td><td class="nota">' + (tt ? '' : esc(acento(p.como))) + '</td><td class="num">' + e2(p.barato) + '</td><td class="num">' + e2(p.sentado) + '</td><td class="num">' + e2(p.entradas) + '</td><td class="num"><b>' + e2(p.soma) + '</b><div class="nota">' + (p.soma != null ? R(p.soma * tx) : '') + '</div></td><td class="num">' + (p.soma != null ? R(p.soma * tx * pes) : '—') + '</td></tr>'; }).join('') + '</table></div></div>';
  }
  const ml = listaMala(op), nI = ml.reduce((a, g) => a + g.i.length, 0), nF = ml.reduce((a, g) => a + g.i.filter(x => G.mala[x]).length, 0);
  s += '<div class="card mt" id="mala"><h2>🧳 Mala</h2><div class="progresso"><i style="width:' + nF / nI * 100 + '%"></i></div><p class="dica-txt">' + nF + ' de ' + nI + ' itens. A lista muda com a época (' + nomeMes(isoMes(op.embarque)) + ').</p>' + ml.map(g => '<h3 class="mt">' + esc(g.g) + '</h3><ul class="mala">' + g.i.map(x => '<li class="' + (G.mala[x] ? 'feito' : '') + '"><button type="button" class="caixa' + (G.mala[x] ? ' ok' : '') + '" data-mala="' + esc(x) + '" aria-label="marcar">' + (G.mala[x] ? '✓' : '') + '</button><span>' + esc(x) + '</span></li>').join('') + '</ul>').join('') + '</div>';
  el.innerHTML = s; ligarOpcoes(el);
  $$('[data-notad]', el).forEach(t => t.addEventListener('change', () => { if (t.value.trim()) G.notas[t.dataset.notad] = t.value; else delete G.notas[t.dataset.notad]; salvarG(); }));
  $$('[data-mala]', el).forEach(b => b.addEventListener('click', () => { const x = b.dataset.mala; if (G.mala[x]) delete G.mala[x]; else G.mala[x] = 1; salvarG(); renderAba('roteiro'); irAte('mala'); }));
  $('#bFam', el).addEventListener('click', () => abrirFamilia(op, ds));
}
function abrirFamilia(op, ds) {
  let f = $('#familia'); if (!f) { f = document.createElement('section'); f.id = 'familia'; document.querySelector('main').appendChild(f); }
  f.innerHTML = '<div class="card"><h2>🌊 Nossa viagem pelo Mediterrâneo</h2><p>' + esc(op.nome) + ', de ' + dt(ds[0].iso) + ' a ' + dt(ds[ds.length - 1].iso) + '.</p>' + mapaRota(op) + '</div><div class="card mt"><h2>Dia a dia</h2>' + ds.map(d => diaHTML(d, op, true)).join('') + '</div><div class="card mt"><h2>O que levar</h2>' + listaMala(op).map(g => '<h3>' + esc(g.g) + '</h3><ul class="mala">' + g.i.map(x => '<li>☐ ' + esc(x) + '</li>').join('') + '</ul>').join('') + '</div><p class="mt">' + (NO_CLAUDE ? '' : '<button type="button" class="btn" id="famP">🖨️ Imprimir ou salvar em PDF</button> ') + '<button type="button" class="btn sec" id="famV">Voltar ao painel</button></p>';
  document.body.classList.add('familia'); window.scrollTo(0, 0);
  if (!NO_CLAUDE) $('#famP', f).addEventListener('click', () => window.print());
  $('#famV', f).addEventListener('click', () => { document.body.classList.remove('familia'); window.scrollTo(0, 0); });
}

// ---------------------------------------------------------------- ajustes: tema, exportar, importar e guardar na conta
let BAIXAR = null;                                                                   // no claude.ai, quem salva arquivo é o aplicativo do Claude
let NUVEM = NO_CLAUDE ? 'abrindo' : '';                                             // abrindo | ok | falhou | fora
const textoNuvem = () => ({
  abrindo: '⏳ Abrindo o que está salvo na sua conta...',
  ok: '✅ Salvo na sua conta do Claude: aparece igual em qualquer aparelho em que você abrir esta página.',
  falhou: '⚠️ Sem resposta agora. O que você marcar fica neste aparelho e vai para a conta quando a conexão voltar.',
  fora: '⚠️ Aqui não dá para salvar na conta: o que você marcar fica só neste aparelho.' })[NUVEM] || '';
function blocoAjustes() {
  const app = (D.atalhos || []).find(a => /github\.io\/minha-viagem/.test(a.url));
  const b = (v, t) => '<button type="button" data-tema="' + v + '" class="' + ((G.tema || '') === v ? 'ativo' : '') + '">' + t + '</button>';
  const imp = '<label class="btn sec" style="cursor:pointer">⬆️ ' + (NO_SITE ? 'Abrir outro arquivo' : 'Importar') + '<input type="file" id="ajI" accept=".json,application/json,text/plain,application/octet-stream" class="so-leitor"></label>';
  let s = '<div class="card"><h2>⚙️ Ajustes</h2>';
  if (!NO_CLAUDE) s += '<div class="rotulo">Aparência</div><div class="chips">' + b('', NO_PC ? '🖥️ Igual ao Windows' : '📱 Igual ao aparelho') + b('claro', '☀️ Claro') + b('escuro', '🌙 Escuro') + '</div>';
  s += '<div class="rotulo mt">Seus dados (tarefas, documentos, cotações, euros, notas e simulação)</div>';
  if (NO_CLAUDE) return s + '<p class="dica-txt" id="ajN">' + textoNuvem() + '</p><p class="dica-txt">Para trazer o que você marcou no painel do PC: lá, Ajustes → Exportar; aqui, Importar. O arquivo que sai daqui abre no painel do PC e no app do celular, e mostra os valores a quem abrir.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" id="ajE"' + (BAIXAR ? '' : ' hidden') + '>⬇️ Exportar</button>' + imp + (app ? '<a class="btn sec" href="' + esc(app.url) + '" target="_blank" rel="noopener">📱 Abrir o app</a>' : '') + '</div></div>';
  if (NO_SITE) return s + '<p class="dica-txt">Ficam só neste aparelho, nunca no site. Se a planilha mudar, exporte de novo no PC e abra o arquivo aqui: o que você marcou continua.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" id="ajE">⬇️ Exportar cópia</button>' + imp + '<button type="button" class="btn sec" id="ajX">🗑️ Apagar deste aparelho</button></div></div>';
  return s + '<p class="dica-txt">Ficam só neste navegador. O arquivo exportado leva a viagem inteira: serve de cópia de segurança e para abrir no celular. Ele mostra os valores a quem abrir: apague do celular ou da conversa depois de usar.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" id="ajE">⬇️ Exportar (cópia e celular)</button>' + imp + '</div></div>';
}
function exportar() {
  const x = JSON.stringify({ tipo: 'monitor-viagem', quando: new Date().toISOString(), plano: G, simulador: S, dados: window.DADOS_PC || D, planilha: P }), nome = 'minha-viagem-' + hojeISO + '.json';
  if (NO_CLAUDE) {
    BAIXAR.save({ filename: nome, data: x }).catch(e => { const c = e && e.code; if (c !== 'declined') avisar(c === 'host_unavailable' ? 'Este aplicativo não salva arquivos. Abra a página pelo navegador, em claude.ai, e exporte de lá.' : 'Não deu para salvar agora. Tente de novo em instantes.'); });
    return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([x], { type: 'application/json' }));
  a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function usarMarcas(x) { carregarPlano(x.plano || {}); S = Object.assign(PADRAO(), x.simulador || {}); salvarG(); salvar(); aplicarTema(); renderTudo(); }
function lerArquivo(ev) {
  const f = ev.target.files[0]; ev.target.value = ''; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    let x = null; try { x = JSON.parse(r.result); } catch (e) { }
    if (!x || x.tipo !== 'monitor-viagem') { avisar('Este arquivo não é uma cópia dos dados do Monitor da Viagem.'); return; }
    if (!NO_SITE) { perguntar('Trocar o que está marcado aqui pelo que está no arquivo de ' + dt(x.quando) + '?', 'Trocar', () => usarMarcas(x)); return; }
    if (!x.dados) { avisar('Este arquivo não tem os dados da viagem. No PC, abra o painel e use Ajustes → Exportar.'); return; }
    janela('Abrir a viagem do arquivo de ' + dt(x.quando) + '? Os valores e a planilha passam a ser os dele.', [
      { t: 'Abrir e manter o que marquei aqui', f: () => window.VIAGEM.usar(x, false) }, { t: 'Abrir e usar as marcações do arquivo', sec: 1, f: () => window.VIAGEM.usar(x, true) }, { t: 'Cancelar', sec: 1 }]);
  };
  r.readAsText(f);
}
function ligarAjustes(el) {
  $$('[data-tema]', el).forEach(b => b.addEventListener('click', () => { G.tema = b.dataset.tema; salvarG(); aplicarTema(); renderAba('fontes'); }));
  const e = $('#ajE', el); if (e) e.addEventListener('click', exportar);
  $('#ajI', el).addEventListener('change', lerArquivo);
  const x = $('#ajX', el); if (x) x.addEventListener('click', () => perguntar('Apagar a viagem e tudo o que você marcou neste aparelho? O PC não muda.', 'Apagar', () => window.VIAGEM.apagar()));
}

// ---------------------------------------------------------------- claude.ai: o que você marca fica na sua conta
// Compara três versões (a última salva, a daqui e a da conta) e junta: o que mudou aqui vence, o resto vem da conta.
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const ehObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
function juntar(base, meu, conta) {
  if (igual(base, meu) || igual(meu, conta)) return conta;
  if (Array.isArray(meu) && Array.isArray(conta)) {
    const j = JSON.stringify, b = (Array.isArray(base) ? base : []).map(j), m = meu.map(j), c = conta.map(j);
    return conta.filter(x => !(b.includes(j(x)) && !m.includes(j(x)))).concat(meu.filter(x => !b.includes(j(x)) && !c.includes(j(x))));
  }
  if (!ehObj(meu) || !ehObj(conta)) return meu;
  const b = ehObj(base) ? base : {}, r = Object.assign({}, conta);
  Object.keys(b).forEach(k => { if (!(k in meu)) delete r[k]; });                     // apagado aqui
  Object.keys(meu).forEach(k => { if (k in conta) r[k] = juntar(b[k], meu[k], conta[k]); else if (!igual(b[k], meu[k])) r[k] = meu[k]; });
  return r;
}
function redesenhar() {                                                              // sem tirar o cursor de quem está digitando
  const a = document.activeElement;
  if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) { a.addEventListener('blur', () => setTimeout(redesenhar, 60), { once: true }); return; }
  const y = window.scrollY; renderTudo(); window.scrollTo(0, y);
}
if (NO_CLAUDE) (function () {
  const CH = 'monitorViagem.conta.v1', SO_AQUI = ['tema', 'visita', 'guia'];
  const pega = () => { const g = Object.assign({}, G); SO_AQUI.forEach(k => delete g[k]); return JSON.parse(JSON.stringify({ g, s: S })); };
  const zero = (function () { const g = PLANO_PADRAO(); SO_AQUI.forEach(k => delete g[k]); return JSON.parse(JSON.stringify({ g, s: PADRAO() })); })();
  let base = zero, doc = null, lida = false, gravando = false, tempo = 0, tentou = false;
  try { base = JSON.parse(localStorage.getItem(CH)) || zero; } catch (e) { }
  const estado = x => { NUVEM = x; const p = $('#ajN'); if (p) p.textContent = textoNuvem(); };
  const lembra = x => { base = JSON.parse(JSON.stringify(x)); try { localStorage.setItem(CH, JSON.stringify(x)); } catch (e) { } };
  const agendar = ms => { clearTimeout(tempo); tempo = setTimeout(gravar, ms); };
  async function gravar() {
    if (!doc || !lida || gravando) return;                                           // nunca grava antes de ler o que já existe
    const x = pega(); if (igual(x, base)) return;
    gravando = true;
    try { await doc.set({ versao: 1, quando: new Date().toISOString(), plano: JSON.stringify(x.g), simulador: JSON.stringify(x.s) }); lembra(x); tentou = false; estado('ok'); }
    catch (e) { if (e && e.code === 'invalid_argument') { doc = null; estado('fora'); } else { estado('falhou'); if (!tentou) { tentou = true; agendar(4000 + Math.random() * 3000); } } }
    gravando = false;
    if (doc && !igual(pega(), base) && !tentou) agendar(600);
  }
  aoMudar = () => { tentou = false; agendar(800); };
  (async function () {
    let db = null; try { db = await window.claude.use('db'); } catch (e) { }
    if (!db) { estado('fora'); return; }
    doc = db.doc('plano/atual');
    const demora = setTimeout(() => estado('falhou'), 10000);
    doc.onSnapshot(sn => {
      if (sn.metadata.fromCache || sn.metadata.hasPendingWrites) return;             // só o que a conta confirmou
      clearTimeout(demora); lida = true; estado('ok');
      let conta = null;
      if (sn.exists) try { const d = sn.data(); conta = { g: JSON.parse(d.plano), s: JSON.parse(d.simulador) }; } catch (e) { }
      if (conta) {
        const meu = pega(), novo = juntar(base, meu, conta); lembra(conta);
        if (!igual(novo, meu)) {
          SO_AQUI.forEach(k => { novo.g[k] = G[k]; }); carregarPlano(novo.g); S = Object.assign(PADRAO(), novo.s);
          try { localStorage.setItem(CHAVE_PLANO, JSON.stringify(G)); localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) { }
          redesenhar();
        }
      }
      if (!igual(pega(), base)) agendar(600);
    }, () => { clearTimeout(demora); doc = null; estado('fora'); });
  })();
  if (window.claude && window.claude.use) window.claude.use('downloads').then(c => { BAIXAR = c; const b = $('#ajE'); if (b) b.hidden = !c; }).catch(() => { });
  // se uma cópia nova for publicada com a página aberta, volta à mesma aba e ao que estava digitado
  const h = window.claude && window.claude.hot;
  if (h && h.snapshot) h.snapshot(() => ({ y: window.scrollY, campos: $$('main input[id], main textarea[id], main select[id]').filter(e => e.type !== 'file').map(e => [e.id, e.type === 'checkbox' ? e.checked : e.value]) }));
  if (h && h.ready) h.ready(d => { if (d && d.campos) setTimeout(() => { d.campos.forEach(([i, v]) => { const e = document.getElementById(i); if (e) { if (e.type === 'checkbox') e.checked = v; else e.value = v; } }); window.scrollTo(0, d.y || 0); }, 150); });
})();

// desenha só a aba aberta (as outras são desenhadas quando você entra nelas)
const RENDER = { resumo: renderResumo, precos: renderPrecos, simulador: renderSimulador, pagamentos: renderPagamentos, preparar: renderPreparar, roteiro: renderRoteiro, promocoes: renderPromocoes, planilha: renderPlanilha, fontes: renderFontes };
const pendente = {};
function renderAba(id) { if (!RENDER[id]) return; pendente[id] = false; RENDER[id](); ativarGraficos($('#aba-' + id)); }
function renderTudo() { Object.keys(RENDER).forEach(k => { pendente[k] = true; }); const a = $('.aba.ativa'); if (a) renderAba(a.id.slice(4)); }
renderTudo();
mostrarAba((location.hash || '#resumo').slice(1));
window.addEventListener('hashchange', () => mostrarAba((location.hash || '#resumo').slice(1)));
// recarrega sozinho (dados novos a cada hora), só se você não estiver mexendo; no claude.ai não recarrega
let ultimoUso = Date.now();
['click', 'keydown', 'scroll', 'mousemove', 'touchstart'].forEach(e => window.addEventListener(e, () => { ultimoUso = Date.now(); }, { passive: true }));
{ const mq = window.matchMedia('(max-width:640px)'); if (mq.addEventListener) mq.addEventListener('change', () => renderTudo()); } // girou o celular: refaz os gráficos
if (NO_PC) setInterval(() => { if (Date.now() - ultimoUso > 5 * 60e3) location.reload(); }, 15 * 60e3);
if (NO_SITE) document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - relogio.getTime() > 60 * 60e3 && Date.now() - ultimoUso > 5 * 60e3) location.reload(); });
};
