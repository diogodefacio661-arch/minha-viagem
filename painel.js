/* Gerado por celular\montar.py a partir do painel do PC. */
window.abrirPainel = function () {
'use strict';
const D0 = window.DADOS, P = window.PLANILHA; let D = D0;   // D aponta para a viagem aberta (Europa ou Brasil); D0 são os dados inteiros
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
// ---- Europa ou Brasil: cada viagem tem os seus dados (D) e a sua simulação (S)
const CHAVE = 'monitorViagem.sim.v3', CHAVE_REG = 'monitorViagem.regiao';
const DS = (() => {
  const cal = D0.calendario || [], b = D0.brasil, r = { europa: b ? Object.assign({}, D0, { calendario: cal.filter(n => n.regiao !== 'brasil') }) : D0 };
  if (b && b.opcoes && b.opcoes.length) r.brasil = Object.assign({}, D0, b, { calendario: cal.filter(n => n.regiao === 'brasil') });
  return r;
})();
let REG = 'europa'; try { if (DS.brasil && localStorage.getItem(CHAVE_REG) === 'brasil') REG = 'brasil'; } catch (e) { }
D = DS[REG];
const ehBR = () => REG === 'brasil', moeda = () => D.moeda || 'EUR';
const MOEDAS = { EUR: { s: '€', um: 'euro', uns: 'euros', de: 'do euro', i: '💶' }, USD: { s: 'US$', um: 'dólar', uns: 'dólares', de: 'do dólar', i: '💵' } };
const moe = () => MOEDAS[moeda()];                                   // moeda estrangeira da viagem aberta
const quemTxt = n => n === 1 ? '1 pessoa' : n + ' pessoas';
const naPlan = () => ehBR() ? 'no orçamento' : 'na planilha';
const PADRAO = () => Object.assign({ opcao: D.opcoes.length ? D.opcoes[0].id : null, taxas: 'planilha', nivel: D.cartao.padrao, forma: D.formas[0].id, aereo: {}, hotel: {}, seguro: {}, extras: 0, promo: null, spread0: false,
  n: 5, quem: '5', cabines: 'A', terceiro: 'nao', varanda: 'nenhuma', jantares: '0', programa: 'completo', bebidas: 'avulso', roteiro: 'nao', dataCruz: '', euroSim: null, reserva: '0' }, ehBR() ? { noites: '', ida: '' } : {});
const SIMS = {}; let S = null, sobraBR = null;                        // SIMS guarda a simulação de cada viagem; S é a que está aberta
function comRegiao(r, f) {                                           // faz uma conta na outra viagem sem mudar a tela
  if (r === REG || !DS[r]) return f();
  const a = [REG, D, S]; REG = r; D = DS[r]; S = SIMS[r];
  try { return f(); } finally { REG = a[0]; D = a[1]; S = a[2]; }
}
const poeS = x => { S = SIMS[REG] = x; };
const nDe = st => Math.max(1, Math.min(5, Math.round(+(st.n != null ? st.n : st.quem === 'casal' ? 2 : 5)) || 5));
function carregarS(x) {                                              // formato salvo: os campos da Europa na raiz (como sempre foi) e os do Brasil dentro de "brasil"
  x = x || {}; sobraBR = x.brasil || null;
  Object.keys(DS).forEach(r => comRegiao(r, () => {
    const v = Object.assign({}, r === 'europa' ? x : x.brasil); delete v.brasil;
    const s = Object.assign(PADRAO(), v);
    s.n = nDe(v); s.quem = s.n === 2 ? 'casal' : '5'; if (v.n == null && s.n === 2) s.cabines = 'A';
    if (!D.opcoes.some(o => o.id === s.opcao) && D.opcoes.length) s.opcao = D.opcoes[0].id;
    SIMS[r] = s;
  }));
  S = SIMS[REG];
}
const estadoS = () => Object.assign({}, SIMS.europa, SIMS.brasil ? { brasil: SIMS.brasil } : sobraBR ? { brasil: sobraBR } : {});
const estadoZero = () => Object.assign({}, comRegiao('europa', PADRAO), DS.brasil ? { brasil: comRegiao('brasil', PADRAO) } : {});
{ let x = {}; try { x = JSON.parse(localStorage.getItem(CHAVE) || '{}') || {}; } catch (e) { } carregarS(x); }
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(estadoS())); } catch (e) { } mudou(); };
const opcao = id => D.opcoes.find(o => o.id === id) || D.opcoes[0];
const forma = id => D.formas.find(f => f.id === id) || D.formas[0];
const refN = n => D.referencia * (n || nDe(S)) / 5, tetoN = n => D.teto * (n || nDe(S)) / 5;   // referência e teto são por pessoa: 5 valem o número cheio

// ---------------------------------------------------------------- quantas pessoas: 5 usa a planilha; 1 a 4 seguem a mesma lógica dela
const CAB_N = {
  1: [{ id: 'A', nome: '1 cabine só sua', sub: 'quem viaja sozinho costuma pagar meia tarifa a mais', fator: 1.5, una: 1 }, { id: 'B', nome: '1 cabine só sua, tarifa cheia', sub: 'pior caso: paga pelos 2 lugares', fator: 2, una: 1 }],
  2: [{ id: 'A', nome: '1 cabine dupla', sub: 'o jeito mais barato', fator: 2, una: 1 }, { id: 'B', nome: '2 cabines individuais', sub: 'uma para cada um, com suplemento', fator: 3, quarto: 1 }],
  3: [{ id: 'A', nome: '1 cabine tripla', sub: 'o 3º hóspede paga perto de 65% da tarifa', fator: 2.65, gratis: 2, una: 1 }, { id: 'B', nome: '1 dupla + 1 individual', sub: 'mais espaço, com suplemento', fator: 3.5, quarto: 1 }],
  4: [{ id: 'A', nome: '2 cabines duplas', sub: 'dois em cada cabine', fator: 4 }, { id: 'B', nome: '1 cabine quádrupla', sub: 'mais barata e apertada: 3º e 4º pagam perto de 65%', fator: 3.3, gratis: 2, una: 1 }]
};
const cabinesDe = (op, n) => n === 5 ? ((op.escolhas || {}).cabines || []).map((c, i) => i ? c : Object.assign({ gratis: D.fatorPromo3o }, c)) : CAB_N[n];
const cabDe = (op, st) => { const l = cabinesDe(op, nDe(st)); return l.find(c => c.id === st.cabines) || l[0] || null; };
const BASES = new WeakMap();
function baseDe(op, n, st) {
  if (op.br) return baseBR(op, n, st);
  if (n === 5) return op;
  if (n === 2 && op.casal) return op.casal;
  let m = BASES.get(op); if (!m) BASES.set(op, m = {});
  if (m[n]) return m[n];
  const f = CAB_N[n][0].fator, em = (o, id) => { const l = o && o.linhas.find(x => x.id === id); return l ? l.planilha : null; }, h5 = em(op, 'hotel'), h2 = em(op.casal, 'hotel');
  const hotel = h5 && h2 ? [h2, h2, h5 - h2, 2 * h2][n - 1] : null;   // hotel: 1 ou 2 pessoas usam o quarto do casal; 3, o quarto triplo; 4, dois quartos
  const linhas = op.linhas.map(l => {
    const r = l.id === 'hotel' && hotel ? hotel / h5 : n / 5;
    const nome = l.nome.replace(/tarifa do grupo \(.*\)/, n === 1 ? 'tarifa (cabine só sua)' : 'tarifa do grupo (' + CAB_N[n][0].nome.replace(/cabines? /, '') + ')').replace('(5 pessoas)', '(' + quemTxt(n) + ')').replace('(5 ×', '(' + n + ' ×').replace('× 5)', '× ' + n + ')');
    return Object.assign({}, l, { nome, planilha: l.tipo === 'cruzeiro' ? op.tarifaPlanilhaPP * f : l.planilha * r, euros: l.euros != null ? l.euros * r : l.euros });
  });
  const estr = ls => ls.reduce((s, l) => s + (l.moeda === 'EUR' || l.tipo === 'cartao' ? l.planilha : 0), 0), e5 = estr(op.linhas), iof = e5 ? (op.iofPlanilha || 0) * estr(linhas) / e5 : 0;
  return m[n] = { pessoas: n, fator: f, linhas, iofPlanilha: iof, totalPlanilha: linhas.reduce((s, l) => s + l.planilha, 0) + iof };
}

// ---------------------------------------------------------------- cálculo do total (mesma conta do monitor)
const chaveOp = (op, st) => { const n = nDe(st); return op.id + (n === 5 ? '' : n === 2 ? ':casal' : ':' + n) + (op.br ? ':h' + noitesDe(op, st) : ''); };
function calcula(op, st) {
  const fm = forma(st.forma), eur = D.cambio[moeda()] || {}, u = moe().s + ' ';
  const eurHoje = eur.comercial || D.cambioPlanilha, com = st.euroSim || eurHoje;
  const taxa = (fm.taxa === 'turismo' && eur.turismo) ? eur.turismo * com / eurHoje : com;
  const spread = (st.spread0 && fm.taxa !== 'turismo') ? 0 : fm.spread / 100;
  const conv = (1 + spread) * (1 + fm.iof / 100) - 1;
  const es = op.escolhas || {}, n = nDe(st), pessoas = n, base = baseDe(op, n, st), k = chaveOp(op, st), cab = cabDe(op, st);
  let fator = cab ? cab.fator : base.fator;
  const promo3 = st.terceiro === 'sim' && n > 2 && (!cab || !!cab.gratis);
  if (promo3) fator = cab ? cab.gratis : D.fatorPromo3o;
  const linhas = []; let somaEur = 0, total = 0;
  const add = x => { if (x.eur) somaEur += x.v; total += x.v; linhas.push(x); };
  const fmtE = e => u + num(e) + ' × ' + R(taxa, 4);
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
      det = u + dia + '/dia × ' + D.cartao.dias + ' dias × ' + pessoas + ' = ' + fmtE(e);
    } else if (l.tipo === 'livre') {
      const nv = D.livre.niveis, dia = nv[st.nivel] != null ? nv[st.nivel] : nv[D.cartao.padrao];
      v = dia * l.dias * pessoas; mudou = st.nivel !== D.cartao.padrao; det = R(dia) + '/dia × ' + l.dias + ' dias × ' + pessoas;
    } else if (l.id === 'hotel' && st.hotel[k] != null) { v = st.hotel[k]; det = 'valor que você digitou'; mudou = true; }
    else if (l.id === 'seguro' && st.seguro[k] != null) { v = st.seguro[k]; det = 'valor que você digitou'; mudou = true; }
    else if (l.moeda === moeda()) { const e = l.euros != null ? l.euros : l.planilha / D.cambioPlanilha; v = e * taxa; eurL = true; vivo = true; det = fmtE(e); }
    else if (l.atual != null) { v = l.atual; det = l.det || ''; mudou = Math.abs(l.atual - l.planilha) > .5; }   // Brasil: o valor já vem com as escolhas de hotel e transporte
    else { v = l.planilha; det = l.det || 'valor da planilha'; }
    if (st.promo && st.promo.tipo === 'desconto' && st.promo.alvo === l.id && l.tipo !== 'cruzeiro') { v *= 1 - st.promo.pct / 100; det += ', com ' + st.promo.pct + '% de desconto'; mudou = true; }
    add({ id: l.id, nome: l.nome, planilha: l.planilha, v, det, vivo, mudou, novo: l.novo, nota: l.nota, eur: eurL });
  }
  // escolhas do simulador (na planilha valem zero)
  const extraEur = (id, nome, e, det, nota) => add({ id, nome, planilha: 0, v: e * taxa, det: fmtE(e) + (det ? ' · ' + det : ''), vivo: true, mudou: true, nota, eur: true });
  const extraBRL = (id, nome, v, det, nota) => add({ id, nome, planilha: 0, v, det: det || '', vivo: false, mudou: true, nota });
  if (cab && (cab.hotelExtraEur || cab.quarto)) {
    if (op.br) { const q = quartoExtraBR(op, n, st, cab); if (q) extraBRL('quarto_extra', 'Quarto de hotel a mais', q, 'mais 1 quarto por noite'); }
    else extraEur('quarto_extra', 'Quarto de hotel a mais em Barcelona', cab.hotelExtraEur || ((es.cabines || []).find(c => c.hotelExtraEur) || {}).hotelExtraEur || 0, n === 5 ? '3 quartos em vez de 2' : '1 quarto a mais', 'Da aba ACOMODACAO: com 3 cabines são 3 quartos de hotel nas 2 noites antes do embarque.');
  }
  if (st.varanda !== 'nenhuma' && es.varandaPP) {
    const q = st.varanda === 'casal' ? Math.min(2, fator) : fator;
    add({ id: 'varanda', nome: q === 2 ? 'Varanda na cabine do casal' : n < 3 ? 'Varanda na cabine' : 'Varanda em todas as cabines', planilha: 0, v: es.varandaPP * q, det: R(es.varandaPP) + ' a mais por tarifa × ' + num(q, 2), vivo: true, mudou: true, nota: 'Diferença de hoje entre a cabine com varanda e a interna, nas agências.' });
  }
  const jt = (es.jantares || []).find(j => j.id === st.jantares);
  if (jt && jt.eur) extraEur('jantares', 'Jantares pagos: ' + jt.nome.toLowerCase(), jt.eur * pessoas / D.pessoas, quemTxt(pessoas), jt.nota);
  const pgs = es.programa || [], pg = pgs.find(p => p.id === st.programa), pg0 = pgs.find(p => p.padrao);
  if (pg && pg0 && pg.id !== pg0.id) { const nm = 'Programa em terra ' + pg.nome.toLowerCase() + ' (em vez do completo)';
    if (op.br) extraBRL('programa', nm, (pg.brlPP - pg0.brlPP) * pessoas, R(pg.brlPP) + ' por pessoa nas ' + paradasBR(op).length + ' paradas', pg.sub);
    else extraEur('programa', nm, (pg.eurPP - pg0.eurPP) * pessoas, '€ ' + num(pg.eurPP, 2) + ' por pessoa nos 5 portos', pg.sub); }
  const bb = (es.bebidas || []).find(b => b.id === st.bebidas);
  if (bb && bb.eurPP) extraEur('bebidas', 'Pacote de bebidas (no lugar das avulsas)', bb.eurPP * pessoas, '€ ' + num(bb.eurPP) + ' a mais por pessoa', bb.sub);
  else if (bb && bb.cheio != null) { const bp = bebidaBR(bb, st, taxa * (1 + conv)); extraBRL('bebidas', bb.cheio ? 'Pacote de bebidas (no lugar das avulsas)' : 'Bebidas grátis com a varanda (sem as avulsas)', bp * pessoas, Rs(bp) + ' por pessoa', bb.sub); }
  if (st.roteiro === 'sim') { const dr = difRoteiro(op, st); const nt = 'Passeios, almoços e jantares que vocês trocaram na aba Dia a dia, comparados com o que já estava previsto.'; if (Math.abs(dr) > .004) { if (op.br) extraBRL('roteiro', 'Trocas no dia a dia', dr * pessoas, 'R$ ' + num(dr, 2) + ' por pessoa', nt); else extraEur('roteiro', 'Trocas no dia a dia', dr * pessoas, '€ ' + num(dr, 2) + ' por pessoa', nt); } }
  const vc = somaEur * conv;
  add({ id: 'conversao', nome: 'IOF + spread nas despesas em ' + moe().um, planilha: base.iofPlanilha || 0, v: vc, det: fm.nome + ': IOF ' + num(fm.iof, 1) + '% + spread ' + num(spread * 100, 1) + '% sobre ' + R(somaEur), vivo: true, mudou: st.forma !== D.formas[0].id || !!st.spread0, nota: 'Desde 2025 o IOF é 3,5% em cartão, conta global e espécie. O spread é quanto a instituição cobra acima do câmbio comercial' + (op.br ? '.' : '; a planilha só conta o IOF.'), eur: false });
  if (st.extras) add({ id: 'extras', nome: 'Extras que você incluiu', planilha: 0, v: st.extras, det: '', mudou: true });
  if (+st.reserva) add({ id: 'reserva', nome: 'Reserva para imprevistos (' + st.reserva + '%)', planilha: 0, v: total * st.reserva / 100, det: st.reserva + '% de ' + R(total), mudou: true });
  return { total, linhas, taxa, pessoas, planilha: linhas.reduce((a, l) => a + (l.planilha || 0), 0) };
}
const totalPadrao = (op, n) => calcula(op, Object.assign(PADRAO(), { opcao: op.id, n: n || 5 })).total;   // sem n: 5 pessoas, como o monitor acompanha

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
  if (d < -1) return { cls: 'bom', ico: '🟢', txt: 'Mais barato que ' + (op.br ? 'o orçamento' : 'a planilha'), exp: R(-d) + ' a menos por pessoa do que quando o orçamento foi feito.' };
  if (d > 1) return { cls: 'caro', ico: '🔴', txt: 'Mais caro que ' + (op.br ? 'o orçamento' : 'a planilha'), exp: R(d) + ' a mais por pessoa do que quando o orçamento foi feito.' };
  return { cls: 'normal', ico: '🟡', txt: op.br ? 'Igual ao orçamento' : 'Igual à planilha', exp: 'Mesmo preço de quando o orçamento foi feito.' };
}
function veredTotal(t, n) {
  const ref = refN(n), d = t - ref;
  if (d <= 0) return { cls: 'bom', ico: '🟢', txt: R(-d) + ' abaixo da referência' };
  if (d <= ref * .05) return { cls: 'normal', ico: '🟡', txt: R(d) + ' acima da referência' };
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
  const pv = pos(o.v), lugar = (ini, larg) => pv < ini - 3 || pv > ini + larg + 3 || larg < 24 ? '' : pv < ini + larg / 2 ? ' style="justify-content:flex-end;padding-right:9px"' : ' style="justify-content:flex-start;padding-left:9px"';   // o texto da faixa foge do marcador
  const z = (cls, ini, larg, txt) => '<span class="z ' + cls + '" style="left:' + ini + '%;width:' + larg + '%">' + (larg >= 14 ? '<em' + (txt.length > 11 ? ' class="lg"' : '') + lugar(ini, larg) + '>' + txt + '</em>' : '') + '</span>';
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
  marcaNovas(id);
  if (pendente[id] !== false) renderAba(id); else ativarGraficos($('#aba-' + id));
  const b = $('.abas button.ativo'), n = b && b.parentNode; if (n && n.scrollWidth > n.clientWidth) n.scrollLeft = b.offsetLeft - n.offsetLeft - (n.clientWidth - b.offsetWidth) / 2;   // aba aberta sempre à vista
}
$$('.abas button').forEach(b => b.addEventListener('click', () => { mostrarAba(b.dataset.aba); window.scrollTo(0, 0); }));

// ---------------------------------------------------------------- cabeçalho
function cabecalho() {
  const v = D.viagem || {}, op = opcao(S.opcao), quando = (op && op.embarque) || v.embarque, emb = quando ? Math.round((Date.parse(quando) - Date.parse(hojeISO)) / 864e5) : null;
  const nome = String(v.nome || '').replace(/ · \d+ pessoas?/, '') + ' · ' + quemTxt(nDe(S));
  $('#sub').innerHTML = esc(nome) + (emb != null ? ' · faltam <b>' + num(emb) + ' dias</b> para o embarque' : '') +
    '<br>' + (NO_PC ? 'Atualizado em ' + dt(D.gerado) + ' às ' + D.gerado.slice(11, 16) + ' · próxima verificação por volta das ' + D.proxima.slice(11, 16) + ' (com o PC ligado)' :
      NO_CLAUDE ? '📌 Cópia de ' + dt(D.gerado) + ' às ' + D.gerado.slice(11, 16) + ' · os preços ficam parados até a próxima cópia' :
      'Preços de ' + dt(D.gerado) + ' às ' + D.gerado.slice(11, 16) + (D.origem === 'site' ? ' · buscados pelo próprio app' : ' · do arquivo que veio do PC'));
}
cabecalho();

// ---------------------------------------------------------------- RESUMO
const GRUPOS_EU = [
  { nome: 'Cruzeiro', ids: ['tarifa', 'taxas', 'varanda'], cor: 'var(--c1)' },
  { nome: 'Aéreo', ids: ['aereo'], cor: 'var(--c2)' },
  { nome: 'Em terra', ids: ['hotel', 'quarto_extra', 'comida', 'transfers', 'excursoes', 'programa', 'roteiro'], cor: 'var(--c3)' },
  { nome: 'Documentos e seguro', ids: ['seguro', 'passaportes', 'etias'], cor: 'var(--c4)' },
  { nome: 'Cartão de gastos + IOF', ids: ['cartao', 'jantares', 'bebidas', 'conversao', 'extras', 'reserva'], cor: 'var(--c5)' }];
const GRUPOS_BR = [
  { nome: 'Cruzeiro', ids: ['tarifa', 'taxas', 'varanda'], cor: 'var(--c1)' },
  { nome: 'Viagem até o navio', ids: ['aereo', 'transfers'], cor: 'var(--c2)' },
  { nome: 'Em terra', ids: ['hotel', 'quarto_extra', 'comida', 'excursoes', 'programa', 'roteiro', 'livre'], cor: 'var(--c3)' },
  { nome: 'Seguro', ids: ['seguro'], cor: 'var(--c4)' },
  { nome: 'Gastos a bordo + IOF', ids: ['cartao', 'jantares', 'bebidas', 'conversao', 'extras', 'reserva'], cor: 'var(--c5)' }];
const grupos = () => ehBR() ? GRUPOS_BR : GRUPOS_EU;
function blocoOpcoes(alvo) {
  return '<div class="opcoes" data-alvo="' + alvo + '">' + D.opcoes.map(o => '<button data-op="' + esc(o.id) + '" class="' + (o.id === S.opcao ? 'ativo' : '') + '">' + esc(o.curto) + '<small>' + esc(o.nome) + '</small></button>').join('') + '</div>';
}
function ligarOpcoes(raiz) {
  $$('.opcoes button', raiz).forEach(b => b.addEventListener('click', () => { S.opcao = b.dataset.op; arruma(S); salvar(); renderTudo(); }));
}
function renderResumo() {
  const el = $('#aba-resumo'), op = opcao(S.opcao);
  if (!op) { el.innerHTML = '<p class="vazio">A planilha ainda não foi lida.</p>'; return; }
  const br = ehBR(), np = nDe(S), c = calcula(op, Object.assign(PADRAO(), { opcao: op.id, n: np })), vt = veredTotal(c.total);
  const sim = calcula(op, S), pl = np === 5 && op.totalPlanilhaComCartao ? op.totalPlanilhaComCartao : c.planilha, difPl = c.total - pl;
  // causas da diferença em relação à planilha
  const causas = c.linhas.map(l => ({ nome: l.nome, d: l.v - (l.planilha || 0) })).filter(x => Math.abs(x.d) >= 50).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 4);
  let s = avisoArquivo() + blocoGuia() + blocoOpcoes('resumo') + blocoNovidades(op);
  s += '<div class="card"><div class="heroi"><div>';
  s += '<div class="rotulo">Quanto a viagem custa hoje · ' + esc(op.curto) + ' · ' + quemTxt(np) + '</div>';
  s += '<div class="gigante">' + R(c.total) + '</div>' + (np > 1 ? '<div class="linha"><b>' + R(c.total / np) + '</b> por pessoa</div>' : '');
  s += '<div style="margin:8px 0 6px">' + pill(vt) + '</div>';
  s += '<div class="linha">Referência' + (np === 5 ? '' : ' para ' + quemTxt(np)) + ': <b>' + R(refN()) + '</b> · teto original: ' + R(tetoN()) + ' · ' + (br ? 'orçamento de 24/12/2026' : 'planilha') + ': ' + R(pl) + ' (' + Rs(difPl) + ')</div>';
  if (causas.length) s += '<div class="linha">O que mudou desde ' + (br ? 'o orçamento' : 'a planilha') + ': ' + causas.map(x => esc(x.nome.split(/ \(|,|:/)[0]) + ' <b class="' + (x.d < 0 ? 'desce' : 'sobe') + '">' + Rs(x.d) + '</b>').join(' · ') + '</div>';
  if (Math.abs(sim.total - c.total) >= 1) s += '<div class="aviso" style="margin-top:12px">🧮 Na sua simulação: <b>' + R(sim.total) + '</b> (' + Rs(sim.total - c.total) + '). <a href="#simulador" data-ir="simulador">Ver simulação</a></div>';
  // barra de composição
  const tot = c.total, grp = grupos().map(g => ({ g, v: c.linhas.filter(l => g.ids.includes(l.id)).reduce((a, l) => a + l.v, 0) }));
  s += '<div class="barra" aria-hidden="true">' + grp.map(x => '<span title="' + esc(x.g.nome + ': ' + R(x.v)) + '" style="width:' + (x.v / tot * 100) + '%;background:' + x.g.cor + '"></span>').join('') + '</div>';
  s += '<div class="legenda">' + grp.map(x => '<span><i style="background:' + x.g.cor + '"></i>' + esc(x.g.nome) + ' <b>' + R(x.v) + '</b></span>').join('') + '</div>';
  s += '<div class="mt"><button class="btn" data-ir="simulador">🧮 Simular mudanças</button></div>';
  s += '</div><div>';
  s += '<div class="rotulo">Onde o total está</div>';
  const mn = Math.min(tetoN(), c.total) * .85, mx = Math.max(refN() * 1.25, c.total * 1.08);
  s += regua({ min: mn, max: mx, lo: tetoN(), hi: refN(), v: c.total, fmt: v => 'R$ ' + num(v / 1000, 1) + ' mil', rot: estreito() ? ['no teto', 'na referência', 'acima'] : ['dentro do teto', 'até a referência', 'acima'], rmin: '', rmax: '', marcas: [] });
  const th = np === 5 ? (D.totaisHist || {})[op.id] || [] : [];
  s += '<div class="rotulo mt">Total estimado ao longo do tempo</div>' + grafico({ pts: th, pref: 'R$ ', casas: 0, h: 150, min: 4000, titulo: 'Total da viagem', vazio: np === 5 ? 'A linha do total aparece a partir de amanhã.' : 'O monitor guarda o histórico da viagem com 5 pessoas. Toque no 5, lá em cima, para ver a linha.' });
  s += '<p class="dica-txt">' + (br ? 'Soma tudo: cruzeiro com taxas, viagem até o navio, hotel da véspera, comida, passeios, seguro, gastos a bordo em dólar com IOF e gastos livres. O preço do cruzeiro e o dólar se atualizam sozinhos a cada hora.' : 'Soma tudo: cruzeiro, aéreo, hotel, comida, passeios, seguro, passaportes, ETIAS, cartão de gastos e IOF. O preço do cruzeiro e o câmbio se atualizam sozinhos a cada hora.') + '</p>';
  s += '</div></div></div>' + cartaoDuasViagens();
  // a maior dúvida do orçamento (só no Costa: no MSC as duas agências mostram o mesmo total com taxas)
  if (op.navio === 'toscana' && op.deducaoPP) {
    const extra = op.deducaoPP * (cabinesDe(op, np)[0] || op).fator, comTaxas = calcula(op, Object.assign(PADRAO(), { opcao: op.id, n: np, taxas: 'separadas' })).total;
    s += '<div class="aviso atencao mt">⚠️ <b>A maior dúvida do orçamento: as taxas do Costa.</b> ' + esc(txt('taxas_resumo', 'As agências não concordam se os {preco} por pessoa já incluem as taxas.').replace('{preco}', R(op.siteAgora != null ? op.siteAgora : op.siteBase))) + ' Se as taxas vierem por fora, o grupo paga <b>' + R(extra) + ' a mais</b> (total ' + R(comTaxas) + '). É a primeira coisa a perguntar à agência. <button class="btn sec peq" data-taxas="separadas">Ver no simulador</button></div>';
  }
  s += blocoAgora(op) + blocoSinais(op) + blocoComparar(op);
  // termômetros
  s += '<h2 class="mt" style="font-size:18px">Está barato ou caro agora?</h2><p class="dica-txt">🟢 barato = entre os 25% menores preços do último ano · 🟡 normal = a metade do meio · 🔴 caro = entre os 25% maiores. ' + (br ? 'O cruzeiro é comparado com o preço de quando o orçamento foi feito.' : 'Cruzeiro e aéreo são comparados com a planilha e com as promoções do ano.') + '</p>';
  s += '<div class="grade g2">';
  (br ? ['USD'] : ['EUR', 'USD']).forEach(m => {
    const cx = D.cambio[m]; if (!cx || !cx.comercial) { s += '<div class="card"><h3>' + (m === 'EUR' ? '💶 Euro' : '💵 Dólar') + '</h3><p class="vazio">Sem cotação agora.</p></div>'; return; }
    const meta = br ? D.cambioPlanilha : cx.meta;
    const v = veredCambio(m);
    s += '<div class="card termo"><div class="topo-t"><h3>' + (m === 'EUR' ? '💶 Euro' : '💵 Dólar') + '</h3>' + pill(v) + '</div>';
    s += '<div class="grande">' + R(cx.comercial, 4) + ' <span class="' + (cx.var < 0 ? 'desce' : 'sobe') + '" style="font-size:14px">' + (cx.var < 0 ? '▼' : '▲') + ' ' + num(Math.abs(cx.var), 2) + '% hoje</span></div>';
    s += '<div class="linha">' + (v ? esc(v.exp) : '') + '</div>';
    if (v) s += regua({ min: v.min, max: v.max, lo: v.lo, hi: v.hi, v: cx.comercial, fmt: x => num(x, 2), marcas: meta ? [{ v: meta, rot: 'orçamento ' + num(meta, 2) }] : [] });
    s += '<div class="linha">Turismo (casa de câmbio): <b>' + (cx.turismo ? R(cx.turismo, 4) : '—') + '</b>' + (cx.turismoEst ? ' (estimado)' : '') + ' · câmbio ' + (br ? 'do orçamento' : 'da planilha') + ': ' + (meta ? R(meta, 2) : '—') + '</div></div>';
  });
  // cruzeiro
  const vc = veredCruzeiro(op);
  s += '<div class="card termo"><div class="topo-t"><h3>🚢 ' + esc(op.nome) + '</h3>' + pill(vc) + '</div>';
  s += '<div class="grande">' + (op.siteAgora != null ? R(op.siteAgora) + ' <span class="linha" style="font-size:14px">por pessoa, interna</span>' : '—') + '</div>';
  s += '<div class="linha">' + (vc ? esc(vc.exp) : 'Preço ainda não lido.') + (br ? ' Preço quando o orçamento foi feito: ' : ' Preço na época da planilha: ') + R(op.siteBase) + '.</div>';
  const porDia = {}; op.agencias.forEach(a => (a.hist || []).forEach(p => { if (porDia[p[0]] == null || p[1] < porDia[p[0]]) porDia[p[0]] = p[1]; }));
  const hc = Object.keys(porDia).sort().map(k => [k, porDia[k]]);
  s += grafico({ pts: hc, pref: 'R$ ', h: 120, min: 600, titulo: 'Preço do cruzeiro', vazio: 'O gráfico do cruzeiro aparece quando o preço tiver alguns dias de leitura.' });
  s += '<div class="linha">' + op.agencias.map(a => '<a href="' + esc(a.url) + '" target="_blank" rel="noopener">' + esc(a.agencia) + '</a>: ' + (a.precos.Interna != null ? R(a.precos.Interna) : '—')).join(' · ') + '</div></div>';
  if (br) s += cartaoChegar(op) + '</div>'; else {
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
  s += '</div></div>'; }
  // prazos
  s += '<h2 class="mt" style="font-size:18px">Prazos</h2><div class="prazos">' + (D.prazos || []).map(p => { const n = Math.round((Date.parse(p.data) - Date.parse(hojeISO)) / 864e5); return '<div class="prazo ' + (n < 0 ? 'passou' : n <= 60 ? 'perto' : '') + '"><b>' + (n > 1 ? num(n) + ' dias' : n === 1 ? 'amanhã' : n === 0 ? 'hoje' : 'já passou') + '</b><span>' + esc(p.nome) + ' · ' + dt(p.data) + '</span>' + (n >= 0 ? '<a href="' + linkAgenda(p.nome, p.data) + '" target="_blank" rel="noopener">📅 pôr na agenda</a>' : '') + '</div>'; }).join('') + '</div>';
  // destaques
  const dest = D.promos.filter(p => (focoP(p) || alvoP(p)) && Date.parse(p.quando) >= agora - (br ? 21 : 7) * 864e5).slice(0, 6);
  s += '<div class="card mt dest"><h2>⭐ Promoções em destaque (últimos ' + (br ? 21 : 7) + ' dias)</h2><p class="dica-txt">Clique em 🧮 Simular para ver quanto a viagem fica com a promoção.</p>' + (dest.length ? dest.map(p => promoHTML(p, op)).join('') : '<p class="vazio">Nenhum destaque nos últimos ' + (br ? 21 : 7) + ' dias.</p>') + '</div>';
  el.innerHTML = s;
  ligarOpcoes(el); ligarPromos(el); ligarIr(el); ligarComuns(el, op);
  ligarDuasViagens(el);
  $$('[data-taxas]', el).forEach(b => b.addEventListener('click', () => { S.taxas = b.dataset.taxas; salvar(); renderTudo(); mostrarAba('simulador'); window.scrollTo(0, 0); }));
}

// ---------------------------------------------------------------- PREÇOS NO ANO
function renderPrecos() {
  const el = $('#aba-precos'), op = opcao(S.opcao), br = ehBR();
  let s = blocoOpcoes('precos') + blocoCalendario(op) + '<h2 class="sec">💱 ' + (br ? 'Dólar e agências' : 'Câmbio, agências e passagens') + '</h2><p class="dica-txt">A faixa azul clara é o "normal" do último ano (metade dos dias). Abaixo dela está barato; acima, caro. Passe o mouse nos gráficos.</p><div class="grade g2">';
  (br ? ['USD'] : ['EUR', 'USD']).forEach(m => {
    const cx = D.cambio[m] || {}, v = veredCambio(m), serie = ultimoAno(cx.serie), meta = br ? D.cambioPlanilha : cx.meta;
    if (cx.comercial && serie.length) serie.push([hojeISO, cx.comercial]);
    s += '<div class="card"><div class="topo-t" style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><h2>' + (m === 'EUR' ? '💶 Euro' : '💵 Dólar') + ' — último ano</h2>' + pill(v) + '</div>';
    s += '<div class="linha">Hoje <b>' + (cx.comercial ? R(cx.comercial, 4) : '—') + '</b> (comercial) · turismo ' + (cx.turismo ? R(cx.turismo, 4) + (cx.turismoEst ? ' (estimado)' : '') : '—') + (v ? ' · mín. ' + R(v.min, 2) + ' · máx. ' + R(v.max, 2) : '') + '</div>';
    s += grafico({ pts: serie, banda: v ? [v.lo, v.hi] : null, meta: meta ? { v: meta, rot: 'câmbio ' + (br ? 'do orçamento ' : 'da planilha ') + num(meta, 2) } : null, pref: 'R$ ', casas: 2, titulo: 'Câmbio' });
    if (cx.serieTur && cx.serieTur.length) s += '<details><summary>Ver o turismo (casa de câmbio) no ano</summary>' + grafico({ pts: cx.serieTur, pref: 'R$ ', casas: 2, h: 160 }) + '</details>';
    s += '<div class="linha">Fonte: Banco Central (PTAX diária) e AwesomeAPI (agora e turismo).</div></div>';
  });
  s += '</div>';
  // cruzeiros
  s += '<div class="card mt"><h2>🚢 Preço do cruzeiro nas agências</h2><p class="dica-txt">Por pessoa, cabine dupla. Avisa quando o preço muda, quando a cabine some ou quando a página passa a falar em promoção.</p><div class="rolar"><table><tr><th>Agência</th><th class="num">Interna</th><th class="num">Varanda</th><th class="num">Taxas</th><th>Desde o início</th><th>Histórico (interna)</th><th>Lido</th></tr>';
  D.opcoes.forEach(o => {
    s += '<tr class="grupo"><td colspan="7">' + esc(o.nome) + ' — ' + (br ? 'orçamento' : 'planilha') + ': ' + R(o.tarifaPlanilhaPP) + ' de tarifa + ' + R(o.deducaoPP || 0) + ' de taxas = ' + R(o.siteBase) + ' no site' + ' ' + pill(veredCruzeiro(o), true) + '</td></tr>';
    o.agencias.forEach(a => {
      const i0 = a.primeiro.Interna, i1 = a.precos.Interna;
      const desde = (i0 != null && i1 != null) ? (i1 < i0 ? '<span class="desce">▼ ' + R(i0 - i1) + '</span>' : i1 > i0 ? '<span class="sobe">▲ ' + R(i1 - i0) + '</span>' : '= igual') + (a.desde ? ' desde ' + dtc(a.desde) : '') : '—';
      s += '<tr><td><a href="' + esc(a.url) + '" target="_blank" rel="noopener">' + esc(a.agencia) + '</a></td><td class="num">' + (i1 != null ? R(i1) : '—') + '</td><td class="num">' + (a.precos.Varanda != null ? R(a.precos.Varanda) : '—') + '</td><td class="num">' + (a.precos.Taxas != null ? R(a.precos.Taxas) : '—') + '</td><td>' + desde + '</td><td style="width:170px">' + grafico({ pts: a.hist, mini: true, w: 160, h: 38, pref: 'R$ ', vazio: '—' }) + '</td><td>' + (a.ok ? '<span class="ok">ok</span> ' + (a.lido ? dtc(a.lido) + ' ' + a.lido.slice(11, 16) : '') : '<span class="erro">erro</span> ' + esc(a.msg)) + '</td></tr>';
    });
  });
  s += '</table></div><p class="nota">⚠️ ' + esc(txt('taxas_agencias', 'No Costa, as agências não concordam se o preço já inclui as taxas: no Simulador dá para ver a conta dos dois jeitos.')) + '</p></div>';
  if (br) { el.innerHTML = s + blocosPrecosBR(op); ligarOpcoes(el); ligarCalendario(el, op); ligarIr(el); return; }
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
const CENARIOS_EU = [
  { nome: 'Como na planilha', sub: 'tudo no padrão', v: {} },
  { nome: 'Melhor caminho da planilha', sub: 'Toscana em março + 3 jantares especiais', v: { opcao: 'toscana-mar', jantares: '3' } },
  { nome: 'Economizar sem perder passeio', sub: 'programa em terra misto', v: { programa: 'misto' } },
  { nome: 'Caprichado', sub: '7 jantares pagos, varanda do casal e pacote de bebidas', v: { jantares: '7', varanda: 'casal', bebidas: 'pacote' } },
  { nome: 'Só o casal', sub: 'a mesma viagem só para vocês dois', v: { n: 2 } },
  { nome: 'Só 3 pessoas', sub: 'a viagem de três, numa cabine tripla', v: { n: 3 } }];
const cenarios = () => ehBR() ? (D.cenarios || []) : CENARIOS_EU;
// escolhas que dependem uma da outra: cabine única com varanda vale para todos; bebida grátis só vem com a varanda
function arruma(st, campo) {
  const n = st.n = nDe(st); st.quem = n === 2 ? 'casal' : '5';
  const op = opcao(st.opcao), cab = op && cabDe(op, st), una = !!(cab && cab.una), cheia = una && n === 2 ? 'casal' : 'todos';
  if (st.varanda !== 'nenhuma' && (una || n === 2)) st.varanda = cheia;
  if (op && op.br) {                                                  // Santos e Rio não têm as mesmas noites nem os mesmos transportes
    if (st.noites !== '' && (+st.noites === op.noites || op.noites_opcoes.indexOf(+st.noites) < 0)) st.noites = '';
    const tp = op.custos.transporte.find(t => t.id === st.ida); if (st.ida !== '' && (!tp || tp.padrao)) st.ida = '';
  }
  if (st.bebidas === 'gratis' && st.varanda !== cheia) { if (campo === 'bebidas' || campo === 'n') st.varanda = cheia; else st.bebidas = 'avulso'; }
  return st;
}
const simula = (campo, v) => arruma(Object.assign({}, S, { [campo]: v }, campo === 'n' ? { cabines: 'A' } : {}), campo);
const estCen = cn => arruma(Object.assign(PADRAO(), { opcao: S.opcao, n: nDe(S) }, cn.v));
function poeN(n) { poeS(simula('n', n)); salvar(); renderTudo(); }
function poeRegiao(r) {
  if (r === REG || !DS[r]) return;
  REG = r; D = DS[r]; S = SIMS[r]; filtro = null; abaXls = 0;
  try { localStorage.setItem(CHAVE_REG, r); } catch (e) { }
  aoTrocarRegiao(); renderTudo();
}
function quemVai() {
  const l = (D.viajantes || []).filter(v => !/casal/i.test(v)).map(v => v.toLowerCase());
  return 'o casal' + (l.length ? ' + ' + l.join(', ').replace(/, ([^,]*)$/, ' e $1') : '');
}
function seg(campo, itens, titulo, ajuda) {
  const op = opcao(S.opcao), atual = calcula(op, S).total;
  let s = '<div class="campo"><span class="rotulo">' + esc(titulo) + '</span>' + (ajuda ? '<div class="nota ajuda">' + esc(ajuda) + '</div>' : '') + '<div class="seg">';
  itens.filter(it => !it.off).forEach(it => {
    const ativo = String(S[campo]) === String(it.v);
    const d = ativo ? 0 : calcula(op, simula(campo, it.v)).total - atual;
    s += '<button type="button" data-campo="' + campo + '" data-v="' + esc(it.v) + '" class="' + (ativo ? 'ativo' : '') + '"><b>' + esc(it.nome) + '</b>' + (it.sub ? '<small>' + esc(it.sub) + '</small>' : '') +
      '<span class="dif' + (ativo ? '' : d < -0.5 ? ' desce' : d > 0.5 ? ' sobe' : '') + '">' + (ativo ? '✓ escolhido' : Math.abs(d) < 1 ? 'mesmo total' : Rs(d) + ' no total') + '</span></button>';
  });
  return s + '</div></div>';
}
function renderSimulador() {
  const el = $('#aba-simulador'), op = opcao(S.opcao);
  if (!op) { el.innerHTML = '<p class="vazio">A planilha ainda não foi lida.</p>'; return; }
  const np = nDe(S), br = ehBR(), c = calcula(op, S), vt = veredTotal(c.total), pad = totalPadrao(op, np), es = op.escolhas || {}, cab = cabDe(op, S), k = chaveOp(op, S), daPl = br ? 'no orçamento' : 'na planilha', usarPl = br ? 'usar o orçamento' : 'usar a planilha';
  let s = '<p class="dica-txt">Clique nas opções: o total muda na hora e cada botão mostra quanto ele muda a conta. Para testar uma promoção, use 🧮 Simular na aba Promoções. Suas escolhas ficam salvas ' + (NO_CLAUDE ? 'na sua conta' : NO_SITE ? 'neste aparelho' : 'neste computador') + '.</p>';
  if (S.promo) s += '<div class="aviso">🧮 Simulando: <b>' + esc(S.promo.titulo || '') + '</b>' + (S.promo.fonte ? ' (' + esc(S.promo.fonte) + ')' : '') + '. ' + (outraEpoca(S.promo.titulo, op) ? '⚠️ Ela fala da temporada ' + outraEpoca(S.promo.titulo, op) + ' e a viagem é em ' + op.embarque.slice(0, 4) + ': serve só para ter uma ideia.' : 'Confira se a promoção vale para as suas datas.') + ' <button class="btn sec peq" id="tiraPromo">Remover</button></div>';
  // cenários prontos (cada um mostra o total que dá)
  s += '<div class="rotulo">Cenários prontos</div><div class="seg cen">' + cenarios().map((cn, i) => {
    const st = estCen(cn), o2 = D.opcoes.find(o => o.id === (cn.v.opcao || S.opcao));
    if (!o2) return '';
    return '<button type="button" data-cen="' + i + '"><b>' + esc(cn.nome) + '</b><small>' + esc(cn.sub + (cn.v.opcao ? '' : ' · ' + o2.curto) + (cn.v.n || np === 5 ? '' : ' · ' + quemTxt(np))) + '</small><span class="dif">' + R(calcula(o2, st).total) + '</span></button>';
  }).join('') + '</div>';
  s += blocoOpcoes('simulador');
  s += '<div class="sim"><div>';
  const bd = blocoDatas(op); if (bd) s += '<div class="card"><h3>📅 Data do cruzeiro</h3>' + bd + '<button type="button" class="btn sec peq" data-ir="precos">Ver o calendário do ano inteiro</button></div>';
  // quem vai e cabines
  s += '<div class="card' + (bd ? ' mt' : '') + '"><h3>👥 Quem vai e onde dormem</h3>';
  s += seg('n', [1, 2, 3, 4, 5].map(n => ({ v: n, nome: quemTxt(n), sub: n === 5 ? quemVai() + (br ? '' : ' (planilha)') : n === 2 ? 'só o casal' : CAB_N[n][0].nome })), 'Quantas pessoas', 'São os mesmos botões do alto da página. De 1 a 4 pessoas a conta segue a lógica ' + (br ? 'do orçamento' : 'da planilha') + ': tarifa conforme a cabine, hotel conforme os quartos e o resto por pessoa.');
  const cbs = cabinesDe(op, np);
  if (cbs.length) s += seg('cabines', cbs.map(cb => ({ v: cb.id, nome: cb.nome, sub: cb.sub + ' · ' + num(cb.fator, 2) + ' tarifas' })), 'Cabines no navio');
  if (np > 2) s += seg('terceiro', [{ v: 'nao', nome: 'Sem a promoção', sub: (np === 4 ? '3º e 4º hóspedes pagam' : 'o 3º hóspede da tripla paga') + ' ~65%' + (br ? '' : ' (planilha)') }, { v: 'sim', nome: np === 4 ? '3º e 4º hóspedes grátis' : '3º hóspede grátis', sub: 'se a agência tiver a promoção', off: !cab || !cab.gratis }],
    'Promoção de 3º e 4º hóspede grátis', !cab || !cab.gratis ? 'Só vale com a cabine ' + (np === 4 ? 'quádrupla.' : 'tripla.') : 'Com a promoção, a cabine paga 2 tarifas e o grupo cai de ' + num(cab.fator, 2) + ' para ' + num(cab.gratis, 2) + ' tarifas. É a primeira pergunta a fazer à agência.');
  if (es.varandaPP) s += seg('varanda', cab && cab.una ? [{ v: 'nenhuma', nome: 'Cabine interna', sub: daPl }, { v: np === 2 ? 'casal' : 'todos', nome: 'Cabine com varanda', sub: R(es.varandaPP) + ' a mais por tarifa' }] : [{ v: 'nenhuma', nome: 'Todas internas', sub: 'como ' + daPl }, { v: 'casal', nome: 'Varanda para o casal', sub: R(es.varandaPP) + ' a mais por pessoa', off: np === 2 }, { v: 'todos', nome: 'Varanda para todos', sub: 'todas as cabines' }], 'Cabine com varanda', 'Diferença de hoje entre a varanda e a interna, nas agências.');
  if (br) s += '<div class="nota">✅ As taxas (' + R(op.deducaoPP) + ' por pessoa, com a taxa de serviço) já estão dentro do preço que os sites mostram.</div>';
  else s += seg('taxas', [{ v: 'planilha', nome: 'Como na planilha', sub: 'o preço do site já inclui ' + R(op.deducaoPP || 0) + ' de taxas por pessoa' }, { v: 'separadas', nome: 'À parte (Intercruzeiros)', sub: 'as taxas vêm por fora do preço do site' }], 'Taxas do cruzeiro', 'As agências não concordam sobre isso. Confirme com a sua.');
  s += '</div>';
  // a bordo
  s += '<div class="card mt"><h3>🍽️ A bordo</h3>';
  if (es.jantares && es.jantares.length > 1) s += seg('jantares', es.jantares.map(j => ({ v: j.id, nome: j.nome, sub: j.sub })), 'Jantares em restaurante pago', 'O jantar incluso é no restaurante principal, com mesa e horário marcados.');
  if (es.bebidas) s += seg('bebidas', es.bebidas.map(b => ({ v: b.id, nome: b.nome, sub: b.sub })), 'Bebidas', br ? 'A conta já considera umas 2 bebidas por dia por pessoa, pagas avulsas, dentro dos gastos a bordo. Os pacotes trocam essa parte.' : 'A planilha conta 2 bebidas por dia por pessoa, pagas avulsas e já dentro do cartão de gastos.');
  s += '</div>';
  // em terra
  s += (br ? cartaoAntesBR(op, c) : '') + '<div class="card mt"><h3>' + (br ? '🏖️ Nas paradas' : '🏛️ Em terra') + '</h3>';
  if (es.programa && es.programa.length) s += seg('programa', es.programa.map(p => ({ v: p.id, nome: p.nome + (p.padrao ? (br ? ' (orçamento)' : ' (planilha)') : ''), sub: (br ? R(p.brlPP) : '€ ' + num(p.eurPP, 2)) + ' por pessoa · ' + p.sub })), br ? 'Programa nas ' + paradasBR(op).length + ' paradas' : 'Programa nos 5 portos', 'Almoço, transporte e entradas. Do completo para o misto o corte é no almoço: ' + (br ? 'nenhum passeio fica de fora.' : 'nenhuma entrada fica de fora.'));
  if (navioDe(op)) { const dr = difRoteiro(op, S); s += seg('roteiro', [{ v: 'nao', nome: 'Só o previsto', sub: 'os passeios e almoços ' + (br ? 'do orçamento' : 'da planilha') }, { v: 'sim', nome: 'Com as trocas de vocês', sub: Math.abs(dr) > .004 ? (br ? 'R$ ' : '€ ') + num(Math.abs(dr), 2) + (dr < 0 ? ' a menos' : ' a mais') + ' por pessoa' : 'nada foi trocado ainda' }], 'Trocas na aba Dia a dia', 'Quem escolhe outro passeio, almoço ou jantar no ⏰ Dia a dia vê a diferença aqui.') + '<button type="button" class="btn sec peq" data-ir="dias">⏰ Abrir o Dia a dia</button>'; }
  const hot = c.linhas.find(l => l.id === 'hotel'), sg = c.linhas.find(l => l.id === 'seguro');
  if (hot && !br) s += '<div class="campo"><label class="rotulo" for="inHotel">Hotel em Barcelona, 2 noites, total (R$)</label><input type="number" id="inHotel" min="0" step="10" value="' + Math.round(hot.v) + '"> <button type="button" class="btn sec peq" data-zera="hotel">usar a planilha</button><div class="nota">' + R(hot.planilha) + ' na planilha · <a href="' + esc(D.linkHotel || '#') + '" target="_blank" rel="noopener">ver preços no Booking</a></div></div>';
  if (sg) s += '<div class="campo"><label class="rotulo" for="inSeguro">Seguro viagem, total (R$)</label><input type="number" id="inSeguro" min="0" step="10" value="' + Math.round(sg.v) + '"> <button type="button" class="btn sec peq" data-zera="seguro">' + usarPl + '</button><div class="nota">' + R(sg.planilha) + ' ' + daPl + ' · ' + (br ? 'cobertura nacional: de 7 a 15 reais por dia por pessoa' : 'mínimo de € 30 mil de cobertura (Schengen)') + '</div></div>';
  s += '</div>';
  if (!br) {
  // aéreo
  const ano = aereoAno(), vals = ano.map(h => h.preco), rec = ano.filter(h => Date.parse(h.d) >= agora - 30 * 864e5).sort((a, b) => a.preco - b.preco)[0];
  const aer = S.aereo[op.id] != null ? S.aereo[op.id] : op.aereoPP;
  const botAer = [{ v: Math.round(op.aereoPP), nome: 'Orçamento', sub: 'valor da planilha para ' + op.curto }];
  if (vals.length >= 5) botAer.push({ v: Math.round(quantil(vals, .5)), nome: 'Promoção típica', sub: 'mediana das promoções para Barcelona/Madri no ano' });
  if (rec) botAer.push({ v: Math.round(rec.preco), nome: 'Melhor dos últimos 30 dias', sub: 'promoção de ' + dt(rec.d) });
  s += '<div class="card mt"><h3>✈️ Aéreo</h3><div class="campo"><span class="rotulo">Passagem ida e volta, por pessoa</span><div class="seg">' +
    botAer.map(b => { const at = Math.abs(aer - b.v) < 1, d = (b.v - aer) * c.pessoas; return '<button type="button" data-aereo="' + b.v + '" class="' + (at ? 'ativo' : '') + '"><b>' + esc(b.nome) + ' · ' + R(b.v) + '</b><small>' + esc(b.sub) + '</small><span class="dif' + (at ? '' : d < 0 ? ' desce' : ' sobe') + '">' + (at ? '✓ escolhido' : Rs(d) + ' no total') + '</span></button>'; }).join('') +
    '</div><div style="margin-top:8px"><label class="nota" for="inAereo">ou digite o preço que você achou: </label><input type="number" id="inAereo" min="0" step="10" value="' + Math.round(aer) + '"></div></div></div>';
  }
  // dinheiro
  s += '<div class="card mt"><h3>💳 Dinheiro na viagem</h3>';
  s += seg('nivel', Object.keys(D.cartao.niveis).map(n => ({ v: n, nome: n + ' — ' + moe().s + ' ' + D.cartao.niveis[n] + '/dia', sub: (br ? 'a bordo, mais ' + R(D.livre.niveis[n]) + '/dia em terra' : '€ ' + num(D.cartao.niveis[n] * D.cartao.dias * c.pessoas) + ' no total') + (n === D.cartao.padrao ? (br ? ' (orçamento)' : ' (planilha)') : '') })), br ? 'Gastos livres por pessoa' : 'Cartão de gastos (dinheiro livre por pessoa)', br ? 'A bordo tudo é em dólar: água, refrigerante, café, drinque e foto. Em terra, água de coco, picolé e lembrança.' : 'O enxuto não paga nem as entradas dos passeios; o confortável fica no limite certo (aba ONDE COMER).');
  s += seg('forma', D.formas.map(f => ({ v: f.id, nome: f.nome, sub: (f.taxa === 'turismo' ? 'câmbio turismo' : 'câmbio comercial') + (f.spread ? ' + spread ' + num(f.spread, 1) + '%' : '') + ' + IOF ' + num(f.iof, 1) + '%' })), br ? 'Como pagar a conta do navio, que é em dólar' : 'Como pagar o que é em euro');
  s += seg('spread0', [{ v: false, nome: 'Com spread normal', sub: 'como a instituição cobra hoje' }, { v: true, nome: 'Conversão sem spread', sub: 'promoção de "taxa zero"' }], 'Spread do câmbio');
  const eh = (D.cambio[moeda()] || {}).comercial || D.cambioPlanilha, es1 = S.euroSim || eh;
  s += '<div class="campo"><label class="rotulo" for="inEuro">E se o ' + moe().um + ' mudar? <span id="lbEuro">R$ ' + num(es1, 2) + (S.euroSim ? '' : ' (hoje)') + '</span></label><input type="range" id="inEuro" min="' + (Math.floor(eh * 8) / 10).toFixed(2) + '" max="' + (Math.ceil(eh * 13) / 10).toFixed(2) + '" step="0.05" value="' + es1.toFixed(2) + '"><div class="nota">Arraste para testar o orçamento com o ' + moe().um + ' mais caro ou mais barato. ' + (S.euroSim ? '<button type="button" class="btn sec peq" id="euroHoje">Voltar ao ' + moe().um + ' de hoje</button>' : '') + '</div></div>';
  s += seg('reserva', [{ v: '0', nome: 'Sem reserva', sub: 'como ' + daPl }, { v: '5', nome: '5% de reserva', sub: 'folga pequena' }, { v: '10', nome: '10% de reserva', sub: 'o mais usado em planejamento de viagem' }], 'Reserva para imprevistos');
  s += '<div class="campo"><label class="rotulo" for="inExtras">Extras (compras, presentes, outros) (R$)</label><input type="number" id="inExtras" min="0" step="50" value="' + (S.extras || 0) + '"></div>';
  s += '<button type="button" class="btn sec" id="limpa">↺ Voltar tudo ao padrão</button></div>';
  s += '</div>';
  // total (fica parado ao rolar)
  s += '<div class="fixo"><div class="card"><div class="rotulo">Total simulado · ' + esc(op.curto) + ' · ' + quemTxt(np) + '</div><div class="gigante">' + R(c.total) + '</div><div style="margin:8px 0">' + pill(vt) + '</div>';
  s += '<div class="linha">Sem mudanças (preços de hoje): ' + R(pad) + ' · sua simulação: <b class="' + (c.total <= pad ? 'desce' : 'sobe') + '">' + Rs(c.total - pad) + '</b></div>';
  s += '<div class="linha">' + (br ? 'Orçamento: ' : 'Planilha: ') + R(c.planilha) + ' · teto original: ' + R(tetoN()) + ' (' + Rs(c.total - tetoN()) + ') · por pessoa: ' + R(c.total / c.pessoas) + '</div>';
  s += '<div class="rolar mt"><table><tr><th>Item</th><th class="num">' + (br ? 'Orçamento' : 'Planilha') + '</th><th class="num">Agora</th><th class="num">Diferença</th></tr>';
  c.linhas.forEach(l => {
    const d = l.v - (l.planilha || 0);
    s += '<tr class="' + (l.mudou ? 'mudou' : '') + '"><td>' + esc(l.nome) + (l.vivo ? '<span class="selo vivo">ao vivo</span>' : '') + (l.novo ? '<span class="selo novo">novo</span>' : '') + '<div class="nota">' + esc(l.det) + '</div>' + (l.nota ? '<details><summary>de onde vem</summary><div class="nota">' + esc(l.nota) + '</div></details>' : '') + '</td><td class="num">' + (l.planilha ? R(l.planilha) : '—') + '</td><td class="num"><b>' + R(l.v) + '</b></td><td class="num ' + (d < -0.5 ? 'desce' : d > 0.5 ? 'sobe' : '') + '">' + (Math.abs(d) >= 1 ? Rs(d) : '=') + '</td></tr>';
  });
  s += '<tr class="total"><td>TOTAL ' + (np === 1 ? 'de 1 pessoa' : 'das ' + np + ' pessoas') + '</td><td class="num">' + R(c.planilha) + '</td><td class="num">' + R(c.total) + '</td><td class="num">' + Rs(c.total - c.planilha) + '</td></tr>';
  s += '<tr><td colspan="4" class="nota">Câmbio usado: ' + R(c.taxa, 4) + ' por ' + moe().um + '. Linhas em azul = o que você mudou.</td></tr></table></div></div></div>';
  s += '</div>';
  // no celular o total fica sempre à vista, no pé da tela
  s += '<button type="button" class="barraT"><span>Total simulado</span><b>' + R(c.total) + '</b><i class="' + (c.total < pad - 1 ? 'desce' : c.total > pad + 1 ? 'sobe' : '') + '">' + (Math.abs(c.total - pad) >= 1 ? Rs(c.total - pad) : 'sem mudança') + '</i></button>';
  el.innerHTML = s;
  $('.barraT', el).addEventListener('click', () => $('.fixo', el).scrollIntoView({ behavior: 'smooth', block: 'start' }));
  ligarOpcoes(el);
  $$('[data-campo]', el).forEach(b => b.addEventListener('click', () => { let v = b.dataset.v; if (v === 'true') v = true; else if (v === 'false') v = false; poeS(simula(b.dataset.campo, v)); salvar(); renderTudo(); }));
  $$('[data-cen]', el).forEach(b => b.addEventListener('click', () => { poeS(estCen(cenarios()[+b.dataset.cen])); salvar(); renderTudo(); }));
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
  $('#limpa', el).addEventListener('click', () => { poeS(arruma(Object.assign(PADRAO(), { opcao: S.opcao, n: nDe(S) }))); salvar(); renderTudo(); });
}

// ---------------------------------------------------------------- PROMOÇÕES
let filtro = null;
// o título fala de uma temporada (2026/2027) que não inclui o ano da viagem: avisa, para ninguém contar com o desconto
function outraEpoca(titulo, op) {
  const ano = +op.embarque.slice(0, 4), t = [...String(titulo || '').matchAll(/\b(20\d\d)\s?[\/–-]\s?(?:20)?(\d\d)\b/g)].map(m => [+m[1], 2000 + +m[2]]).filter(x => x[1] - x[0] === 1);
  return t.length && !t.some(x => ano >= x[0] && ano <= x[1]) ? t[0][0] + '/' + String(t[0][1]).slice(2) : '';
}
function promoHTML(p, op) {
  const ac = acaoP(p), nova = p.nova ? '<span class="pill bom peq">NOVA</span> ' : '';
  let vered = '';
  if (ac && ac.tipo === 'aereo') vered = pill(veredAereo(ac.valor, op), true) + ' ';
  else if (alvoP(p)) vered = '<span class="pill normal peq">🔥 abaixo do preço-alvo</span> ';
  const t = okURL(p.link) ? '<a href="' + esc(p.link) + '" target="_blank" rel="noopener" title="' + esc(p.resumo || '') + '">' + esc(p.titulo) + '</a>' : esc(p.titulo);
  let botao = '';
  if (ac) {
    const rot = { aereo: '🧮 Simular este preço', desconto: '🧮 Simular ' + (ac.pct || '') + '% de desconto', spread0: '🧮 Simular sem spread' }[ac.tipo] || '🧮 Simular';
    botao = '<button class="btn peq" data-sim="' + esc(JSON.stringify({ a: ac, t: p.titulo, f: p.fonte })) + '">' + rot + '</button>';
  }
  return '<div class="promo"><div><div class="t">' + nova + vered + t + '</div><div class="m">' + esc(p.icone + ' ' + p.categoria + ' · ' + p.fonte + ' · ' + quando(p.quando)) + (p.preco ? ' · ' + R(p.preco) : '') + (focoP(p) ? ' · 🎯 do seu interesse' : '') + '</div>' + (outraEpoca(p.titulo, op) ? '<div class="m">⚠️ fala da temporada ' + outraEpoca(p.titulo, op) + '; a viagem é em ' + op.embarque.slice(0, 4) + '</div>' : '') + '</div><div class="acoes">' + botao + (okURL(p.link) ? '<a class="btn sec peq" href="' + esc(p.link) + '" target="_blank" rel="noopener">Abrir ↗</a>' : '') + '</div></div>';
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
  const nDest = lista.filter(p => focoP(p) || alvoP(p)).length;
  if (filtro == null) filtro = nDest ? '!' : '*';
  let s = '<p class="dica-txt">' + (ehBR() ? 'Promoções e notícias das últimas semanas. ⭐ Destaques = o que serve para a viagem pelo Brasil (cruzeiro nacional, MSC, Santos, Rio, Búzios, Salvador, Maceió...). As outras listas são as mesmas da Europa.' : 'Promoções e notícias das últimas semanas. ⭐ Destaques = do seu interesse (Barcelona, Espanha, Costa, Mediterrâneo...) ou abaixo do preço-alvo. Nas passagens, o selo diz se o preço é bom para a opção ' + esc(op.curto) + '.') + '</p>';
  s += '<div class="chips"><button data-f="!" class="' + (filtro === '!' ? 'ativo' : '') + '">⭐ Destaques (' + nDest + ')</button><button data-f="*" class="' + (filtro === '*' ? 'ativo' : '') + '">Todas (' + lista.length + ')</button>' +
    cats.map(c => { const p0 = lista.find(p => p.categoria === c); return '<button data-f="' + esc(c) + '" class="' + (filtro === c ? 'ativo' : '') + '">' + esc(p0.icone + ' ' + c) + ' (' + lista.filter(p => p.categoria === c).length + ')</button>'; }).join('') + '</div>';
  const vis = lista.filter(p => filtro === '*' || (filtro === '!' ? (focoP(p) || alvoP(p)) : p.categoria === filtro));
  s += '<div class="card">' + (vis.length ? vis.map(p => promoHTML(p, op)).join('') : '<p class="vazio">Nada aqui ainda.</p>') + '</div>';
  el.innerHTML = s;
  $$('.chips button', el).forEach(b => b.addEventListener('click', () => { filtro = b.dataset.f; renderPromocoes(); }));
  ligarPromos(el);
}

// ---------------------------------------------------------------- PLANILHA
let abaXls = 0;
function renderPlanilha() {
  const el = $('#aba-planilha'); if (ehBR()) return renderPlanilhaBR(el);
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
    (ehBR() ? '' : '<p class="dica-txt">Voos de ' + nomeMes(D.viagem.embarque) + ' só aparecem nos buscadores a partir de ~' + nomeMes(somaMes(isoMes(D.viagem.embarque), -11)) + ' (as companhias vendem cerca de 11 meses antes). Quando aparecerem, ative "Acompanhar preços" no Google Voos.</p>') + '</div>';
  s += '<div class="card mt"><h2>Como funciona</h2><div class="linha">' + (D.ajuda || []).map(x => '• ' + esc(x)).join('<br>') + '</div></div>';
  el.innerHTML = s;
  ligarAjustes(el);
}

// =====================================================================================================
// VIAGEM PELO BRASIL: guia dos navios e dos portos. Conteúdo geral de viagem: nada pessoal aqui.
// Mesmo formato do dia_dados.js. Diferenças: preços em reais por pessoa (em terra) e em dólar (a bordo, onde a
// conta do navio é em dólar: o painel converte com IOF). v: 1 = conferido na internet em 24/12/2026.
// No texto, valores por extenso ("205 reais"): o conferidor do app do celular barra cifrão com número grande.
// =====================================================================================================
const BORDO_BR = {
  virtuosa: {
    nome: 'MSC Virtuosa', app: 'aplicativo MSC for Me', terminal: 'Concais, Armazém 25, no porto de Santos', sessoes: ['19:30', '21:00', '22:15'], rateio: 1, dolar: 1, pacote3: 139,
    explorar: 'Galleria Virtuosa, com o teto de LED de 80 metros, o Starship Club do barman robô e a Ponte do Himalaia, no alto.',
    pacotes: { 3: { 2: 'indochine', 5: 'butcher', 7: 'teppan' }, 7: { 1: 'tacos', 2: 'butcher', 3: 'indochine', 4: 'sushi', 5: 'teppan', 6: 'butcher', 7: 'indochine' } },
    turnos: [{ id: '1', nome: '1º turno', h: '18:45' }, { id: '2', nome: '2º turno', h: '21:30' }],
    cafe: [
      { id: 'bufe', i: '🥐', nome: 'Bufê Marketplace', onde: 'deck 15, na popa', ini: '06:30', fim: '11:00', m: 40, x: 'O mais prático em dia de porto: frutas, ovos, pães e frios, sem hora marcada. Depois das 8h30 enche.' },
      { id: 'mesa', i: '🍳', nome: 'Restaurante Blue Danube, à mesa', onde: 'deck 5', ini: '07:00', fim: '09:00', m: 60, v: 1, x: 'Café servido na mesa, com calma. Bom nos dias de mar.' },
      { id: 'cabine', i: '🛏️', nome: 'Na cabine', onde: 'pedir na noite anterior', ini: '07:00', fim: '10:00', m: 30, e: 5, x: 'Pendurem o pedido na porta antes de dormir. A entrega costuma ter taxa, conforme a tarifa: confirmem no aplicativo.' }],
    almoco: [
      { id: 'abufe', i: '🍝', nome: 'Bufê Marketplace', onde: 'deck 15, na popa', ini: '12:00', fim: '16:00', m: 50, x: 'Arroz, feijão, massas, grelhados, pizza e hambúrguer, tudo incluído.' },
      { id: 'amesa', i: '🍽️', nome: 'Restaurante Blue Danube, à mesa', onde: 'deck 5', ini: '12:00', fim: '14:00', m: 75, v: 1, x: 'Cardápio incluído, com garçom. Boa pedida no dia de mar.' },
      { id: 'atacos', i: '🌮', nome: 'HOLA! Tacos e Cantina', onde: 'deck 6', ini: '12:00', fim: '22:00', m: 60, e: 18, x: 'Mexicano à vontade, cerca de US$ 18.' }],
    janta: [
      { id: 'principal', i: '🍽️', nome: 'Restaurante incluído, mesa marcada', onde: 'Blue Danube, The Opera, The Symphony ou Minuetto, decks 5 e 6', m: 90, v: 1, x: 'Entrada, massa, prato e sobremesa. O restaurante e o turno vêm no cartão da cabine. No Brasil os turnos costumam ser perto das 18h45 e das 21h30.' },
      { id: 'bufe', i: '🥗', nome: 'Bufê Marketplace', onde: 'deck 15, na popa', ini: '18:00', fim: '22:00', m: 50, x: 'Sem horário marcado e com roupa simples. Depois das 22h continua a pizza.' },
      { id: 'butcher', i: '🥩', nome: "Butcher's Cut", onde: 'deck 7', ini: '19:00', fim: '23:00', m: 100, e: 55, v: 1, x: 'Carnes, menu fechado de US$ 55. Em pacote com outros restaurantes sai mais barato.' },
      { id: 'teppan', i: '🔥', nome: 'Kaito Teppanyaki', onde: 'deck 7', ini: '19:00', fim: '23:00', m: 90, e: 55, x: 'Chapa na frente de vocês, com show do cozinheiro. Cerca de US$ 55.' },
      { id: 'indochine', i: '🍜', nome: 'Indochine', onde: 'deck 6', ini: '18:30', fim: '22:00', m: 90, e: 40, x: 'Cozinha do Vietnã com toque francês. As fontes divergem no preço (de 30 a 78 dólares): confirmem no aplicativo.' },
      { id: 'sushi', i: '🍣', nome: 'Kaito Sushi', onde: 'deck 7', ini: '19:00', fim: '23:00', m: 70, e: 30, x: 'Por prato: cerca de US$ 30 por pessoa.' },
      { id: 'tacos', i: '🌮', nome: 'HOLA! Tacos e Cantina', onde: 'deck 6', ini: '12:00', fim: '22:00', m: 60, e: 18, x: 'Mexicano à vontade, cerca de US$ 18.' }],
    noite: [
      { id: 'show', i: '🎭', nome: 'Show no Le Grand Théâtre', onde: 'decks 6 e 7', m: 40, v: 1, x: 'Três sessões por noite, de uns 40 minutos. É de graça, mas precisa reservar no aplicativo: façam isso no 1º dia para a semana toda.' },
      { id: 'musica', i: '🎶', nome: 'Música ao vivo na Galleria Virtuosa', onde: 'decks 6 e 7', m: 60, v: 1, x: 'A rua coberta do navio, com teto de LED de 80 metros, desfiles e festas.' },
      { id: 'robo', i: '🤖', nome: 'Rob, o barman robô', onde: 'Starship Club, na Galleria', m: 50, v: 1, x: 'Olhar é de graça; o drinque é pago, em dólar.' },
      { id: 'festa', i: '🪩', nome: 'Festa da noite', onde: 'Sky Lounge ou Attic Club, deck 18', m: 90, late: 1, h: '23:00', v: 1, x: 'Nas saídas do Brasil costuma haver White Party e Flower Power (anos 60 e 70). Levem uma roupa branca.' },
      { id: 'cedo', i: '😴', nome: 'Dormir cedo', onde: 'cabine', m: 0, x: 'Bom na véspera de porto cedo.' }],
    pisc: { frio: ['Tropical Pool', 'deck 15', 'Tem teto que abre e fecha.'], calor: ['Atmosphere Pool', 'deck 15', 'A principal, no centro do navio, com telão e música. Cheguem antes das 10h para pegar espreguiçadeira.'] },
    piscinas: [
      ['🏊', 'Atmosphere Pool', 'deck 15', 'A principal, ao ar livre, com telão e música.'],
      ['🌧️', 'Tropical Pool', 'deck 15', 'Tem teto de vidro que abre e fecha: salva o dia de chuva.'],
      ['🌅', 'Horizon Pool', 'na popa, decks 16 a 18', 'De frente para a esteira do navio. À noite vira pista de festa.'],
      ['🧘', 'Solarium, só para adultos', 'decks 15 e 18', 'Mais silencioso. Confirmem a idade mínima.'],
      ['🛝', '4 toboáguas e Ponte do Himalaia', 'no alto do navio', 'De graça. Abrem conforme o vento.'],
      ['🎳', 'Boliche, simulador de F1 e cinema XD', 'área de jogos', 'Pagos à parte, em dólar.'],
      ['💆', 'MSC Aurea Spa', 'deck 7', 'Das 9h às 21h. O circuito de águas e as massagens são pagos: no dia de porto costuma haver desconto.']],
    comida: [
      ['Bufê Marketplace', 'deck 15', 0, [['06:30', '11:00', 'café'], ['12:00', '16:00', 'almoço'], ['16:00', '18:00', 'lanche'], ['18:00', '22:00', 'jantar'], ['22:00', '26:00', 'pizza']]],
      ['Restaurantes à mesa', 'decks 5 e 6', 0, [['07:00', '09:00', 'café'], ['12:00', '14:00', 'almoço'], ['18:45', '22:30', 'jantar']]],
      ['HOLA! Tacos e Cantina', 'deck 6', 1, [['12:00', '22:00', 'mexicano']]],
      ["Butcher's Cut e Kaito", 'deck 7', 1, [['12:00', '14:30', 'almoço'], ['19:00', '23:00', 'jantar']]],
      ['Indochine', 'deck 6', 1, [['18:30', '22:00', 'jantar']]],
      ['Sorvete, crepe e chocolate', 'Galleria Virtuosa', 1, [['10:00', '23:00', 'doces']]]],
    buraco: 'Quase não há hora sem comida: o bufê fica aberto cerca de 20 horas por dia e só para entre 11h e meio-dia e de madrugada.',
    chaDas: null, temas: { 1: 'Festa de saída no deck, com o navio deixando o canal de Santos.', 3: 'Dia no mar: costuma ser a noite de gala. Separem a roupa arrumada.', 5: 'White Party e Flower Power costumam cair no meio da semana: levem uma roupa branca.', 7: 'Última noite: malas na porta.' },
    reservar: [['Antes de embarcar', 'Restaurantes pagos, pacote de bebidas, spa e excursões no site ou no MSC for Me: sai mais barato que a bordo. Façam o check-in on-line e imprimam as etiquetas das malas.'], ['No 1º dia, assim que entrar', 'Reservem no MSC for Me os shows da semana inteira, que são de graça, e confiram a mesa do jantar. Cadastrem um cartão de crédito internacional: a conta de bordo é em dólar.'], ['Na véspera de cada porto', 'Vejam no aplicativo a hora de "todos a bordo" e, em Búzios, como pegar a senha do barquinho.']],
    dicas: ['A conta de bordo é em dólar, com IOF de 3,5% na fatura. Cartão só nacional não é aceito.', 'Água, refrigerante e café expresso são pagos: garrafa de água US$ 2,90, refrigerante US$ 3,60, cerveja de US$ 6,50 a 7,50 e coquetel US$ 11, mais 15% de serviço no bar.', 'A taxa de serviço já vem dentro do preço do cruzeiro vendido aqui.', 'Equipe e avisos em português nas saídas do Brasil. Wi-Fi é pago, de 50 a 100 reais por dia.']
  },
  musica: {
    nome: 'MSC Musica', app: 'aplicativo MSC for Me', terminal: 'Píer Mauá, no centro do Rio', sessoes: ['19:00', '21:00'], rateio: 1, dolar: 1, pacote3: 139,
    explorar: "o Bar della Cascata, com o piano sobre a água, o Teatro La Scala e o deck 13 inteiro.",
    pacotes: { 3: { 2: 'sushi', 4: 'butcher', 7: 'butcher' }, 7: { 1: 'pizza', 2: 'sushi', 3: 'butcher', 4: 'butcher', 5: 'sushi', 6: 'pizza', 7: 'butcher' } },
    turnos: [{ id: '1', nome: '1º turno', h: '19:00' }, { id: '2', nome: '2º turno', h: '21:30' }],
    cafe: [
      { id: 'bufe', i: '🥐', nome: 'Bufê Gli Archi', onde: 'deck 13', ini: '07:00', fim: '10:00', m: 40, v: 1, x: 'O mais prático em dia de porto. O navio é menor: às 8h30 já tem fila.' },
      { id: 'mesa', i: '🍳', nome: "Restaurante L'Oleandro, à mesa", onde: 'deck 5', ini: '07:30', fim: '09:30', m: 60, v: 1, x: 'Café servido na mesa, com calma. Bom no dia de mar.' },
      { id: 'cabine', i: '🛏️', nome: 'Na cabine', onde: 'pedir na noite anterior', ini: '07:00', fim: '10:00', m: 30, e: 5, x: 'Pendurem o pedido na porta antes de dormir. A entrega costuma ter taxa, conforme a tarifa.' }],
    almoco: [
      { id: 'abufe', i: '🍝', nome: 'Bufê Gli Archi', onde: 'deck 13', ini: '11:30', fim: '16:30', m: 50, v: 1, x: 'Arroz, feijão, massas e grelhados, tudo incluído.' },
      { id: 'amesa', i: '🍽️', nome: "Restaurante L'Oleandro, à mesa", onde: 'deck 5', ini: '12:00', fim: '14:00', m: 75, v: 1, x: 'Cardápio incluído, com garçom.' },
      { id: 'asushi', i: '🍣', nome: 'Kaito Sushi', onde: 'deck 7', ini: '12:00', fim: '15:00', m: 60, e: 25, x: 'Por prato: cerca de US$ 25 por pessoa.' }],
    janta: [
      { id: 'principal', i: '🍽️', nome: 'Restaurante incluído, mesa marcada', onde: "L'Oleandro (deck 5) ou Belle Epoque (deck 6)", m: 90, v: 1, x: 'Entrada, massa, prato e sobremesa. O restaurante e o turno vêm no cartão da cabine. Um guia do navio informa 19h e 21h30 num salão e 18h15 e 20h45 no outro.' },
      { id: 'bufe', i: '🥗', nome: 'Bufê Gli Archi', onde: 'deck 13', ini: '19:00', fim: '22:00', m: 50, v: 1, x: 'Sem horário marcado e com roupa simples.' },
      { id: 'butcher', i: '🥩', nome: "Butcher's Cut", onde: 'novo na reforma de 2026', ini: '19:00', fim: '23:00', m: 100, e: 55, x: 'Carnes, menu fechado de US$ 55.' },
      { id: 'sushi', i: '🍣', nome: 'Kaito Sushi', onde: 'deck 7', ini: '19:00', fim: '24:00', m: 70, e: 30, x: 'Por prato: cerca de US$ 30 por pessoa.' },
      { id: 'pizza', i: '🍕', nome: 'Pizzaria do Gli Archi', onde: 'deck 13', ini: '19:00', fim: '22:30', m: 55, e: 10, x: 'Pizza de forno, de US$ 6 a 10.' }],
    noite: [
      { id: 'show', i: '🎭', nome: 'Show no Teatro La Scala', onde: 'decks 6 e 7', m: 45, v: 1, x: 'Cerca de 1.100 lugares, com sessões às 19h e às 21h. Reservem no aplicativo no 1º dia.' },
      { id: 'musica', i: '🎶', nome: 'Música ao vivo nos bares', onde: 'Bar della Cascata (deck 5) e Crystal Lounge (deck 7)', m: 60, v: 1, x: 'Piano sobre a cascata do átrio e bandas nos salões.' },
      { id: 'festa', i: '🪩', nome: 'Festa da noite', onde: 'piscina ou discoteca, deck 13', m: 90, late: 1, h: '23:00', x: 'Nas saídas do Brasil costuma haver White Party e Flower Power. Levem uma roupa branca.' },
      { id: 'cedo', i: '😴', nome: 'Dormir cedo', onde: 'cabine', m: 0, x: 'Bom na véspera de porto cedo.' }],
    pisc: { frio: ['La Spiaggia Pool', 'deck 13', 'Tem teto de vidro.'], calor: ['Copacabana Pool', 'deck 13', 'A principal, das 7h às 19h, com palco ao lado. Cheguem antes das 10h para pegar espreguiçadeira.'] },
    piscinas: [
      ['🏊', 'Copacabana Pool', 'deck 13', 'A principal, das 7h às 19h, com palco e música.'],
      ['🌧️', 'La Spiaggia Pool', 'deck 13', 'Com teto de vidro: serve em dia de chuva.'],
      ['♨️', 'Banheiras de hidromassagem', 'deck 13', 'Em volta das duas piscinas.'],
      ['🎾', 'Quadra e minigolfe', 'decks do alto', 'De graça.'],
      ['💆', 'MSC Aurea Spa', 'deck 13', 'Das 8h às 20h, pago em dólar.'],
      ['ℹ️', 'Sem toboágua', 'navio de 2006, reformado em 2026', 'É metade do tamanho do Virtuosa: menos atrações, menos fila.']],
    comida: [
      ['Bufê Gli Archi', 'deck 13', 0, [['07:00', '10:00', 'café'], ['11:30', '16:30', 'almoço'], ['16:30', '17:00', 'chá'], ['19:00', '24:00', 'jantar']]],
      ['Restaurantes à mesa', 'decks 5 e 6', 0, [['07:30', '09:30', 'café'], ['12:00', '14:00', 'almoço'], ['18:15', '23:00', 'jantar']]],
      ['Kaito Sushi', 'deck 7', 1, [['12:00', '15:00', 'sushi'], ['19:00', '24:00', 'sushi']]],
      ["Butcher's Cut", 'reforma de 2026', 1, [['19:00', '23:00', 'jantar']]],
      ['Pizzaria do Gli Archi', 'deck 13', 1, [['19:00', '22:30', 'pizza']]]],
    buraco: 'O bufê abre quase o dia todo, mas para das 10h às 11h30 e das 17h às 19h. Quem volta do porto nessa hora toma o chá antes das 17h ou espera o jantar.',
    chaDas: '16:00', chaTxt: 'De graça, das 16h às 17h no Gli Archi, deck 13. Depois o bufê fecha até o jantar.',
    temas: { 1: 'Festa de saída no deck, com o navio passando pelo Pão de Açúcar.', 4: 'Dia no mar: costuma ser a noite de gala. Separem a roupa arrumada.', 5: 'White Party e Flower Power costumam cair no meio da semana: levem uma roupa branca.', 7: 'Última noite: malas na porta.' },
    reservar: [['Antes de embarcar', 'Restaurantes pagos, pacote de bebidas, spa e excursões no site ou no MSC for Me: sai mais barato que a bordo. Façam o check-in on-line e imprimam as etiquetas das malas.'], ['No 1º dia, assim que entrar', 'Reservem os shows da semana, que são de graça, e confiram a mesa do jantar. Cadastrem um cartão de crédito internacional: a conta de bordo é em dólar.'], ['Na véspera de cada porto', 'Vejam no aplicativo a hora de "todos a bordo". Búzios, Ilha Grande e Ilhabela são de barquinho: peguem a senha cedo.']],
    dicas: ['A conta de bordo é em dólar, com IOF de 3,5% na fatura. Cartão só nacional não é aceito.', 'Água, refrigerante e café expresso são pagos: garrafa de água US$ 2,90, refrigerante US$ 3,60, cerveja de US$ 6,50 a 7,50 e coquetel US$ 11, mais 15% de serviço no bar.', 'A taxa de serviço já vem dentro do preço do cruzeiro vendido aqui.', 'Em 20/12/2026 o navio ficou cerca de duas horas só com a energia de emergência, logo depois de sair de Santos. A MSC informou que resolveu e que não houve risco; a causa não foi divulgada.', 'Três das cinco paradas são de barquinho: quem tem dificuldade para andar deve avisar na recepção.']
  }
};

// barquinho que leva do navio parado no mar até o cais (Búzios, Ilha Grande e Ilhabela)
const BARQ = mp => ['barq', '🛥️', 35, 'Barquinho do navio até o cais', 'A descida é por senha, em grupos. Peguem a de vocês assim que o aplicativo avisar: quem desce cedo ganha quase uma hora.', { ir: 1, v: 1, mp }];
const BARQ2 = mp => ['barq2', '🛥️', 40, 'Fila e barquinho de volta ao navio', 'A fila cresce na última hora antes do limite: por isso o roteiro volta com folga.', { ir: 1, v: 1, mp }];

const PORTOS_BR = {
  // ------------------------------------------------------------------------------ cidades de embarque
  santos: {
    nome: 'Santos', pais: 'São Paulo', l: 'pt', centro: 'Praça Mauá, Santos', porto: 'Concais, Terminal de Passageiros, Santos', zona: 'em Santos', padrao: { almoco: 'history', jantar: 'calixto' },
    comer: [
      { id: 'history', t: 'mesa', nome: 'Nosso Bar History', e: 35, m: 65, ini: '11:30', fim: '15:30', v: 1, onde: 'centro histórico', x: 'Almoço executivo a partir de 29,90 reais, perto do bonde e do Museu do Café.' },
      { id: 'pastel', t: 'rua', nome: 'Pasteluxo Grill', e: 25, m: 40, ini: '10:00', fim: '22:00', v: 1, onde: 'Santos', x: 'Pastel e lanche, uns 25 reais por pessoa.' },
      { id: 'orla', t: 'rua', nome: 'Quiosque na orla', e: 45, m: 60, ini: '10:00', fim: '24:00', onde: 'orla do Gonzaga e do Boqueirão', x: 'Porção de peixe ou camarão para dividir, de frente para o mar.' },
      { id: 'temaki', t: 'mesa', nome: 'Temakeria Santista', e: 60, m: 65, ini: '18:00', fim: '23:30', v: 1, onde: 'Santos', x: 'Japonês simples e bem falado.' },
      { id: 'calixto', t: 'mesa', nome: 'Bistrô Calixto', e: 65, m: 75, ini: '18:00', fim: '23:00', v: 1, onde: 'Santos', x: 'Bistrô citado entre os bons e baratos da cidade. O preço é estimativa.' },
      { id: 'olimpia', t: 'mesa', nome: 'Olímpia', e: 130, m: 90, ini: '12:00', fim: '23:30', v: 1, onde: 'Santos', x: 'Mais arrumado, com pratos a partir de 120 reais. Bom para brindar a véspera.' }],
    livre: [
      { id: 'centro', i: '⚽', nome: 'Centro histórico: Pelé, bonde e café', sub: 'o melhor de Santos num dia', pad: 1, tr: 14, alm: { rua: 'pastel', mesa: 'history' }, levar: ['Tênis: são ruas de pedra', 'Cartão ou Pix para as entradas'],
        passos: [
          ['tx', '🚕', 15, 'Aplicativo até o centro histórico', 'Uns 5 km do Gonzaga. De dia dá para ir de ônibus também.', { ir: 1, mp: 'Museu Pelé, Santos' }],
          ['pele', '⚽', 60, 'Museu Pelé', 'De graça, de terça a domingo, das 10h às 17h30.', { ab: '10:00', fe: '17:30', fx: [1], v: 1, mp: 'Museu Pelé, Santos' }],
          ['bonde', '🚋', 45, 'Bonde turístico', '7 reais, das 11h às 17h, de terça a domingo. A volta passa pelos casarões do centro.', { an: 5, e: 7, ab: '11:00', fe: '17:00', fx: [1], v: 1, mp: 'Bonde turístico de Santos' }],
          '@alm',
          ['cafe', '☕', 60, 'Museu do Café', 'Na antiga Bolsa do Café, com vitral e salão de pregões. 10 reais, e o expresso da cafeteria vale a parada.', { an: 5, e: 10, ab: '09:00', fe: '18:00', ul: '17:00', fx: [1], v: 1, mp: 'Museu do Café, Santos' }],
          ['serrat', '🚡', 75, 'Monte Serrat, de bondinho', '36 reais (33 fora do fim de semana), das 8h às 20h. Lá de cima dá para ver o porto inteiro e o terminal do navio.', { an: 10, e: 36, ab: '08:00', fe: '20:00', o: 2, v: 1, mp: 'Monte Serrat, Santos' }],
          ['deck', '🌅', 50, 'Fim de tarde nos jardins da orla', 'Sete quilômetros de jardim de frente para o mar.', { an: 15, o: 1, mp: 'Jardins da orla de Santos' }]],
        volta: [['tx2', '🚕', 15, 'De volta ao hotel', '', { ir: 1 }]] },
      { id: 'orla', fim: 1, i: '🏖️', nome: 'Orla, praia e aquário', sub: 'dia leve, sem hora marcada', tr: 6, alm: { rua: 'orla', mesa: 'orla' }, levar: ['Roupa de banho e protetor solar'],
        passos: [
          ['pe', '🚶', 10, 'Do hotel até a praia', '', { ir: 1, mp: 'Praia do Gonzaga, Santos' }],
          ['jard', '🌳', 60, 'Jardins da orla', 'Um dos maiores jardins de praia do mundo, plano e com ciclovia.', { mp: 'Jardins da orla de Santos' }],
          ['aqua', '🐧', 60, 'Aquário de Santos', 'Pinguins e tubarões, na Ponta da Praia. 20 reais.', { an: 10, e: 20, ab: '09:00', fe: '18:00', fx: [1], v: 1, mp: 'Aquário de Santos' }],
          '@alm',
          ['praia', '🏖️', 100, 'Praia do Gonzaga', 'Aluguem cadeira e guarda-sol na barraca.', { o: 3, mp: 'Praia do Gonzaga, Santos' }],
          ['pesc', '🚢', 40, 'Deck do Pescador', 'Na entrada do canal: os navios passam a poucos metros.', { an: 15, o: 1, mp: 'Deck do Pescador, Santos' }]],
        volta: [['pe2', '🚶', 15, 'De volta ao hotel', '', { ir: 1 }]] },
      { id: 'guaruja', i: '⛴️', nome: 'Guarujá, do outro lado da balsa', sub: 'mar mais limpo', tr: 18, alm: { rua: 'guaR', mesa: 'guaM' }, levar: ['Roupa de banho e protetor solar'],
        comer: [
          { id: 'guaR', t: 'rua', nome: 'Quiosque em Pitangueiras', e: 40, m: 50, ini: '10:00', fim: '20:00', onde: 'Praia das Pitangueiras', x: 'Pastel, porção e água de coco.' },
          { id: 'guaM', t: 'mesa', nome: 'Restaurante na orla do Guarujá', e: 80, m: 75, ini: '12:00', fim: '22:00', onde: 'Praia das Pitangueiras', x: 'Peixe e camarão. Olhem o preço na porta.' }],
        passos: [
          ['bal', '⛴️', 45, 'Balsa e aplicativo até Pitangueiras', 'A travessia sai da Ponta da Praia e leva uns 10 minutos.', { ir: 1, mp: 'Balsa Santos Guarujá' }],
          ['pit', '🏖️', 130, 'Praia das Pitangueiras', '', { mp: 'Praia das Pitangueiras, Guarujá' }],
          '@alm',
          ['ens', '🏝️', 80, 'Praia da Enseada', '', { an: 15, o: 1, mp: 'Praia da Enseada, Guarujá' }]],
        volta: [['bal2', '⛴️', 50, 'Balsa de volta e hotel', 'No domingo à tarde a fila de carros é longa; a pé quase não espera.', { ir: 1 }]] }]
  },
  rio: {
    nome: 'Rio de Janeiro', pais: 'Rio de Janeiro', l: 'pt', centro: 'Praça Mauá, Rio de Janeiro', porto: 'Píer Mauá, Rio de Janeiro', zona: 'no Rio', padrao: { almoco: 'boteco', jantar: 'angu' },
    comer: [
      { id: 'boteco', t: 'mesa', nome: 'Boteco de bairro, prato do dia', e: 50, m: 65, ini: '11:30', fim: '17:00', onde: 'Urca, Flamengo ou Copacabana', x: 'Prato feito caprichado e chope. O preço é estimativa.' },
      { id: 'maua', t: 'rua', nome: 'Recanto da Praça Mauá', e: 30, m: 45, ini: '11:00', fim: '18:00', v: 1, onde: 'Praça Mauá', x: 'Prato do dia de 20 a 40 reais, a poucos passos do navio.' },
      { id: 'mate', t: 'rua', nome: 'Mate, biscoito de polvilho e sanduíche', e: 28, m: 35, ini: '09:00', fim: '19:00', onde: 'nas praias', x: 'O lanche clássico da areia.' },
      { id: 'angu', t: 'mesa', nome: 'Angu do Gomes', e: 50, m: 75, ini: '11:30', fim: '23:00', v: 1, onde: 'Largo de São Francisco da Prainha', x: 'Casa tradicional da região do porto, a 5 minutos da Praça Mauá.' },
      { id: 'colombo', t: 'mesa', nome: 'Confeitaria Colombo', e: 65, m: 60, ini: '11:00', fim: '18:00', fx: [0], onde: 'Rua Gonçalves Dias, 32, Centro', x: 'De 1894, com espelhos enormes. Vale nem que seja para o café.' },
      { id: 'touring', t: 'mesa', nome: 'Il Piccolo, no Edifício Touring', e: 95, m: 85, ini: '12:00', fim: '23:00', v: 1, onde: 'Praça Mauá', x: 'No prédio reaberto ao lado do terminal: entradas perto de 35 reais e pratos perto de 90.' }],
    livre: [
      { id: 'cartao', cheio: 1, i: '⛰️', nome: 'Cristo Redentor e Pão de Açúcar', sub: 'os dois cartões-postais no mesmo dia', pad: 1, tr: 44, alm: { rua: 'boteco', mesa: 'boteco' }, levar: ['Ingressos com hora marcada no celular', 'Boné, protetor solar e água', 'Documento para a tarifa de brasileiro'],
        passos: [
          ['tx', '🚕', 25, 'Aplicativo até o Cosme Velho', 'É de onde sai o trem do Corcovado.', { ir: 1, mp: 'Trem do Corcovado, Rio de Janeiro' }],
          ['cristo', '⛪', 130, 'Cristo Redentor, de trem', '139 reais no trem, com saídas das 8h às 18h, ou 87 na van das Paineiras. Vão cedo: à tarde as nuvens costumam cobrir o alto.', { e: 139, ab: '08:00', fe: '18:00', ul: '17:00', v: 1, u: 'https://www.tremdocorcovado.rio/', mp: 'Cristo Redentor' }],
          ['tx2', '🚕', 25, 'Aplicativo até a Urca', '', { ir: 1, mp: 'Praia Vermelha, Rio de Janeiro' }],
          '@alm',
          ['pao', '🚠', 130, 'Pão de Açúcar, de bondinho', '165 reais para brasileiros (o preço cheio é 205). Subam no meio da tarde e fiquem para o pôr do sol, perto das 18h30.', { an: 5, e: 165, ab: '08:30', fe: '20:00', ul: '18:30', v: 1, u: 'https://bondinho.com.br/', mp: 'Bondinho Pão de Açúcar' }],
          ['mur', '🌅', 40, 'Mureta da Urca', 'Pastel e cerveja olhando a baía.', { an: 15, bolso: 25, o: 1, mp: 'Mureta da Urca' }]],
        volta: [['tx3', '🚕', 25, 'De volta ao hotel', '', { ir: 1 }]] },
      { id: 'centro', fim: 1, i: '🔭', nome: 'Praça Mauá e centro histórico', sub: 'ao lado do navio, quase tudo a pé', tr: 10, alm: { rua: 'maua', mesa: 'maua' }, levar: ['Celular guardado fora das ruas movimentadas'],
        passos: [
          ['vlt', '🚊', 20, 'VLT até a Praça Mauá', '5 reais, com o cartão por aproximação. A Parada dos Museus fica na porta.', { ir: 1, v: 1, mp: 'Parada dos Museus VLT, Rio de Janeiro' }],
          ['amanha', '🔭', 90, 'Museu do Amanhã', '40 reais, de quinta a terça, das 10h às 18h. Fecha às quartas.', { e: 40, ab: '10:00', fe: '18:00', ul: '17:00', fx: [3], v: 1, u: 'https://museudoamanha.org.br/', mp: 'Museu do Amanhã' }],
          ['boul', '🎨', 40, 'Boulevard Olímpico e mural Etnias', 'O calçadão do porto, com o AquaRio e a roda-gigante no fim.', { an: 5, o: 2, mp: 'Boulevard Olímpico, Rio de Janeiro' }],
          '@alm',
          ['colo', '🏛️', 60, 'Rua Gonçalves Dias e Theatro Municipal por fora', 'Nos dias úteis dá para entrar na Confeitaria Colombo. No domingo o centro fica vazio: vão de VLT, não a pé.', { an: 15, o: 1, mp: 'Theatro Municipal do Rio de Janeiro' }],
          ['selar', '🪜', 50, 'Escadaria Selarón e Arcos da Lapa', 'De graça.', { an: 15, o: 2, mp: 'Escadaria Selarón' }]],
        volta: [['tx3', '🚕', 20, 'De volta ao hotel', '', { ir: 1 }]] },
      { id: 'praia', i: '🏖️', nome: 'Copacabana, Ipanema e Arpoador', sub: 'praia e pôr do sol', tr: 16, alm: { rua: 'mate', mesa: 'boteco' }, levar: ['Roupa de banho e canga', 'Só o necessário: nada de corrente ou relógio'],
        passos: [
          ['met', '🚇', 30, 'Metrô até Copacabana', 'Linha 1, estação Cardeal Arcoverde.', { ir: 1, mp: 'Praia de Copacabana' }],
          ['copa', '🏖️', 130, 'Praia de Copacabana', 'Cadeira e guarda-sol se alugam na barraca.', { mp: 'Praia de Copacabana' }],
          '@alm',
          ['ipa', '🌊', 90, 'Praia de Ipanema', '', { an: 15, o: 2, mp: 'Praia de Ipanema' }],
          ['arp', '🌅', 50, 'Pôr do sol na Pedra do Arpoador', 'No verão o sol se põe no mar, perto das 18h30.', { an: 10, o: 1, mp: 'Pedra do Arpoador' }]],
        volta: [['met2', '🚇', 35, 'De volta ao hotel', '', { ir: 1 }]] }]
  },
  // ------------------------------------------------------------------------------ paradas do navio
  buzios: {
    nome: 'Búzios', pais: 'Rio de Janeiro', l: 'pt', tender: 1, margem: 20, centro: 'Rua das Pedras, Búzios', porto: 'Porto Veleiro, Búzios', zona: 'no centro de Búzios',
    alerta: 'O navio fica parado no mar e a volta é de barquinho. A fila cresce na última hora: voltem ao cais com folga.',
    comer: [
      { id: 'quilo', t: 'rua', nome: 'Restaurante a quilo no centro', e: 38, m: 45, ini: '11:30', fim: '17:00', v: 1, onde: 'perto da Rua das Pedras', x: 'De 60 a 70 reais o quilo: um prato sai por uns 35 a 40.' },
      { id: 'michou', t: 'rua', nome: 'Chez Michou, crepes', e: 45, m: 45, ini: '12:00', fim: '24:00', v: 1, onde: 'Rua das Pedras', x: 'A creperia mais famosa da cidade, de 30 a 60 reais.' },
      { id: 'madame', t: 'mesa', nome: 'Madame Bardot', e: 50, m: 65, ini: '11:30', fim: '17:00', v: 1, onde: 'Av. José Bento Ribeiro Dantas, 805', x: 'Executivo por 49,90 reais, perto da Orla Bardot.' },
      { id: 'peixe', t: 'mesa', nome: 'Peixe na Orla Bardot', e: 95, m: 80, ini: '12:00', fim: '23:00', onde: 'Orla Bardot', x: 'Com vista para o navio. Olhem o preço na porta: varia muito.' }],
    progs: [
      { id: 'escuna', i: '⛵', nome: 'Escuna pelas praias e centro', sub: 'o passeio clássico de Búzios', pad: 1, tr: 0, alm: { rua: 'quilo', mesa: 'madame' }, levar: ['Roupa de banho por baixo', 'Protetor solar, boné e canga', 'Cartão da cabine e documento com foto'],
        passos: [
          BARQ('Porto Veleiro, Búzios'),
          ['orlab', '📸', 30, 'Orla Bardot', 'A estátua da Brigitte Bardot, os pescadores de bronze e o navio ao fundo.', { o: 3, mp: 'Orla Bardot, Búzios' }],
          ['esc', '⛵', 150, 'Escuna: praias, ilhas e mergulho', 'De 80 a 95 reais, mais uns 10 de taxa de embarque. Passa por várias praias e para para banho. Há saídas durante todo o dia: combinem a hora da volta antes de pagar.', { pf: [100, 'Praia do Canto e Orla Bardot', 'No nível econômico a escuna (95 reais) fica de fora. A praia do centro é de graça.'], e: 95, ab: '09:00', fe: '17:00', v: 1, mp: 'Escunas Búzios, Orla Bardot' }],
          '@alm',
          ['pedras', '🛍️', 40, 'Rua das Pedras', 'Lojas, sorvete e ateliês.', { an: 5, o: 2, mp: 'Rua das Pedras, Búzios' }],
          ['ossos', '🏖️', 55, 'Praia dos Ossos e Igreja de Sant’Ana', 'Quinze minutos a pé pela orla, água calma.', { an: 15, o: 1, mp: 'Praia dos Ossos, Búzios' }]],
        volta: [BARQ2('Porto Veleiro, Búzios')] },
      { id: 'ape', econ: 1, i: '🏖️', nome: 'Praias a pé: Ossos, Azeda e Azedinha', sub: 'de graça, com trilha curta', tr: 0, alm: { rua: 'quilo', mesa: 'madame' }, levar: ['Roupa de banho por baixo', 'Tênis ou papete para a trilha', 'Água: na Azeda há pouca estrutura'],
        passos: [
          BARQ('Porto Veleiro, Búzios'),
          ['orlab', '📸', 30, 'Orla Bardot', 'A estátua da Brigitte Bardot e os pescadores de bronze.', { mp: 'Orla Bardot, Búzios' }],
          ['ossos', '⛪', 30, 'Praia dos Ossos e Igreja de Sant’Ana', '', { an: 15, o: 1, mp: 'Praia dos Ossos, Búzios' }],
          ['azeda', '🏖️', 110, 'Praias Azeda e Azedinha', 'Trilha curta a partir dos Ossos. Água clara e calma, área protegida.', { an: 12, mp: 'Praia Azeda, Búzios' }],
          '@alm',
          ['pedras', '🛍️', 40, 'Rua das Pedras', 'Lojas, sorvete e ateliês.', { an: 5, o: 2, mp: 'Rua das Pedras, Búzios' }]],
        volta: [BARQ2('Porto Veleiro, Búzios')] },
      { id: 'buggy', i: '🚙', nome: 'Buggy pelas praias e mirantes', sub: 'Geribá, Ferradura e João Fernandes', tr: 0, alm: { rua: 'michou', mesa: 'madame' }, levar: ['Roupa de banho por baixo', 'Protetor solar e boné'],
        passos: [
          BARQ('Porto Veleiro, Búzios'),
          ['bug', '🚙', 150, 'Passeio de buggy', 'De 100 a 150 reais, com saída da orla. Perguntem se o preço é por pessoa e a hora exata da volta.', { e: 125, v: 1, mp: 'Orla Bardot, Búzios' }],
          '@alm',
          ['pedras', '🛍️', 50, 'Rua das Pedras', '', { an: 5, o: 2, mp: 'Rua das Pedras, Búzios' }],
          ['orlab', '📸', 30, 'Orla Bardot', '', { o: 1, mp: 'Orla Bardot, Búzios' }]],
        volta: [BARQ2('Porto Veleiro, Búzios')] }]
  },
  salvador: {
    nome: 'Salvador', pais: 'Bahia', l: 'pt', centro: 'Elevador Lacerda, Salvador', porto: 'Terminal Marítimo de Salvador', zona: 'no Pelourinho',
    alerta: 'Fiquem nas ruas movimentadas do Pelourinho, com celular e corrente guardados. Para a Barra e o Bonfim, vão e voltem de aplicativo.',
    comer: [
      { id: 'acaraje', t: 'rua', nome: 'Acarajé no Pelourinho', e: 25, m: 35, ini: '10:00', fim: '22:00', v: 1, onde: 'Terreiro de Jesus', x: 'De 12 a 18 reais cada um. Peçam "frio" se não quiserem pimenta.' },
      { id: 'senac', t: 'mesa', nome: 'Restaurante-escola do Senac', e: 55, m: 70, ini: '11:30', fim: '15:30', fx: [0], v: 1, onde: 'Largo do Pelourinho', x: 'Bufê de comida baiana, de 45 a 60 reais, de segunda a sábado.' },
      { id: 'cantina', t: 'mesa', nome: 'Cantina da Lua', e: 60, m: 70, ini: '11:00', fim: '22:00', v: 1, onde: 'Terreiro de Jesus', x: 'Pratos de 40 a 75 reais, com mesas na praça.' },
      { id: 'moqueca', t: 'mesa', nome: 'Moqueca para dividir', e: 60, m: 90, ini: '11:30', fim: '22:00', v: 1, onde: 'Pelourinho', x: 'A de peixe para duas pessoas vai de 60 a 120 reais. Demora uns 40 minutos para sair.' },
      { id: 'barraR', t: 'rua', nome: 'Barraca no Porto da Barra', e: 35, m: 45, ini: '09:00', fim: '18:00', z: 'barra', onde: 'Praia do Porto da Barra', x: 'Queijo coalho, água de coco e acarajé.' },
      { id: 'barraM', t: 'mesa', nome: 'Restaurante na orla da Barra', e: 80, m: 75, ini: '11:30', fim: '23:00', z: 'barra', onde: 'perto do Farol da Barra', x: 'Peixe e moqueca com vista. Preço estimado.' }],
    progs: [
      { id: 'pelo', i: '🎨', nome: 'Pelourinho e Cidade Baixa, a pé', sub: 'sai andando do navio', pad: 1, tr: 0, alm: { rua: 'acaraje', mesa: 'senac' }, levar: ['Tênis: são ladeiras de pedra', 'Água e boné', 'Pouca coisa à vista'],
        passos: [
          ['pe', '🚶', 20, 'Do navio ao Elevador Lacerda', 'Cerca de 800 metros, plano, pela Avenida da França.', { ir: 1, v: 1, mp: 'Elevador Lacerda, Salvador' }],
          ['elev', '🛗', 25, 'Elevador Lacerda e a vista da Baía', 'De graça. A Praça Municipal, lá em cima, tem a melhor foto da Baía de Todos-os-Santos.', { v: 1, mp: 'Elevador Lacerda, Salvador' }],
          ['cat', '⛪', 35, 'Catedral Basílica, no Terreiro de Jesus', 'Entrada de 10 reais.', { pf: [15, 'Terreiro de Jesus e a catedral por fora', 'No nível econômico a entrada (10 reais) fica de fora.'], an: 8, e: 10, ab: '09:00', fe: '17:00', v: 1, mp: 'Catedral Basílica de Salvador' }],
          ['fran', '✨', 15, 'Igreja de São Francisco, só por fora', 'A igreja do ouro está fechada para restauro, com previsão até 2029.', { an: 3, o: 1, v: 1, mp: 'Igreja de São Francisco, Salvador' }],
          ['amado', '📚', 40, 'Fundação Casa de Jorge Amado', '20 reais, de segunda a sexta das 9h30 às 19h e no sábado das 9h às 18h. Às quartas é de graça.', { pf: [10, 'Casa de Jorge Amado por fora', 'No nível econômico a entrada (20 reais) fica de fora.'], an: 5, e: 20, ab: '09:30', fe: '19:00', fx: [0], v: 1, u: 'https://www.jorgeamado.org.br/', mp: 'Fundação Casa de Jorge Amado' }],
          ['largo', '🎨', 35, 'Largo do Pelourinho e as ladeiras coloridas', '', { an: 2, mp: 'Largo do Pelourinho, Salvador' }],
          '@alm',
          ['terc', '✨', 30, 'Igreja da Ordem Terceira', 'Fachada toda entalhada em pedra. 10 reais, de segunda a sábado, das 9h às 16h30.', { an: 5, e: 10, ab: '09:00', fe: '16:30', fx: [0], opc: 1, v: 1, mp: 'Igreja da Ordem Terceira de São Francisco, Salvador' }],
          ['merc', '🛍️', 45, 'Mercado Modelo', 'Artesanato, rendas e berimbau, aos pés do elevador e no caminho do navio.', { an: 15, ab: '09:00', fe: '18:00', o: 2, mp: 'Mercado Modelo, Salvador' }]],
        volta: [['pe2', '🚶', 20, 'A pé de volta ao navio', 'Plano, uns 800 metros.', { ir: 1, mp: 'Terminal Marítimo de Salvador' }]] },
      { id: 'bonfim', i: '🎀', nome: 'Igreja do Bonfim e Pelourinho', sub: 'fitinha no gradil e sorvete na Ribeira', tr: 26, alm: { rua: 'acaraje', mesa: 'cantina' }, levar: ['Ombros cobertos na igreja', 'Água e boné'],
        passos: [
          ['tx', '🚕', 25, 'Aplicativo até o Bonfim', 'Uns 8 km. Chamem na saída do terminal.', { ir: 1, mp: 'Igreja do Senhor do Bonfim, Salvador' }],
          ['bonf', '🎀', 45, 'Igreja do Senhor do Bonfim', 'De graça. Amarrem a fitinha no gradil e façam três pedidos.', { mp: 'Igreja do Senhor do Bonfim, Salvador' }],
          ['rib', '🍨', 45, 'Orla da Ribeira e sorvete', 'A sorveteria tradicional fica na praça.', { an: 10, bolso: 18, o: 1, mp: 'Sorveteria da Ribeira, Salvador' }],
          ['tx2', '🚕', 30, 'Aplicativo até o Terreiro de Jesus', '', { ir: 1, mp: 'Terreiro de Jesus, Salvador' }],
          ['largo', '🎨', 45, 'Largo do Pelourinho e as ladeiras coloridas', '', { mp: 'Largo do Pelourinho, Salvador' }],
          '@alm',
          ['elev', '🛗', 20, 'Elevador Lacerda', 'De graça: desçam por ele para o navio.', { an: 8, v: 1, mp: 'Elevador Lacerda, Salvador' }],
          ['merc', '🛍️', 40, 'Mercado Modelo', '', { an: 3, ab: '09:00', fe: '18:00', o: 2, mp: 'Mercado Modelo, Salvador' }]],
        volta: [['pe2', '🚶', 20, 'A pé de volta ao navio', '', { ir: 1, mp: 'Terminal Marítimo de Salvador' }]] },
      { id: 'barra', i: '🗼', nome: 'Farol da Barra e praia', sub: 'água calma na baía', z: 'barra', tr: 26, alm: { rua: 'barraR', mesa: 'barraM' }, levar: ['Roupa de banho por baixo', 'Protetor solar e canga'],
        passos: [
          ['tx', '🚕', 25, 'Aplicativo até o Porto da Barra', 'Uns 6 km.', { ir: 1, mp: 'Praia do Porto da Barra, Salvador' }],
          ['praia', '🏖️', 130, 'Praia do Porto da Barra', 'Água calma e rasa. Enche no fim de semana.', { mp: 'Praia do Porto da Barra, Salvador' }],
          '@alm',
          ['farol', '🗼', 50, 'Farol da Barra e Museu Náutico', 'O farol mais antigo do país. O preço da entrada é estimativa.', { an: 12, e: 20, ab: '09:00', fe: '18:00', fx: [1], o: 2, mp: 'Farol da Barra, Salvador' }]],
        volta: [['tx2', '🚕', 35, 'Aplicativo de volta ao navio', 'No fim da tarde o trânsito aperta.', { ir: 1, mp: 'Terminal Marítimo de Salvador' }]] },
      { id: 'tour', i: '🚐', nome: 'City tour com guia', sub: 'Barra, Bonfim e Pelourinho de van', tr: 0, alm: { rua: 'acaraje', mesa: 'cantina' },
        passos: [
          ['tour', '🚐', 240, 'City tour panorâmico com guia', 'Cerca de 185 reais por pessoa. Fechem com agência credenciada na saída do terminal e combinem a volta até as 15h.', { e: 185, v: 1, mp: 'Terminal Marítimo de Salvador' }],
          '@alm'],
        volta: [['pe2', '🚶', 25, 'Elevador Lacerda e a pé até o navio', '', { ir: 1, mp: 'Terminal Marítimo de Salvador' }]] }]
  },
  maceio: {
    nome: 'Maceió', pais: 'Alagoas', l: 'pt', margem: 10, centro: 'Praia de Pajuçara, Maceió', porto: 'Porto de Maceió, Jaraguá', zona: 'na orla de Pajuçara', mare: 1,
    alerta: 'As piscinas naturais dependem da maré baixa. O horário daqui foi calculado: confirmem na tábua de marés da Marinha perto da viagem.',
    comer: [
      { id: 'tapioca', t: 'rua', nome: 'Tapioqueiras da orla', e: 20, m: 30, ini: '10:00', fim: '22:00', v: 1, onde: 'calçadão de Pajuçara e Ponta Verde', x: 'De 8 a 15 reais cada tapioca. Peçam a de coco com queijo.' },
      { id: 'barraca', t: 'mesa', nome: 'Barraca de praia', e: 50, m: 65, ini: '10:00', fim: '18:00', v: 1, onde: 'Praia de Pajuçara', x: 'Peixe frito e sururu com o pé na areia, de 30 a 60 reais por pessoa.' },
      { id: 'imperador', t: 'mesa', nome: 'Imperador dos Camarões', e: 90, m: 75, ini: '11:30', fim: '23:00', v: 1, onde: 'Rua Dr. Antônio Gouveia, 607, Pajuçara', x: 'A casa do chiclete de camarão. Até 90 reais por pessoa.' },
      { id: 'gungaR', t: 'rua', nome: 'Petisco na barraca do Gunga', e: 45, m: 45, ini: '09:00', fim: '17:00', z: 'gunga', onde: 'Praia do Gunga', x: 'Porção para dividir.' },
      { id: 'gungaM', t: 'mesa', nome: 'Almoço na barraca do Gunga', e: 75, m: 65, ini: '11:00', fim: '16:00', z: 'gunga', onde: 'Praia do Gunga', x: 'Peixe e camarão à beira da lagoa. Preço estimado.' }],
    progs: [
      { id: 'jangada', meses: [1, 2], i: '⛵', nome: 'Jangada nas piscinas naturais', sub: 'direto do navio: a maré boa é de manhã', pad: 1, tr: 12, alm: { rua: 'tapioca', mesa: 'imperador' }, levar: ['Roupa de banho por baixo', 'Máscara de mergulho, se tiverem', 'Capa à prova d’água para o celular', 'Dinheiro trocado ou Pix'],
        passos: [
          ['tx', '🚕', 15, 'Aplicativo do porto até Pajuçara', 'Uns 3 km. O preço muda com a hora: vejam no celular antes de sair do terminal.', { ir: 1, mp: 'Praia de Pajuçara, Maceió' }],
          ['jang', '⛵', 115, 'Jangada até as piscinas naturais', 'De 50 a 60 reais por pessoa, saindo da areia. Neste dia a maré mais baixa é perto das 10h (0,3 m) e a água fica boa até umas 11h30: vão direto.', { pf: [100, 'Banho de mar em Pajuçara', 'No nível econômico a jangada (55 reais) fica de fora. A praia é calma e de graça.'], e: 55, ab: '08:00', fe: '12:15', ul: '10:45', mp: 'Piscinas naturais de Pajuçara' }],
          ['praia', '🏖️', 45, 'Praia de Pajuçara', 'Mar raso e coqueiros.', { o: 2, mp: 'Praia de Pajuçara, Maceió' }],
          '@alm',
          ['feira', '🛍️', 35, 'Feira de artesanato da Pajuçara', 'Renda filé, a mais típica de Alagoas.', { an: 5, o: 2, mp: 'Feira de Artesanato da Pajuçara, Maceió' }],
          ['verde', '🌴', 45, 'Ponta Verde e a Cadeira Gigante', 'Calçadão com o letreiro da cidade.', { an: 15, o: 1, mp: 'Ponta Verde, Maceió' }]],
        volta: [['tx2', '🚕', 20, 'Aplicativo de volta ao porto', '', { ir: 1, mp: 'Porto de Maceió, Jaraguá' }]] },
      { id: 'jangadaT', meses: [3, 4, 12], i: '⛵', nome: 'Orla e jangada nas piscinas naturais', sub: 'a maré boa é perto do meio-dia', pad: 1, tr: 12, alm: { rua: 'tapioca', mesa: 'imperador' }, levar: ['Roupa de banho por baixo', 'Máscara de mergulho, se tiverem', 'Capa à prova d’água para o celular', 'Dinheiro trocado ou Pix'],
        passos: [
          ['tx', '🚕', 15, 'Aplicativo do porto até a Ponta Verde', 'Uns 4 km. O preço muda com a hora: vejam no celular antes de sair do terminal.', { ir: 1, mp: 'Ponta Verde, Maceió' }],
          ['verde', '🌴', 45, 'Ponta Verde e a Cadeira Gigante', 'Calçadão com o letreiro da cidade.', { o: 2, mp: 'Ponta Verde, Maceió' }],
          ['feira', '🛍️', 25, 'Feira de artesanato da Pajuçara', 'Renda filé, a mais típica de Alagoas.', { an: 12, o: 1, mp: 'Feira de Artesanato da Pajuçara, Maceió' }],
          ['jang', '⛵', 115, 'Jangada até as piscinas naturais', 'De 50 a 60 reais por pessoa, saindo da areia. Neste dia a maré mais baixa é perto das 12h30 (0,4 m) e a água fica boa das 11h10 às 13h50.', { pf: [100, 'Banho de mar em Pajuçara', 'No nível econômico a jangada (55 reais) fica de fora. A praia é calma e de graça.'], an: 5, e: 55, ab: '11:10', fe: '14:00', ul: '12:15', mp: 'Piscinas naturais de Pajuçara' }],
          '@alm'],
        volta: [['tx2', '🚕', 20, 'Aplicativo de volta ao porto', '', { ir: 1, mp: 'Porto de Maceió, Jaraguá' }]] },
      { id: 'orla', econ: 1, i: '🌴', nome: 'Pajuçara e Ponta Verde a pé', sub: 'praia calma e calçadão', tr: 12, alm: { rua: 'tapioca', mesa: 'barraca' }, levar: ['Roupa de banho por baixo', 'Protetor solar e boné'],
        passos: [
          ['tx', '🚕', 15, 'Aplicativo do porto até Pajuçara', 'Uns 3 km.', { ir: 1, mp: 'Praia de Pajuçara, Maceió' }],
          ['praia', '🏖️', 130, 'Praia de Pajuçara', 'Mar raso e coqueiros. Cadeira e guarda-sol se alugam na barraca.', { mp: 'Praia de Pajuçara, Maceió' }],
          '@alm',
          ['feira', '🛍️', 35, 'Feira de artesanato da Pajuçara', 'Renda filé, a mais típica de Alagoas.', { an: 5, o: 2, mp: 'Feira de Artesanato da Pajuçara, Maceió' }],
          ['verde', '🌴', 50, 'Ponta Verde e a Cadeira Gigante', '', { an: 15, o: 1, mp: 'Ponta Verde, Maceió' }]],
        volta: [['tx2', '🚕', 20, 'Aplicativo de volta ao porto', '', { ir: 1, mp: 'Porto de Maceió, Jaraguá' }]] },
      { id: 'gunga', i: '🥥', nome: 'Praia do Gunga', sub: '43 km, coqueiral entre lagoa e mar', z: 'gunga', tr: 75, alm: { rua: 'gungaR', mesa: 'gungaM' }, levar: ['Roupa de banho por baixo', 'Protetor solar', 'Telefone do motorista'],
        passos: [
          ['car', '🚐', 55, 'Carro combinado até o Gunga', 'De 250 a 320 reais o carro, até 4 pessoas, ida e volta com espera. A van de agência sai mais barata, mas tem hora própria.', { ir: 1, v: 1, mp: 'Praia do Gunga, Alagoas' }],
          ['mir', '📸', 20, 'Mirante do Gunga', 'O mar de coqueiros visto de cima, na beira da estrada.', { o: 2, mp: 'Mirante do Gunga' }],
          ['gun', '🏖️', 110, 'Praia do Gunga', 'De um lado o mar, do outro a Lagoa do Roteiro.', { mp: 'Praia do Gunga, Alagoas' }],
          '@alm'],
        volta: [['car2', '🚐', 60, 'Carro de volta ao porto', 'Saiam do Gunga até as 14h30.', { ir: 1, mp: 'Porto de Maceió, Jaraguá' }]] }]
  },
  ilhagrande: {
    nome: 'Ilha Grande', pais: 'Rio de Janeiro', l: 'pt', tender: 1, margem: 20, centro: 'Vila do Abraão, Ilha Grande', porto: 'Cais do Abraão, Ilha Grande', zona: 'na Vila do Abraão',
    alerta: 'O navio fica parado no mar e a volta é de barquinho. Na ilha não há carro nem banco: levem dinheiro trocado e confiram a volta do passeio.',
    comer: [
      { id: 'exec', t: 'rua', nome: 'Executivo na Vila do Abraão', e: 30, m: 45, ini: '11:30', fim: '17:00', v: 1, onde: 'Vila do Abraão', x: 'De 25 a 35 reais, com peixe ou frango.' },
      { id: 'atelie', t: 'rua', nome: 'Ateliê Cafeteria', e: 28, m: 45, ini: '11:00', fim: '18:00', v: 1, onde: 'Vila do Abraão', x: 'Prato do dia por 27,90 reais.' },
      { id: 'roots', t: 'mesa', nome: 'Lady Roots, bufê a quilo', e: 55, m: 60, ini: '11:30', fim: '17:00', v: 1, onde: 'Vila do Abraão', x: '99 reais o quilo: um prato sai por uns 50.' },
      { id: 'luamar', t: 'mesa', nome: 'Lua e Mar', e: 95, m: 80, ini: '12:00', fim: '22:00', v: 1, onde: 'Praia do Canto, Abraão', x: 'Moqueca com mesas na areia.' },
      { id: 'lanche', t: 'rua', nome: 'Lanche a bordo da escuna', e: 25, m: 25, ini: '11:00', fim: '15:00', z: 'lagoa', onde: 'na escuna', x: 'Levem sanduíche da vila ou comprem petisco a bordo.' },
      { id: 'parada', t: 'mesa', nome: 'Restaurante na parada da escuna', e: 60, m: 60, ini: '11:30', fim: '15:30', z: 'lagoa', onde: 'enseada no caminho da Lagoa Azul', x: 'A escuna costuma parar para o almoço, que não está no preço do passeio. Valor estimado.' }],
    progs: [
      { id: 'lagoa', i: '🐠', nome: 'Escuna até a Lagoa Azul', sub: 'mergulho com peixes, de 4 a 5 horas', pad: 1, z: 'lagoa', tr: 0, alm: { rua: 'lanche', mesa: 'parada' }, levar: ['Roupa de banho por baixo', 'Máscara de mergulho', 'Protetor solar e repelente', 'Dinheiro trocado ou Pix'],
        passos: [
          BARQ('Cais do Abraão, Ilha Grande'),
          ['vila', '🏘️', 40, 'Vila do Abraão', 'Ruas de areia, igreja de São Sebastião e as agências de passeio. Confirmem que a escuna volta até as 15h30.', { mp: 'Vila do Abraão, Ilha Grande' }],
          ['esc', '⛵', 120, 'Escuna: Lagoa Azul e enseadas', 'De 50 a 90 reais, mais a taxa de embarque de uns 10. Sai perto das 10h30.', { e: 80, h: '10:30', v: 1, mp: 'Lagoa Azul, Ilha Grande' }],
          '@alm',
          ['esc2', '⛵', 80, 'Última parada para mergulho e volta ao Abraão', '', { mp: 'Vila do Abraão, Ilha Grande' }]],
        volta: [BARQ2('Cais do Abraão, Ilha Grande')] },
      { id: 'ape', econ: 1, i: '🥾', nome: 'Praia Preta, ruínas e cachoeira', sub: 'trilha fácil saindo da vila', tr: 0, alm: { rua: 'exec', mesa: 'roots' }, levar: ['Tênis ou papete', 'Roupa de banho por baixo', 'Repelente e água'],
        passos: [
          BARQ('Cais do Abraão, Ilha Grande'),
          ['preta', '🏖️', 60, 'Praia Preta', 'Areia escura e água calma.', { an: 15, mp: 'Praia Preta, Ilha Grande' }],
          ['laz', '🏚️', 35, 'Ruínas do Lazareto e aqueduto', 'O antigo presídio e o aqueduto no meio da mata.', { an: 5, mp: 'Aqueduto, Ilha Grande' }],
          ['poc', '💧', 45, 'Poção, banho de cachoeira', 'A 10 minutos do aqueduto.', { an: 10, o: 2, mp: 'Poção, Ilha Grande' }],
          '@alm',
          ['vila', '🏘️', 40, 'Vila do Abraão', 'Sorvete, lojinhas e a igreja de São Sebastião.', { an: 5, o: 1, mp: 'Vila do Abraão, Ilha Grande' }]],
        volta: [BARQ2('Cais do Abraão, Ilha Grande')] },
      { id: 'lopes', i: '🏄', nome: 'Praia de Lopes Mendes', sub: 'barco e trilha curta', tr: 70, alm: { rua: 'exec', mesa: 'roots' }, levar: ['Tênis ou papete para a trilha', 'Água e lanche: na praia quase não há estrutura', 'Repelente'],
        passos: [
          BARQ('Cais do Abraão, Ilha Grande'),
          ['bt', '🚤', 45, 'Barco até o Pouso', 'Preço estimado de 60 a 80 reais, ida e volta. Comprem já a volta.', { ir: 1, mp: 'Praia do Pouso, Ilha Grande' }],
          ['tri', '🥾', 25, 'Trilha até Lopes Mendes', '', { ir: 1, mp: 'Lopes Mendes, Ilha Grande' }],
          ['lop', '🏖️', 100, 'Lopes Mendes', 'Areia fina e mar aberto: cuidado com as ondas.', { mp: 'Lopes Mendes, Ilha Grande' }],
          ['tri2', '🥾', 25, 'Trilha de volta ao Pouso', '', { ir: 1 }],
          ['bt2', '🚤', 45, 'Barco de volta ao Abraão', '', { ir: 1, mp: 'Cais do Abraão, Ilha Grande' }],
          '@alm'],
        volta: [BARQ2('Cais do Abraão, Ilha Grande')] }]
  },
  paranagua: {
    nome: 'Paranaguá', pais: 'Paraná', l: 'pt', margem: 10, centro: 'Rua da Praia, Paranaguá', porto: 'Porto de Paranaguá', zona: 'no centro de Paranaguá',
    alerta: 'A Ilha do Mel fica a quase uma hora de barco. Só vale com passeio que garanta a volta antes das 16h: o oficial é vendido a bordo.',
    comer: [
      { id: 'mercP', t: 'rua', nome: 'Mercado do Café', e: 30, m: 45, ini: '08:00', fim: '15:00', onde: 'centro histórico', x: 'Prato feito e pastel de camarão nos boxes. Preço estimado.' },
      { id: 'barreado', t: 'mesa', nome: 'Casa do Barreado', e: 75, m: 80, ini: '11:30', fim: '15:00', v: 1, onde: 'centro de Paranaguá', x: 'Carne cozida por horas em panela de barro, o prato do litoral do Paraná. As fontes vão de 38 a 110 reais, conforme o dia: confirmem.' },
      { id: 'melR', t: 'rua', nome: 'Prato feito em Encantadas', e: 35, m: 45, ini: '11:00', fim: '16:00', z: 'mel', onde: 'Vila de Encantadas, Ilha do Mel', x: 'Peixe, arroz e salada. Preço estimado.' },
      { id: 'melM', t: 'mesa', nome: 'Restaurante na Ilha do Mel', e: 70, m: 60, ini: '11:00', fim: '16:00', z: 'mel', onde: 'Vila de Encantadas, Ilha do Mel', x: 'Camarão e peixe com o pé na areia. Preço estimado.' },
      { id: 'morR', t: 'rua', nome: 'Lanche em Morretes', e: 35, m: 40, ini: '10:00', fim: '18:00', z: 'mor', onde: 'Morretes', x: 'Pastel e sorvete de gengibre. Preço estimado.' },
      { id: 'morM', t: 'mesa', nome: 'Barreado em Morretes', e: 85, m: 80, ini: '11:00', fim: '16:00', z: 'mor', onde: 'à beira do rio Nhundiaquara', x: 'A cidade do barreado. Preço estimado.' }],
    progs: [
      { id: 'mel', i: '🏝️', nome: 'Ilha do Mel de lancha', sub: 'gruta, praia e farol', pad: 1, z: 'mel', tr: 0, alm: { rua: 'melR', mesa: 'melM' }, levar: ['Roupa de banho por baixo', 'Tênis ou papete', 'Repelente e protetor solar', 'Dinheiro trocado ou Pix'],
        passos: [
          ['tras', '🚌', 25, 'Do navio ao trapiche do Rocio', 'O passeio da Serra Verde Express sai do trapiche às 9h30 e é vendido a bordo.', { ir: 1, v: 1, mp: 'Trapiche do Rocio, Paranaguá' }],
          ['lan', '🚤', 45, 'Lancha até Encantadas', 'Preço ainda não divulgado: 150 reais é estimativa. Lancha particular sai desde 1.200 reais para até 4 pessoas.', { e: 150, h: '09:30', ir: 1, mp: 'Encantadas, Ilha do Mel' }],
          ['gruta', '🪨', 50, 'Gruta das Encantadas', 'Passarela de madeira até a gruta, na ponta da praia.', { an: 10, mp: 'Gruta das Encantadas, Ilha do Mel' }],
          ['praiaM', '🏖️', 60, 'Praia de Fora', 'Mar aberto, areia larga.', { an: 5, o: 2, mp: 'Praia de Fora das Encantadas, Ilha do Mel' }],
          '@alm',
          ['farol', '🗼', 60, 'Farol das Conchas', 'A melhor vista da ilha, com uns 15 minutos de subida. Entra conforme o roteiro da lancha.', { an: 10, o: 1, mp: 'Farol das Conchas, Ilha do Mel' }]],
        volta: [['lan2', '🚤', 50, 'Lancha de volta, perto das 15h', '', { ir: 1, v: 1, mp: 'Trapiche do Rocio, Paranaguá' }], ['tras2', '🚌', 25, 'Do trapiche ao navio', '', { ir: 1, mp: 'Porto de Paranaguá' }]] },
      { id: 'centro', econ: 1, i: '🏛️', nome: 'Centro histórico e barreado', sub: 'casarões, museu e rio', tr: 8, alm: { rua: 'mercP', mesa: 'barreado' }, levar: ['Água e boné'],
        passos: [
          ['tx', '🚕', 15, 'Aplicativo ou ônibus até a Rua da Praia', '', { ir: 1, mp: 'Rua da Praia, Paranaguá' }],
          ['casa', '🏘️', 40, 'Rua da Praia e casarões coloridos', 'À beira do rio Itiberê.', { mp: 'Rua da Praia, Paranaguá' }],
          ['mae', '🏺', 70, 'Museu de Arqueologia e Etnologia da UFPR', 'No antigo Colégio dos Jesuítas, Rua XV de Novembro, 575. De graça, de terça a domingo, das 9h às 17h.', { an: 3, ab: '09:00', fe: '17:00', fx: [1], v: 1, u: 'https://mae.ufpr.br/', mp: 'Museu de Arqueologia e Etnologia da UFPR, Paranaguá' }],
          ['igr', '⛪', 25, 'Igrejas de São Benedito e do Rosário', '', { an: 6, o: 1, mp: 'Igreja de São Benedito, Paranaguá' }],
          '@alm',
          ['roc', '⛪', 45, 'Santuário do Rocio', 'Da padroeira do Paraná, à beira da baía.', { an: 20, o: 1, mp: 'Santuário do Rocio, Paranaguá' }],
          ['artP', '🛍️', 35, 'Mercado do Artesanato', '', { an: 5, o: 2, mp: 'Mercado do Artesanato, Paranaguá' }]],
        volta: [['tx2', '🚕', 15, 'De volta ao navio', '', { ir: 1, mp: 'Porto de Paranaguá' }]] },
      { id: 'morretes', i: '🚐', nome: 'Morretes e Antonina', sub: 'cidades coloniais ao pé da serra', z: 'mor', tr: 75, alm: { rua: 'morR', mesa: 'morM' }, levar: ['Telefone do motorista', 'Repelente'],
        passos: [
          ['car', '🚐', 60, 'Carro ou van até Morretes', 'Uns 45 km. Preço estimado: combinem ida, espera e volta.', { ir: 1, mp: 'Morretes, Paraná' }],
          ['mor', '🌉', 75, 'Centro de Morretes e rio Nhundiaquara', 'Casarões, ponte de ferro e bala de banana.', { mp: 'Rio Nhundiaquara, Morretes' }],
          '@alm',
          ['ant', '🏘️', 50, 'Antonina, no caminho da volta', 'Trapiche e centro antigo.', { an: 20, o: 1, mp: 'Trapiche de Antonina' }]],
        volta: [['car2', '🚐', 65, 'Carro de volta ao navio', '', { ir: 1, mp: 'Porto de Paranaguá' }]] }]
  },
  itajai: {
    nome: 'Itajaí', pais: 'Santa Catarina', l: 'pt', margem: 10, centro: 'Mercado Público de Itajaí', porto: 'Píer Turístico de Itajaí', zona: 'em Itajaí',
    comer: [
      { id: 'merI', t: 'rua', nome: 'Pastel e petisco no Mercado Público', e: 35, m: 45, ini: '10:00', fim: '16:00', onde: 'centro de Itajaí', x: 'A 800 metros do navio. No domingo parte dos boxes fecha: confirmem.' },
      { id: 'peixeI', t: 'mesa', nome: 'Peixe no centro de Itajaí', e: 70, m: 70, ini: '11:30', fim: '15:30', onde: 'centro de Itajaí', x: 'Tainha, camarão e pirão. Preço estimado.' },
      { id: 'bcR', t: 'rua', nome: 'Lanche na Avenida Central', e: 35, m: 40, ini: '10:00', fim: '23:00', z: 'bc', onde: 'Balneário Camboriú', x: 'Praças de alimentação e lanchonetes. Preço estimado.' },
      { id: 'bcM', t: 'mesa', nome: 'Restaurante na Avenida Atlântica', e: 75, m: 70, ini: '11:30', fim: '23:00', z: 'bc', onde: 'Balneário Camboriú', x: 'De frente para o mar. Preço estimado.' }],
    progs: [
      { id: 'bc', i: '🚠', nome: 'Balneário Camboriú e bondinho', sub: 'Unipraias, mata e praia', pad: 1, z: 'bc', tr: 30, alm: { rua: 'bcR', mesa: 'bcM' }, levar: ['Roupa de banho por baixo', 'Documento: quem tem 60 anos ou mais paga meia no bondinho'],
        passos: [
          ['tx', '🚕', 35, 'Aplicativo até Balneário Camboriú', '16 km pela BR-101 ou pela Rodovia Osvaldo Reis.', { ir: 1, v: 1, mp: 'Parque Unipraias, Balneário Camboriú' }],
          ['uni', '🚠', 130, 'Parque Unipraias: bondinho e trilha na mata', '80 reais; quem tem 60 anos ou mais paga 40. Abre entre 9h e 9h30, último embarque às 16h30, e para com vento forte.', { pf: [70, 'Molhe da Barra Sul', 'No nível econômico o bondinho (80 reais) fica de fora. O molhe e a passarela são de graça.'], e: 80, ab: '09:30', fe: '17:30', ul: '16:30', v: 1, u: 'https://www.unipraias.com.br/', mp: 'Parque Unipraias, Balneário Camboriú' }],
          ['lar', '🏖️', 60, 'Praia de Laranjeiras', 'Fica na última estação do bondinho. Água calma.', { o: 2, mp: 'Praia de Laranjeiras, Balneário Camboriú' }],
          '@alm',
          ['atl', '🏙️', 45, 'Avenida Atlântica e Praia Central', 'Os prédios mais altos do país.', { an: 10, o: 2, mp: 'Avenida Atlântica, Balneário Camboriú' }]],
        volta: [['tx2', '🚕', 45, 'Aplicativo de volta ao navio', 'No domingo à tarde a estrada enche: por isso a folga.', { ir: 1, mp: 'Píer Turístico de Itajaí' }]] },
      { id: 'centro', econ: 1, i: '⛪', nome: 'Itajaí a pé: matriz, mercado e molhes', sub: 'sem trânsito', tr: 8, alm: { rua: 'merI', mesa: 'peixeI' }, levar: ['Protetor solar e boné'],
        passos: [
          ['pe', '🚶', 12, 'Do navio ao centro, a pé', '', { ir: 1, v: 1, mp: 'Mercado Público de Itajaí' }],
          ['mat', '⛪', 25, 'Igreja Matriz do Santíssimo Sacramento', '', { mp: 'Igreja Matriz do Santíssimo Sacramento, Itajaí' }],
          ['mer', '🐟', 35, 'Mercado Público', 'A 800 metros do navio.', { an: 8, v: 1, mp: 'Mercado Público de Itajaí' }],
          ['mol', '🌊', 80, 'Molhes e Praia do Atalaia', 'De aplicativo, uns 10 minutos. Dá para ver os navios entrando no rio.', { an: 15, mp: 'Molhes de Itajaí' }],
          '@alm',
          ['bei', '🌅', 40, 'Calçadão da Beira-Rio', '', { an: 8, o: 1, mp: 'Avenida Beira Rio, Itajaí' }]],
        volta: [['pe2', '🚶', 15, 'A pé de volta ao navio', '', { ir: 1, mp: 'Píer Turístico de Itajaí' }]] },
      { id: 'brava', i: '🏄', nome: 'Praia Brava', sub: 'a praia bonita de Itajaí', tr: 16, alm: { rua: 'merI', mesa: 'peixeI' }, levar: ['Roupa de banho por baixo', 'Protetor solar'],
        passos: [
          ['tx', '🚕', 20, 'Aplicativo até a Praia Brava', '', { ir: 1, mp: 'Praia Brava, Itajaí' }],
          ['bra', '🏖️', 160, 'Praia Brava', 'Mar com ondas e quiosques arrumados.', { mp: 'Praia Brava, Itajaí' }],
          ['tx3', '🚕', 20, 'Aplicativo até o centro', '', { ir: 1, mp: 'Mercado Público de Itajaí' }],
          '@alm',
          ['mer', '🐟', 35, 'Mercado Público', '', { an: 5, o: 1, v: 1, mp: 'Mercado Público de Itajaí' }]],
        volta: [['pe2', '🚶', 15, 'A pé de volta ao navio', '', { ir: 1, mp: 'Píer Turístico de Itajaí' }]] }]
  },
  ilhabela: {
    nome: 'Ilhabela', pais: 'São Paulo', l: 'pt', tender: 1, margem: 20, centro: 'Vila, Ilhabela', porto: 'Píer da Vila, Ilhabela', zona: 'na Vila',
    alerta: 'O navio fica parado no mar e a fila do barquinho de volta já passou de uma hora. Levem repelente: o borrachudo não perdoa.',
    comer: [
      { id: 'pf', t: 'rua', nome: 'Prato feito na Vila', e: 34, m: 45, ini: '11:30', fim: '16:00', v: 1, onde: 'Vila', x: 'De 30 a 35 reais.' },
      { id: 'quiosque', t: 'mesa', nome: 'Quiosque com o pé na areia', e: 75, m: 70, ini: '11:00', fim: '18:00', onde: 'praias do norte', x: 'Porção de camarão ou peixe para dividir. Preço estimado.' },
      { id: 'vilaR', t: 'mesa', nome: 'Restaurante na Vila', e: 100, m: 80, ini: '12:00', fim: '23:00', onde: 'Vila', x: 'Peixe e frutos do mar. Preço estimado.' }],
    progs: [
      { id: 'norte', i: '🤿', nome: 'Vila e praias do norte', sub: 'água calma e mergulho com máscara', pad: 1, tr: 14, alm: { rua: 'pf', mesa: 'quiosque' }, levar: ['Repelente e protetor solar', 'Roupa de banho por baixo', 'Máscara de mergulho'],
        passos: [
          BARQ('Píer da Vila, Ilhabela'),
          ['cen', '🏘️', 30, 'Centro histórico da Vila', 'Igreja Matriz, antiga cadeia e o píer.', { o: 2, mp: 'Vila, Ilhabela' }],
          ['bus', '🚌', 15, 'Ônibus ou táxi até o Viana', 'São 2,8 km da Vila.', { ir: 1, v: 1, mp: 'Praia do Viana, Ilhabela' }],
          ['via', '🤿', 120, 'Praia do Viana ou Siriúba', 'Água calma e pedras com peixes. Quem quiser aluga equipamento.', { mp: 'Praia do Viana, Ilhabela' }],
          '@alm',
          ['bus2', '🚌', 15, 'De volta à Vila', '', { ir: 1, mp: 'Vila, Ilhabela' }]],
        volta: [BARQ2('Píer da Vila, Ilhabela')] },
      { id: 'escunaI', i: '⛵', nome: 'Escuna pelas praias', sub: 'duas ou três paradas para banho', tr: 0, alm: { rua: 'pf', mesa: 'vilaR' }, levar: ['Repelente e protetor solar', 'Roupa de banho por baixo'],
        passos: [
          BARQ('Píer da Vila, Ilhabela'),
          ['esc', '⛵', 170, 'Escuna', 'De 90 a 200 reais, conforme a duração. Peguem a que volta até as 14h.', { e: 120, v: 1, mp: 'Píer da Vila, Ilhabela' }],
          '@alm',
          ['cen', '🏘️', 30, 'Centro histórico da Vila', '', { an: 5, o: 1, mp: 'Vila, Ilhabela' }]],
        volta: [BARQ2('Píer da Vila, Ilhabela')] },
      { id: 'ape', econ: 1, i: '🏖️', nome: 'Vila e Santa Tereza, a pé', sub: 'de graça, perto do barquinho', tr: 0, alm: { rua: 'pf', mesa: 'vilaR' }, levar: ['Repelente e protetor solar', 'Roupa de banho por baixo'],
        passos: [
          BARQ('Píer da Vila, Ilhabela'),
          ['cen', '🏘️', 40, 'Centro histórico da Vila', 'Igreja Matriz, antiga cadeia e o píer.', { mp: 'Vila, Ilhabela' }],
          ['san', '🏖️', 130, 'Praia de Santa Tereza', 'A 1 km da Vila, com sombra e água calma.', { an: 15, v: 1, mp: 'Praia de Santa Tereza, Ilhabela' }],
          '@alm'],
        volta: [BARQ2('Píer da Vila, Ilhabela')] },
      { id: 'sul', i: '🌴', nome: 'Perequê e praias do sul', sub: 'orla com ciclovia', tr: 28, alm: { rua: 'pf', mesa: 'vilaR' }, levar: ['Repelente e protetor solar', 'Roupa de banho por baixo'],
        passos: [
          BARQ('Píer da Vila, Ilhabela'),
          ['bus', '🚌', 25, 'Ônibus ou táxi até o Perequê', 'São 4,1 km da Vila.', { ir: 1, v: 1, mp: 'Praia do Perequê, Ilhabela' }],
          ['per', '🏖️', 130, 'Praia do Perequê e orla', '', { mp: 'Praia do Perequê, Ilhabela' }],
          ['bus2', '🚌', 25, 'De volta à Vila', '', { ir: 1, mp: 'Vila, Ilhabela' }],
          '@alm'],
        volta: [BARQ2('Píer da Vila, Ilhabela')] }]
  }
};
const PRECO_EXC_BR = { buzios: 190, salvador: 210, maceio: 240, ilhagrande: 230, paranagua: 260, itajai: 260, ilhabela: 220 };

// ---- escalas de cada navio, um item por dia: [porto, tipo, chega, sai]. O dia 1 é o do embarque.
const ESCALAS_BR = {
  virtuosa: [['santos', 'embarque', null, 1020], ['buzios', 'porto', 540, 1140], [null, 'mar'], ['salvador', 'porto', 480, 1020], ['maceio', 'porto', 540, 1020], [null, 'mar'], [null, 'mar'], ['santos', 'desembarque', 390, null]],
  musica: [['rio', 'embarque', null, 1080], ['buzios', 'porto', 480, 1080], ['ilhagrande', 'porto', 480, 1080], [null, 'mar'], ['paranagua', 'porto', 480, 1080], ['itajai', 'porto', 480, 1020], ['ilhabela', 'porto', 540, 1080], ['rio', 'desembarque', 480, null]]
};
// pôr do sol calculado para a semana de cada mês; máxima / mínima = médias da época
const SOL_BR = {
  1: { santos: '18h57', buzios: '18h37', salvador: '18h06', maceio: '17h50', rio: '18h42' }, 2: { santos: '18h47', rio: '18h33', buzios: '18h27', ilhagrande: '18h36', paranagua: '18h54', itajai: '18h55', ilhabela: '18h38', salvador: '18h02', maceio: '17h48' },
  3: { santos: '18h26', buzios: '18h06', salvador: '17h49', maceio: '17h37', rio: '18h12', ilhagrande: '18h15', paranagua: '18h30', itajai: '18h30', ilhabela: '18h17' }
};
const TEMP_BR = { santos: '30° / 23°', rio: '31° / 24°', buzios: '29° / 23°', salvador: '30° / 24°', maceio: '30° / 23°', ilhagrande: '30° / 23°', paranagua: '30° / 22°', itajai: '29° / 22°', ilhabela: '30° / 23°' };
const RESUMO_BR = {
  santos: ['Bonde, Museu Pelé, Museu do Café e o Monte Serrat, com vista para o porto. Fim de tarde nos jardins da orla.', 'O terminal pede chegada depois das 11h30, e o check-in fecha 2 horas antes da saída.'],
  rio: ['Cristo Redentor e Pão de Açúcar num dia, Praça Mauá e centro no outro. O navio sai do Píer Mauá, no centro.', 'Fevereiro é pré-carnaval: blocos no fim de semana fecham ruas.'],
  buzios: ['Escuna pelas praias, Orla Bardot, Rua das Pedras e, se sobrar tempo, Praia dos Ossos.', 'Desembarque de barquinho, por senha. Voltem com folga.'],
  salvador: ['Elevador Lacerda, Pelourinho, Casa de Jorge Amado, almoço baiano e Mercado Modelo. Tudo a pé, a 800 metros do navio.', 'A Igreja de São Francisco está fechada para restauro. Celular guardado fora das ruas cheias.'],
  maceio: ['Jangada até as piscinas naturais de Pajuçara, almoço de camarão e calçadão da Ponta Verde.', 'As piscinas só aparecem com maré baixa: a data do cruzeiro decide se dá.'],
  ilhagrande: ['Escuna até a Lagoa Azul, com mergulho, e a Vila do Abraão, sem carros.', 'Desembarque de barquinho. Confirmem que a escuna volta até as 15h30.'],
  paranagua: ['Ilha do Mel de lancha (gruta e farol) ou centro histórico com barreado.', 'O passeio oficial até a ilha é vendido a bordo e volta às 15h.'],
  itajai: ['Balneário Camboriú: bondinho do Unipraias, praia de Laranjeiras e Avenida Atlântica.', 'No domingo à tarde a estrada enche: voltem cedo.'],
  ilhabela: ['Vila e praias do norte, com água calma para mergulhar de máscara.', 'Desembarque de barquinho e muito borrachudo: repelente antes de descer.']
};
// maré em Maceió em cada saída do Virtuosa: hora da baixa-mar, altura e até quando dá para ver as piscinas (cálculo próprio)
const MARE_BR = {
  '2028-01-08': ['9h58', '0,3 m', 1, 'piscinas boas até 11h30'], '2028-01-15': ['', '', 0, 'maré alta na hora da parada: sem piscinas'], '2028-01-22': ['9h51', '0,5 m', 1, 'piscinas até 10h50, corrido'], '2028-01-29': ['', '', 0, 'maré alta na hora da parada: sem piscinas'],
  '2028-02-05': ['9h05', '0,3 m', 1, 'piscinas até 10h30, corrido'], '2028-02-12': ['', '', 0, 'maré alta na hora da parada: sem piscinas'], '2028-02-19': ['9h04', '0,5 m', 0, 'só até 9h50: quase não dá'], '2028-02-26': ['12h17', '0,5 m', 1, 'piscinas das 11h25 às 13h10'],
  '2028-03-04': ['8h05', '0,3 m', 0, 'só até 9h10: quase não dá'], '2028-03-11': ['12h31', '0,4 m', 1, 'piscinas das 11h10 às 13h50'], '2028-03-18': ['', '', 0, 'maré alta na hora da parada: sem piscinas'] };

// ---- mapa: litoral do Brasil simplificado (longitude, latitude), de Santa Catarina a Pernambuco
const COSTA_BR = [[-48.8, -28.6], [-48.6, -27.6], [-48.6, -26.9], [-48.55, -26.2], [-48.3, -25.5], [-47.9, -25.0], [-46.9, -24.3], [-46.3, -24.0], [-45.4, -23.8], [-44.7, -23.3], [-44.0, -23.05], [-43.2, -23.0], [-42.0, -23.0], [-41.9, -22.7], [-41.0, -22.0], [-41.0, -21.4], [-40.3, -20.3], [-39.7, -19.4], [-39.7, -18.3], [-39.2, -17.7], [-39.05, -16.4], [-39.0, -14.8], [-38.9, -13.6], [-38.5, -13.0], [-37.6, -12.1], [-37.05, -11.0], [-36.4, -10.5], [-35.7, -9.7], [-35.1, -8.9], [-34.9, -8.1], [-34.8, -7.0]];
const PORTO_BR = { santos: [-46.30, -23.98, 'Santos', 'e'], buzios: [-41.88, -22.78, 'Búzios', 'n'], salvador: [-38.52, -12.99, 'Salvador', 'e'], maceio: [-35.70, -9.72, 'Maceió', 'e'], rio: [-43.17, -22.98, 'Rio de Janeiro', 'n'], ilhagrande: [-44.17, -23.18, 'Ilha Grande', 'n'], paranagua: [-48.42, -25.55, 'Paranaguá', 'e'], itajai: [-48.62, -26.90, 'Itajaí', 'e'], ilhabela: [-45.34, -23.82, 'Ilhabela', 'n'] };
const ROTAS_BR = {
  virtuosa: { caixa: [-50.5, -31.5, -25.6, -7.4], portos: ['santos', 'buzios', 'salvador', 'maceio'], dias: [1, 2, 4, 5], t: [[-46.30, -23.98], [-45.2, -24.35], [-43.2, -23.6], [-41.8, -23.4], [-41.78, -22.8], [-40.4, -22.7], [-38.9, -20.4], [-38.0, -17.5], [-38.0, -14.4], [-38.5, -13.08], [-37.5, -13.0], [-36.1, -11.3], [-35.62, -9.75], [-34.7, -10.6], [-36.0, -14.0], [-36.9, -18.0], [-38.0, -21.6], [-40.5, -24.0], [-43.5, -24.7], [-46.30, -23.98]] },
  musica: { caixa: [-50.4, -39.6, -27.6, -21.9], portos: ['rio', 'buzios', 'ilhagrande', 'paranagua', 'itajai', 'ilhabela'], dias: [1, 2, 3, 5, 6, 7], t: [[-43.15, -22.98], [-42.7, -23.25], [-41.8, -23.2], [-41.8, -22.82], [-41.6, -23.4], [-42.9, -23.55], [-44.1, -23.22], [-44.2, -23.8], [-45.6, -24.8], [-47.2, -25.7], [-48.35, -25.58], [-47.9, -26.2], [-48.2, -26.85], [-48.55, -26.92], [-47.7, -26.6], [-46.5, -25.2], [-45.6, -24.3], [-45.28, -23.86], [-44.8, -24.1], [-43.7, -23.6], [-43.15, -22.98]] }
};

const MALA_BR = [
  { g: 'Documentos', i: ['RG ou CNH em bom estado (vale o aplicativo oficial)', 'Check-in on-line impresso e etiquetas das malas', 'Cartão de crédito internacional para a conta de bordo', 'Apólice do seguro viagem', 'Dinheiro trocado ou Pix para jangada, escuna e barraca', 'Receitas dos remédios'] },
  { g: 'Roupa', i: ['Roupa leve para 8 dias', '2 ou 3 roupas de banho e saída de praia', 'Chinelo, sandália e um tênis confortável', 'Boné ou chapéu e óculos de sol', 'Casaco leve: o ar-condicionado do navio é forte', '1 ou 2 roupas arrumadas (noite de gala)', 'Uma roupa branca (White Party)', 'Roupa íntima para 8 dias e pijama'] },
  { g: 'Praia e navio', i: ['Protetor solar e pós-sol', 'Repelente', 'Bolsa de praia e canga', 'Máscara de mergulho, se tiverem', 'Capa à prova d’água para o celular', 'Remédio para enjoo', 'Garrafinha de água'] },
  { g: 'Eletrônicos e saúde', i: ['Carregador e cabo', 'Adaptador de tomada: o navio tem tomada europeia e americana', 'Bateria externa (na bagagem de mão)', 'Fones de ouvido', 'Remédios de uso contínuo na mala de mão', 'Kit de curativos'] }];

const FONTES_BR = [
  ['Preços e escalas dos dois navios (Clube dos Cruzeiros)', 'https://clubedoscruzeiros.com.br/navio/msc-virtuosa/'], ['Decks e horários do MSC Virtuosa', 'https://www.cruisemapper.com/deckplans/MSC-Virtuosa-1981'], ['Decks e horários do MSC Musica', 'https://www.cruisemapper.com/deckplans/MSC-Musica-628'],
  ['Conta de bordo e pagamento (MSC)', 'https://www.msccruzeiros.com.br/gerenciar-reserva/antes-de-viajar/pagamento-a-bordo'], ['Pacotes de bebidas 2027/28', 'https://www.melhoresdestinos.com.br/msc-cruzeiros-bebidas-gratis-27-28.html'], ['O que não está na tarifa', 'https://koalaturismo.com.br/taxas-de-cruzeiro-o-que-nao-esta-na-tarifa'],
  ['Porto de Santos para cruzeiros', 'https://voyagevoyage.com.br/porto-de-santos-cruzeiro/'], ['Escala em Búzios', 'https://voyagevoyage.com.br/buzios-escala-cruzeiro/'], ['Escala em Salvador', 'https://voyagevoyage.com.br/salvador-escala-cruzeiro/'], ['Escala em Maceió', 'https://voyagevoyage.com.br/maceio-escala-cruzeiro/'],
  ['Escala em Ilha Grande', 'https://voyagevoyage.com.br/ilha-grande-escala-cruzeiro/'], ['Escala em Ilhabela', 'https://voyagevoyage.com.br/ilhabela-escala-cruzeiro/'], ['Passeios em Paranaguá', 'https://brasilturis.com.br/2026/12/23/serra-verde-express-temporada-cruzeiros-parana/'], ['Escala em Itajaí', 'https://cruisealert.com/content/port-guide/itajai-brazil'],
  ['Parque Unipraias', 'https://clicsc.com.br/parque-unipraias-bondinho-preco-horario/'], ['Casa de Jorge Amado', 'https://aloalobahia.com/noticias/2026/12/15/fundacao-casa-de-jorge-amado-amplia-horario-de-visitacao-em-salvador/'], ['Lagoa Azul, saindo do Abraão', 'https://ilhagrande.com.br/atrativos/passeios/lagoa-azul-partindo-de-abraao/'],
  ['Praia do Gunga', 'https://mathewstour.com.br/guias/utv-praia-do-gunga/'], ['Museu da UFPR em Paranaguá', 'https://mae.ufpr.br/espacos/'], ['Documentos para cruzeiro no Brasil', 'https://voyagevoyage.com.br/documentos-cruzeiro/']];
const TELEFONES_BR = [['🚓', 'Polícia Militar', '190'], ['🚑', 'SAMU, emergência médica', '192'], ['🚒', 'Bombeiros', '193'], ['⛵', 'Marinha, emergência no mar', '185'], ['🛂', 'Polícia Federal', '194']];

// =====================================================================================================
// VIAGEM PELO BRASIL, a conta e os dias. Usa a mesma conta e o mesmo motor do dia a dia da Europa; aqui fica
// só o que muda: ida de casa até o navio, hotel da véspera, volta no mesmo dia e a conta de bordo em dólar.
// Este arquivo entra antes dos outros módulos: no carregamento ele só define funções e as escolhas de cada opção.
// =====================================================================================================
const emReais = usd => usd * calculaTaxa(forma(S.forma));                               // dólar de bordo em real, com IOF e spread
const noitesDe = (op, st) => { const v = (st || S).noites, l = op.noites_opcoes || [op.noites]; return v === '' || v == null || l.indexOf(+v) < 0 ? op.noites : +v; };
const transpPadrao = op => op.custos.transporte.find(t => t.padrao) || op.custos.transporte[0];
const transpDe = (op, st) => op.custos.transporte.find(t => t.id === (st || S).ida) || transpPadrao(op);
const nomeBase = op => PORTOS_BR[op.base].nome;
const noitesTxt = k => k === 0 ? 'sem hotel' : k === 1 ? '1 noite' : k + ' noites';

// ---- comida e passeios por pessoa: as paradas do navio + os dias na cidade do embarque
function terraBR(op, k) {
  const c = op.custos.comida, p = op.custos.passeios, soma = x => x.portos + (k ? x.ida + x.livre * (k - 1) : 0) + (x.volta || 0);
  return { comida: soma(c), passeios: soma(p) };
}
// ---- o orçamento de 24/12/2026 para n pessoas ("planilha") e o mesmo com as noites e o transporte escolhidos ("atual")
function baseBR(op, n, st) {
  st = st || S; const cu = op.custos, i = n - 1, f = n === 5 ? op.fator : CAB_N[n][0].fator, n0 = op.noites, n1 = noitesDe(op, st), t0 = transpPadrao(op), t1 = transpDe(op, st), h = cu.hotel_noite[i], a = terraBR(op, n0), b = terraBR(op, n1), base = nomeBase(op);
  const dia = D.cartao.niveis[D.cartao.padrao], solto = D.livre.niveis[D.cartao.padrao], F0 = D.formas[0], conv = (1 + F0.spread / 100) * (1 + F0.iof / 100) - 1, nt = cu.notas || {};
  const cab = n === 5 ? '1 tripla + 1 dupla' : CAB_N[n][0].nome, pp = v => R(v) + ' por pessoa × ' + n, L = [];
  L.push({ id: 'tarifa', tipo: 'cruzeiro', nome: 'Cruzeiro: tarifa (' + cab + ')', planilha: op.tarifaPlanilhaPP * f, nota: nt.tarifa });
  L.push({ id: 'taxas', nome: 'Cruzeiro: taxas portuárias e de serviço', planilha: op.deducaoPP * n, det: pp(op.deducaoPP), nota: nt.taxas });
  if (t0.aereo) L.push(Object.assign({ id: 'aereo', nome: 'Passagem aérea até ' + (op.base === 'rio' ? 'o Rio' : base), planilha: op.aereoPP * n, nota: nt.aereo }, t1.aereo ? { tipo: 'aereo' } : { atual: 0, det: 'vocês vão de outro jeito: ' + t1.nome.toLowerCase() }));
  L.push({ id: 'transfers', nome: t0.aereo ? 'Transporte em terra (casa, aeroporto, hotel e navio)' : 'Ida e volta de casa a ' + base, planilha: t0.valores[i], atual: t1.valores[i], det: t1.nome + ', ' + quemTxt(n) + ', ida e volta', nota: t1.nota || nt.transfers });
  L.push({ id: 'hotel', nome: 'Hotel ' + (op.base === 'rio' ? 'no Rio' : 'em ' + base) + ' antes do embarque', planilha: h * n0, atual: h * n1, det: n1 ? noitesTxt(n1) + ' × ' + R(h) : 'dormindo em casa', nota: nt.hotel });
  L.push({ id: 'comida', nome: 'Comida em terra', planilha: a.comida * n, atual: b.comida * n, det: pp(b.comida), nota: nt.comida });
  L.push({ id: 'excursoes', nome: 'Passeios, entradas e transporte nas paradas', planilha: a.passeios * n, atual: b.passeios * n, det: pp(b.passeios), nota: nt.excursoes });
  L.push({ id: 'seguro', nome: 'Seguro viagem nacional', planilha: cu.seguro_pp * n, det: pp(cu.seguro_pp), nota: nt.seguro });
  L.push({ id: 'cartao', tipo: 'cartao', moeda: 'USD', nome: 'Gastos a bordo, em dólar', planilha: dia * D.cartao.dias * n * D.cambioPlanilha, nota: nt.cartao });
  L.push({ id: 'livre', tipo: 'livre', nome: 'Dinheiro livre em terra', dias: 8 + n1, planilha: solto * (8 + n0) * n, nota: nt.livre });
  const iof = L.find(l => l.id === 'cartao').planilha * conv;
  return { pessoas: n, fator: f, linhas: L, iofPlanilha: iof, totalPlanilha: L.reduce((s, l) => s + l.planilha, 0) + iof };
}
// mais um quarto de hotel quando as cabines também se dividem mais
function quartoExtraBR(op, n, st) { const q = { 2: 2, 3: 2, 5: 3 }[n] || 0, h = op.custos.hotel_noite; return q ? Math.max(0, q * h[0] - h[n - 1]) * noitesDe(op, st) : 0; }
// pacote de bebidas: troca as avulsas, que são uns 85% dos gastos a bordo do nível escolhido
function bebidaBR(b, st, tx) { const nv = D.cartao.niveis, dia = nv[st.nivel] != null ? nv[st.nivel] : nv[D.cartao.padrao]; return b.cheio - .85 * dia * D.cartao.dias * tx; }

// ---- o que dá para escolher em cada opção (mesmo formato das escolhas da Europa)
function escolhasBR(op) {
  const nv = BORDO_BR[op.navio], pr = op.custos.programa, soma = id => Object.keys(nv.pacotes[id]).reduce((a, k) => a + (nv.janta.find(j => j.id === nv.pacotes[id][k]).e || 0), 0);
  const quais = id => { const v = []; Object.keys(nv.pacotes[id]).forEach(k => { const x = nv.janta.find(j => j.id === nv.pacotes[id][k]).nome; if (v.indexOf(x) < 0) v.push(x); }); return v.join(', ').replace(/, ([^,]*)$/, ' e $1'); };
  const t3 = Math.min(nv.pacote3 || 1e9, soma(3)), t7 = soma(7);
  return {
    jantares: [{ id: '0', nome: 'Nenhum', sub: 'só os restaurantes inclusos', eur: 0, nota: '' },
      { id: '3', nome: '3 jantares especiais', sub: quais(3) + ', por pessoa US$ ' + t3, eur: t3 * D.pessoas, nota: 'Preço de pacote visto nos roteiros da MSC em 2026: confirmem no aplicativo, que costuma ter desconto antes do embarque.' },
      { id: '7', nome: 'Restaurante pago nas 7 noites', sub: quais(7) + ', por pessoa US$ ' + t7, eur: t7 * D.pessoas, nota: 'Soma dos preços de cardápio. É o teto: não dá para gastar muito mais que isso em jantar.' }],
    programa: [{ id: 'economico', nome: 'Econômico', brlPP: pr.economico, sub: 'praias e centros de graça, almoço rápido', padrao: false }, { id: 'misto', nome: 'Misto', brlPP: pr.misto, sub: 'todos os passeios pagos, almoço rápido', padrao: false },
      { id: 'completo', nome: 'Completo', brlPP: pr.completo, sub: 'todos os passeios pagos e almoço sentado', padrao: true }],
    bebidas: [{ id: 'avulso', nome: 'Avulsas', sub: 'umas 2 por dia, já dentro dos gastos a bordo', cheio: null },
      { id: 'pacote', nome: 'Pacote Easy', sub: 'cerveja, vinho em taça, refrigerante, água e café à vontade', cheio: 2107 },
      { id: 'premium', nome: 'Pacote Premium Extra', sub: 'inclui coquetéis e marcas melhores', cheio: 3360 },
      { id: 'gratis', nome: 'Bebidas grátis', sub: 'promoção da temporada 27/28: só vem com a cabine com varanda, em algumas saídas', cheio: 0 }],
    cabines: [{ id: 'A', nome: '1 dupla + 1 tripla', sub: 'três dividem a cabine maior (orçamento)', fator: 4.65 }, { id: 'B', nome: '2 duplas + 1 individual', sub: 'quem fica só paga perto de 150%', fator: 5.5, quarto: 1 }, { id: 'C', nome: '2 duplas + 1 individual, tarifa cheia', sub: 'pior caso: paga pelos 2 lugares', fator: 6, quarto: 1 }],
    varandaPP: op.varandaPP || 0
  };
}
if (DS.brasil) DS.brasil.opcoes.forEach(o => { o.br = true; o.escolhas = escolhasBR(o); });

// ---- os dias: ida, dia livre, embarque, paradas, mar e volta
const DIAS_BR = new WeakMap(), HORA_BR = h => String(Math.floor(h / 60)).padStart(2, '0') + 'h' + String(h % 60).padStart(2, '0');
const paradasBR = op => ESCALAS_BR[op.navio].filter(x => x[1] === 'porto');
function diasBR(op) {
  const k = noitesDe(op, S), t = transpDe(op, S), ch = k + '|' + t.id; let m = DIAS_BR.get(op); if (!m) DIAS_BR.set(op, m = {}); if (m[ch]) return m[ch];
  const base = nomeBase(op), rio = op.base === 'rio', no = rio ? 'no Rio' : 'em ' + base, sol = SOL_BR[+op.embarque.slice(5, 7)] || SOL_BR[2], L = [], mare = MARE_BR[op.embarque];
  const poe = (iso, tipo, pk, n, o) => L.push(Object.assign({ br: 1, n, iso, tipo, pk, sem: diaSem(iso), mes: +iso.slice(5, 7), dow: new Date(iso + 'T12:00').getDay(), temLivre: k > 1, h: { chega: null, sai: null, bordo: null }, temp: pk ? TEMP_BR[pk] : '30° / 24°', escurece: pk ? sol[pk] || '' : '', util: '', horario: '', cuidar: '' }, o));
  if (k) poe(somaDias(op.embarque, -k), 'ida', op.base, t.aereo ? '✈️' : '🚗', { passeia: 1, estrada: (t.min || 0) > 240 ? 1 : 0, icone: t.aereo ? '✈️' : '🚗', nome: 'Ida para ' + (rio ? 'o Rio' : base), porto: 'Ida para ' + (rio ? 'o Rio' : base) + ' (' + t.nome.toLowerCase() + ')', fazer: (t.como || '') + ' Malas no hotel, almoço e a tarde ' + no + ': ' + (rio ? 'Praça Mauá, Museu do Amanhã e centro histórico.' : 'orla, aquário e praia.'), cuidar: 'Chegar na véspera é a margem de segurança: estrada parada ou voo atrasado não fazem perder o navio.' });
  for (let j = k - 1; j > 0; j--) poe(somaDias(op.embarque, -j), 'livre', op.base, '🏙️', { passeia: 1, icone: '🏙️', nome: 'Dia livre ' + no, porto: 'Dia livre ' + no, fazer: RESUMO_BR[op.base][0], cuidar: rio ? RESUMO_BR.rio[1] : '' });
  ESCALAS_BR[op.navio].forEach((e, i) => {
    const iso = somaDias(op.embarque, i), P0 = PORTOS_BR[e[0]] || {}, r = RESUMO_BR[e[0]] || ['', ''], h = { chega: e[2], sai: e[3], bordo: e[3] == null ? null : e[3] - (e[1] === 'embarque' ? 120 : P0.tender ? 60 : 30) };
    if (e[1] === 'embarque') poe(iso, 'embarque', e[0], 1, { h, nome: 'Embarque ' + no, porto: base + ' (embarque)', horario: 'O navio sai às ' + HORA_BR(h.sai) + '\nO check-in fecha às ' + HORA_BR(h.bordo), fazer: (k ? '' : (t.como || '') + ' ') + 'Cheguem ao terminal depois das 11h30, entreguem as malas e almocem a bordo.', cuidar: 'O check-in fecha 2 horas antes da saída. Documento original com foto na mão: RG, CNH ou passaporte.' });
    else if (e[1] === 'mar') poe(iso, 'mar', null, i + 1, { nome: 'Dia no mar', porto: 'Dia no mar', fazer: 'Piscina, jogos, shows e um almoço sem pressa. É o dia de conhecer o navio inteiro.', cuidar: 'Um dos dias de mar costuma ter a noite de gala: separem a roupa arrumada.' });
    else if (e[1] === 'desembarque') poe(iso, 'desembarque', e[0], i + 1, { h, nome: 'Desembarque e volta', porto: base + ' (desembarque)', horario: 'O navio atraca às ' + HORA_BR(h.chega), fazer: 'Café a bordo, malas no terminal e volta para casa no mesmo dia.' + (t.aereo ? ' Marquem o voo para depois das 13h.' : ''), cuidar: 'As malas ficam no corredor até a meia-noite anterior: fiquem com documento, remédio e a roupa do dia.' });
    else poe(iso, 'porto', e[0], i + 1, { h, tender: P0.tender, nome: P0.nome, porto: P0.nome, util: dura(h.bordo - h.chega - 30), horario: 'Chega ' + HORA_BR(h.chega) + ', sai ' + HORA_BR(h.sai) + '\nTodos a bordo ' + HORA_BR(h.bordo), fazer: r[0], cuidar: r[1] + (e[0] === 'maceio' && mare ? ' Nesta saída: ' + (mare[0] ? 'maré mais baixa às ' + mare[0] + ' (' + mare[1] + '), ' : '') + mare[3] + '.' : '') });
  });
  return m[ch] = L;
}
const listaBR = diasBR;                                                                 // o motor usa a mesma lista da aba Roteiro
const entradasBR = (p, d) => p ? p.passos.reduce((a, x) => a + (typeof x !== 'string' && (x[5] || {}).e && !x[5].opc && !(x[5].fx && x[5].fx.indexOf(d.dow) >= 0) ? x[5].e : 0), 0) : 0;

// ---- o navio com os preços de bordo em reais (o dólar muda, a cópia é refeita)
const NAVIOS_BR = {};
function navioBR(op) {
  const b = BORDO[op.navio]; if (!b) return null; const tx = emReais(1).toFixed(4), g = NAVIOS_BR[op.navio]; if (g && g.tx === tx) return g.nv;
  const f = l => l.map(o => o.e ? Object.assign({}, o, { e: Math.round(emReais(o.e)) }) : o), nv = Object.assign({}, b, { cafe: f(b.cafe), almoco: f(b.almoco), janta: f(b.janta) });
  NAVIOS_BR[op.navio] = { tx, nv }; return nv;
}

// ---- ida e volta de casa: horário de exemplo até vocês marcarem o de verdade
function idaBR(op) {
  const v = diaCfg(op).voo || {}, t = transpDe(op, S), ar = !!t.aereo, k = noitesDe(op, S);
  return { t, ar, dur: ar ? 60 : t.min || 100, sai: hm(v.ida || (ar ? '09:40' : (t.min || 100) > 420 ? '07:00' : (t.min || 100) > 240 ? '07:30' : k ? '09:30' : '09:45')), volta: hm(v.volta || (ar ? '14:10' : '10:15')), casa: +(v.casa || 60), exemplo: !v.ida && !v.volta };
}
function camposIdaBR(op) {
  const v = idaBR(op), c = (k, t, x) => '<label>' + t + '<input type="time" data-voo="' + k + '" value="' + hm2(x) + '"></label>';
  return '<div class="rotulo">' + (v.ar ? 'Voos' : 'Viagem de casa até o navio') + (v.exemplo ? ' (horário de exemplo: mudem quando marcarem)' : '') + '</div><div class="linhaf">' + c('ida', v.ar ? 'Voo de ida sai às' : 'Sair de casa às', v.sai) + c('volta', v.ar ? 'Voo de volta sai às' : 'Sair do porto às', v.volta) + (v.ar ? '<label>De casa ao aeroporto (min)<input type="number" min="15" max="300" step="15" data-voo="casa" value="' + v.casa + '"></label>' : '') + '</div><p class="nota">' + esc(v.t.nome) + '. Para trocar o transporte ou as noites de hotel, usem o Simulador, em "Antes do navio".</p>';
}
function MANHA_BR(op, d) {
  if (d.tipo === 'embarque' && !noitesDe(op, S)) { const s = idaBR(op).sai; return { acordar: s - 105, cafe: s - 80 }; }
  if (d.tipo === 'desembarque') { const a = Math.max(390, d.h.chega - 60); return { acordar: a, cafe: a + 40 }; }
  return null;
}

// ---- os dias que são só do Brasil; parada e dia de mar usam os da Europa
const MONTA_BR = {
  ida(op, L, i, ln, R0) {
    const v = idaBR(op), sair = v.ar ? v.sai - 90 - v.casa : v.sai, no = op.base === 'rio' ? 'no Rio' : 'em ' + nomeBase(op);
    ln.add('acordar', '⏰', 'Acordar', 0, 'Viagem curta: sem fuso e sem passaporte.', { em: sair - 105, k: 'dormir', mexe: 'ini' });
    ln.add('cafe', '🥐', 'Café da manhã em casa', 30, '', { an: 20, k: 'comer', mexe: '' });
    ln.add('docs', '🧳', 'Conferir documentos e fechar as malas', 40, 'RG ou CNH de cada um, cartão de crédito internacional, check-in do navio impresso e remédios na bolsa de mão.', { k: 'navio', mexe: '' });
    if (v.ar) {
      ln.add('sair', '🚗', 'Sair de casa para o aeroporto', v.casa, 'O tempo de estrada é uma estimativa: mudem no quadro da viagem.', { em: Math.max(ln.t, sair), k: 'ir', mexe: '' });
      ln.add('desp', '🧳', 'Despachar as malas e raio-X', 50, 'Uma hora e meia antes basta para voo dentro do Brasil. Confiram a franquia de bagagem da passagem.', { em: Math.max(ln.t, v.sai - 90), k: 'navio', mexe: '' });
      ln.add('emb', '🎫', 'Embarque no avião', 35, '', { em: Math.max(ln.t, v.sai - 35), k: 'ir', mexe: '' });
      ln.marco('dec', '🛫', 'Decolagem', v.sai, 'Voo direto de cerca de 1 hora.');
      ln.add('mala', '🧳', 'Pouso e malas', 25, '', { em: v.sai + v.dur, k: 'navio', mexe: '' });
      ln.add('tx0', '🚕', 'Aplicativo até o hotel', 25, 'Do Santos Dumont são poucos quilômetros; do Galeão, contem uma hora.', { k: 'ir' });
    } else if (L[i].estrada) {                                        // viagem longa: o almoço é na parada do caminho e a tarde fica curta
      const a = acima5(Math.max(ln.t, sair)), p1 = Math.max(120, Math.min(v.dur - 100, 720 - a));
      ln.add('sair', '🚗', 'Sair de casa: ' + v.t.nome.toLowerCase(), p1, v.t.como || '', { em: a, k: 'ir', mexe: '' });
      ln.add('alme', '🥪', 'Almoço na parada da estrada', 40, 'Comam aqui: a chegada é no meio da tarde.', { k: 'comer', mexe: '', e: (almocoDe(op, L[i], progDe(op, L[i]), Object.assign({}, S, { programa: 'completo' })) || {}).e });
      ln.add('sair2', '🛣️', 'Seguir viagem até ' + (op.base === 'rio' ? 'o Rio' : nomeBase(op)), v.dur - p1 - 40, '', { k: 'ir', mexe: '' });
    } else ln.add('sair', '🚗', 'Sair de casa: ' + v.t.nome.toLowerCase(), v.dur, v.t.como || '', { em: Math.max(ln.t, sair), k: 'ir', mexe: '' });
    ln.add('hotel', '🏨', 'Deixar as malas no hotel', 20, 'O quarto costuma liberar às 14h ou 15h, mas a recepção guarda as malas.', { k: 'navio', mexe: '' });
    MONTA.cidade(op, L, i, ln, R0, ln.t, 1110);
    if (ln.t < 1125) ln.add('check', '🔑', 'Entrar no quarto e descansar', 45, '', { k: 'livre' });
    noiteTerra(op, L, i, ln, R0);
    if (L[i].dow === 1 && op.base === 'santos') R0.av.push(['normal', 'É segunda: museus e aquário costumam fechar ' + no + '.']);
  },
  livre(op, L, i, ln, R0) {
    const d = L[i], m = manha(op, L, i);
    ln.add('acordar', '⏰', 'Acordar', 0, '', { em: m.acordar, k: 'dormir', mexe: 'ini', pronto: 1 });
    ln.add('cafe', '🥐', 'Café da manhã no hotel', 40, 'Quase todo hotel no Brasil inclui o café: confiram na reserva.', { em: m.cafe, k: 'comer' });
    MONTA.cidade(op, L, i, ln, R0, ln.t + 5, 1110);
    if (d.dow === 0) R0.av.push(['normal', 'É domingo: o centro fica vazio e parte das lojas fecha. Vão de aplicativo ou transporte até a porta.']);
    noiteTerra(op, L, i, ln, R0);
  },
  embarque(op, L, i, ln, R0) {
    const d = L[i], nv = navioDe(op), m = manha(op, L, i), c = diaD(op, d.iso), cedo = c.emb === 'cedo', k = noitesDe(op, S), v = idaBR(op), rio = op.base === 'rio';
    ln.add('acordar', '⏰', 'Acordar', 0, 'Dia de embarque: nada de correria.', { em: m.acordar, k: 'dormir', mexe: 'ini', pronto: 1 });
    if (k) {
      ln.add('cafe', '🥐', 'Café da manhã no hotel', 40, '', { em: m.cafe, k: 'comer' });
      if (!cedo) ln.add('ult', '🛒', 'Última volta e compras de farmácia', 50, 'Remédio para enjoo, protetor e repelente: no navio tudo custa mais, e em dólar.', { k: 'ver', mp: 'farmácia perto, ' + nomeBase(op) });
      ln.add('out', '🔑', 'Fechar as malas e sair do hotel', 40, 'Prendam as etiquetas do cruzeiro. Documentos, remédios e roupa de banho na bolsa de mão: a mala só chega à cabine no fim da tarde.', { k: 'navio' });
      ln.add('taxi', '🚕', 'Aplicativo até o terminal', 25, nv.terminal + '. O terminal pede chegada depois das 11h30.', { em: Math.max(ln.t, cedo ? 680 : 725), esc: 'emb', k: 'ir', v: 1, mp: PORTOS[op.base].porto });
    } else {
      ln.add('cafe', '🥐', 'Café da manhã em casa', 30, '', { em: m.cafe, k: 'comer', mexe: '' });
      ln.add('out', '🧳', 'Etiquetas nas malas e documentos na bolsa', 25, 'Documentos, remédios e roupa de banho na bolsa de mão: a mala só chega à cabine no fim da tarde.', { k: 'navio', mexe: '' });
      ln.add('sair', '🚗', 'Viagem até o porto: ' + v.t.nome.toLowerCase(), v.dur, (v.t.como || '') + ' ' + nv.terminal + '.', { em: Math.max(ln.t, v.sai), k: 'ir', mexe: '', mp: PORTOS[op.base].porto });
      if (ln.t > d.h.bordo - 60) R0.av.push(['caro', 'Sem folga: vocês chegam às ' + rel(ln.t) + ' e o check-in fecha às ' + rel(d.h.bordo) + '. Saiam mais cedo ou durmam na véspera ' + (rio ? 'no Rio' : 'em ' + nomeBase(op)) + '.']);
      else R0.av.push(['atencao', 'Sem hotel na véspera, qualquer parada na estrada vira risco: saiam com pelo menos 2 horas de sobra.']);
    }
    ln.add('chk', '🛂', 'Entregar as malas, check-in e raio-X', 45, 'Documento com foto e cartão de embarque na mão. No raio-X não passam bebida alcoólica nem ferro de passar.', { em: Math.max(ln.t, 690), k: 'navio' });
    const ab = almBordo(op, d); ln.add('almb', ab.i, 'Primeiro almoço a bordo: ' + ab.nome, ab.m, (ab.e ? '' : 'Já está incluído. ') + ab.x, { em: Math.max(ln.t, hm(ab.ini)), k: 'comer', esc: 'almb', e: ab.e, onde: ab.onde });
    ln.add('app', '📱', 'Reservas no ' + nv.app, 20, nv.reservar[1][1], { k: 'navio' });
    ln.add('cab', '🛏️', 'Conhecer a cabine', 25, 'Vejam o cartão com o restaurante e o turno do jantar.', { em: Math.max(ln.t, 840), k: 'navio' });
    ln.add('tour', '🗺️', 'Volta de reconhecimento pelo navio', 50, 'Passem por ' + nv.explorar, { k: 'navio' });
    ln.marco('limite', '🔔', 'O check-in fecha', d.h.bordo, 'Quem chega depois não embarca.');
    ln.add('trein', '🦺', 'Treinamento de segurança', 30, 'Obrigatório para todos, antes de sair. A hora e o ponto de encontro estão no cartão da cabine.', { em: Math.max(ln.t, d.h.sai - 60), k: 'navio', mexe: '' });
    noiteBordo(op, L, i, ln, R0, { tarde: 'jogos' });
  },
  desembarque(op, L, i, ln, R0) {
    const d = L[i], m = manha(op, L, i), cf = cafeDe(op, d), v = idaBR(op), rio = op.base === 'rio', volta = op.custos.comida.volta || 0;
    ln.marco('atraca', '⚓', 'O navio atraca ' + (rio ? 'no Rio de Janeiro' : 'em ' + nomeBase(op)), d.h.chega, '');
    ln.add('acordar', '⏰', 'Acordar', 0, 'Última manhã. Confiram gavetas, cofre e tomadas.', { em: m.acordar, k: 'dormir', mexe: 'ini', pronto: 1 });
    ln.add('cafe', cf.i, 'Último café a bordo: ' + cf.nome, cf.m, cf.x, { em: Math.max(m.cafe, hm(cf.ini)), k: 'comer', esc: 'cafe', e: cf.e, onde: cf.onde });
    ln.add('lib', '🚪', 'Liberar a cabine', 20, 'Em geral até as 8h. Conferiram a conta no aplicativo? O acerto é automático no cartão cadastrado, em dólar.', { em: Math.max(ln.t, d.h.chega + 45), k: 'navio' });
    ln.add('cham', '🛋️', 'Esperar a chamada pela cor da etiqueta', 40, 'Quem não despachou mala pode descer primeiro.', { k: 'livre' });
    ln.add('malaP', '🧳', 'Descer e pegar as malas no terminal', 30, 'As malas ficam separadas por cor.', { k: 'navio' });
    if (v.ar) {
      ln.add('taxia', '🚕', 'Aplicativo até o aeroporto', 25, 'O Santos Dumont fica a uns 4 km do píer. Se o voo for do Galeão, contem uma hora.', { k: 'ir', mp: 'Aeroporto Santos Dumont' });
      const pa = v.volta - 90, folga = pa - ln.t;
      ln.add('desp', '🧳', 'Despachar as malas e raio-X', 45, '', { em: ln.t, k: 'navio', mexe: '' });
      if (v.volta - 40 - ln.t >= 25) ln.add('almav', '🥪', 'Almoço no aeroporto', Math.min(75, v.volta - 40 - ln.t), 'Quem quiser gastar menos come antes, na Praça Mauá.', { em: Math.max(ln.t, Math.min(v.volta - 115, Math.max(ln.t, 690))), k: 'comer', e: volta, mexe: '' });
      ln.add('emb', '🎫', 'Embarque no avião', 35, '', { em: Math.max(ln.t, v.volta - 40), k: 'ir', mexe: '' });
      ln.marco('dec', '🛫', 'Decolagem', v.volta, 'Cerca de 1 hora de voo.');
      ln.marco('casa', '🏠', 'Em casa por volta das ' + rel(v.volta + v.dur + 30 + v.casa), v.volta + v.dur + 30 + v.casa, '');
      if (folga < 0) R0.av.push(['caro', 'O voo das ' + rel(v.volta) + ' é cedo demais: vocês chegam ao aeroporto perto das ' + rel(pa - folga) + ' e o ideal é 1h30 antes. Marquem para depois das ' + rel(acima5(v.volta - folga + 30)) + '.']);
      else if (folga < 45) R0.av.push(['atencao', 'Dá certo, mas com só ' + dura(Math.max(5, folga)) + ' de sobra. O desembarque pode atrasar: prefiram um voo mais tarde.']);
    } else {
      ln.add('volta', '🚗', 'Volta para casa: ' + v.t.nome.toLowerCase(), v.dur, v.dur > 240 ? 'Parem para almoçar no caminho.' : 'Combinem o encontro na saída do terminal. No domingo a serra enche a partir das 15h.', { em: Math.max(ln.t, v.volta), k: 'ir', mexe: '', e: volta });
      ln.marco('casa', '🏠', 'Em casa por volta das ' + rel(ln.t), ln.t, '');
    }
    R0.dorme = null;
  }
};

// ---- telefones úteis no lugar das frases em outra língua
const telefonesBR = () => '<div class="card mt"><h2>☎️ Telefones úteis</h2><p class="dica-txt">Funcionam em qualquer cidade do Brasil, de graça e sem crédito.</p><div class="frases">' + TELEFONES_BR.map(t => '<div class="fr"><div><small>' + t[0] + ' ' + esc(t[1]) + '</small><b>' + esc(t[2]) + '</b></div>' + (estreito() ? '<a class="mb" href="tel:' + t[2] + '">📞 Ligar</a>' : '') + '</div>').join('') + '</div></div>';

// =====================================================================================================
// EUROPA OU BRASIL: a barra do alto (viagem e número de pessoas), a aba Comparar, com os mesmos pesos da
// planilha, e os blocos que o Brasil mostra no lugar dos da Europa. Nada pessoal aqui: valores vêm dos dados.
// =====================================================================================================
const VIAGENS = { europa: { i: '🌍', nome: 'Europa' }, brasil: { i: '🌴', nome: 'Brasil' } };

// ---------------------------------------------------------------- barra do alto
function renderBarra() {
  const el = $('#regbar'); if (!el) return; document.body.classList.toggle('brasil', ehBR()); const op = opcao(S.opcao), n = nDe(S), t = op ? calcula(op, S).total : 0;
  el.innerHTML = '<div class="rbV" role="group" aria-label="Qual viagem">' + Object.keys(VIAGENS).map(r => '<button type="button" data-reg="' + r + '" class="' + (r === REG ? 'ativo' : '') + (DS[r] ? '' : ' fora') + '" aria-pressed="' + (r === REG) + '"><i>' + VIAGENS[r].i + '</i> ' + VIAGENS[r].nome + '</button>').join('') + '</div>' +
    '<div class="rbP" role="group" aria-label="Quantas pessoas"><span>Pessoas</span>' + [1, 2, 3, 4, 5].map(k => '<button type="button" data-n="' + k + '" class="' + (k === n ? 'ativo' : '') + '" aria-pressed="' + (k === n) + '" title="' + quemTxt(k) + '">' + k + '</button>').join('') + '</div>' +
    '<button type="button" class="rbT" data-ver="1" title="Ver a conta no simulador"><b>' + R(t) + '</b><small>' + (n > 1 ? R(t / n) + ' por pessoa' : 'viagem de 1 pessoa') + '</small></button>';
  medeBarra();
}
function medeBarra() { const f = $('.fixa'); if (f) document.documentElement.style.setProperty('--fix', (getComputedStyle(f).position === 'sticky' ? f.offsetHeight : 0) + 'px'); }
$('#regbar').addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return; const x = b.dataset;
  if (x.reg) { if (!DS[x.reg]) return faltaBrasil(); poeRegiao(x.reg); }
  else if (x.n) poeN(+x.n);
  else if (x.ver) { mostrarAba('simulador'); window.scrollTo(0, 0); }
});
window.addEventListener('resize', medeBarra);
// ---------------------------------------------------------------- o arquivo aberto neste aparelho é de antes da viagem pelo Brasil
// no app, a viagem vem do arquivo. Sem o Brasil dentro dele, o próprio aviso escolhe o arquivo novo e abre direto no Brasil.
const arqDe = () => dt((window.DADOS_PC || D0).gerado);
const avisoArquivo = () => NO_SITE && !DS.brasil ? '<div class="aviso atencao" style="margin-bottom:14px">🌴 <b>Falta o arquivo novo para ver o Brasil.</b> O que está aberto aqui é de ' + arqDe() + '. Escolha o <b>minha‑viagem</b> mais recente, que fica em Downloads: o que você marcou continua.<div class="acoesD"><button type="button" class="btn" data-novoarq="1">📂 Escolher o arquivo novo</button></div></div>' : '';
function faltaBrasil() {
  if (!NO_SITE) return avisar('Esta cópia é de antes da viagem pelo Brasil. Abra a página atualizada.');
  janela('🌴 Falta só o arquivo novo: o que está aberto aqui é de ' + arqDe() + ' e não tem o Brasil. Escolha o minha‑viagem mais recente, que fica em Downloads. O que você marcou continua.', [{ t: '📂 Escolher o arquivo novo', f: escolherArquivo }, { t: 'Agora não', sec: 1 }]);
}
function escolherArquivo() {
  let i = $('#arqNovo');
  if (!i) {
    i = document.createElement('input'); i.type = 'file'; i.id = 'arqNovo'; i.className = 'so-leitor'; i.tabIndex = -1; i.setAttribute('aria-label', 'Arquivo da viagem'); i.accept = '.json,application/json,text/plain,application/octet-stream';
    i.addEventListener('change', () => { const f = i.files[0]; i.value = ''; if (f) f.text().then(abrirNovo).catch(() => avisar('Não consegui ler este arquivo.')); }); document.body.appendChild(i);
  }
  i.click();
}
function abrirNovo(texto) {
  let x = null; try { x = JSON.parse(texto); } catch (e) { }
  const outro = t => janela(t, [{ t: '📂 Escolher outro', f: escolherArquivo }, { t: 'Cancelar', sec: 1 }]);
  if (!x || x.tipo !== 'monitor-viagem' || !x.dados) return outro('Este não é o arquivo da viagem. O nome dele começa com minha‑viagem e termina com a data.');
  if (!x.dados.brasil) return outro('Este arquivo é de ' + dt(x.quando) + ' e também não tem o Brasil. Escolha um mais novo ou exporte outro no painel do PC, em Ajustes.');
  try { localStorage.setItem(CHAVE_REG, 'brasil'); } catch (e) { }
  return window.VIAGEM.usar(x, false).catch(e => avisar('Não consegui guardar neste aparelho: ' + (e && e.message || e) + '. Em janela anônima o navegador não deixa guardar.'));
}
document.addEventListener('click', ev => { if (ev.target.closest('[data-novoarq]')) escolherArquivo(); });
const abreBrasil = () => { if (location.hash === '#brasil') setTimeout(() => { if (DS.brasil) poeRegiao('brasil'); else faltaBrasil(); }); };          // endereço que já abre no Brasil
abreBrasil(); window.addEventListener('hashchange', abreBrasil);
function aoTrocarRegiao() { calSlug = null; calSel = null; PORTO_SEL = ''; TROCA = ''; }

// ---------------------------------------------------------------- promoções que interessam a cada viagem
const FORA_BR = /europ|mediterr|caribe|bahamas|gr[eé]cia|atenas|barcelona|espanha|it[aá]lia|roma\b|lisboa|portugal|dubai|emirados|alasca|fiorde|noruega|miami|orlando|canc[uú]n|jap[aã]o|[aá]sia|ant[aá]rti/i;
const DENTRO_BR = /\bmsc\b|virtuosa|m[uú]sica\b|santos|rio de janeiro|b[uú]zios|salvador|macei[oó]|ilhabela|ilha grande|paranagu[aá]|itaja[ií]|cruzeiro.{0,40}(brasil|nacional|costa brasileira|nordeste|litoral)|(brasil|nacional|nordeste|litoral).{0,40}cruzeiro|temporada (brasileira|nacional|20)/i;
const focoP = p => ehBR() ? /cruzeir/i.test(p.categoria + ' ' + p.titulo) && DENTRO_BR.test(p.titulo + ' ' + (p.resumo || '')) && !FORA_BR.test(p.titulo) : !!p.foco;
const alvoP = p => ehBR() ? false : !!p.alvo;
function acaoP(p) {
  const a = p.acao; if (!ehBR()) return a; if (a && a.tipo === 'spread0') return a; if (!focoP(p)) return null;
  if (a && a.tipo === 'desconto') return Object.assign({}, a, { alvo: 'cruzeiro' });
  const m = String(p.titulo).match(/(\d{2})\s?%/); return m && +m[1] <= 70 && !/cashback|cart[aã]o/i.test(p.titulo) ? { tipo: 'desconto', alvo: 'cruzeiro', pct: +m[1] } : null;
}

// ---------------------------------------------------------------- maré de Maceió em cada saída do Virtuosa
const mareDe = (nv, s) => nv && nv.regiao === 'brasil' && /virtuosa/.test(nv.slug) && s.n === 7 ? MARE_BR[s.d] : null;
const mareBoa = (nv, s) => { const m = mareDe(nv, s); return !!(m && m[2]); };
const mareTxt = (nv, s) => { const m = mareDe(nv, s); return m ? '<br>' + (m[2] ? '🏝️' : '🌊') + ' Maceió nesta saída: ' + (m[0] ? 'maré mais baixa às ' + m[0] + ' (' + m[1] + '), ' : '') + m[3] + '.' : ''; };

// ---------------------------------------------------------------- notas de 0 a 10: as mesmas 7 categorias, 29 itens e pesos da planilha
const CRIT = [
  { id: 'cruzeiro', re: /CRUZEIRO EM SI/, nome: 'O cruzeiro em si', i: '🚢', s: ['Comida inclusa', 'Variedade de restaurantes', 'Atrações e entretenimento', 'Lotação', 'Idade e conforto do navio', 'Taxa de serviço inclusa'] },
  { id: 'itinerario', re: /ITINER/, nome: 'Itinerário', i: '🗺️', s: ['Quantidade de lugares', 'Qualidade dos pontos turísticos', 'Tempo útil em terra', 'Facilidade de acesso', 'Parada fraca'] },
  { id: 'lingua', re: /LINGUA/, nome: 'Língua e autonomia', i: '💬', s: ['Idioma a bordo', 'Idioma nas excursões', 'Virar-se sozinho em terra'] },
  { id: 'custo', re: /CUSTO EM TERRA/, nome: 'Custo em terra', i: '🍽️', s: ['Excursões', 'Comida em terra', 'Transporte em terra'] },
  { id: 'aviao', re: /AVIAO/, nome: 'Viagem até o navio', i: '✈️', s: ['Duração e conexões', 'Custo da passagem ou do transporte', 'Conforto no trajeto', 'Folga até o embarque'] },
  { id: 'hotel', re: /HOSPED/, nome: 'Hospedagem em terra', i: '🏨', s: ['Categoria do hotel', 'Localização', 'Custo da hospedagem', 'Quartos para o grupo'] },
  { id: 'clima', re: /CLIMA/, nome: 'Clima e época', i: '☀️', s: ['Temperatura', 'Mar', 'Horas de dia claro', 'Lotação turística'] }];
const abaXLS = nome => ((P && P.abas) || []).find(a => a.nome === nome);
const linhasXLS = nome => { const a = abaXLS(nome), m = {}; if (a) a.celulas.forEach(c => { (m[c.r] = m[c.r] || {})[c.c] = c; }); return m; };
const NOTAS_EU = new WeakMap(); let PESO_XLS = null;
const semNL = t => String(t || '').replace(/\s+/g, ' ').trim();
function pesosXLS() {                                                                // pesos e motivos da aba PESOS; sem a planilha, os de 24/12/2026
  if (PESO_XLS) return PESO_XLS; const pad = { cruzeiro: 30, itinerario: 22, lingua: 15, custo: 10, aviao: 10, hotel: 8, clima: 5 }, r = {}; CRIT.forEach(c => { r[c.id] = { p: pad[c.id], x: '' }; });
  const m = linhasXLS('PESOS'); Object.keys(m).forEach(k => { const a = m[k][1], c = a && CRIT.find(q => q.re.test(semNL(a.t))), p = m[k][2]; if (c && p && p.v > 0 && p.v < 1) r[c.id] = { p: p.v * 100, x: semNL((m[k][3] || {}).t) }; });
  return PESO_XLS = r;
}
const pesoDe = id => { const g = (G.pesos || {})[id]; return g != null ? +g : pesosXLS()[id].p; };
const pesoMudou = () => CRIT.some(c => Math.abs(pesoDe(c.id) - pesosXLS()[c.id].p) > .01);
// { cruzeiro: [[nota, motivo], ...], ... } da opção: Europa lê da aba NOTAS; Brasil lê das notas gravadas no config
function notasDe(op) {
  if (op.br) { const r = {}; CRIT.forEach(c => { const x = (op.notas || {})[c.id]; if (x) r[c.id] = x.n.map((v, i) => [v, (x.obs || [])[i] || '']); }); return Object.keys(r).length === CRIT.length ? r : null; }
  if (NOTAS_EU.has(op)) return NOTAS_EU.get(op);
  const m = linhasXLS('NOTAS'), ks = Object.keys(m).map(Number).sort((a, b) => a - b), cab = ks.find(k => m[k][1] && /^CATEGORIA/.test(m[k][1].t)); let col = 0, r = {}, at = null;
  if (cab) Object.keys(m[cab]).forEach(c => { if (semNL(m[cab][c].t) === semNL(op.coluna)) col = +c; });
  if (col) ks.filter(k => k > cab).forEach(k => {
    const a = m[k][1]; if (!a) return; const t = String(a.t), v = m[k][col];
    if (!/^\s/.test(t)) { const c = CRIT.find(q => q.re.test(t)); at = c && m[k][2] && m[k][2].v ? c.id : null; if (at) r[at] = []; }
    else if (at && /^\s+OBS/.test(t)) { const u = r[at][r[at].length - 1]; if (u) u[1] = v ? acento(semNL(v.t)) : ''; }
    else if (at && v && v.v != null) r[at].push([v.v, '']);
  });
  const ok = CRIT.every(c => r[c.id] && r[c.id].length === c.s.length) ? r : null; NOTAS_EU.set(op, ok); return ok;
}
const media = l => l.reduce((a, x) => a + x[0], 0) / l.length;
function notaFinal(op) {
  const n = notasDe(op); if (!n) return op.nota != null ? { f: op.nota, cat: null } : null;
  let s = 0, p = 0; const cat = {}; CRIT.forEach(c => { cat[c.id] = media(n[c.id]); s += cat[c.id] * pesoDe(c.id); p += pesoDe(c.id); });
  return { f: p ? s / p : 0, cat, n };
}

// ---------------------------------------------------------------- comparar: Brasil × Europa
const CMP_PAD = { brasil: 5, europa: 3 };
const cmpDe = r => { const g = (G.cmp || {})[r] || {}; return { op: g.op || (SIMS[r] || {}).opcao, n: g.n || CMP_PAD[r], sim: g.sim ? 1 : 0 }; };
function gravaCmp(r, k, v) { G.cmp = Object.assign({}, G.cmp); G.cmp[r] = Object.assign({}, G.cmp[r], { [k]: v }); salvarG(); }
const GCMP = [{ id: 'cru', nome: 'Cruzeiro', cor: 'var(--c1)', l: ['tarifa', 'taxas', 'varanda'] }, { id: 'ir', nome: 'Chegar ao navio', cor: 'var(--c2)', l: ['aereo', 'transfers'] }, { id: 'terra', nome: 'Hotel, comida e passeios', cor: 'var(--c3)', l: ['hotel', 'quarto_extra', 'comida', 'excursoes', 'programa', 'roteiro'] },
  { id: 'docs', nome: 'Seguro e documentos', cor: 'var(--c4)', l: ['seguro', 'passaportes', 'etias'] }, { id: 'gasto', nome: 'Dinheiro livre, bordo e IOF', cor: 'var(--c5)', l: ['cartao', 'livre', 'jantares', 'bebidas', 'conversao', 'extras', 'reserva'] }];
// faz a conta de uma das viagens, com o número de pessoas e a opção pedidos, sem mexer na tela
function contaDe(r, n, sim, idOp) {
  return comRegiao(r, () => {
    const op = D.opcoes.find(o => o.id === idOp) || D.opcoes[0], igual = sim && nDe(S) === n;
    const st = arruma(Object.assign(sim ? Object.assign({}, S) : PADRAO(), { opcao: op.id, n }, igual ? {} : { cabines: 'A' })), k = calcula(op, st), g = {};
    GCMP.forEach(x => { g[x.id] = k.linhas.filter(l => x.l.indexOf(l.id) >= 0).reduce((a, l) => a + l.v, 0); });
    const dias = op.br ? 8 + noitesDe(op, st) : op.vooIda && op.vooVolta ? difDias(op.vooIda, op.vooVolta) + 1 : 8, ini = op.br ? somaDias(op.embarque, -noitesDe(op, st)) : op.vooIda || op.embarque, fim = op.br ? somaDias(op.embarque, 7) : op.vooVolta || somaDias(op.embarque, 7);
    return { r, op, st, n, k, t: k.total, pp: k.total / n, dias, ini, fim, g, nota: notaFinal(op) };
  });
}
const contaCmp = r => { const c = cmpDe(r); return contaDe(r, c.n, c.sim, c.op); };
const chocam = (a, b) => a.ini <= b.fim && b.ini <= a.fim;
function guardarPara(l) {                                                            // R$ por mês para pagar tudo até cada embarque, a partir de hoje
  let prec = 0, ac = 0; l.slice().sort((a, b) => a.ini < b.ini ? -1 : 1).forEach(x => { ac += x.t; prec = Math.max(prec, (ac - (+G.guardado || 0)) / Math.max(1, difMes(mesHoje, isoMes(x.ini)))); }); return Math.max(0, prec);
}
function cartaoDuasViagens() {
  if (!DS.brasil) return ''; const b = contaCmp('brasil'), e = contaCmp('europa'), mx = Math.max(b.t, e.t), d = b.t - e.t;
  const lin = x => '<div class="cvL"><b>' + VIAGENS[x.r].i + ' ' + VIAGENS[x.r].nome + ' com ' + quemTxt(x.n) + '</b><span class="cvB"><i style="width:' + (x.t / mx * 100).toFixed(1) + '%"></i></span><b class="cvV">' + R(x.t) + '</b><small>' + esc(x.op.curto) + ' · ' + R(x.pp) + ' por pessoa' + (x.nota ? ' · nota ' + num(x.nota.f, 1) : '') + '</small></div>';
  return '<div class="card mt" id="duas"><h2>⚖️ Brasil ou Europa?</h2><p class="dica-txt">' + (Math.abs(d) < 300 ? 'As duas custam praticamente o mesmo.' : 'A viagem ' + (d < 0 ? 'pelo Brasil' : 'à Europa') + ' sai <b>' + R(Math.abs(d)) + ' mais barata</b>.') + ' Fazer as duas: <b>' + R(b.t + e.t) + '</b>' + (chocam(b, e) ? ', mas estas datas se chocam: a comparação mostra as que dão certo' : '') + '.</p>' + lin(b) + lin(e) + '<div class="acoesD"><button type="button" class="btn" data-ir="comparar">⚖️ Abrir a comparação completa</button></div></div>';
}
function ligarDuasViagens() { }                                                      // os botões do cartão usam data-ir, que o Resumo já liga

function tabelaPessoas(b, e) {                                                       // de 1 a 5 pessoas, as duas viagens lado a lado
  const cb = cmpDe('brasil'), ce = cmpDe('europa'), T = [1, 2, 3, 4, 5].map(n => ({ n, b: contaDe('brasil', n, 0, cb.op), e: contaDe('europa', n, 0, ce.op) })), mx = Math.max(...T.map(x => Math.max(x.b.t, x.e.t)));
  const cel = (x, r, sel) => '<td class="num"><button type="button" class="cpN' + (sel ? ' ativo' : '') + '" data-cn="' + r + '|' + x.n + '" title="Usar ' + quemTxt(x.n) + ' na comparação"><b>' + R(x.t) + '</b><small>' + R(x.pp) + ' cada</small><i style="width:' + (x.t / mx * 100).toFixed(1) + '%"></i></button></td>';
  return '<div class="card mt"><h2>👥 De 1 a 5 pessoas</h2><p class="dica-txt">Preço padrão de hoje, sem as mudanças do simulador. Toquem num valor para usar aquele tamanho de grupo na comparação.</p><div class="rolar"><table class="cpT"><tr><th>Pessoas</th><th class="num">🌴 Brasil<div class="nota">' + esc(b.op.curto) + '</div></th><th class="num">🌍 Europa<div class="nota">' + esc(e.op.curto) + '</div></th><th class="num">Diferença</th></tr>' +
    T.map(x => '<tr><td><b>' + x.n + '</b></td>' + cel(x.b, 'brasil', cb.n === x.n) + cel(x.e, 'europa', ce.n === x.n) + '<td class="num">' + (x.b.t < x.e.t ? '🌴 ' : '🌍 ') + R(Math.abs(x.b.t - x.e.t)) + '<div class="nota">mais barata</div></td></tr>').join('') + '</table></div></div>';
}
function paresDe(b, e) {                                                             // todas as combinações de saída, primeiro as que não se chocam
  const l = []; DS.brasil.opcoes.forEach(x => DS.europa.opcoes.forEach(y => { const p = contaDe('brasil', b.n, 0, x.id), q = contaDe('europa', e.n, 0, y.id); l.push({ p, q, t: p.t + q.t, ch: chocam(p, q), pri: p.ini < q.ini }); }));
  return l.sort((x, y) => x.ch - y.ch || x.t - y.t);
}
function pareSemChoque(l) {                                                          // datas que se chocam: as duas saídas possíveis, uma para cada ordem
  const bt = (x, i, a, z) => x ? '<button type="button" class="btn sec peq" data-par="' + esc(x.p.op.id + '|' + x.q.op.id) + '">' + i + ' primeiro: ' + esc(a.op.curto) + ' e ' + esc(z.op.curto) + ', ' + R(x.t) + '</button>' : '', ok = l.filter(x => !x.ch), b = ok.find(x => x.pri), e = ok.find(x => !x.pri);
  return b || e ? '<div class="acoesD">' + (b ? bt(b, '🌴 Brasil', b.p, b.q) : '') + (e ? bt(e, '🌍 Europa', e.q, e.p) : '') + '</div>' : '';
}
function paresDatas(b, e, l) {                                                       // que saídas dá para juntar, quem vem primeiro e quanto somam
  return '<div class="card mt"><h2>🗓️ Que saídas dá para juntar</h2><p class="dica-txt">Com ' + quemTxt(b.n) + ' no Brasil e ' + quemTxt(e.n) + ' na Europa, no preço padrão de hoje. Toquem para comparar o par.</p><div class="rolar"><table><tr><th>Brasil</th><th>Europa</th><th>Ordem</th><th class="num">As duas</th><th class="num">Guardar por mês</th><th></th></tr>' +
    l.map(x => '<tr class="' + (x.p.op.id === b.op.id && x.q.op.id === e.op.id ? 'mudou' : '') + '"><td>' + esc(x.p.op.curto) + '</td><td>' + esc(x.q.op.curto) + '</td><td>' + (x.ch ? '<span class="sobe">⛔ as datas se chocam</span>' : (x.pri ? 'Brasil, depois Europa' : 'Europa, depois Brasil') + '<div class="nota">' + (x.pri ? difDias(x.p.fim, x.q.ini) : difDias(x.q.fim, x.p.ini)) + ' dias entre uma e outra</div>') + '</td><td class="num"><b>' + R(x.t) + '</b></td><td class="num">' + R(guardarPara([x.p, x.q])) + '</td><td><button type="button" class="btn sec peq" data-par="' + esc(x.p.op.id + '|' + x.q.op.id) + '">Comparar</button></td></tr>').join('') + '</table></div></div>';
}
function renderComparar() {
  const el = $('#aba-comparar'); if (!DS.brasil) { el.innerHTML = avisoArquivo() || '<p class="vazio">Esta cópia é de antes da viagem pelo Brasil.</p>'; return; }
  const b = contaCmp('brasil'), e = contaCmp('europa'), par = [b, e], mx = Math.max(b.t, e.t), d = b.t - e.t, soma = b.t + e.t, bn = b.nota, en = e.nota, junto = guardarPara(par);
  const maisN = bn && en ? (Math.abs(bn.f - en.f) < .05 ? null : bn.f > en.f ? b : e) : null, maisB = Math.abs(d) < 300 ? null : d < 0 ? b : e;
  let s = '<p class="dica-txt">As duas viagens na mesma régua: a mesma conta, as mesmas 7 categorias e os mesmos pesos da planilha. Mudem a opção e o número de pessoas de cada lado.</p>';
  // o veredito em uma frase
  s += '<div class="card cpV"><h2>' + (maisB ? VIAGENS[maisB.r].i + (maisB.r === 'europa' ? ' A Europa sai ' : ' O Brasil sai ') + R(Math.abs(d)) + ' mais ' + (maisB.r === 'europa' ? 'barata' : 'barato') : '⚖️ As duas custam praticamente o mesmo') + (maisN ? (maisB && maisN.r === maisB.r ? ' e tem a nota maior' : ', mas ' + (maisN.r === 'europa' ? 'a Europa' : 'o Brasil') + ' tem a nota maior') : '') + '</h2><p class="linha">' + quemTxt(b.n) + ' no Brasil × ' + quemTxt(e.n) + ' na Europa. Por pessoa, ' + (b.pp < e.pp ? 'o Brasil' : 'a Europa') + ' custa ' + R(Math.abs(b.pp - e.pp)) + ' a menos.</p></div>';
  // as duas colunas
  s += '<div class="grade g2 mt">' + par.map(x => {
    const c = cmpDe(x.r), ops = DS[x.r].opcoes, V = VIAGENS[x.r];
    return '<div class="card cpC cp-' + x.r + '"><div class="topo-t"><h2>' + V.i + ' ' + V.nome + '</h2>' + (x === maisB ? '<span class="pill bom peq">🟢 mais barata</span>' : '') + (x === maisN ? '<span class="pill bom peq">⭐ nota maior</span>' : '') + '</div>' +
      '<div class="rotulo">Quantas pessoas</div><div class="chips">' + [1, 2, 3, 4, 5].map(n => '<button type="button" data-cn="' + x.r + '|' + n + '" class="' + (n === x.n ? 'ativo' : '') + '">' + n + '</button>').join('') + '</div>' +
      '<div class="rotulo">Qual cruzeiro</div><div class="chips">' + ops.map(o => '<button type="button" data-co="' + x.r + '|' + esc(o.id) + '" class="' + (o.id === x.op.id ? 'ativo' : '') + '">' + esc(o.curto) + '</button>').join('') + '</div>' +
      '<div class="gigante">' + R(x.t) + '</div><div class="linha">' + esc(x.op.nome) + ' · ' + x.dias + ' dias, de ' + dt(x.ini) + ' a ' + dt(x.fim) + '</div>' +
      '<div class="kpis"><div class="kpi"><small>Por pessoa</small><b>' + R(x.pp) + '</b></div><div class="kpi"><small>Por pessoa, por dia</small><b>' + R(x.pp / x.dias) + '</b></div><div class="kpi"><small>Nota (0 a 10)</small><b>' + (x.nota ? num(x.nota.f, 1) : '—') + '</b></div></div>' +
      '<div class="chips mt"><button type="button" data-cs="' + x.r + '|0" class="' + (c.sim ? '' : 'ativo') + '">Preço padrão</button><button type="button" data-cs="' + x.r + '|1" class="' + (c.sim ? 'ativo' : '') + '">Minha simulação</button></div><button type="button" class="btn sec peq" data-abrir="' + x.r + '">Abrir esta viagem no painel</button></div>';
  }).join('') + '</div>';
  // onde o dinheiro vai
  s += '<div class="card mt"><h2>💰 Para onde vai o dinheiro</h2><p class="dica-txt">As duas barras usam a mesma escala.</p>' + par.map(x => '<div class="cpBar"><div class="cpBr"><b>' + VIAGENS[x.r].i + ' ' + VIAGENS[x.r].nome + ', ' + quemTxt(x.n) + '</b><span>' + R(x.t) + '</span></div><div class="barra" style="width:' + (x.t / mx * 100).toFixed(1) + '%">' + GCMP.map(g => '<span title="' + esc(g.nome + ': ' + R(x.g[g.id])) + '" style="width:' + (x.g[g.id] / x.t * 100).toFixed(2) + '%;background:' + g.cor + '"></span>').join('') + '</div></div>').join('') +
    '<div class="legenda">' + GCMP.map(g => '<span><i style="background:' + g.cor + '"></i>' + esc(g.nome) + '</span>').join('') + '</div><div class="rolar"><table><tr><th></th><th class="num">🌴 Brasil (' + b.n + ')</th><th class="num">🌍 Europa (' + e.n + ')</th><th class="num">Brasil, por pessoa</th><th class="num">Europa, por pessoa</th></tr>' +
    GCMP.map(g => '<tr><td>' + esc(g.nome) + '</td><td class="num">' + R(b.g[g.id]) + '</td><td class="num">' + R(e.g[g.id]) + '</td><td class="num">' + R(b.g[g.id] / b.n) + '</td><td class="num">' + R(e.g[g.id] / e.n) + '</td></tr>').join('') +
    '<tr class="total"><td>Total</td><td class="num">' + R(b.t) + '</td><td class="num">' + R(e.t) + '</td><td class="num">' + R(b.pp) + '</td><td class="num">' + R(e.pp) + '</td></tr></table></div></div>';
  // as notas com os mesmos pesos
  if (bn && en && bn.cat && en.cat) {
    s += '<div class="card mt" id="cpNotas"><h2>⚖️ As notas, com os mesmos pesos</h2><p class="dica-txt">Os pesos e as notas da Europa vêm da sua planilha. As do Brasil são uma sugestão, da pesquisa de 24/12/2026, para os mesmos 29 itens: abram cada linha para ver o motivo. Arrastem os pesos para testar o que importa mais para vocês.</p><div class="legenda"><span><i class="cpP b"></i>Brasil</span><span><i class="cpP e"></i>Europa</span></div><div class="cpEx" aria-hidden="true"><span></span><span><em>0</em><em>5</em><em>10</em></span><span></span></div>' +
      CRIT.map(c => { const x = bn.cat[c.id], y = en.cat[c.id], a = Math.min(x, y) * 10, w = Math.abs(x - y) * 10;
        return '<details class="cpR"><summary><span class="cpNm">' + c.i + ' ' + c.nome + '</span><span class="cpTr" aria-hidden="true"><u style="left:' + a.toFixed(1) + '%;width:' + w.toFixed(1) + '%"></u><i class="cpP e" style="left:' + (y * 10).toFixed(1) + '%"></i><i class="cpP b" style="left:' + (x * 10).toFixed(1) + '%"></i></span><span class="cpVn"><span class="' + (x > y + .05 ? 'mais' : '') + '">🌴 ' + num(x, 1) + '</span><span class="' + (y > x + .05 ? 'mais' : '') + '">🌍 ' + num(y, 1) + '</span></span></summary>' +
          '<label class="cpW">Peso <input type="range" min="0" max="50" step="1" data-peso="' + c.id + '" value="' + Math.round(pesoDe(c.id)) + '"> <b>' + num(pesoDe(c.id)) + '%</b></label>' + (pesosXLS()[c.id].x ? '<p class="nota">Por que esse peso: ' + esc(pesosXLS()[c.id].x) + '</p>' : '') +
          '<div class="rolar"><table class="cpS"><tr><th>Item</th><th class="num">🌴</th><th>Por quê</th><th class="num">🌍</th><th>Por quê</th></tr>' + c.s.map((q, i) => '<tr><td>' + q + '</td><td class="num"><b>' + num(bn.n[c.id][i][0], 0) + '</b></td><td class="nota">' + esc(bn.n[c.id][i][1]) + '</td><td class="num"><b>' + num(en.n[c.id][i][0], 0) + '</b></td><td class="nota">' + esc(en.n[c.id][i][1]) + '</td></tr>').join('') + '</table></div></details>'; }).join('') +
      '<div class="kpis"><div class="kpi"><small>Nota final, Brasil</small><b>🌴 ' + num(bn.f, 2) + '</b></div><div class="kpi"><small>Nota final, Europa</small><b>🌍 ' + num(en.f, 2) + '</b></div></div>' + (pesoMudou() ? '<div class="aviso">Vocês mudaram os pesos (soma ' + num(CRIT.reduce((a, c) => a + pesoDe(c.id), 0)) + '%; a conta ajusta para 100). <button type="button" class="btn sec peq" data-pzera="1">↺ Voltar aos pesos da planilha</button></div>' : '') + '</div>';
  }
  s += tabelaPessoas(b, e);
  // na prática
  const hT = x => x.op.br ? paradasBR(x.op).length : ROTAS[x.op.navio] ? ROTAS[x.op.navio].portos.length - 1 : null, d1 = ((DS.europa.roteiros || {})[e.op.navio] || { dias: [] }).dias[0], tEU = d1 ? (lerDia(d1, e.op) || {}).temp : '', fato = (r, f) => '<tr><td>' + r + '</td><td>' + f(b) + '</td><td>' + f(e) + '</td></tr>';
  s += '<div class="card mt"><h2>🧳 Na prática, o que muda</h2><div class="rolar"><table class="cpF"><tr><th></th><th>🌴 Brasil</th><th>🌍 Europa</th></tr>' +
    fato('Dias fora de casa', x => x.dias) + fato('Paradas do navio', x => hT(x) || '—') + fato('Chegar até o navio', x => x.op.br ? esc(transpDe(x.op, x.st).nome) + ', ' + esc(transpDe(x.op, x.st).tempo || '') : 'voo de cerca de 11 a 13 horas') +
    fato('Documento', x => x.op.br ? 'RG ou CNH' : 'passaporte e ETIAS') + fato('Língua', x => x.op.br ? 'português em tudo' : 'espanhol, italiano e francês em terra') + fato('Fuso', x => x.op.br ? 'nenhum' : '4 a 5 horas') +
    fato('Máxima / mínima no embarque', x => x.op.br ? TEMP_BR[x.op.base] : esc(tEU || '—')) +
    fato('Moeda que pesa', x => x.op.br ? 'dólar, só na conta do navio' : 'euro, em quase tudo fora o cruzeiro') + '</table></div></div>';
  // as duas juntas
  const cho = chocam(b, e), pares = paresDe(b, e);
  s += '<div class="card mt"><h2>➕ Fazer as duas viagens</h2><div class="gigante">' + R(soma) + '</div><div class="kpis"><div class="kpi"><small>Guardar por mês, a partir de agora</small><b>' + R(junto) + '</b></div><div class="kpi"><small>Só o Brasil, por mês</small><b>' + R(guardarPara([b])) + '</b></div><div class="kpi"><small>Só a Europa, por mês</small><b>' + R(guardarPara([e])) + '</b></div></div>' +
    (+G.guardado ? '<p class="nota">Já desconta os ' + R(+G.guardado) + ' guardados, anotados em Pagamentos.</p>' : '') + (cho ? '<div class="aviso atencao">⚠️ As datas se chocam: Brasil de ' + dtc(b.ini) + ' a ' + dt(b.fim) + ' e Europa de ' + dtc(e.ini) + ' a ' + dt(e.fim) + '. Para ir nas duas, estas são as combinações mais baratas:' + pareSemChoque(pares) + '</div>' : '<div class="aviso">✅ As datas não se chocam: ' + (b.ini < e.ini ? 'Brasil primeiro, Europa ' + difDias(b.fim, e.ini) + ' dias depois.' : 'Europa primeiro, Brasil ' + difDias(e.fim, b.ini) + ' dias depois.') + '</div>') + '</div>';
  s += paresDatas(b, e, pares);
  el.innerHTML = s;
  el.onclick = ev => { const q = ev.target.closest('button'); if (!q) return; const x = q.dataset, y = v => { const p = v.split('|'); return p; };
    if (x.cn) { const p = y(x.cn); gravaCmp(p[0], 'n', +p[1]); } else if (x.co) { const p = y(x.co); gravaCmp(p[0], 'op', p[1]); } else if (x.cs) { const p = y(x.cs); gravaCmp(p[0], 'sim', +p[1]); }
    else if (x.par) { const p = y(x.par); gravaCmp('brasil', 'op', p[0]); gravaCmp('europa', 'op', p[1]); }
    else if (x.pzera) { G.pesos = {}; salvarG(); }
    else if (x.abrir) { const c = cmpDe(x.abrir); comRegiao(x.abrir, () => { poeS(arruma(Object.assign({}, S, { opcao: c.op || S.opcao, n: c.n }, nDe(S) === c.n ? {} : { cabines: 'A' }), 'n')); }); salvar(); if (x.abrir === REG) { S = SIMS[REG]; renderTudo(); } else poeRegiao(x.abrir); mostrarAba('resumo'); window.scrollTo(0, 0); return; }
    else return;
    const yy = window.scrollY, ab = $$('details[open]', el).map(k => $$('details', el).indexOf(k)); pendente.resumo = true; renderAba('comparar'); ab.forEach(i => { const k = $$('details', el)[i]; if (k) k.open = true; }); window.scrollTo(0, yy); };
  el.oninput = ev => { const t = ev.target; if (t.dataset.peso) $('b', t.parentNode).textContent = t.value + '%'; };
  el.onchange = ev => { const t = ev.target, id = t.dataset.peso; if (!id) return; G.pesos = Object.assign({}, G.pesos); if (Math.abs(+t.value - pesosXLS()[id].p) < .5) delete G.pesos[id]; else G.pesos[id] = +t.value; salvarG(); const yy = window.scrollY, ab = $$('details[open]', el).map(k => $$('details', el).indexOf(k)); pendente.resumo = true; renderAba('comparar'); ab.forEach(i => { const k = $$('details', el)[i]; if (k) k.open = true; }); window.scrollTo(0, yy); };
}

// ---------------------------------------------------------------- o que o Brasil mostra no Resumo, em Preços e no Simulador
function custosIda(op, n) { return op.custos.transporte.map(t => ({ t, v: t.valores[n - 1] + (t.aereo ? (S.aereo[op.id] != null ? S.aereo[op.id] : op.aereoPP) * n : 0) })); }
function cartaoChegar(op) {
  const n = nDe(S), l = custosIda(op, n).sort((a, b) => a.v - b.v), at = transpDe(op, S), sel = l.find(x => x.t.id === at.id), k = noitesDe(op, S), h = op.custos.hotel_noite[n - 1];
  return '<div class="card termo"><div class="topo-t"><h3>' + (at.aereo ? '✈️' : '🚗') + ' Chegar até o navio</h3>' + pill(sel === l[0] ? { cls: 'bom', ico: '🟢', txt: 'O mais barato' } : { cls: 'normal', ico: '🟡', txt: R(sel.v - l[0].v) + ' acima do mais barato' }) + '</div><div class="grande">' + R(sel.v) + ' <span class="linha" style="font-size:14px">' + esc(at.nome.toLowerCase()) + ', ida e volta, ' + quemTxt(n) + '</span></div>' +
    '<ul class="lv">' + l.map(x => '<li>' + (x === sel ? '<b>' : '') + esc(x.t.nome) + ': ' + R(x.v) + (x === sel ? '</b>' : '') + ' <small>' + esc(x.t.tempo || '') + '</small></li>').join('') + '</ul><div class="linha">Hotel na véspera: ' + (k ? noitesTxt(k) + ', <b>' + R(h * k) + '</b>' : 'nenhum, saindo de casa no dia') + '. <a href="#simulador" data-ir="simulador">Trocar no simulador</a></div></div>';
}
function blocosPrecosBR(op) {
  const n = nDe(S), cab = '<tr><th></th>' + [1, 2, 3, 4, 5].map(k => '<th class="num">' + (k === n ? '👉 ' : '') + quemTxt(k) + '</th>').join('') + '</tr>', at = transpDe(op, S);
  return '<div class="card mt"><h2>🚗 Chegar até o navio</h2><p class="dica-txt">Ida e volta, para o grupo, saindo de ' + esc(nomeBase(op)) + '. Pesquisa e estimativas de 24/12/2026.</p><div class="rolar"><table>' + cab + op.custos.transporte.map((t, i) => '<tr' + (t.id === at.id ? ' class="mudou"' : '') + '><td>' + esc(t.nome) + (t.id === at.id ? ' ✓' : '') + '<div class="nota">' + esc(t.sub) + '</div></td>' + [1, 2, 3, 4, 5].map(k => '<td class="num">' + R(custosIda(op, k)[i].v) + '</td>').join('') + '</tr>').join('') +
    '</table></div><h2 class="mt">🏨 Hotel antes do embarque</h2><p class="dica-txt">Por noite, para o grupo, em hotel simples e bem localizado. <a href="' + esc(op.linkHotel || '#') + '" target="_blank" rel="noopener">Ver preços na sua data</a></p><div class="rolar"><table>' + cab + '<tr><td>1 noite ' + (op.base === 'rio' ? 'no Rio' : 'em ' + esc(nomeBase(op))) + '</td>' + op.custos.hotel_noite.map(v => '<td class="num">' + R(v) + '</td>').join('') + '</tr></table></div></div>';
}
function cartaoAntesBR(op, c) {
  const n = nDe(S), rio = op.base === 'rio', no = rio ? 'no Rio' : 'em ' + nomeBase(op), h = op.custos.hotel_noite[n - 1], hot = c.linhas.find(l => l.id === 'hotel');
  return '<div class="card mt"><h3>🚗 Antes do navio</h3>' +
    seg('noites', op.noites_opcoes.map(k => ({ v: k === op.noites ? '' : k, nome: k ? noitesTxt(k) + ' ' + no : 'Dormir em casa', sub: (k ? R(h * k) + ' de hotel' : 'sair cedo no dia do embarque, sem margem') + (k === op.noites ? ' (orçamento)' : '') })), 'Noites de hotel antes do embarque', 'Cada noite a mais soma hotel, comida e passeio ' + no + '. A noite da véspera é a margem de segurança: o navio não espera.') +
    seg('ida', op.custos.transporte.map(t => ({ v: t.padrao ? '' : t.id, nome: t.nome, sub: (t.tempo ? t.tempo + ' · ' : '') + t.sub + (t.padrao ? ' (orçamento)' : '') })), 'Como ir de casa até o navio', 'Ida e volta para ' + quemTxt(n) + '.') +
    (hot && noitesDe(op, S) ? '<div class="campo"><label class="rotulo" for="inHotel">Hotel ' + no + ', ' + noitesTxt(noitesDe(op, S)) + ', total (R$)</label><input type="number" id="inHotel" min="0" step="10" value="' + Math.round(hot.v) + '"> <button type="button" class="btn sec peq" data-zera="hotel">usar o orçamento</button><div class="nota">' + R(h * noitesDe(op, S)) + ' no orçamento · <a href="' + esc(op.linkHotel || '#') + '" target="_blank" rel="noopener">ver preços na sua data</a></div></div>' : '') + '</div>';
}
function sinaisBR(op) {
  const out = [], nv = navioDaOpcao(op), v = op.siteAgora != null ? op.siteAgora : op.siteBase, pct = (v - op.siteBase) / op.siteBase, lim = fimMes(somaMes(isoMes(somaDias(op.embarque, -41)), -12)), falta = difDias(hojeISO, lim), cabem = Math.max(1, Math.min(12, difMes(mesHoje, isoMes(somaDias(op.embarque, -41))))), rio = op.base === 'rio', mot = [];
  mot.push(Math.abs(pct) < .002 ? 'O preço (' + R(v) + ' por pessoa, com taxas) é o mesmo do orçamento.' : 'O preço está ' + num(Math.abs(pct) * 100, 1) + '% ' + (pct < 0 ? 'abaixo' : 'acima') + ' do orçamento (' + R(op.siteBase) + ' → ' + R(v) + ').');
  mot.push(falta >= 0 ? 'Fechando até ' + dt(lim) + ' (faltam ' + falta + ' dias), as 12 parcelas sem juros terminam antes do embarque.' : 'Fechando neste mês, ' + plural(cabem, 'parcela sem juros termina', 'parcelas sem juros terminam') + ' antes do embarque. Cada mês de espera tira uma.');
  if (nv) { const mais = nv.saidas.filter(s => s.n === 7).sort((a, b) => a.p - b.p)[0]; if (mais && mais.p < v - 1) mot.push('A saída mais barata deste navio é a de ' + dt(mais.d) + ', por ' + R(mais.p) + (mareBoa(nv, mais) ? ', com maré boa em Maceió.' : '.')); else if (mais) mot.push('Esta já é uma das saídas mais baratas do navio na temporada.'); }
  mot.push('Tarifa promocional tem multa: 50% até 31 dias antes e 100% nos últimos 30.');
  out.push(Object.assign(pct > .05 ? { cls: 'caro', tit: '🔴 Esperar uma promoção, se o prazo deixar' } : (falta <= 90 || pct < -.02) ? { cls: 'bom', tit: '🟢 Bom momento para fechar' } : { cls: 'normal', tit: '🟡 Acompanhar, sem pressa' }, { nome: '🚢 Cruzeiro', motivos: mot, botoes: [{ t: 'Calendário de preços', ir: 'precos', ate: 'cal' }, { t: '📋 Copiar pedido de cotação', msg: 1 }] }));
  const de = somaDias(op.embarque, rio ? -330 : -300), m2 = [];
  m2.push(rio ? 'Voos domésticos entram à venda cerca de 330 dias antes: por volta de ' + dt(de) + '.' : 'Van e ônibus se resolvem no mês da viagem; não há o que comprar agora.');
  m2.push('Hotel: reservem com cancelamento grátis a partir de ' + nomeMes(isoMes(de)) + '. ' + (rio ? 'Fevereiro é pré-carnaval e o preço sobe rápido.' : 'Janeiro é alta temporada na Baixada: os bem localizados acabam cedo.'));
  m2.push('No orçamento: ' + R(custosIda(op, 5).find(x => x.t.padrao).v) + ' de transporte para 5 e ' + R(op.custos.hotel_noite[4]) + ' por noite de hotel.');
  out.push({ nome: rio ? '✈️ Voo e hotel' : '🚗 Transporte e hotel', cls: hojeISO < de ? 'neutro' : 'normal', tit: hojeISO < de ? '⏳ Ainda é cedo' : '🟡 Hora de reservar o hotel', motivos: m2, botoes: [{ t: 'Ver as opções', ir: 'simulador' }] });
  const vc = veredCambio('USD'), cx = D.cambio.USD, m3 = [];
  if (vc && cx) {
    m3.push(vc.exp); const s30 = (cx.serie || []).filter(p => Date.parse(p[0]) >= agora - 32 * 864e5)[0]; if (s30) { const d = (cx.comercial / s30[1] - 1) * 100; m3.push('Em 30 dias, o dólar ' + (Math.abs(d) < .3 ? 'ficou parado.' : (d < 0 ? 'caiu ' : 'subiu ') + num(Math.abs(d), 1) + '%.')); }
    const pr = euros(op); m3.push('Só a conta do navio é em dólar: cerca de US$ ' + num(pr.precisa) + ' para ' + quemTxt(nDe(S)) + '.'); m3.push('Cada R$ 0,10 no dólar muda o total em ' + R(pr.precisa * .1 * 1.076) + ': aqui o câmbio pesa pouco.');
    out.push({ nome: '💵 Dólar', cls: vc.cls, tit: vc.ico + ' ' + vc.txt + ' para o ano', motivos: m3, botoes: [{ t: 'Cofre de dólares', ir: 'pagamentos', ate: 'cofre' }] });
  }
  return out;
}
function compararBR(op) {
  const n = nDe(S), c = D.opcoes.map(o => ({ o, t: totalPadrao(o, n), nota: notaFinal(o), terra: paradasBR(o).reduce((a, e) => a + (e[3] - (PORTOS_BR[e[0]].tender ? 60 : 30) - e[2] - 30) / 60, 0), mare: MARE_BR[o.embarque] })), min = Math.min(...c.map(x => x.t));
  const L = (rot, f) => '<tr><td>' + rot + '</td>' + c.map(x => '<td class="num">' + f(x) + '</td>').join('') + '</tr>';
  return '<div class="card mt"><h2>⚖️ As opções lado a lado</h2><div class="rolar"><table><tr><th></th>' + c.map(x => '<th class="num">' + esc(x.o.curto) + (x.o.id === op.id ? ' ✓' : '') + '<div class="nota">' + dt(x.o.embarque) + '</div></th>').join('') + '</tr>' +
    L('Total hoje (' + quemTxt(n) + ', tudo somado)', x => '<b>' + R(x.t) + '</b>') + L('Diferença para a mais barata', x => x.t - min < 1 ? '<span class="desce">a mais barata</span>' : Rs(x.t - min)) + L('Cruzeiro com taxas, por pessoa', x => x.o.siteAgora != null ? R(x.o.siteAgora) : '—') + L('Sai de', x => esc(nomeBase(x.o))) + L('Paradas', x => paradasBR(x.o).length + '<div class="nota">' + paradasBR(x.o).map(e => esc(PORTOS_BR[e[0]].nome)).join(', ') + '</div>') +
    L('Horas em terra, somando as paradas', x => dura(Math.round(x.terra * 60))) + L('Paradas de barquinho', x => paradasBR(x.o).filter(e => PORTOS_BR[e[0]].tender).length) + L('Piscinas naturais em Maceió', x => x.o.navio !== 'virtuosa' ? 'não passa' : x.mare && x.mare[2] ? '🏝️ maré boa' : 'maré ruim') + L('Nota (0 a 10), pesos da planilha', x => x.nota ? '<b>' + num(x.nota.f, 1) + '</b>' : '—') + '</table></div></div>';
}

// ---------------------------------------------------------------- roteiro: mapa do litoral, gastos por parada e dias de relógio
function mapaBR(op) {
  const rt = ROTAS_BR[op.navio]; if (!rt) return ''; const cx = rt.caixa, alto = op.navio === 'virtuosa', fz = estreito() ? 1.8 : 1, W = 760, kx = W / (cx[1] - cx[0]), ky = kx * (alto ? 1.03 : 1.1), X = l => (l - cx[0]) * kx, Y = a => (cx[3] - a) * ky, H = Math.round((cx[3] - cx[2]) * ky);
  const terra = COSTA_BR.concat([[-62, -7], [-62, -30]]).map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ');
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Mapa da rota: ' + esc(rt.portos.map(p => PORTO_BR[p][2]).join(', ')) + '"><polygon class="terra" points="' + terra + '"/><path class="rota" d="' + suave(rt.t.map(p => [X(p[0]), Y(p[1])])) + '"/>';
  rt.portos.forEach((p, i) => {
    const q = PORTO_BR[p], x = X(q[0]), y = Y(q[1]), a = { e: [-16 * fz, 5 * fz, 'end'], d: [16 * fz, 5 * fz, 'start'], n: [0, -17 * fz, 'middle'], s: [0, 27 * fz, 'middle'] }[q[3]], tam = c => fz > 1 ? ' style="font-size:' + c * fz + 'px"' : '';
    s += '<circle class="portoP" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + 11 * fz + '"/><text class="portoD"' + tam(11) + ' x="' + x.toFixed(1) + '" y="' + (y + 4 * fz).toFixed(1) + '" text-anchor="middle">' + rt.dias[i] + '</text><text class="portoN"' + tam(13) + ' x="' + (x + a[0]).toFixed(1) + '" y="' + (y + a[1]).toFixed(1) + '" text-anchor="' + a[2] + '">' + esc(q[2]) + '</text>';
  });
  return '<div class="mapa"' + (alto ? ' style="max-width:560px;margin:0 auto"' : '') + '>' + s + '</svg></div>';
}
function roteiroBR(op) {
  const L = diasBR(op), cp = { programa: 'completo' }, tot = { porto: 'SOMA', transp: 0, barato: 0, sentado: 0, entradas: 0, soma: 0 };
  const portos = L.filter(d => d.tipo === 'porto').map(d => {
    const pr = padDe(d, cp), ms = mesasDe(d, pr), e = id => (ms.find(r => r.id === id) || {}).e || 0, x = { porto: d.nome, transp: pr.tr || 0, como: pr.passos.filter(q => typeof q !== 'string' && (q[5] || {}).ir).map(q => q[3]).slice(0, 2).join(', ') || 'a pé do cais', barato: e(pr.alm.rua), sentado: e(pr.alm.mesa), entradas: entradasBR(pr, d) };
    x.soma = x.transp + x.sentado + x.entradas; ['transp', 'barato', 'sentado', 'entradas', 'soma'].forEach(k => { tot[k] += x[k]; }); return x;
  });
  const porque = { salvador: 'a parada mais cheia', maceio: 'quem manda é a maré', buzios: 'desembarque de barquinho', ilhagrande: 'barquinho e escuna com hora', itajai: 'estrada até Balneário Camboriú' };
  const horas = (op.navio === 'virtuosa' ? ['salvador', 'maceio'] : ['ilhagrande', 'itajai']).map(pk => { const i = L.findIndex(d => d.pk === pk && d.tipo === 'porto'), r = montarDia(op, L, i), lim = L[i].h.bordo;
    return { titulo: L[i].nome + ' (' + porque[pk] + ')', itens: r.p.filter(q => q.ini <= lim && !/^(esp-|folga|livre|acordar|cafe|pega|abordo)/.test(q.id)).map(q => ({ h: rel(q.ini), t: q.t })) }; });
  return { dias: L, horas, portos: portos.concat(tot) };
}

// ---------------------------------------------------------------- a "planilha" do Brasil: a mesma organização do Excel da Europa, feita aqui
function renderPlanilhaBR(el) {
  const op = opcao(S.opcao), n = nDe(S), ab = [['💰 Orçamento', 0], ['⚖️ Notas', 1], ['🏋️ Pesos', 2], ['📅 Todas as saídas', 3], ['🔎 De onde vem', 4]], at = abaXls > 4 ? 0 : abaXls, tb = x => '<div class="card"><div class="rolar"><table>' + x + '</table></div></div>';
  let s = '<p class="dica-txt">O Brasil não está no seu Excel: esta aba tem as mesmas partes dele (custos, notas e pesos), montadas aqui com a pesquisa de 24/12/2026.</p><div class="chips grandes">' + ab.map(a => '<button type="button" data-ab="' + a[1] + '" class="' + (at === a[1] ? 'ativo' : '') + '">' + a[0] + '</button>').join('') + '</div>';
  if (at === 0) {
    const c = [1, 2, 3, 4, 5].map(k => calcula(op, Object.assign(PADRAO(), { opcao: op.id, n: k }))), ids = c[4].linhas.map(l => l.id);
    s += blocoOpcoes('planilha') + tb('<tr><th>' + esc(op.nome) + ', preços de hoje</th>' + [1, 2, 3, 4, 5].map(k => '<th class="num">' + (k === n ? '👉 ' : '') + quemTxt(k) + '</th>').join('') + '</tr>' + ids.map(id => { const l5 = c[4].linhas.find(l => l.id === id); return '<tr><td>' + esc(l5.nome.replace(/ \(1 tripla.*\)/, '')) + (l5.nota ? '<div class="nota">' + esc(l5.nota) + '</div>' : '') + '</td>' + c.map(x => { const l = x.linhas.find(q => q.id === id); return '<td class="num">' + (l ? R(l.v) : '—') + '</td>'; }).join('') + '</tr>'; }).join('') +
      '<tr class="total"><td>TOTAL</td>' + c.map(x => '<td class="num">' + R(x.total) + '</td>').join('') + '</tr><tr><td>Por pessoa</td>' + c.map((x, i) => '<td class="num">' + R(x.total / (i + 1)) + '</td>').join('') + '</tr>');
  } else if (at === 1) {
    const N = D.opcoes.map(notaFinal); if (N.every(Boolean)) s += tb('<tr><th>Categoria e item</th><th class="num">Peso</th>' + D.opcoes.map(o => '<th>' + esc(o.curto) + '</th>').join('') + '</tr>' + CRIT.map(c => '<tr class="grupo"><td>' + c.i + ' ' + c.nome + '</td><td class="num">' + num(pesosXLS()[c.id].p) + '%</td>' + N.map(x => '<td><b>' + num(x.cat[c.id], 1) + '</b></td>').join('') + '</tr>' + c.s.map((q, i) => '<tr><td>' + q + '</td><td></td>' + N.map(x => '<td><b>' + num(x.n[c.id][i][0], 0) + '</b> <span class="nota">' + esc(x.n[c.id][i][1]) + '</span></td>').join('') + '</tr>').join('')).join('') + '<tr class="total"><td>NOTA FINAL</td><td class="num">100%</td>' + N.map(x => '<td>' + num(x.f, 2) + '</td>').join('') + '</tr>') + (pesoMudou() ? '<p class="nota">A nota final está com os pesos que vocês mudaram na aba Comparar.</p>' : '');
  } else if (at === 2) s += tb('<tr><th>Categoria</th><th class="num">Peso</th><th>Por que esse peso (da sua planilha)</th></tr>' + CRIT.map(c => '<tr><td>' + c.i + ' ' + c.nome + '</td><td class="num"><b>' + num(pesosXLS()[c.id].p) + '%</b></td><td>' + esc(pesosXLS()[c.id].x) + '</td></tr>').join('') + '<tr class="total"><td>Soma</td><td class="num">' + num(CRIT.reduce((a, c) => a + pesosXLS()[c.id].p, 0)) + '%</td><td></td></tr>') + '<p class="nota">São os mesmos da Europa. Para testar outros, usem a aba Comparar; para mudar de vez, editem as células amarelas da aba PESOS no Excel.</p>';
  else if (at === 3) s += (D.calendario || []).map(nv => '<h2 class="sec">' + esc(nv.nome) + ', saindo de ' + esc(nv.porto || '') + '</h2>' + tb('<tr><th>Saída</th><th class="num">Noites</th><th class="num">Interna, por pessoa com taxas</th><th>' + (/virtuosa/.test(nv.slug) ? 'Maré em Maceió' : '') + '</th><th></th></tr>' + nv.saidas.map(x => { const m = mareDe(nv, x); return '<tr><td>' + diaSem(x.d) + ' ' + dt(x.d) + (D.opcoes.some(o => o.embarque === x.d && (nv.opcoes || []).indexOf(o.id) >= 0) ? ' <span class="selo vivo">opção do painel</span>' : '') + '</td><td class="num">' + x.n + '</td><td class="num"><b>' + R(x.p) + '</b></td><td>' + (m ? (m[2] ? '🏝️ ' : '') + m[3] : '') + '</td><td><a href="' + esc(urlSaida(nv, x)) + '" target="_blank" rel="noopener">abrir ↗</a></td></tr>'; }).join(''))).join('');
  else s += '<div class="card"><h2>🔎 De onde vem cada número</h2><ul>' + (D.premissas || []).map(p => '<li>' + esc(p) + '</li>').join('') + '</ul><h3>Páginas consultadas em 24/12/2026</h3><ul>' + FONTES_BR.map(f => '<li><a href="' + esc(f[1]) + '" target="_blank" rel="noopener">' + esc(f[0]) + '</a></li>').join('') + '</ul></div>';
  el.innerHTML = s; ligarOpcoes(el);
  $$('[data-ab]', el).forEach(b => b.addEventListener('click', () => { abaXls = +b.dataset.ab; renderAba('planilha'); }));
}

// =====================================================================================================
// MÓDULOS v3: calendário de preços, comprar ou esperar, próximas ações, pagamentos, cofre de euros,
// documentos, cotações, roteiro com mapa, mala, versão para a família e ajustes.
// O que VOCÊ digita fica salvo só neste navegador (dá para exportar e importar na aba Ajustes);
// na cópia do claude.ai fica na sua conta.
// =====================================================================================================
const CHAVE_PLANO = 'monitorViagem.plano.v1';
const PLANO_PADRAO = () => ({ tarefas: {}, nomes: {}, docs: {}, cotacoes: [], compras: [], guardado: 0, mensal: +D0.guardarMes || 0, pagar: {}, notas: {}, mala: {}, dia: {}, vistas: {}, tema: '', visita: null, guia: '', cmp: {}, pesos: {} });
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
const CAB_MSG = { 1: 'cabine interna só para 1 pessoa', 2: 'cabine interna: 1 dupla', 3: 'cabine interna: 1 tripla', 4: 'cabines internas: 2 duplas (ou 1 quádrupla, se sair mais barato)' };
const textoMensagem = op => { const n = nDe(S), t = String(D.mensagem || '').replace('{saida}', op.nome.replace(' · ', ', ')); return n === 5 ? t : t.replace('5 adultos', n === 1 ? '1 adulto' : n + ' adultos').replace('cabines internas: 1 tripla + 1 dupla', CAB_MSG[n]); };

// ---------------------------------------------------------------- apresentação (fica até clicar em "Entendi")
const GUIA_ATUAL = 'brasil';                                                       // muda quando houver novidade para contar
function blocoGuia() {
  if (G.guia === GUIA_ATUAL) return ''; const so = !!G.guia || !NO_PC;                    // quem já viu o guia recebe só o que entrou agora
  const nv = (D0.calendario || []).length, nt = (D.tarefas || []).length, viuDias = G.guia === 'dia-a-dia', it = (DS.brasil ? [
    ['⚖️', 'Comparar', 'Brasil com 5 pessoas × Europa com 3, com os mesmos pesos da planilha: total, nota, onde o dinheiro vai e a soma das duas viagens.', 'comparar', 1],
    ['🌎', 'Europa ou Brasil', 'O botão no alto troca o painel inteiro: preços, simulador, dia a dia, roteiro, prazos e mala.', 'resumo', 1],
    ['👥', 'De 1 a 5 pessoas', 'Toque no número, no alto da página, e todas as contas se refazem na hora.', 'simulador', 1]] : []).concat([
    ['📅', 'Calendário de preços', 'Todas as saídas de ' + nv + ' navios, da mais barata à mais cara. Clique numa data e a viagem é refeita nela.', 'precos'],
    ['🎚️', 'Simulador ampliado', 'Outra data, reserva para imprevistos e "e se o euro subir?", com o total mudando na hora.', 'simulador'],
    ['💰', 'Plano de pagamento', 'Quanto guardar por mês, em que mês cada conta pesa e o cofre dos euros comprados.', 'pagamentos'],
    ['✅', 'Preparar', nt + ' tarefas, prazos na agenda do celular, documentos dos 5, cotações lado a lado e mensagem pronta para a agência.', 'preparar'],
    ['⏰', 'Dia a dia', 'Cada dia hora por hora: acordar, café, descer, passeio, almoço, volta, piscina, jantar e show. Tudo dá para trocar.', 'dias'],
    ['🚢', 'A bordo', 'O jantar de cada noite, onde tem comida a cada hora, piscinas, shows e o que reservar.', 'bordo'],
    ['📍', 'Em terra', 'Guia de cada porto: como sair, o que ver, horários, onde comer e frases com pronúncia.', 'terra'],
    ['🧭', 'Roteiro', 'Mapa, clima, dinheiro por porto, mala e versão sem preços para a família.', 'roteiro'],
    ['⚙️', 'Ajustes', 'Tema escuro, cópia de segurança do que você marcou e a situação de cada fonte.', 'fontes']]);
  return '<div class="card mt guia"><div class="gt"><h2>' + (so ? (DS.brasil ? '✨ Novo: a viagem pelo Brasil e a conta de 1 a 5 pessoas' : '✨ Novo: a viagem hora por hora') : '✨ O que há de novo') + '</h2><button type="button" class="btn sec peq" data-guia="1">Entendi, pode esconder</button></div><div class="gd">' +
    it.filter(x => !so || x[4] || (!viuDias && ABAS_NOVAS.indexOf(x[3]) >= 0)).map(x => '<button type="button" class="it" data-ir="' + x[3] + '"><b>' + x[0] + ' ' + x[1] + '</b><span>' + x[2] + '</span></button>').join('') + '</div></div>';
}

// ---------------------------------------------------------------- o que mudou desde a última visita
const VISITA = (function () {
  let v = null; try { v = JSON.parse(sessionStorage.getItem('mv.visita') || 'null'); } catch (e) { }
  if (!v) {
    v = G.visita || {}; try { sessionStorage.setItem('mv.visita', JSON.stringify(v)); } catch (e) { }
    const tot = {}, site = {}; Object.keys(DS).forEach(r => comRegiao(r, () => D.opcoes.forEach(o => { tot[o.id] = totalPadrao(o); site[o.id] = o.siteAgora; })));
    G.visita = { ger: D.gerado, tot, site }; salvarG();
  }
  return v && v.ger && v.ger !== D.gerado ? v : null;
})();
function blocoNovidades(op) {
  if (!VISITA) return '';
  const it = [], t = totalPadrao(op), a = VISITA.tot && VISITA.tot[op.id], sa = VISITA.site && VISITA.site[op.id];
  if (a != null) { const d = t - a; it.push('Total com 5 pessoas: ' + (Math.abs(d) < 1 ? 'igual' : '<b class="' + (d < 0 ? 'desce">▼ ' : 'sobe">▲ ') + R(Math.abs(d)) + '</b>')); }
  if (sa != null && op.siteAgora != null) { const d = op.siteAgora - sa; it.push('Cruzeiro: ' + (d === 0 ? 'mesmo preço' : '<b class="' + (d < 0 ? 'desce">▼ ' : 'sobe">▲ ') + R(Math.abs(d)) + ' por pessoa</b>')); }
  const nv = D.promos.filter(p => p.quando > VISITA.ger), im = nv.filter(p => focoP(p) || alvoP(p)).length;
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
const urlSaida = (nv, s) => 'https://clubedoscruzeiros.com.br/cruzeiro/' + (nv.pslug || nv.slug) + '-' + (nv.portoSlug || 'barcelona') + '-' + s.d + '-' + s.n + '/';
const RAMPA = ['#dbeafd', '#b6d5f8', '#84b9f3', '#519ced', '#2370cd', '#0f4a96'];
function limite10x(op) { return fimMes(somaMes(isoMes(somaDias(op.embarque, -41)), -10)); } // última parcela 31+ dias antes do embarque
function emCimaDaHora(nv) { return nv ? nv.saidas.filter(s => s.n === 7 && difDias(hojeISO, s.d) > 3 && difDias(hojeISO, s.d) <= 75).map(s => s.p) : []; }
function blocoCalendario(op) {
  const cal = D.calendario || []; if (!cal.length) return '';
  const br = ehBR(), deOnde = br ? 'do Brasil' : 'de Barcelona';
  const nv = cal.find(n => n.slug === calSlug) || navioDaOpcao(op) || cal[0];
  const fut = nv.saidas.filter(s => s.n >= 6 && s.n <= 8 && difDias(hojeISO, s.d) > 3);
  const vals = fut.map(s => s.p).sort((a, b) => a - b), rk = p => vals.filter(v => v < p).length / Math.max(1, vals.length - 1);
  const minP = vals[0], meu = (nv.opcoes || []).indexOf(op.id) >= 0 ? op.embarque : null, meuP = (fut.find(s => s.d === meu) || {}).p;
  const porMes = {}; fut.forEach(s => { (porMes[isoMes(s.d)] = porMes[isoMes(s.d)] || []).push(s); });
  let s = '<div class="card mt" id="cal"><h2>📅 Calendário de preços do cruzeiro</h2><p class="dica-txt">Todas as saídas ' + deOnde + ' no Clube dos Cruzeiros, por pessoa em cabine interna. Azul claro = barato para este navio; azul escuro = caro. Clique numa data para ver a nota e simular.' + (br ? ' 🏝️ = maré boa em Maceió para as piscinas naturais.' : '') + '</p>';
  s += '<div class="chips">' + cal.map(n => '<button type="button" data-cal="' + esc(n.slug) + '" class="' + (n.slug === nv.slug ? 'ativo' : '') + '">' + esc(n.nome + (br && n.porto ? ', ' + n.porto : '')) + ' <small>(' + esc(n.ano) + ')</small></button>').join('') + '</div>';
  if (!fut.length) return s + '<p class="vazio">Sem saídas ' + deOnde + ' à venda para este navio.</p></div>';
  s += '<div class="escala">' + RAMPA.map(c => '<i style="background:' + c + '"></i>').join('') + ' mais barato → mais caro · ' + fut.length + ' saídas · lido em ' + (nv.quando ? dt(nv.quando) + ' ' + nv.quando.slice(11, 16) : '—') + '</div><div class="cal">';
  Object.keys(porMes).sort().forEach(m => {
    s += '<div class="calm"><b>' + nomeMes(m) + '</b><div class="cels">' + porMes[m].map(x => {
      const i = Math.max(0, Math.min(5, Math.floor(rk(x.p) * 5.999))), sel = calSel === nv.slug + '|' + x.d + '|' + x.n;
      return '<button type="button" class="cel' + (sel ? ' sel' : '') + (x.d === meu ? ' minha' : '') + (x.p === minP ? ' menor' : '') + '" data-sai="' + esc(nv.slug + '|' + x.d + '|' + x.n) + '" style="background:' + RAMPA[i] + ';color:' + (i >= 3 ? '#fff' : '#0b2545') + '" title="' + dt(x.d) + ' (' + diaSem(x.d) + ')"><span>' + diaSem(x.d) + ' ' + dtc(x.d) + (x.n !== 7 ? ' · ' + x.n + ' n' : '') + (mareBoa(nv, x) ? ' 🏝️' : '') + '</span><b>' + num(x.p) + '</b></button>';
    }).join('') + '</div></div>';
  });
  s += '</div>';
  const sel = calSel && calSel.indexOf(nv.slug + '|') === 0 ? fut.find(x => calSel === nv.slug + '|' + x.d + '|' + x.n) : null;
  if (sel) {
    const nota = Math.round((1 - rk(sel.p)) * 100), base = meuP != null ? meuP : (op.siteAgora || op.siteBase), d = sel.p - base;
    s += '<div class="detalhe"><b>' + esc(nv.nome) + ', ' + dt(sel.d) + ' (' + diaSem(sel.d) + '), ' + plural(sel.n, 'noite', 'noites') + ': ' + R(sel.p) + ' por pessoa</b><div class="linha">Nota do preço: <b>' + nota + ' de 100</b> (100 = a saída mais barata deste navio) · contra a sua opção (' + esc(op.curto) + '): <b class="' + (d < 0 ? 'desce' : d > 0 ? 'sobe' : '') + '">' + (d === 0 ? 'mesmo preço' : Rs(d) + ' por pessoa, ' + Rs(d * (cabDe(op, S) || op).fator) + ' no grupo') + '</b>' +
      (sel.ant ? ' · antes custava ' + R(sel.ant) + ' (mudou em ' + dtc(sel.dt) + ')' : '') + mareTxt(nv, sel) + '</div><div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">' +
      (meu != null && sel.n === 7 ? '<button type="button" class="btn peq" data-simdata="' + sel.d + '">🧮 Simular a viagem nesta data</button>' : '') + '<a class="btn sec peq" href="' + esc(urlSaida(nv, sel)) + '" target="_blank" rel="noopener">Abrir na agência ↗</a></div></div>';
  }
  const eh = emCimaDaHora(nv);
  if (eh.length >= 3) s += '<p class="nota mt">Em cima da hora (saídas dos próximos 75 dias deste navio): de ' + R(Math.min(...eh)) + ' a ' + R(Math.max(...eh)) + ', mediana ' + R(quantil(eh, .5)) + '. Serve para saber se esperar costuma baratear.</p>';
  // ranking entre navios
  const cont = {}, top = [];
  const emb0 = D.opcoes.map(o => o.embarque).sort()[0], de = somaMes(isoMes(emb0), -2) + '-01', ate = emb0.slice(0, 4) + '-12-31';
  cal.forEach(n => n.saidas.forEach(x => { if (x.n >= 6 && x.n <= 8 && x.d >= de && x.d <= ate) top.push({ n, x }); }));
  top.sort((a, b) => a.x.p - b.x.p);
  const lst = top.filter(t => (cont[t.n.slug] = (cont[t.n.slug] || 0) + 1) <= 3).slice(0, 12), ref = op.siteAgora || op.siteBase;
  s += '<h3 class="mt">🏆 Mais baratas ' + deOnde + ', ' + nomeMes(de) + ' a ' + nomeMes(ate) + ' (até 3 por navio)</h3><div class="rolar"><table><tr><th>Navio</th><th>Data</th><th class="num">Noites</th><th class="num">Por pessoa</th><th>Taxas</th><th class="num">Contra a sua opção</th><th></th></tr>' +
    lst.map(t => { const d = t.x.p - ref; return '<tr><td>' + esc(t.n.nome) + ' <span class="nota">(' + esc(t.n.ano) + ')</span></td><td>' + dt(t.x.d) + '</td><td class="num">' + t.x.n + '</td><td class="num"><b>' + R(t.x.p) + '</b></td><td>' + (t.n.cia === 'MSC' ? 'já incluídas' : '<span class="sobe">em dúvida</span>') + '</td><td class="num ' + (d < 0 ? 'desce' : d > 0 ? 'sobe' : '') + '">' + (d === 0 ? 'igual' : Rs(d)) + '</td><td><a href="' + esc(urlSaida(t.n, t.x)) + '" target="_blank" rel="noopener">abrir ↗</a></td></tr>'; }).join('') + '</table></div>';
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
  const l = nv.saidas.filter(s => s.n === 7 && Math.abs(difDias(op.embarque, s.d)) <= 45), cal = l.map(s => ({ v: s.d === op.embarque ? '' : op.id + '|' + s.d, nome: diaSem(s.d) + ' ' + dt(s.d), sub: R(s.p) + ' por pessoa' + (s.d === op.embarque ? ' (a sua)' : '') + (mareBoa(nv, s) ? ' · 🏝️ maré boa em Maceió' : '') }));
  return seg('dataCruz', cal, 'Data da saída (mesmo navio)', (ehBR() ? 'Hotel e transporte ficam iguais aqui. ' : 'O aéreo fica igual aqui, mas confira o voo da data nova. ') + 'Todas as datas estão no calendário da aba Preços.');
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
  if (op.br) return sinaisBR(op);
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
  if (op.br) return compararBR(op);
  const c = D.opcoes.map(o => {
    const t = totalPadrao(o, nDe(S)), rt = (D.roteiros || {})[o.navio], d1 = rt && rt.dias[0] ? lerDia(rt.dias[0], o) : null, nv = navioDaOpcao(o);
    const terra = rt ? rt.dias.map(x => { const m = String(x.util || '').match(/^(\d+)h(\d*)/); return m ? +m[1] + (+m[2] || 0) / 60 : 0; }).reduce((a, x) => a + x, 0) : null;
    return { o, t, d1, nv, terra };
  }), min = Math.min(...c.map(x => x.t));
  const L = (rot, f) => '<tr><td>' + rot + '</td>' + c.map(x => '<td class="num">' + f(x) + '</td>').join('') + '</tr>';
  return '<div class="card mt"><h2>⚖️ As opções lado a lado</h2><div class="rolar"><table><tr><th></th>' + c.map(x => '<th class="num">' + esc(x.o.curto) + (x.o.id === op.id ? ' ✓' : '') + '<div class="nota">' + dt(x.o.embarque) + '</div></th>').join('') + '</tr>' +
    L('Total hoje (' + quemTxt(nDe(S)) + ', tudo somado)', x => '<b>' + R(x.t) + '</b>') + L('Diferença para a mais barata', x => x.t - min < 1 ? '<span class="desce">a mais barata</span>' : Rs(x.t - min)) + L('Cruzeiro, por pessoa', x => x.o.siteAgora != null ? R(x.o.siteAgora) : '—') + L('Passagem no orçamento, por pessoa', x => R(x.o.aereoPP)) +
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
  $$('[data-guia]', el).forEach(b => b.addEventListener('click', () => { G.guia = GUIA_ATUAL; salvarG(); renderAba('resumo'); }));
  $$('[data-msg]', el).forEach(b => b.addEventListener('click', () => copiar(textoMensagem(op), b)));
  $$('[data-ate]', el).forEach(b => b.addEventListener('click', () => setTimeout(() => irAte(b.dataset.ate), 30)));
}

// ---------------------------------------------------------------- pagamentos: calendário de contas + poupança
const GP_EU = [
  { id: 'cruzeiro', nome: 'Cruzeiro', cor: 'var(--c1)', l: ['tarifa', 'taxas', 'varanda'] },
  { id: 'aereo', nome: 'Aéreo', cor: 'var(--c2)', l: ['aereo'] },
  { id: 'euros', nome: 'Euros para gastar', cor: 'var(--c3)', l: ['cartao', 'comida', 'transfers', 'excursoes', 'programa', 'roteiro', 'jantares', 'bebidas', 'conversao', 'extras', 'reserva'] },
  { id: 'docs', nome: 'Passaportes', cor: 'var(--c4)', l: ['passaportes'] },
  { id: 'hotel', nome: 'Hotel, seguro e ETIAS', cor: 'var(--c5)', l: ['hotel', 'quarto_extra', 'seguro', 'etias'] }];
const GP_BR = [
  { id: 'cruzeiro', nome: 'Cruzeiro', cor: 'var(--c1)', l: ['tarifa', 'taxas', 'varanda'] },
  { id: 'aereo', nome: 'Viagem até o navio', cor: 'var(--c2)', l: ['aereo', 'transfers'] },
  { id: 'euros', nome: 'Gastos da viagem', cor: 'var(--c3)', l: ['cartao', 'livre', 'comida', 'excursoes', 'programa', 'roteiro', 'jantares', 'bebidas', 'conversao', 'extras', 'reserva'] },
  { id: 'hotel', nome: 'Hotel e seguro', cor: 'var(--c5)', l: ['hotel', 'quarto_extra', 'seguro'] }];
const gp = () => ehBR() ? GP_BR : GP_EU;
const Rn = (v, c) => (v < 0 ? '−' : '') + R(Math.abs(v), c);
function planoPagar(op) {
  const c = calcula(op, S), prox = somaMes(mesHoje, 1), emb = isoMes(op.embarque), l10 = isoMes(somaDias(op.embarque, -41));
  const cedo = m => m < prox ? prox : m;
  const pad = { cruzeiro: { m: cedo(somaMes(l10, -9)), n: 10 }, aereo: op.br ? { m: cedo(somaMes(emb, op.base === 'rio' ? -3 : -1)), n: op.base === 'rio' ? 3 : 1 } : { m: cedo(somaMes(isoMes(op.vooIda || op.embarque), -3)), n: 10 }, euros: { m: prox, n: Math.max(1, difMes(prox, emb)) }, docs: { m: prox, n: 1 }, hotel: { m: cedo(somaMes(emb, -1)), n: 1 } };
  const itens = gp().map(g => { const k = op.id + '.' + g.id, u = G.pagar[k] || {}; return { g, v: c.linhas.filter(x => g.l.indexOf(x.id) >= 0).reduce((a, x) => a + x.v, 0), m: u.m || pad[g.id].m, n: u.n || pad[g.id].n, k }; });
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
    gp().forEach(g => { const v = o.p[g.id]; if (!v) return; const h = Math.max(0, (v / mx) * (H - T - B) - 2); y0 -= (v / mx) * (H - T - B); s += '<rect x="' + x.toFixed(1) + '" y="' + (y0 + 1).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3" style="fill:' + g.cor + '"><title>' + nomeMes(o.m) + ' · ' + esc(g.nome) + ': ' + R(v) + '</title></rect>'; });
    if (o.tot && (o.tot >= mx * .999 || (!cel && lin.length <= 14))) s += '<text class="tv" x="' + (x + bw / 2).toFixed(1) + '" y="' + (Y(o.tot) - 6).toFixed(1) + '" text-anchor="middle" style="font-size:11px">' + num(o.tot / 1000, 1) + ' mil</text>';
    if (i % passo === 0) s += '<text class="tx" x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 9) + '" text-anchor="middle">' + nomeMes(o.m) + '</text>';
  });
  return s + '</svg>';
}
function renderPagamentos() {
  const el = $('#aba-pagamentos'), op = opcao(S.opcao); if (!op) return;
  const p = planoPagar(op), pior = p.linhas.slice().sort((a, b) => b.tot - a.tot)[0], neg = p.linhas.filter(o => o.saldo < -1), fim = p.linhas.find(o => o.m === isoMes(op.embarque)) || p.linhas[p.linhas.length - 1];
  let s = blocoOpcoes('pagamentos');
  s += '<div class="card"><h2>💰 Plano de pagamento</h2><p class="dica-txt">Usa o total da sua simulação (' + R(p.total) + ', ' + esc(op.curto) + ', ' + quemTxt(nDe(S)) + '). Mude o mês e as parcelas de cada conta: o gráfico e a meta mensal acompanham.</p>';
  s += '<div class="linhaf"><label>Já guardamos (R$)<input type="number" id="inGuard" min="0" step="100" value="' + Math.round(+G.guardado || 0) + '"></label><label>Guardamos por mês (R$' + (D.guardarMes ? '; a planilha sugere ' + num(D.guardarMes) : '') + ')<input type="number" id="inMensal" min="0" step="50" value="' + Math.round(+G.mensal || 0) + '"></label></div>';
  s += '<div class="kpis"><div class="kpi"><small>Para fechar no azul, guardar por mês</small><b>' + R(p.precisa) + '</b></div><div class="kpi"><small>Mês mais pesado</small><b>' + nomeMes(pior.m) + ' · ' + R(pior.tot) + '</b></div><div class="kpi"><small>Saldo no mês do embarque</small><b class="' + (fim.saldo < 0 ? 'sobe' : 'desce') + '">' + Rn(fim.saldo) + '</b></div></div>';
  s += neg.length ? '<div class="aviso atencao mt">⚠️ Com ' + R(+G.mensal || 0) + ' por mês, o dinheiro acaba em <b>' + nomeMes(neg[0].m) + '</b> (faltam ' + R(-neg[0].saldo) + '). Aumente a poupança para cerca de ' + R(p.precisa) + ', dilua as parcelas ou veja o que cortar no Simulador.</div>' : '<div class="aviso mt">✅ Com esse ritmo, dá para pagar tudo sem ficar no vermelho.</div>';
  s += '<div class="legenda mt">' + p.itens.map(i => '<span><i style="background:' + i.g.cor + '"></i>' + esc(i.g.nome) + ' <b>' + R(i.v) + '</b></span>').join('') + '</div>' + barrasEmpilhadas(p.linhas);
  s += '<details><summary>Ver mês a mês</summary><div class="rolar"><table><tr><th>Mês</th>' + gp().map(g => '<th class="num">' + esc(g.nome) + '</th>').join('') + '<th class="num">Total</th><th class="num">Saldo</th></tr>' + p.linhas.map(o => '<tr><td>' + nomeMes(o.m) + '</td>' + gp().map(g => '<td class="num">' + (o.p[g.id] ? num(o.p[g.id]) : '—') + '</td>').join('') + '<td class="num"><b>' + num(o.tot) + '</b></td><td class="num ' + (o.saldo < 0 ? 'sobe' : '') + '">' + (o.saldo < 0 ? '−' : '') + num(Math.abs(o.saldo)) + '</td></tr>').join('') + '</table></div></details>';
  s += '<h3 class="mt">Quando e em quantas vezes</h3>' + p.itens.map(i => '<div class="pg"><div><b>' + esc(i.g.nome) + '</b><div class="nota">' + R(i.v) + (i.n > 1 ? ' em ' + i.n + 'x de ' + R(i.v / i.n) : ' à vista') + '</div></div><select data-pm="' + esc(i.k) + '" aria-label="Primeiro pagamento">' + Array.from({ length: 24 }, (_, j) => somaMes(mesHoje, j)).map(m => '<option value="' + m + '"' + (m === i.m ? ' selected' : '') + '>' + (m === mesHoje ? 'agora' : 'a partir de ' + nomeMes(m)) + '</option>').join('') + '</select><div class="parc">' + [1, 3, 6, 10, 12].map(n => '<button type="button" data-pn="' + esc(i.k) + '" data-n="' + n + '" class="' + (i.n === n ? 'ativo' : '') + '">' + (n === 1 ? 'à vista' : n + 'x') + '</button>').join('') + (([1, 3, 6, 10, 12].indexOf(i.n) < 0) ? '<button type="button" class="ativo" disabled>' + i.n + ' partes</button>' : '') + '</div></div>').join('');
  s += '<p class="nota">O cruzeiro em 10x precisa terminar até 31 dias antes do embarque (por isso começa em ' + nomeMes(p.itens[0].m) + '). ' + (op.br && !transpDe(op, S).aereo ? '' : 'As passagens parceladas podem continuar depois da viagem. ') + '"' + gp()[2].nome + '" vem dividido em partes iguais até a viagem.</p></div>';
  // cofre de euros
  const e = euros(op), falta = Math.max(0, e.precisa - e.tem);
  s += '<div class="card mt" id="cofre"><h2>' + moe().i + ' Cofre de ' + moe().uns + '</h2><p class="dica-txt">Anote cada compra de ' + moe().um + '. O painel calcula o preço médio de vocês e quanto falta.' + (op.br ? ' A conta do navio fecha em dólar: quem pagar com o cartão de crédito internacional não precisa comprar antes.' : '') + '</p>';
  s += '<div class="progresso azul"><i style="width:' + Math.min(100, e.precisa ? e.tem / e.precisa * 100 : 0) + '%"></i></div><div class="kpis"><div class="kpi"><small>Vocês têm</small><b>' + moe().s + ' ' + num(e.tem) + '</b></div><div class="kpi"><small>A viagem precisa de</small><b>' + moe().s + ' ' + num(e.precisa) + '</b></div><div class="kpi"><small>Preço médio de vocês</small><b>' + (e.tem ? R(e.pago / e.tem, 3) : '—') + '</b></div><div class="kpi"><small>Hoje sairia por (' + esc(forma(S.forma).nome.split(' (')[0].split(' / ')[0].toLowerCase()) + ')</small><b>' + R(e.hoje, 3) + '</b></div></div>';
  if (falta > 0) { const mm = Math.max(1, difMes(mesHoje, isoMes(op.embarque))); s += '<p class="linha">Faltam <b>' + moe().s + ' ' + num(falta) + '</b> (' + R(falta * e.hoje) + ' hoje). Dividido em partes iguais até a viagem: <b>' + moe().s + ' ' + num(falta / mm) + ' por mês</b> (' + R(falta / mm * e.hoje) + ').</p>'; }
  s += '<div class="linhaf mt"><label>Data<input type="date" id="cD" value="' + hojeISO + '"></label><label>' + (op.br ? 'Dólares (US$)' : 'Euros (€)') + '<input type="number" id="cE" min="0" step="10"></label><label>Total pago (R$)<input type="number" id="cR" min="0" step="10"></label><label>Onde<input type="text" id="cO" placeholder="Wise, Nomad, casa de câmbio..." style="width:200px"></label><button type="button" class="btn" id="cAdd">Adicionar compra</button></div>';
  if (G.compras.some(minhaMoeda)) s += '<div class="rolar mt"><table><tr><th>Data</th><th class="num">' + (op.br ? 'Dólares' : 'Euros') + '</th><th class="num">Pago</th><th class="num">Preço por ' + moe().um + '</th><th>Onde</th><th></th></tr>' + G.compras.map((x, i) => !minhaMoeda(x) ? '' : '<tr><td>' + dt(x.d) + '</td><td class="num">' + moe().s + ' ' + num(x.e, 2) + '</td><td class="num">' + R(x.r, 2) + '</td><td class="num">' + R(x.r / x.e, 3) + '</td><td>' + esc(x.o) + '</td><td><button type="button" class="btn sec peq" data-delc="' + i + '">apagar</button></td></tr>').join('') + '</table></div>';
  s += '<h3 class="mt">Quanto custam ' + moe().s + ' 1.000 em cada forma, hoje</h3><div class="rolar"><table><tr><th>Forma</th><th class="num">' + moe().s + ' 1.000 custam</th><th class="num">Diferença</th></tr>' + (() => { const l = D.formas.map(f => ({ f, v: calculaTaxa(f) * 1000 })).sort((a, b) => a.v - b.v); return l.map((x, i) => '<tr><td>' + esc(x.f.nome) + '</td><td class="num"><b>' + R(x.v) + '</b></td><td class="num">' + (i ? Rs(x.v - l[0].v) : 'mais barata') + '</td></tr>').join(''); })() + '</table></div><p class="nota">Com IOF e spread estimado de cada forma. Informação de preço, não é conselho de investimento.</p></div>';
  el.innerHTML = s;
  ligarOpcoes(el); ativarGraficos(el);
  const troca = (id, f) => { const i = $('#' + id, el); if (i) i.addEventListener('change', () => { f(Math.max(0, parseFloat(i.value) || 0)); salvarG(); renderAba('pagamentos'); }); };
  troca('inGuard', v => { G.guardado = v; }); troca('inMensal', v => { G.mensal = v; });
  $$('[data-pm]', el).forEach(x => x.addEventListener('change', () => { G.pagar[x.dataset.pm] = Object.assign({}, G.pagar[x.dataset.pm], { m: x.value }); salvarG(); renderAba('pagamentos'); }));
  $$('[data-pn]', el).forEach(b => b.addEventListener('click', () => { G.pagar[b.dataset.pn] = Object.assign({}, G.pagar[b.dataset.pn], { n: +b.dataset.n }); salvarG(); renderAba('pagamentos'); }));
  $('#cAdd', el).addEventListener('click', () => { const ev = parseFloat($('#cE', el).value), rv = parseFloat($('#cR', el).value), dv = $('#cD', el).value || hojeISO; if (!(ev > 0 && rv > 0)) { avisar('Preencha os ' + moe().uns + ' e o total pago em reais.'); return; } G.compras.push({ d: dv, e: ev, r: rv, o: $('#cO', el).value.trim(), m: moeda() }); G.compras.sort((a, b) => a.d < b.d ? -1 : 1); salvarG(); renderAba('pagamentos'); irAte('cofre'); });
  $$('[data-delc]', el).forEach(b => b.addEventListener('click', () => { const i = +b.dataset.delc; perguntar('Apagar esta compra de ' + moe().uns + '?', 'Apagar', () => { G.compras.splice(i, 1); salvarG(); renderAba('pagamentos'); irAte('cofre'); }); }));
}
function calculaTaxa(f) { const x = D.cambio[moeda()] || {}, com = x.comercial || D.cambioPlanilha, t = f.taxa === 'turismo' && x.turismo ? x.turismo : com; return t * (1 + f.spread / 100) * (1 + f.iof / 100); }
function minhaMoeda(x) { return (x.m || 'EUR') === moeda(); }                         // cada viagem tem o seu cofre: euros na Europa, dólares no Brasil
function euros(op) {
  const c = calcula(op, S), precisa = c.linhas.filter(l => l.eur).reduce((a, l) => a + l.v, 0) / c.taxa, l = G.compras.filter(minhaMoeda);
  return { precisa, tem: l.reduce((a, x) => a + (+x.e || 0), 0), pago: l.reduce((a, x) => a + (+x.r || 0), 0), hoje: calculaTaxa(forma(S.forma)) };
}

// ---------------------------------------------------------------- preparar: tarefas, documentos, cotações
const DOCS_EU = ['Passaporte', 'CPF em dia', 'Título em dia', 'ETIAS', 'Seguro', 'Mala'], DOCS_BR = ['RG ou CNH', 'CPF', 'Check-in on-line', 'Seguro', 'Mala'];
const docsV = () => ehBR() ? DOCS_BR : DOCS_EU, kDoc = (i, j) => (ehBR() ? 'b' : '') + i + ':' + j;
const fCot = (n, t3) => n === 5 ? 4 + t3 : n === 4 ? 4 : n === 3 ? 2 + t3 : n === 2 ? 2 : 1.5;      // tarifas pagas em cada tamanho de grupo
const EST = ['a fazer', 'em andamento', '✓ pronto', 'não precisa'];
const nomeV = i => G.nomes[i] || (D.viajantes || [])[i] || 'Viajante ' + (i + 1);
function renderPreparar() {
  const el = $('#aba-preparar'), op = opcao(S.opcao); if (!op) return;
  const tar = D.tarefas || [], feitas = tar.filter(t => G.tarefas[t.id]).length, grupos = []; tar.forEach(t => { if (grupos.indexOf(t.grupo) < 0) grupos.push(t.grupo); });
  let s = '<div class="card"><h2>✅ Lista da viagem</h2><div class="progresso"><i style="width:' + (tar.length ? feitas / tar.length * 100 : 0) + '%"></i></div><p class="dica-txt">' + feitas + ' de ' + tar.length + ' prontas. ' + (NO_PC && ehBR() ? 'Toque em 📅 para pôr o prazo no Google Agenda. Os lembretes automáticos do Windows seguem só com a viagem da Europa.' : NO_PC ? 'Para lembrar no celular, abra o arquivo <a href="' + esc(D.ics || '') + '">' + esc(D.ics || '') + '</a> (fica na pasta do monitor) e adicione ao Google Agenda ou ao Outlook: cada prazo avisa 7 dias e 1 dia antes. O Windows também lembra 30, 7 e 1 dia antes.' : 'Toque em 📅 para pôr o prazo no Google Agenda.') + '</p>';
  s += grupos.map(g => '<h3 class="mt">' + esc(g) + '</h3>' + tar.filter(t => t.grupo === g).map(t => linhaTarefa(t, op)).join('')).join('') + '</div>';
  // documentos por pessoa
  const DOCS = docsV(), nP = nDe(S); let prontos = 0; const totD = nP * DOCS.length;
  for (let i = 0; i < nP; i++) DOCS.forEach((d, j) => { if ((G.docs[kDoc(i, j)] || 0) >= 2) prontos++; });
  s += '<div class="card mt"><h2>🛂 Documentos por pessoa</h2><div class="progresso"><i style="width:' + prontos / totD * 100 + '%"></i></div><p class="dica-txt">Clique no botão para mudar a situação. Clique no nome para trocar.' + (nP < 5 ? ' Mostrando ' + quemTxt(nP) + ', como no botão do alto.' : '') + '</p><div class="rolar"><table class="docs"><tr><th>Quem</th>' + DOCS.map(d => '<th>' + esc(d) + '</th>').join('') + '</tr>' +
    Array.from({ length: nP }, (_, i) => '<tr><td><input type="text" data-nome="' + i + '" value="' + esc(nomeV(i)) + '" aria-label="nome"></td>' + DOCS.map((d, j) => { const e = G.docs[kDoc(i, j)] || 0; return '<td><button type="button" class="est e' + e + '" data-doc="' + kDoc(i, j) + '">' + EST[e] + '</button></td>'; }).join('') + '</tr>').join('') + '</table></div></div>';
  // cotações
  const daqui = q => D.opcoes.some(x => x.id === q.op) || (!ehBR() && !(DS.brasil && DS.brasil.opcoes.some(x => x.id === q.op)));
  const comp = G.cotacoes.map((q, i) => ({ q, i })).filter(x => daqui(x.q)).map(({ q, i }) => { const o = D.opcoes.find(x => x.id === q.op) || op, f = fCot(nP, +q.t3 || 0), tot = (+q.tar || 0) * f + (+q.tax || 0) * nP + (+q.srv || 0) * nP; return { q, i, o, f, tot }; }).sort((a, b) => a.tot - b.tot);
  s += '<div class="card mt"><h2>📝 Cotações das agências</h2><p class="dica-txt">Anote o que cada agência passar, sempre por pessoa. O painel coloca tudo na mesma base (' + quemTxt(nP) + ', na cabine mais barata) e mostra a mais barata.</p>';
  s += '<div class="linhaf"><label>Agência<input type="text" id="qA" placeholder="CVC, Clube..." style="width:150px"></label><label>Saída<select id="qO">' + D.opcoes.map(o => '<option value="' + esc(o.id) + '"' + (o.id === op.id ? ' selected' : '') + '>' + esc(o.nome) + '</option>').join('') + '</select></label><label>Tarifa (R$)<input type="number" id="qT" min="0" step="1" style="width:120px"></label><label>Taxas (R$)<input type="number" id="qX" min="0" step="1" value="0" style="width:110px"></label><label>Serviço (R$)<input type="number" id="qS" min="0" step="1" value="0" style="width:110px"></label><label>3º hóspede paga<select id="q3"><option value="0.65">65% da tarifa</option><option value="0">nada (promoção)</option><option value="1">tarifa cheia</option></select></label><label>Parcelas<input type="number" id="qP" min="1" max="24" value="10" style="width:80px"></label><button type="button" class="btn" id="qAdd">Adicionar</button></div>';
  if (comp.length) s += '<div class="rolar mt"><table><tr><th>Agência</th><th>Saída</th><th class="num">Tarifa + taxas + serviço</th><th class="num">Total (' + nP + ')</th><th class="num">Parcela</th><th class="num">Contra ' + (op.br ? 'o orçamento' : 'a planilha') + '</th><th></th></tr>' + comp.map((x, n) => { const pl = baseDe(x.o, nP, S).linhas.filter(l => l.id === 'tarifa' || l.id === 'taxas').reduce((a, l) => a + l.planilha, 0), d = x.tot - pl; return '<tr><td><b>' + esc(x.q.ag) + '</b>' + (n === 0 && comp.length > 1 ? '<span class="selo vivo">mais barata</span>' : '') + '</td><td>' + esc(x.o.curto) + '</td><td class="num">' + num(x.q.tar) + ' + ' + num(x.q.tax) + ' + ' + num(x.q.srv) + '</td><td class="num"><b>' + R(x.tot) + '</b></td><td class="num">' + x.q.par + 'x ' + R(x.tot / Math.max(1, x.q.par)) + '</td><td class="num ' + (d <= 0 ? 'desce' : 'sobe') + '">' + Rs(d) + '</td><td><button type="button" class="btn sec peq" data-delq="' + x.i + '">apagar</button></td></tr>'; }).join('') + '</table></div>';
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
  if (op.br) return mapaBR(op);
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
  if (op.br) return diasBR(op);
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
    (fam ? '' : (navioDe(op) ? '<div class="acoesD"><button type="button" class="btn sec peq" data-hora="' + d.iso + '">⏰ Ver hora por hora</button></div>' : '') + '<textarea class="nota-dia mt" data-notad="' + esc(k) + '" placeholder="Anotações deste dia (reservas, ideias, endereços)...">' + esc(G.notas[k] || '') + '</textarea>') + '</div></div>';
}
const MALA = [
  { g: 'Documentos', i: ['Passaporte (e foto dele no celular)', 'ETIAS aprovado (impresso ou no celular)', 'Apólice do seguro viagem', 'Bilhetes do cruzeiro e etiquetas de mala', 'Passagens, reserva do hotel e dos passeios', 'Cartão pré-pago em euro e um cartão reserva', 'Um pouco de euro em espécie', 'Receitas dos remédios'] },
  { g: 'Roupa', frio: ['Casaco corta-vento e impermeável (venta no convés)', '2 blusas de frio', 'Segunda pele ou camiseta térmica', '3 calças', 'Cachecol e gorro', 'Tênis confortável e um sapato extra'], ameno: ['Jaqueta leve para o convés à noite', 'Roupa leve para 7 dias', 'Boné ou chapéu e óculos de sol', 'Tênis confortável e sandália'], i: ['Roupa íntima para 8 dias (dá para lavar no navio)', '1 ou 2 roupas arrumadas (noite de gala)', 'Pijama'] },
  { g: 'No navio', i: ['Roupa de banho (piscina aquecida e spa)', 'Remédio para enjoo', 'Bolsa pequena para os passeios', 'Garrafinha de água', 'Cadeado para a mala'] },
  { g: 'Eletrônicos e saúde', i: ['Carregador e cabo', 'Adaptador de tomada europeia (tipo C/F)', 'Bateria externa (na bagagem de mão)', 'Fones de ouvido', 'Remédios de uso contínuo na mala de mão', 'Protetor solar e hidratante', 'Kit de curativos'] }];
function listaMala(op) { if (op.br) return MALA_BR; const frio = ['11', '12', '01', '02', '03'].indexOf(op.embarque.slice(5, 7)) >= 0; return MALA.map(m => ({ g: m.g, i: (frio ? m.frio || [] : m.ameno || []).concat(m.i) })); }
const kMala = x => (ehBR() ? 'br:' : '') + x;                                        // cada viagem tem a sua mala
function renderRoteiro() {
  const el = $('#aba-roteiro'), op = opcao(S.opcao); if (!op) return;
  const br = ehBR(), rt = br ? roteiroBR(op) : (D.roteiros || {})[op.navio], ds = diasRoteiro(op);
  let s = blocoOpcoes('roteiro');
  if (!rt || !ds.length) { el.innerHTML = s + '<p class="vazio">O roteiro deste navio ainda não foi lido da planilha.</p>'; ligarOpcoes(el); return; }
  s += '<div class="card"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><h2>🧭 ' + esc(op.nome) + '</h2><button type="button" class="btn sec peq" id="bFam">🖨️ Versão para a família (sem preços)</button></div><p class="dica-txt">De ' + dt(ds[0].iso) + ' a ' + dt(ds[ds.length - 1].iso) + '. ' + (br ? 'Escalas conferidas nos sites das agências em 24/12/2026; pôr do sol calculado para a época.' : 'Horários, clima e dicas vêm da planilha.') + '</p>' + mapaRota(op) + '</div>';
  s += '<div class="card mt"><h2>📆 Dia a dia</h2>' + ds.map(d => diaHTML(d, op)).join('') + '</div>';
  if (rt.horas && rt.horas.length) s += '<h2 class="sec">⏰ Os dias que exigem relógio</h2><div class="grade g2">' + rt.horas.map(h => '<div class="card"><h3>' + esc(capit(acento(String(h.titulo).split(' (')[0]))) + (String(h.titulo).indexOf('(') > 0 ? ' <span class="nota">(' + esc(acento(String(h.titulo).split('(')[1])) + '</span>' : '') + '</h3>' + h.itens.map(i => '<div class="hora"><b>' + esc(i.h) + '</b><div>' + esc(acento(i.t)) + '</div></div>').join('') + '</div>').join('') + '</div>';
  if (rt.portos && rt.portos.length) {
    const tx = br ? 1 : calculaTaxa(forma(S.forma)), pes = nDe(S), e2 = v => v == null ? '—' : (br ? 'R$ ' : '€ ') + num(v, br ? 0 : 2);
    s += '<div class="card mt"><h2>' + (br ? '💵 Quanto gastar em cada parada' : '💶 Quanto levar em cada porto') + '</h2><p class="dica-txt">Por pessoa, no programa ' + (br ? 'do orçamento, com almoço sentado.' : 'completo. Em reais, com o euro de hoje, IOF e spread.') + '</p><div class="rolar"><table><tr><th>Porto</th><th class="num">Transporte</th><th>Como chegar</th><th class="num">Almoço barato</th><th class="num">Almoço sentado</th><th class="num">Entradas</th><th class="num">Por pessoa</th><th class="num">Grupo (' + pes + ')</th></tr>' +
      rt.portos.map(p => { const tt = /SOMA/i.test(p.porto); return '<tr class="' + (tt ? 'total' : '') + '"><td>' + esc(tt ? 'Total dos portos' : acento(p.porto)) + '</td><td class="num">' + e2(p.transp) + '</td><td class="nota">' + (tt ? '' : esc(acento(p.como))) + '</td><td class="num">' + e2(p.barato) + '</td><td class="num">' + e2(p.sentado) + '</td><td class="num">' + e2(p.entradas) + '</td><td class="num"><b>' + e2(p.soma) + '</b><div class="nota">' + (p.soma != null && !br ? R(p.soma * tx) : '') + '</div></td><td class="num">' + (p.soma != null ? R(p.soma * tx * pes) : '—') + '</td></tr>'; }).join('') + '</table></div></div>';
  }
  const ml = listaMala(op), nI = ml.reduce((a, g) => a + g.i.length, 0), nF = ml.reduce((a, g) => a + g.i.filter(x => G.mala[kMala(x)]).length, 0);
  s += '<div class="card mt" id="mala"><h2>🧳 Mala</h2><div class="progresso"><i style="width:' + nF / nI * 100 + '%"></i></div><p class="dica-txt">' + nF + ' de ' + nI + ' itens. A lista muda com a época (' + nomeMes(isoMes(op.embarque)) + ').</p>' + ml.map(g => '<h3 class="mt">' + esc(g.g) + '</h3><ul class="mala">' + g.i.map(x => '<li class="' + (G.mala[kMala(x)] ? 'feito' : '') + '"><button type="button" class="caixa' + (G.mala[kMala(x)] ? ' ok' : '') + '" data-mala="' + esc(kMala(x)) + '" aria-label="marcar">' + (G.mala[kMala(x)] ? '✓' : '') + '</button><span>' + esc(x) + '</span></li>').join('') + '</ul>').join('') + '</div>';
  el.innerHTML = s; ligarOpcoes(el);
  $$('[data-notad]', el).forEach(t => t.addEventListener('change', () => { if (t.value.trim()) G.notas[t.dataset.notad] = t.value; else delete G.notas[t.dataset.notad]; salvarG(); }));
  $$('[data-mala]', el).forEach(b => b.addEventListener('click', () => { const x = b.dataset.mala; if (G.mala[x]) delete G.mala[x]; else G.mala[x] = 1; salvarG(); renderAba('roteiro'); irAte('mala'); }));
  $$('[data-hora]', el).forEach(b => b.addEventListener('click', () => abreDia(op, b.dataset.hora)));
  $('#bFam', el).addEventListener('click', () => abrirFamilia(op, ds));
}
function abrirFamilia(op, ds) {
  let f = $('#familia'); if (!f) { f = document.createElement('section'); f.id = 'familia'; document.querySelector('main').appendChild(f); }
  f.innerHTML = '<div class="card"><h2>🌊 Nossa viagem pelo ' + (op.br ? 'Brasil' : 'Mediterrâneo') + '</h2><p>' + esc(op.nome) + ', de ' + dt(ds[0].iso) + ' a ' + dt(ds[ds.length - 1].iso) + '.</p>' + mapaRota(op) + '</div><div class="card mt"><h2>Dia a dia</h2>' + ds.map(d => diaHTML(d, op, true)).join('') + '</div><div class="card mt"><h2>O que levar</h2>' + listaMala(op).map(g => '<h3>' + esc(g.g) + '</h3><ul class="mala">' + g.i.map(x => '<li>☐ ' + esc(x) + '</li>').join('') + '</ul>').join('') + '</div><p class="mt">' + (NO_CLAUDE ? '' : '<button type="button" class="btn" id="famP">🖨️ Imprimir ou salvar em PDF</button> ') + '<button type="button" class="btn sec" id="famV">Voltar ao painel</button></p>';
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
  const app = (D0.atalhos || []).find(a => /github\.io\/minha-viagem/.test(a.url));
  const b = (v, t) => '<button type="button" data-tema="' + v + '" class="' + ((G.tema || '') === v ? 'ativo' : '') + '">' + t + '</button>';
  const imp = '<label class="btn sec" style="cursor:pointer">⬆️ ' + (NO_SITE ? 'Abrir outro arquivo' : 'Importar') + '<input type="file" id="ajI" accept=".json,application/json,text/plain,application/octet-stream" class="so-leitor"></label>';
  let s = '<div class="card"><h2>⚙️ Ajustes</h2>';
  if (!NO_CLAUDE) s += '<div class="rotulo">Aparência</div><div class="chips">' + b('', NO_PC ? '🖥️ Igual ao Windows' : '📱 Igual ao aparelho') + b('claro', '☀️ Claro') + b('escuro', '🌙 Escuro') + '</div>';
  s += '<div class="rotulo mt">Seus dados (tarefas, documentos, cotações, moeda comprada, notas e as simulações da Europa e do Brasil)</div>';
  if (NO_CLAUDE) return s + '<p class="dica-txt" id="ajN">' + textoNuvem() + '</p><p class="dica-txt">Para trazer o que você marcou no painel do PC: lá, Ajustes → Exportar; aqui, Importar. O arquivo que sai daqui abre no painel do PC e no app do celular, e mostra os valores a quem abrir.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" id="ajE"' + (BAIXAR ? '' : ' hidden') + '>⬇️ Exportar</button>' + imp + (app ? '<a class="btn sec" href="' + esc(app.url) + '" target="_blank" rel="noopener">📱 Abrir o app</a>' : '') + '</div></div>';
  if (NO_SITE) return s + '<p class="dica-txt">Ficam só neste aparelho, nunca no site. Se a planilha mudar, exporte de novo no PC e abra o arquivo aqui: o que você marcou continua.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" id="ajE">⬇️ Exportar cópia</button>' + imp + '<button type="button" class="btn sec" id="ajX">🗑️ Apagar deste aparelho</button></div></div>';
  return s + '<p class="dica-txt">Ficam só neste navegador. O arquivo exportado leva a viagem inteira: serve de cópia de segurança e para abrir no celular. Ele mostra os valores a quem abrir: apague do celular ou da conversa depois de usar.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" id="ajE">⬇️ Exportar (cópia e celular)</button>' + imp + '</div></div>';
}
function exportar() {
  const x = JSON.stringify({ tipo: 'monitor-viagem', quando: new Date().toISOString(), plano: G, simulador: estadoS(), dados: window.DADOS_PC || D0, planilha: P }), nome = 'minha-viagem-' + hojeISO + '.json';
  if (NO_CLAUDE) {
    BAIXAR.save({ filename: nome, data: x }).catch(e => { const c = e && e.code; if (c !== 'declined') avisar(c === 'host_unavailable' ? 'Este aplicativo não salva arquivos. Abra a página pelo navegador, em claude.ai, e exporte de lá.' : 'Não deu para salvar agora. Tente de novo em instantes.'); });
    return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([x], { type: 'application/json' }));
  a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function usarMarcas(x) { carregarPlano(x.plano || {}); carregarS(x.simulador); salvarG(); salvar(); aplicarTema(); renderTudo(); }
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
  const pega = () => { const g = Object.assign({}, G); SO_AQUI.forEach(k => delete g[k]); return JSON.parse(JSON.stringify({ g, s: estadoS() })); };
  const zero = (function () { const g = PLANO_PADRAO(); SO_AQUI.forEach(k => delete g[k]); return JSON.parse(JSON.stringify({ g, s: estadoZero() })); })();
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
          SO_AQUI.forEach(k => { novo.g[k] = G[k]; }); carregarPlano(novo.g); carregarS(novo.s);
          try { localStorage.setItem(CHAVE_PLANO, JSON.stringify(G)); localStorage.setItem(CHAVE, JSON.stringify(estadoS())); } catch (e) { }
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

// =====================================================================================================
// DIA A DIA, parte 1 de 3: guia dos navios e dos portos. Conteúdo geral de viagem: nada pessoal aqui.
// v: 1 = conferido na internet em 23/12/2026 (ver FONTES_GUIA). Sem v = estimativa: confirmar antes.
// Passo: [id, ícone, minutos, título, detalhe, { an: minutos andando antes, e: euros por pessoa, ab/fe/ul: abre, fecha e
// última entrada, h: hora marcada, o: ordem de corte se faltar tempo, opc: só entra se escolher, ir: deslocamento, bolso: sai do
// dinheiro livre, mp: busca no mapa, u: site oficial, fx: dias da semana fechado (0 = domingo), m: muda conforme o mês }]
// =====================================================================================================
const BORDO = {
  toscana: {
    nome: 'Costa Toscana', app: 'aplicativo da Costa', terminal: 'Terminal E (Helix), Moll Adossat', sessoes: ['19:45', '21:00', '22:00'],
    pacotes: { 3: { 3: 'archipelago', 6: 'teppan', 7: 'sushi' }, 7: { 1: 'pub', 2: 'teppan', 3: 'archipelago', 4: 'sushi', 5: 'ferrari', 6: 'teppan', 7: 'archipelago' } },
    turnos: [{ id: '1', nome: '1º turno', h: '19:00' }, { id: '2', nome: '2º turno', h: '21:00' }],
    cafe: [
      { id: 'bufe', i: '🥐', nome: 'Bufê La Sagra dei Sapori', onde: 'deck 8', ini: '07:00', fim: '10:00', m: 40, v: 1, x: 'Rápido e sem hora marcada: frios, ovos, croissant, fruta. Em dia de porto, cheguem na abertura: depois das 8h enche.' },
      { id: 'mesa', i: '🍳', nome: "Restaurante L'Oliveto, à mesa", onde: 'deck 5', ini: '07:30', fim: '09:30', m: 60, x: 'Café servido na mesa, com calma. Bom nos dias de mar; em dia de porto cedo, prefiram o bufê.' },
      { id: 'cabine', i: '🛏️', nome: 'Na cabine', onde: 'pedir na noite anterior', ini: '07:00', fim: '10:00', m: 30, e: 5.75, x: 'Pendurem o pedido na porta antes de dormir. Cerca de € 5 mais 15% de serviço por pessoa.' }],
    almoco: [
      { id: 'abufe', i: '🍝', nome: 'Bufê La Sagra dei Sapori', onde: 'deck 8', ini: '12:00', fim: '15:00', m: 50, v: 1, x: 'Fecha às 15h e só reabre para o doce, às 16h30.' },
      { id: 'amesa', i: '🍽️', nome: 'Restaurante à mesa', onde: 'decks 5 a 7', ini: '12:30', fim: '14:00', m: 75, x: 'Mesmo cardápio incluído, com garçom. Boa pedida no dia de mar.' },
      { id: 'ateppan', i: '🔥', nome: 'Teppanyaki no almoço', onde: 'deck 8', ini: '12:30', fim: '14:30', m: 80, e: 24, x: 'O mesmo show na chapa do jantar, a partir de € 24 em vez de € 45 a 50.' }],
    janta: [
      { id: 'principal', i: '🍽️', nome: 'Restaurante incluído, mesa marcada', onde: "L'Oliveto, La Maremma, Le Anfore ou Il Vigneto", m: 90, v: 1, x: 'Entrada, massa, prato e sobremesa. O restaurante e o turno vêm no cartão da cabine. O 1º turno costuma ser entre 18h45 e 19h; o 2º, entre 21h e 21h15 (no verão já marcaram 22h).' },
      { id: 'bufe', i: '🥗', nome: 'Bufê La Sagra dei Sapori', onde: 'deck 8', ini: '19:30', fim: '20:30', m: 50, v: 1, x: 'Sem horário marcado, roupa simples. Conforme a semana fecha entre 20h30 e 21h45: não deixem para o fim.' },
      { id: 'archipelago', i: '⭐', nome: 'Archipelago', onde: 'deck 8', ini: '19:30', fim: '22:00', m: 120, e: 70, x: 'Alta gastronomia: três menus de cinco pratos, de € 49 a 70. Reservem antes de embarcar.' },
      { id: 'teppan', i: '🔥', nome: 'Teppanyaki', onde: 'deck 8', ini: '19:00', fim: '22:00', m: 90, e: 50, x: 'Chapa na frente de vocês, com show do cozinheiro. € 45 a 50 no jantar.' },
      { id: 'sushi', i: '🍣', nome: 'Sushino, rodízio', onde: 'deck 7', ini: '19:00', fim: '22:30', m: 75, e: 21, x: 'Rodízio de sushi, de € 18 a 21.' },
      { id: 'pizza', i: '🍕', nome: "Pizzeria Pummid'Oro", onde: 'deck 8', ini: '18:30', fim: '23:00', m: 60, e: 14, x: 'Pizza napolitana de forno, de € 9 a 15,50.' },
      { id: 'pub', i: '🍔', nome: 'Pub: hambúrguer e cerveja', onde: 'deck 7', ini: '18:30', fim: '23:30', m: 60, e: 9, x: 'Pratos de cerca de € 9.' },
      { id: 'ferrari', i: '🥂', nome: 'Ferrari Spazio Bollicine', onde: 'deck 8', ini: '18:00', fim: '23:00', m: 60, e: 20, x: 'Espumante com petiscos, a partir de € 20.' }],
    noite: [
      { id: 'show', i: '🎭', nome: 'Show no Colosseo', onde: 'decks 6 a 8, no meio do navio', m: 45, v: 1, x: 'Palco de três andares com telões de LED. Os números são curtos, de 20 a 30 minutos, e se repetem na noite. Cheguem 15 min antes para sentar.' },
      { id: 'arena', i: '🎪', nome: 'Espetáculo na Poltrona Frau Arena', onde: 'deck 6', m: 50, v: 1, x: 'Teatro menor, com os musicais da companhia, em geral em duas sessões por noite.' },
      { id: 'musica', i: '🎶', nome: 'Música ao vivo nos bares', onde: 'deck 7: Campari Bar e Infinity', m: 60, v: 1, x: 'Quatro ou cinco bares com música até 1h. O Infinity Bar, na popa, tem a melhor vista.' },
      { id: 'festa', i: '🪩', nome: 'Festa no La Spiaggia', onde: 'deck 16', m: 120, late: 1, v: 1, x: 'Silent Disco e Noite Branca começam tarde, às vezes à meia-noite.' },
      { id: 'cedo', i: '😴', nome: 'Dormir cedo', onde: 'cabine', m: 0, x: 'Bom na véspera de porto cedo.' }],
    pisc: { frio: ['Piscina coberta La Spiaggia', 'deck 16', 'É a maior do navio e fica sob teto de vidro: dá para nadar no inverno. Peguem toalha na cabine ou no balcão da piscina.'], calor: ['Piscinas ao ar livre', 'deck 17', 'Uma de cada lado da chaminé. A área só para adultos fica no deck 18, à frente.'] },
    piscinas: [
      ['🏊', 'La Spiaggia Beach Club', 'deck 16', 'A maior, coberta por vidro. A melhor de novembro a março.'],
      ['☀️', 'Duas piscinas ao ar livre', 'deck 17', 'Uma de cada lado da chaminé, para todas as idades.'],
      ['🧘', 'Piscina só para adultos', 'deck 18, à frente', 'A partir de 18 anos, mais silenciosa.'],
      ['♨️', 'Banheiras quentes na popa', 'deck 7, junto ao Infinity Bar', 'Duas grandes, de frente para a esteira do navio.'],
      ['🛝', '4 toboáguas e parque infantil', 'deck 17', 'De graça. Abrem conforme o tempo.'],
      ['💆', 'Spa', 'deck 16', 'Talassoterapia, banho turco, sala de sal e sala de neve. Pago: vejam o preço do dia no aplicativo.']],
    comida: [
      ['Bufê La Sagra dei Sapori', 'deck 8', 0, [['07:00', '10:00', 'café'], ['12:00', '15:00', 'almoço'], ['16:30', '17:30', 'doce'], ['19:30', '21:00', 'jantar']]],
      ["L'Oliveto e outros, à mesa", 'decks 5 a 7', 0, [['07:30', '09:30', 'café'], ['12:30', '14:00', 'almoço'], ['19:00', '22:30', 'jantar']]],
      ['Street Eats', 'deck 16', 0, [['12:00', '18:00', 'lanche']]],
      ["Pizzeria Pummid'Oro", 'deck 8', 1, [['12:00', '15:00', 'pizza'], ['18:30', '23:00', 'pizza']]],
      ['Pub', 'deck 7', 1, [['12:00', '24:00', 'hambúrguer']]],
      ['Gelateria Amarillo e Nutella', 'decks 8 e 17', 1, [['10:00', '23:00', 'sorvete']]]],
    buraco: 'Entre 15h e 16h30 e entre 17h30 e 19h30 o bufê fecha. Quem volta do porto nessa hora come no Street Eats (deck 16) ou na pizzaria paga.',
    chaDas: '16:30', temas: { 1: 'Festa de partida no deck.', 3: 'A noite elegante costuma cair no dia de mar: separem a roupa arrumada.', 7: 'Última noite: malas na porta.' },
    reservar: [['Antes de embarcar', 'Restaurantes pagos, spa, excursões e pacote de bebidas: no site ou no aplicativo costuma sair mais barato que a bordo.'], ['Assim que entrar', 'Confiram no cartão o restaurante e o turno do jantar. Para trocar o turno, vão ao restaurante ainda na tarde do 1º dia.'], ['Na véspera de cada porto', 'Vejam no aplicativo a hora de "todos a bordo" e o local de saída.']],
    dicas: ['O bufê fecha das 15h às 16h30 e das 17h30 às 19h30.', 'Água do bufê é grátis no horário de serviço; garrafa, refrigerante e café expresso são pagos.', 'Shows e avisos em italiano e espanhol, bem fáceis de entender.']
  },
  seashore: {
    nome: 'MSC Seashore', app: 'aplicativo MSC for Me', terminal: 'Terminal H (MSC), Moll Adossat', sessoes: ['19:00', '21:00'], rateio: 1,
    pacotes: { 3: { 2: 'tacos', 5: 'teppan', 7: 'butcher' }, 7: { 1: 'tacos', 2: 'butcher', 3: 'teppan', 5: 'ocean', 6: 'butcher', 7: 'teppan' } },
    turnos: [{ id: '1', nome: '1º turno', h: '18:30' }, { id: '2', nome: '2º turno', h: '20:45' }],
    cafe: [
      { id: 'bufe', i: '🥐', nome: 'Bufê Marketplace', onde: 'deck 16', ini: '06:30', fim: '11:00', m: 40, x: 'O mais prático em dia de porto. É grande e abre cedo.' },
      { id: 'mesa', i: '🍳', nome: 'Restaurante Central Park, à mesa', onde: 'deck 5', ini: '07:30', fim: '09:00', m: 60, x: 'Café servido na mesa. No dia de mar vira brunch, das 8h30 às 13h30.' },
      { id: 'cabine', i: '🛏️', nome: 'Na cabine', onde: 'pedir na noite anterior', ini: '07:00', fim: '10:00', m: 30, e: 5, x: 'Taxa por pedido conforme a tarifa: confirmem no aplicativo.' }],
    almoco: [
      { id: 'abufe', i: '🍝', nome: 'Bufê Marketplace', onde: 'deck 16', ini: '12:00', fim: '16:00', m: 50, x: 'Tem pizza e hambúrguer de graça.' },
      { id: 'amesa', i: '🍽️', nome: 'Restaurante à mesa', onde: 'deck 5', ini: '12:00', fim: '13:30', m: 75, x: 'Cardápio incluído, com garçom.' },
      { id: 'atacos', i: '🌮', nome: 'HOLA! Tacos', onde: 'deck 8', ini: '12:00', fim: '22:00', m: 60, e: 16.9, x: 'US$ 17,99 à vontade.' }],
    janta: [
      { id: 'principal', i: '🍽️', nome: 'Restaurante incluído, mesa marcada', onde: 'Tribeca, Central Park, 5th Avenue ou Manhattan', m: 90, x: 'O restaurante e o turno vêm no cartão da cabine. No Mediterrâneo os turnos costumam ser perto das 18h30 e das 20h45.' },
      { id: 'bufe', i: '🥗', nome: 'Bufê Marketplace', onde: 'deck 16', ini: '18:00', fim: '21:00', m: 50, x: 'Sem horário marcado. Das 22h à 1h tem pizza de graça.' },
      { id: 'butcher', i: '🥩', nome: "Butcher's Cut", onde: 'deck 8', ini: '18:00', fim: '22:00', m: 100, e: 51.6, x: 'Carnes, US$ 55 no menu fechado.' },
      { id: 'teppan', i: '🔥', nome: 'Kaito Teppanyaki', onde: 'deck 8', ini: '18:00', fim: '22:00', m: 90, e: 53.5, x: 'Chapa com show do cozinheiro, de US$ 55 a 59.' },
      { id: 'ocean', i: '🐟', nome: 'Ocean Cay', onde: 'deck 8', ini: '18:00', fim: '22:00', m: 100, e: 56.3, x: 'Peixes e frutos do mar, de US$ 50 a 70.' },
      { id: 'sushi', i: '🍣', nome: 'Kaito Sushi', onde: 'deck 8', ini: '18:00', fim: '22:00', m: 70, e: 28, x: 'Por prato: cerca de US$ 30 por pessoa.' },
      { id: 'tacos', i: '🌮', nome: 'HOLA! Tacos', onde: 'deck 8', ini: '12:00', fim: '22:00', m: 60, e: 16.9, x: 'US$ 17,99 à vontade.' }],
    noite: [
      { id: 'show', i: '🎭', nome: 'Show no Madison Theatre', onde: 'decks 6 e 7', m: 50, v: 1, x: 'Cerca de 1.200 lugares, em geral com sessões às 19h e às 21h. Precisa reservar no aplicativo: façam isso no 1º dia para a semana toda.' },
      { id: 'cabaret', i: '💃', nome: 'Le Cabaret Rouge', onde: 'deck 7, na popa', m: 60, v: 1, x: 'Casa menor, com cantores e dançarinos. Vira pista depois do show.' },
      { id: 'musica', i: '🎶', nome: 'Música ao vivo nos bares', onde: 'Times Square, decks 6 a 8', m: 60, x: 'Bandas e telões em volta do átrio.' },
      { id: 'festa', i: '🪩', nome: 'Festa da noite', onde: 'deck 18 ou átrio', m: 90, late: 1, h: '22:00', v: 1, x: 'As festas temáticas começam às 22h. Levem uma roupa branca.' },
      { id: 'cedo', i: '😴', nome: 'Dormir cedo', onde: 'cabine', m: 0, x: 'Bom na véspera de porto cedo.' }],
    pisc: { frio: ['Piscina coberta', 'deck 16', 'Tem teto que abre e fecha.'], calor: ['Long Island Pool', 'deck 18, na popa', 'Piscina principal, ao lado dos toboáguas. Para vista, a piscina de borda infinita fica no deck 8, na popa.'] },
    piscinas: [
      ['🏊', 'Long Island Pool', 'deck 18, na popa', 'A principal, ao lado do parque aquático.'],
      ['🌅', 'Piscina de borda infinita', 'deck 8, na popa', 'Com duas banheiras, a melhor vista do navio.'],
      ['🌧️', 'Piscina coberta', 'deck 16', 'Teto que abre e fecha: serve em dia de vento.'],
      ['🛝', 'Pirates Cove, 5 toboáguas', 'deck 18', 'De graça. Dois são de corrida.'],
      ['🧗', 'Tirolesa de 130 m, simuladores e boliche', 'decks 16 a 20', 'Pagos à parte.'],
      ['💆', 'MSC Aurea Spa', 'deck 8', 'Pago: vejam o preço do dia no aplicativo.']],
    comida: [
      ['Bufê Marketplace', 'deck 16', 0, [['06:30', '11:00', 'café'], ['12:00', '16:00', 'almoço'], ['18:00', '21:00', 'jantar'], ['22:00', '25:00', 'pizza']]],
      ['Restaurantes à mesa', 'decks 5 a 7', 0, [['07:30', '09:00', 'café'], ['12:00', '13:30', 'almoço'], ['18:30', '22:30', 'jantar']]],
      ['Red Cactus BBQ e The Chicken Man', 'ao ar livre', 0, [['12:00', '18:00', 'lanche']]],
      ['HOLA! Tacos', 'deck 8', 1, [['12:00', '22:00', 'mexicano']]],
      ["Butcher's Cut, Kaito e Ocean Cay", 'deck 8', 1, [['18:00', '22:00', 'jantar']]],
      ['Venchi, sorvete e chocolate', 'decks 6 e 8', 1, [['10:00', '23:00', 'sorvete']]]],
    buraco: 'Quase não há hora sem comida: o bufê só para das 11h às 12h, das 16h às 18h e das 21h às 22h.',
    chaDas: null, temas: { 1: 'Num cruzeiro de agosto de 2026: Space Party às 22h, no Cabaret Rouge.', 2: 'Num cruzeiro de agosto de 2026: festa tropical às 22h, na piscina do deck 18.', 3: 'Num cruzeiro de agosto de 2026 foi a noite de gala, com Silent Disco às 22h no átrio.', 4: 'Num cruzeiro de agosto de 2026: comediante no teatro e Glow Party.', 5: 'Num cruzeiro de agosto de 2026: festa branca às 22h no deck 18.', 6: 'Num cruzeiro de agosto de 2026: Rock Royalty no teatro e Sunshine Party (roupa colorida).', 7: 'Última noite: malas na porta.' },
    reservar: [['Antes de embarcar', 'Restaurantes pagos, spa e excursões no site ou no MSC for Me. Pacote de bebidas também sai mais barato antes.'], ['No 1º dia, assim que entrar', 'Reservem no MSC for Me os shows da semana inteira: é de graça, e quem deixa para depois perde o lugar.'], ['Na véspera de cada porto', 'Vejam no aplicativo a hora de "todos a bordo" e o local de saída.']],
    dicas: ['Água, refrigerante e café expresso são pagos.', 'Das 22h à 1h o bufê serve pizza de graça.', 'Avisos em cinco idiomas, com espanhol e italiano.']
  }
};

// onde comer em cada porto. t: 'rua' (barato, em pé ou no balcão) ou 'mesa' (sentado)
const PORTOS = {
  palma: {
    nome: 'Palma de Maiorca', pais: 'Espanha', l: 'es', centro: 'Catedral de Palma de Mallorca', porto: 'Estació Marítima, Palma', zona: 'no centro de Palma',
    comer: [
      { id: 'olivar', t: 'rua', nome: "Mercat de l'Olivar", e: 8, m: 45, ini: '07:00', fim: '14:30', fx: [0], v: 1, onde: 'Plaça Olivar', x: 'Mercado coberto com balcões de tapas, peixe frito e bocadillo. Fecha perto das 14h30.' },
      { id: 'bosch', t: 'rua', nome: 'Bar Bosch', e: 9, m: 40, ini: '07:00', fim: '24:00', onde: 'Plaça Rei Joan Carles I', x: 'Peçam o llonguet, sanduíche quente típico da ilha.' },
      { id: 'premsa', t: 'mesa', nome: 'Celler Sa Premsa', e: 18, m: 75, ini: '12:00', fim: '16:00', fx: [0], onde: 'Plaça Bisbe Berenguer de Palou, 8', x: 'Adega antiga com comida maiorquina e menu do dia. Tumbet e frito mallorquín.' },
      { id: 'lonja', t: 'mesa', nome: 'Restaurante no bairro La Lonja', e: 24, m: 75, ini: '13:00', fim: '16:00', onde: 'perto da Llotja', x: 'Ruas de restaurantes a 5 min da catedral. Procurem "menú del día" na porta.' }],
    progs: [
      { id: 'centro', i: '⛪', nome: 'Catedral e centro antigo', sub: 'tudo a pé, sem pressa', pad: 1, tr: 5, alm: { rua: 'olivar', mesa: 'premsa' }, levar: ['Ombros e joelhos cobertos na catedral'],
        passos: [
          ['bus', '🚌', 30, 'Ônibus 1, do porto até a catedral', 'Ponto na saída do terminal, passa a cada ~12 min. € 3 por trecho, pago no cartão. Desçam em Plaça de la Reina. De táxi são ~10 min.', { ir: 1, mp: 'Plaça de la Reina, Palma', v: 1 }],
          ['parc', '📸', 25, 'Parc de la Mar e muralha', 'A foto clássica da catedral refletida no lago, antes de ela abrir.', { o: 2, mp: 'Parc de la Mar, Palma' }],
          ['cat', '⛪', 75, 'Catedral La Seu', 'De dezembro a março abre de segunda a sexta das 10h às 15h15; no domingo fecha para visita. Entrem na abertura: a luz da manhã atravessa a rosácea.', { pf: [30, 'Catedral La Seu por fora', 'No nível econômico a entrada (€ 10) fica de fora. A volta em torno dela e o terraço sobre o mar são de graça.'], e: 10, ab: '10:00', fe: '15:15', ul: '14:30', fx: [0], v: 1, u: 'https://catedraldemallorca.org/', mp: 'Catedral de Mallorca' }],
          ['almu', '🏰', 45, "Palau de l'Almudaina", 'Palácio real, na porta ao lado da catedral.', { e: 7, ab: '10:00', fe: '18:00', fx: [1], opc: 1, mp: "Palau Reial de l'Almudaina" }],
          ['born', '🛍️', 40, 'Passeig des Born, Plaça Major e ruas do centro', 'Compras agora: muitas lojas fecham das 13h30 às 16h30.', { an: 5, o: 3, mp: 'Plaça Major, Palma' }],
          '@alm',
          ['joan', '🍫', 30, "Chocolate e ensaimada no Ca'n Joan de s'Aigo", 'Casa de 1700, aberta todo dia das 8h às 21h. Peçam também o sorvete de amêndoa.', { an: 5, bolso: 5, o: 1, ab: '08:00', fe: '21:00', v: 1, mp: "Ca'n Joan de s'Aigo, Carrer de Can Sanç, Palma" }],
          ['banys', '🏛️', 30, 'Banhos Árabes', 'Jardim calmo e sala do século 11.', { an: 8, e: 3.5, ab: '09:30', fe: '18:00', opc: 1, mp: 'Banys Àrabs, Palma' }],
          ['bell', '🏯', 100, 'Castelo de Bellver', 'Castelo redondo com a melhor vista da baía. A conta inclui o táxi de ida (~10 min) e a visita.', { e: 8, ab: '10:00', fe: '18:00', fx: [1], opc: 1, mp: 'Castell de Bellver' }]],
        volta: [['bus2', '🚌', 35, 'Ônibus 1 de volta ao porto', 'Mesma linha, no sentido contrário. Se o ponto estiver cheio, táxi: ~€ 12 o carro.', { ir: 1, mp: 'Estació Marítima, Palma' }]] },
      { id: 'bellver', i: '🏯', nome: 'Castelo de Bellver e catedral', sub: 'a vista da baía primeiro', tr: 9, alm: { rua: 'olivar', mesa: 'premsa' }, levar: ['Ombros e joelhos cobertos na catedral'],
        passos: [
          ['tx', '🚕', 20, 'Táxi do porto ao castelo', 'O castelo fica no alto, entre o porto e o centro. ~€ 12 o carro.', { ir: 1, mp: 'Castell de Bellver' }],
          ['bell', '🏯', 75, 'Castelo de Bellver', 'Pátio redondo, museu e mirante. Fecha às segundas.', { e: 4, ab: '10:00', fe: '18:00', fx: [1], mp: 'Castell de Bellver' }],
          ['tx2', '🚕', 20, 'Táxi até a catedral', '', { ir: 1, mp: 'Catedral de Mallorca' }],
          ['cat', '⛪', 70, 'Catedral La Seu', 'Última entrada perto das 14h30: não atrasem aqui.', { e: 10, ab: '10:00', fe: '15:15', ul: '14:30', fx: [0], v: 1, u: 'https://catedraldemallorca.org/', mp: 'Catedral de Mallorca' }],
          '@alm',
          ['born', '🛍️', 40, 'Passeig des Born e Plaça Major', 'Lojas fecham das 13h30 às 16h30, os cafés não.', { o: 1, mp: 'Plaça Major, Palma' }]],
        volta: [['bus2', '🚌', 35, 'Ônibus 1 de volta ao porto', '€ 3 por trecho.', { ir: 1, mp: 'Estació Marítima, Palma' }]] },
      { id: 'orla', i: '🚲', nome: 'Orla de bicicleta', sub: 'ciclovia plana à beira-mar', tr: 6, alm: { rua: 'bosch', mesa: 'lonja' },
        passos: [
          ['bus', '🚌', 30, 'Ônibus 1 até o centro', '€ 3 por trecho.', { ir: 1, mp: 'Plaça de la Reina, Palma' }],
          ['alug', '🚲', 20, 'Pegar as bicicletas', 'Várias lojas perto da catedral. ~€ 12 por meio dia. Levem documento.', { e: 12, ab: '09:30', mp: 'alquiler bicicletas Palma centro' }],
          ['orla', '🌊', 110, 'Ciclovia até Es Portixol e volta', 'Plana, separada dos carros, com paradas na areia.', { mp: 'Es Portixol, Palma' }],
          '@alm',
          ['cat', '⛪', 60, 'Catedral La Seu', 'Última entrada perto das 14h30.', { e: 10, ab: '10:00', fe: '15:15', ul: '14:30', fx: [0], opc: 1, v: 1, mp: 'Catedral de Mallorca' }]],
        volta: [['bus2', '🚌', 35, 'Ônibus 1 de volta ao porto', '', { ir: 1, mp: 'Estació Marítima, Palma' }]] }]
  },
  palermo: {
    nome: 'Palermo', pais: 'Itália', l: 'it', centro: 'Quattro Canti, Palermo', porto: 'Terminal Crociere, Porto di Palermo', zona: 'no centro de Palermo',
    comer: [
      { id: 'ballaro', t: 'rua', nome: 'Mercado Ballarò', e: 8, m: 40, ini: '08:00', fim: '14:00', fx: [], onde: 'Via Ballarò', x: 'Arancina, panelle e sfincione nas barracas. O movimento cai depois das 14h.' },
      { id: 'kepalle', t: 'rua', nome: 'Ke Palle, arancine', e: 8, m: 30, ini: '10:00', fim: '23:00', v: 1, onde: 'Via Maqueda, 270', x: 'Só arancine, de vários recheios. Duas por pessoa resolvem.' },
      { id: 'sfrigola', t: 'rua', nome: 'Sfrigola', e: 8, m: 30, ini: '10:00', fim: '22:00', v: 1, onde: 'Corso Calatafimi, 11', x: 'Arancine a poucos passos da Cappella Palatina.' },
      { id: 'focacceria', t: 'mesa', nome: 'Antica Focacceria San Francesco', e: 20, m: 75, ini: '11:00', fim: '23:00', v: 1, onde: 'Via Alessandro Paternostro, 58', x: 'De 1834, em frente à igreja. Pão com panelle ou, para os corajosos, com baço. Guias falam em € 25 por pessoa.' },
      { id: 'osteria', t: 'mesa', nome: 'Osteria Ballarò', e: 30, m: 80, ini: '12:00', fim: '15:00', v: 1, onde: 'Via Calascibetta, 25', x: 'Peixe e sfincione, mais arrumado. Reservem.' }],
    progs: [
      { id: 'centro', i: '✨', nome: 'Centro histórico e Cappella Palatina', sub: 'tudo a pé, saindo do navio', pad: 1, tr: 0, alm: { rua: 'ballaro', mesa: 'focacceria' }, levar: ['Ombros e joelhos cobertos nas igrejas'],
        passos: [
          ['pe', '🚶', 20, 'Do navio ao centro, a pé', '1,2 km em linha reta pela Via Emerico Amari até o Teatro Politeama.', { ir: 1, mp: 'Teatro Politeama Garibaldi, Palermo' }],
          ['via', '🎭', 25, 'Teatro Massimo por fora e Via Maqueda', 'Rua de pedestres com lojas e padarias. É o caminho para o centro.', { o: 3, mp: 'Teatro Massimo, Palermo' }],
          ['quat', '⛲', 25, 'Quattro Canti e Fontana Pretoria', 'O cruzamento barroco e a fonte ficam lado a lado, de graça.', { an: 8, mp: 'Quattro Canti, Palermo' }],
          ['cat', '⛪', 35, 'Catedral de Palermo', 'A nave é de graça. Telhado e túmulos são pagos.', { an: 8, o: 2, mp: 'Cattedrale di Palermo' }],
          ['pal', '✨', 90, 'Cappella Palatina e Palácio dos Normandos', 'Mosaicos dourados do século 12, o melhor de Palermo. A prefeitura informa 9h às 19h; outra fonte diz última entrada 15h45: de manhã não há risco.', { pf: [25, 'Palácio dos Normandos por fora e Villa Bonanno', 'No nível econômico a entrada (€ 19) fica de fora. O jardim de palmeiras em frente é de graça.'], an: 8, e: 19, ab: '09:00', fe: '16:30', ul: '15:45', v: 1, u: 'https://www.federicosecondo.org/', mp: 'Cappella Palatina, Palermo' }],
          '@alm',
          ['mass', '🎼', 45, 'Teatro Massimo por dentro', 'Visita guiada ao maior teatro da Itália, em turmas pequenas, em geral de hora em hora.', { an: 12, e: 14, ab: '10:00', fe: '17:00', opc: 1, v: 1, u: 'https://www.teatromassimo.it/', mp: 'Teatro Massimo, Palermo' }],
          ['doce', '🍰', 20, 'Cannolo e café', 'Recheado na hora. Cerca de € 4.', { bolso: 4, o: 1, mp: 'cannoli Palermo centro' }]],
        volta: [['pe2', '🚶', 30, 'A pé de volta ao navio', 'Pela Via Roma ou Via Maqueda, em descida.', { ir: 1, mp: 'Terminal Crociere, Porto di Palermo' }]] },
      { id: 'monreale', i: '🕌', nome: 'Monreale, os mosaicos de ouro', sub: '8 km de Palermo, leva a manhã', tr: 2.8, alm: { rua: 'sfrigola', mesa: 'focacceria' }, levar: ['Ombros e joelhos cobertos', 'Moedas de € 1 e 2 para acender a luz dos mosaicos'],
        passos: [
          ['pi', '🚕', 25, 'Até a Piazza Indipendenza', 'Táxi (~€ 15 o carro) ou 40 min a pé. É de onde sai o ônibus.', { ir: 1, mp: 'Piazza Indipendenza, Palermo' }],
          ['b389', '🚌', 45, 'Ônibus 389 até Monreale', 'Comprem ida e volta na banca. Se demorar, táxi: ~€ 25 o carro.', { ir: 1, mp: 'Duomo di Monreale' }],
          ['duo', '⛪', 60, 'Duomo de Monreale', 'Fecha para o almoço: de segunda a sábado, 9h às 12h45 e 14h às 16h45. A entrada é livre; a luz dos mosaicos funciona com moeda.', { ab: '09:00', fe: '12:45', ul: '12:15', v: 1, mp: 'Duomo di Monreale' }],
          ['cla', '🏛️', 35, 'Claustro dos Beneditinos', 'Mais de 200 colunas, nenhuma igual à outra.', { e: 8, o: 1, v: 1, mp: 'Chiostro di Monreale' }],
          ['b389b', '🚌', 45, 'Ônibus 389 de volta a Palermo', '', { ir: 1, mp: 'Piazza Indipendenza, Palermo' }],
          '@alm',
          ['quat', '⛲', 25, 'Quattro Canti no caminho do porto', '', { an: 15, o: 2, mp: 'Quattro Canti, Palermo' }]],
        volta: [['pe2', '🚶', 30, 'A pé de volta ao navio', '', { ir: 1, mp: 'Terminal Crociere, Porto di Palermo' }]] },
      { id: 'mondello', i: '🏖️', nome: 'Praia de Mondello', sub: 'areia clara a 30 min do centro', meses: [5, 6, 7, 8, 9], tr: 3, alm: { rua: 'kepalle', mesa: 'focacceria' }, levar: ['Roupa de banho e toalha', 'Protetor solar'],
        passos: [
          ['pe', '🚶', 20, 'Do navio ao Teatro Politeama', '', { ir: 1, mp: 'Teatro Politeama Garibaldi, Palermo' }],
          ['b806', '🚌', 40, 'Ônibus 806 até Mondello', 'Sai perto do Politeama. Bilhete na banca, cerca de € 1,50.', { ir: 1, mp: 'Mondello, Palermo' }],
          ['praia', '🏖️', 140, 'Praia de Mondello', 'Mar raso e calmo. Espreguiçadeira paga ou areia livre.', { mp: 'Spiaggia di Mondello' }],
          ['b806b', '🚌', 40, 'Ônibus de volta ao centro', '', { ir: 1, mp: 'Teatro Politeama Garibaldi, Palermo' }],
          '@alm'],
        volta: [['pe2', '🚶', 25, 'A pé de volta ao navio', '', { ir: 1, mp: 'Terminal Crociere, Porto di Palermo' }]] }]
  },
  roma: {
    nome: 'Roma (porto de Civitavecchia)', pais: 'Itália', l: 'it', centro: 'Colosseo, Roma', porto: 'Largo della Pace, Civitavecchia', zona: 'em Roma',
    alerta: 'O navio não espera quem vai por conta própria. Se o trem atrasar, táxi de Roma a Civitavecchia custa mais de € 150: guardem esse plano B.',
    comer: [
      { id: 'roscioli', t: 'rua', nome: 'Antico Forno Roscioli', e: 6, m: 35, ini: '07:00', fim: '19:30', v: 1, onde: 'Via dei Chiavari, 34', x: 'Pizza al taglio, vendida por peso, a 7 min do Panteão.' },
      { id: 'campo', t: 'rua', nome: "Forno Campo de' Fiori", e: 6, m: 30, ini: '07:30', fim: '14:30', fx: [0], v: 1, onde: "Piazza Campo de' Fiori", x: 'Pizza branca recheada na hora. Fecha das 14h30 às 16h45.' },
      { id: 'luzzi', t: 'mesa', nome: 'Trattoria Luzzi', e: 23, m: 65, ini: '12:00', fim: '24:00', fx: [3], v: 1, z: 'col', onde: 'Via di San Giovanni in Laterano, 88', x: 'A 4 min do Coliseu, simples e barata. Fecha às quartas.' },
      { id: 'armando', t: 'mesa', nome: 'Armando al Pantheon', e: 45, m: 80, ini: '12:30', fim: '15:00', fx: [0], v: 1, onde: "Salita de' Crescenzi, 31", x: 'Clássico romano ao lado do Panteão. Só com reserva feita semanas antes.' },
      { id: 'bonci', t: 'rua', nome: 'Pizzarium Bonci', e: 9, m: 35, ini: '11:00', fim: '22:00', z: 'vat', onde: 'Via della Meloria, 43', x: 'Pizza al taglio famosa, a 5 min dos Museus Vaticanos.' },
      { id: 'borgo', t: 'mesa', nome: 'Trattoria no Borgo Pio', e: 25, m: 70, ini: '12:00', fim: '15:30', z: 'vat', onde: 'Borgo Pio', x: 'Rua de restaurantes entre os museus e a praça São Pedro.' }],
    progs: [
      { id: 'centro', i: '🏟️', nome: 'Coliseu e centro histórico', sub: 'um circuito a pé, de trem até Roma', pad: 1, tr: 14, alm: { rua: 'roscioli', mesa: 'luzzi' }, levar: ['Documento com foto: o ingresso do Coliseu é nominal', 'Tênis: são uns 6 km a pé', 'Ombros e joelhos cobertos no Panteão'],
        passos: [
          ['nav', '🚌', 20, 'Ônibus grátis do porto até o Largo della Pace', 'Sai ao lado do navio a cada 20 a 25 min.', { ir: 1, v: 1, mp: 'Largo della Pace, Civitavecchia' }],
          ['est', '🚶', 20, 'A pé até a estação de trem', 'Plano, à beira-mar. Ou ônibus de € 6 até a porta. Comprem o bilhete BIRG: vale o dia todo em trem, metrô e ônibus de Roma.', { ir: 1, v: 1, mp: 'Stazione di Civitavecchia' }],
          ['trem', '🚆', 80, 'Trem regional até Roma Ostiense', 'Há 2 ou 3 por hora. Desçam em Ostiense, não em Termini: fica mais perto do Coliseu.', { ir: 1, v: 1, mp: 'Stazione Roma Ostiense' }],
          ['metro', '🚇', 20, 'Metrô B, de Piramide a Colosseo', 'A estação Piramide é ligada à Ostiense. Duas paradas.', { ir: 1, mp: 'Colosseo metro' }],
          ['col', '🏟️', 75, 'Coliseu, com hora marcada', 'Comprem antes no site oficial para 11h30. O ingresso também vale para o Fórum. De 25/10 a 28/02 a última entrada é às 15h30.', { pf: [35, 'Coliseu e Arco de Constantino por fora', 'No nível econômico a entrada (€ 18) fica de fora. A melhor foto é do alto, na saída do metrô.'], e: 18, ab: '08:30', fe: '16:30', ul: '15:30', v: 1, u: 'https://colosseo.it/en/opening-times-and-tickets/', mp: 'Colosseo' }],
          '@alm:col',
          ['foro', '🏛️', 20, 'Via dei Fori Imperiali até a Piazza Venezia', 'A avenida passa por cima da Roma antiga: dá para ver o Fórum da calçada, de graça.', { an: 5, o: 3, mp: 'Via dei Fori Imperiali, Roma' }],
          '@alm',
          ['pan', '🕳️', 25, 'Panteão', 'A entrada subiu de € 5 para € 7 em julho de 2026. Aberto das 9h às 19h.', { pf: [15, 'Panteão por fora', 'A praça e a fonte são de graça; entrar custa € 7.'], an: 12, e: 7, ab: '09:00', fe: '19:00', ul: '18:30', v: 1, mp: 'Pantheon, Roma' }],
          ['nav2', '⛲', 15, 'Piazza Navona', 'A 4 min do Panteão.', { an: 4, o: 1, mp: 'Piazza Navona' }],
          ['trevi', '🪙', 20, 'Fontana di Trevi', 'Moeda com a mão direita por cima do ombro esquerdo.', { an: 10, o: 2, mp: 'Fontana di Trevi' }]],
        volta: [
          ['bus', '🚌', 20, 'Ônibus ou metrô até Termini', 'Do metrô Barberini são duas paradas.', { ir: 1, mp: 'Roma Termini' }],
          ['trem2', '🚆', 80, 'Trem de volta a Civitavecchia', 'O último seguro sai por volta das 16h30.', { ir: 1, v: 1, mp: 'Stazione di Civitavecchia' }],
          ['est2', '🚌', 35, 'Da estação ao navio', 'A pé até o Largo della Pace e ônibus grátis até o cais.', { ir: 1, v: 1, mp: 'Largo della Pace, Civitavecchia' }]] },
      { id: 'vaticano', i: '⛪', nome: 'Vaticano: Capela Sistina e São Pedro', sub: 'o trem para na porta', z: 'vat', tr: 14, alm: { rua: 'bonci', mesa: 'borgo' }, levar: ['Ombros e joelhos cobertos: é regra na porta', 'Ingresso dos museus impresso ou no celular'],
        passos: [
          ['nav', '🚌', 20, 'Ônibus grátis do porto até o Largo della Pace', '', { ir: 1, v: 1, mp: 'Largo della Pace, Civitavecchia' }],
          ['est', '🚶', 20, 'A pé até a estação de trem', 'Bilhete BIRG, vale o dia todo.', { ir: 1, v: 1, mp: 'Stazione di Civitavecchia' }],
          ['trem', '🚆', 55, 'Trem até Roma San Pietro', '~50 min, sem baldeação.', { ir: 1, v: 1, mp: 'Stazione Roma San Pietro' }],
          ['and', '🚶', 25, 'A pé até os Museus Vaticanos', 'Contornem a muralha pela Via Leone IV, ou peguem um táxi curto.', { ir: 1, mp: 'Musei Vaticani' }],
          ['mus', '🎨', 150, 'Museus Vaticanos e Capela Sistina', 'Segunda a sábado, 8h às 20h, última entrada 18h. Comprem com hora marcada (€ 20 + € 5) para 11h30.', { e: 25, ab: '08:00', fe: '20:00', ul: '18:00', fx: [0], v: 1, u: 'https://www.museivaticani.va/', mp: 'Musei Vaticani' }],
          '@alm',
          ['ped', '⛪', 60, 'Praça e Basílica de São Pedro', 'De graça, com fila de segurança. A cúpula é paga e leva mais 1 hora.', { an: 10, o: 4, ab: '07:00', fe: '18:30', v: 1, mp: 'Basilica di San Pietro' }]],
        volta: [
          ['and2', '🚶', 20, 'A pé até a estação San Pietro', '', { ir: 1, mp: 'Stazione Roma San Pietro' }],
          ['trem2', '🚆', 55, 'Trem de volta a Civitavecchia', '', { ir: 1, v: 1, mp: 'Stazione di Civitavecchia' }],
          ['est2', '🚌', 35, 'Da estação ao navio', 'A pé até o Largo della Pace e ônibus grátis até o cais.', { ir: 1, v: 1, mp: 'Largo della Pace, Civitavecchia' }]] },
      { id: 'civita', i: '⚓', nome: 'Ficar em Civitavecchia', sub: 'sem trem, sem correria', tr: 0, alm: { rua: 'mercado', mesa: 'peixe' },
        comer: [{ id: 'mercado', t: 'rua', nome: 'Mercado de Civitavecchia', e: 7, m: 40, ini: '08:00', fim: '14:00', fx: [0], onde: 'Piazza Regina Margherita', x: 'Pizza, porchetta e fruta.' }, { id: 'peixe', t: 'mesa', nome: 'Restaurante de peixe no porto velho', e: 28, m: 80, ini: '12:30', fim: '15:00', onde: 'perto do Forte Michelangelo', x: 'Peçam o peixe do dia.' }],
        passos: [
          ['nav', '🚌', 20, 'Ônibus grátis do porto até o Largo della Pace', '', { ir: 1, v: 1, mp: 'Largo della Pace, Civitavecchia' }],
          ['forte', '🏰', 30, 'Forte Michelangelo e porto antigo', '', { an: 10, mp: 'Forte Michelangelo, Civitavecchia' }],
          ['orla', '🌊', 45, 'Calçadão e praça central', '', { mp: 'Lungomare Civitavecchia' }],
          '@alm'],
        volta: [['nav3', '🚌', 25, 'Ônibus grátis de volta ao navio', '', { ir: 1, v: 1, mp: 'Largo della Pace, Civitavecchia' }]] }]
  },
  savona: {
    nome: 'Savona', pais: 'Itália', l: 'it', centro: 'Via Pia, Savona', porto: 'Palacrociere, Savona', zona: 'em Gênova',
    comer: [
      { id: 'sciamadda', t: 'rua', nome: 'Antica Sciamadda', e: 5, m: 35, ini: '10:00', fim: '14:30', fx: [0], v: 1, onde: 'Via San Giorgio, 14, Gênova', x: 'Farinata, focaccia e fritos do forno a lenha, perto do Porto Antico.' },
      { id: 'maria', t: 'mesa', nome: 'Trattoria da Maria', e: 20, m: 70, ini: '11:45', fim: '14:30', fx: [0], v: 1, onde: 'Vico Testadoro, 14r, Gênova', x: 'Pesto e comida de casa, de € 10 a 22. Sem frescura e sem reserva.' },
      { id: 'vinofar', t: 'rua', nome: 'Vino e Farinata', e: 9, m: 45, ini: '12:00', fim: '14:00', fx: [0], v: 1, z: 'sav', onde: 'Via Pia, 15r, Savona', x: 'Farinata de grão-de-bico e de trigo, no forno a lenha.' },
      { id: 'arcata', t: 'mesa', nome: "L'Arcata dell'Homo", e: 20, m: 70, ini: '12:00', fim: '14:30', v: 1, z: 'sav', onde: 'Via Giuseppe Saredo, 100r, Savona', x: 'Farinata e pratos da Ligúria, preço justo.' }],
    progs: [
      { id: 'genova', i: '🚆', nome: 'Trem até Gênova', sub: 'palácios, porto antigo e focaccia', pad: 1, tr: 9, alm: { rua: 'sciamadda', mesa: 'maria' },
        passos: [
          ['pe', '🚶', 25, 'Do navio à estação de Savona, a pé', '1,7 km. De táxi são 5 min, uns € 12 o carro.', { ir: 1, v: 1, mp: 'Stazione di Savona' }],
          ['trem', '🚆', 60, 'Trem até Genova Piazza Principe', 'Quase 50 trens por dia, de 28 a 55 min, cerca de € 5 a 7.', { ir: 1, v: 1, mp: 'Genova Piazza Principe' }],
          ['gari', '🏛️', 45, 'Palácios da Via Garibaldi', 'Rua Patrimônio da Humanidade. Entrar nos pátios é de graça.', { an: 15, mp: 'Via Garibaldi, Genova' }],
          ['musg', '🖼️', 50, 'Museus da Strada Nuova', 'Palazzo Rosso, Bianco e Tursi.', { e: 9, ab: '09:30', fe: '18:30', opc: 1, fx: [1], mp: 'Musei di Strada Nuova' }],
          ['cast', '🌆', 30, 'Mirante de Castelletto', 'Elevador antigo e vista dos telhados.', { bolso: 2, opc: 1, mp: 'Spianata Castelletto, Genova' }],
          ['lor', '⛪', 25, 'Catedral de San Lorenzo e vielas', 'De graça. Listras brancas e pretas e uma bomba de 1941 que não explodiu.', { an: 8, o: 2, mp: 'Cattedrale di San Lorenzo, Genova' }],
          '@alm',
          ['anti', '⚓', 40, 'Porto Antico', 'Calçadão reformado por Renzo Piano.', { an: 5, o: 1, mp: 'Porto Antico, Genova' }],
          ['aqua', '🐬', 120, 'Aquário de Gênova', 'O maior da Itália. Aberto das 9h às 20h, última entrada 18h. A partir de € 26 no site.', { e: 29, ab: '09:00', fe: '20:00', ul: '18:00', opc: 1, v: 1, u: 'https://www.acquariodigenova.it/', mp: 'Acquario di Genova' }]],
        volta: [
          ['trem2', '🚆', 75, 'Trem de volta a Savona', 'Contem 15 min para chegar à estação Principe e achar a plataforma.', { ir: 1, v: 1, mp: 'Genova Piazza Principe' }],
          ['pe2', '🚶', 25, 'Da estação ao navio, a pé', '', { ir: 1, v: 1, mp: 'Palacrociere, Savona' }]] },
      { id: 'savona', i: '🏰', nome: 'Savona a pé', sub: 'manhã leve e tarde de piscina', tr: 0, z: 'sav', alm: { rua: 'vinofar', mesa: 'arcata' },
        passos: [
          ['pe', '🚶', 15, 'Do navio ao centro, a pé', 'Pela ponte móvel até a Torre Leon Pancaldo.', { ir: 1, mp: 'Torre Leon Pancaldo, Savona' }],
          ['pia', '🛍️', 45, 'Via Pia, Via Paleocapa e feira de sábado', 'Lojas pequenas e padarias de focaccia.', { mp: 'Via Pia, Savona' }],
          ['cat', '⛪', 40, 'Catedral e Capela Sistina de Savona', 'A capela irmã da de Roma abre em poucos horários.', { an: 5, o: 2, mp: 'Cattedrale di Savona' }],
          ['pri', '🏰', 50, 'Fortaleza Priamar', 'A área externa é de graça e tem vista para o mar.', { an: 8, o: 1, mp: 'Fortezza del Priamar' }],
          '@alm'],
        volta: [['pe2', '🚶', 20, 'A pé de volta ao navio', '', { ir: 1, mp: 'Palacrociere, Savona' }]] }]
  },
  marselha: {
    nome: 'Marselha', pais: 'França', l: 'fr', centro: 'Vieux-Port, Marseille', porto: 'Marseille Provence Cruise Terminal', zona: 'perto do Porto Velho',
    comer: [
      { id: 'halles', t: 'rua', nome: 'Les Halles de la Major', e: 8, m: 45, ini: '09:00', fim: '16:00', v: 1, onde: '12 quai de la Tourette', x: 'Mercado gourmet sob os arcos da catedral, com balcões e terraço. Abre todo dia.' },
      { id: 'panier', t: 'rua', nome: 'Au cœur du Panier', e: 12, m: 45, ini: '12:00', fim: '13:30', v: 1, onde: '18 rue du Panier', x: 'Pequeno, no bairro antigo. No domingo só serve até 13h30.' },
      { id: 'buffets', t: 'mesa', nome: 'Les Buffets du Vieux-Port', e: 18, m: 75, ini: '12:00', fim: '15:30', v: 1, onde: '158 quai du Port', x: 'Bufê com vista para o porto. Abre domingo.' },
      { id: 'fioupelan', t: 'mesa', nome: 'Le Fioupelan', e: 24, m: 75, ini: '12:00', fim: '15:00', v: 1, onde: '62 quai du Port', x: 'Peixe e cozinha provençal, aberto todos os dias.' },
      { id: 'terremer', t: 'mesa', nome: 'Entre terre et mer', e: 24, m: 75, ini: '12:00', fim: '14:30', v: 1, onde: '13 rue du Panier', x: 'Frutos do mar e queijos, no Panier.' }],
    progs: [
      { id: 'classico', i: '⛵', nome: 'Porto Velho, basílica e Le Panier', sub: 'a cidade inteira num dia', pad: 1, tr: 14, alm: { rua: 'halles', mesa: 'buffets' }, levar: ['Corta-vento: o Mistral é forte'],
        passos: [
          ['nav', '🚌', 40, 'Ônibus até a Place de la Joliette', 'A cidade oferece ônibus grátis em dia de navio, a cada 20 min, das 9h20 às 17h20. O navio também vende o dele, de € 13 a 15.', { ir: 1, v: 1, cedo: ['09:20', 'O ônibus grátis de Marselha só começa às 9h20. Antes disso, usem o do navio (€ 13 a 15 ida e volta, já na conta) ou o ônibus de linha 35T.'], u: 'https://www.marseille-tourisme.com/en/organize-your-stay/practical-information/access-to-marseille-cruise-port/', mp: 'Place de la Joliette, Marseille' }],
          ['velho', '🐟', 30, 'Porto Velho e mercado de peixe', 'Os pescadores vendem até o fim da manhã. São 25 min a pé da Joliette, ou ônibus 55, 82 ou 83.', { an: 20, o: 3, mp: 'Vieux-Port, Marseille' }],
          ['guarda', '⛪', 80, 'Notre-Dame de la Garde', 'Ônibus 60 (~15 min, € 1,70 a 2) ou trenzinho turístico (€ 11). A entrada é de graça, das 7h às 18h, com a vista da cidade toda.', { v: 1, mp: 'Notre-Dame de la Garde' }],
          '@alm',
          ['pan', '🎨', 40, 'Bairro Le Panier', 'Ladeiras, grafite e ateliês. O lugar do sabão de Marselha.', { an: 8, o: 1, mp: 'Le Panier, Marseille' }],
          ['major', '⛪', 20, 'Catedral La Major', 'De graça, com faixas verdes e brancas.', { an: 5, o: 2, mp: 'Cathédrale La Major' }],
          ['mucem', '🌉', 70, 'MuCEM e Forte Saint-Jean', 'Museu do Mediterrâneo, das 10h às 18h, fecha às terças. A passarela e o forte são de graça.', { an: 5, o: 4, pf: [35, 'Passarela e Forte Saint-Jean', 'De graça. Só as exposições do MuCEM são pagas (€ 11).'], e: 11, ab: '10:00', fe: '18:00', ul: '17:15', fx: [2], v: 1, u: 'https://www.mucem.org/', mp: 'MuCEM' }]],
        volta: [['nav2', '🚌', 45, 'Da Joliette de volta ao navio', 'O último ônibus grátis sai às 17h20.', { ir: 1, v: 1, mp: 'Place de la Joliette, Marseille' }]] },
      { id: 'calmo', i: '🌉', nome: 'Le Panier e MuCEM, sem subir à basílica', sub: 'menos ladeira', tr: 0, alm: { rua: 'halles', mesa: 'terremer' }, levar: ['Corta-vento: o Mistral é forte'],
        passos: [
          ['nav', '🚌', 40, 'Ônibus grátis até a Place de la Joliette', 'A cada 20 min, das 9h20 às 17h20.', { ir: 1, v: 1, mp: 'Place de la Joliette, Marseille' }],
          ['major', '⛪', 25, 'Catedral La Major', '', { an: 8, mp: 'Cathédrale La Major' }],
          ['mucem', '🌉', 80, 'MuCEM e Forte Saint-Jean', 'Fecha às terças.', { an: 5, e: 11, ab: '10:00', fe: '18:00', ul: '17:15', fx: [2], v: 1, u: 'https://www.mucem.org/', mp: 'MuCEM' }],
          '@alm',
          ['pan', '🎨', 60, 'Bairro Le Panier', '', { an: 5, mp: 'Le Panier, Marseille' }],
          ['velho', '⛵', 30, 'Porto Velho', '', { an: 8, o: 1, mp: 'Vieux-Port, Marseille' }]],
        volta: [['nav2', '🚌', 45, 'Da Joliette de volta ao navio', 'O último ônibus grátis sai às 17h20.', { ir: 1, v: 1, mp: 'Place de la Joliette, Marseille' }]] }]
  },
  genova: {
    nome: 'Gênova', pais: 'Itália', l: 'it', centro: 'Porto Antico, Genova', porto: 'Stazione Marittima, Genova', zona: 'em Gênova',
    comer: [
      { id: 'sciamadda', t: 'rua', nome: 'Antica Sciamadda', e: 5, m: 35, ini: '10:00', fim: '14:30', fx: [0], v: 1, onde: 'Via San Giorgio, 14', x: 'Farinata, focaccia e fritos do forno a lenha.' },
      { id: 'maria', t: 'mesa', nome: 'Trattoria da Maria', e: 20, m: 70, ini: '11:45', fim: '14:30', fx: [0], v: 1, onde: 'Vico Testadoro, 14r', x: 'Pesto e comida de casa, de € 10 a 22.' },
      { id: 'santam', t: 'rua', nome: 'Focacceria em Santa Margherita', e: 7, m: 35, ini: '09:00', fim: '19:00', z: 'port', onde: 'perto da estação', x: 'Peçam a focaccia di Recco, com queijo.' },
      { id: 'santam2', t: 'mesa', nome: 'Trattoria em Santa Margherita', e: 28, m: 70, ini: '12:00', fim: '14:30', z: 'port', onde: 'calçadão do porto', x: 'Bem mais em conta que comer em Portofino.' }],
    progs: [
      { id: 'aquario', i: '🐬', nome: 'Aquário e centro de Gênova', sub: 'tudo a pé, saindo do navio', pad: 1, tr: 0, alm: { rua: 'sciamadda', mesa: 'maria' },
        passos: [
          ['pe', '🚶', 20, 'Do navio ao centro, a pé', '1 km, passando pela estação Principe.', { ir: 1, mp: 'Via Garibaldi, Genova' }],
          ['gari', '🏛️', 40, 'Palácios da Via Garibaldi', 'Rua Patrimônio da Humanidade, vazia a esta hora.', { an: 10, o: 2, mp: 'Via Garibaldi, Genova' }],
          ['aqua', '🐬', 150, 'Aquário de Gênova', 'Abre às 9h. Comprem com hora marcada para a primeira turma: a partir de € 26 no site.', { an: 10, e: 29, ab: '09:00', fe: '20:00', ul: '18:00', v: 1, u: 'https://www.acquariodigenova.it/', mp: 'Acquario di Genova' }],
          ['anti', '⚓', 25, 'Porto Antico', 'Calçadão, galeão pirata e o elevador Bigo.', { o: 1, mp: 'Porto Antico, Genova' }],
          '@alm',
          ['lor', '⛪', 30, 'Catedral de San Lorenzo e vielas', 'De graça.', { an: 5, o: 3, mp: 'Cattedrale di San Lorenzo, Genova' }],
          ['cast', '🌆', 35, 'Mirante de Castelletto', 'Elevador antigo e vista dos telhados.', { an: 8, bolso: 2, opc: 1, mp: 'Spianata Castelletto, Genova' }]],
        volta: [['pe2', '🚶', 25, 'A pé de volta ao navio', '', { ir: 1, mp: 'Stazione Marittima, Genova' }]] },
      { id: 'portofino', i: '🏘️', nome: 'Santa Margherita e Portofino', sub: 'a vila mais famosa da Riviera', z: 'port', tr: 20, alm: { rua: 'santam', mesa: 'santam2' }, levar: ['Bilhete de trem validado na maquininha', 'Protetor solar'],
        passos: [
          ['pe', '🚶', 15, 'Do navio à estação Piazza Principe', 'A 10 min do terminal.', { ir: 1, mp: 'Genova Piazza Principe' }],
          ['trem', '🚆', 55, 'Trem até Santa Margherita Ligure', '45 a 50 min, cerca de € 5, a cada meia hora.', { ir: 1, v: 1, mp: 'Stazione Santa Margherita Ligure' }],
          ['b782', '🚌', 25, 'Ônibus 782 até Portofino', '15 min, € 5 no cartão. O barco leva o mesmo tempo e custa de € 9 a 11.', { ir: 1, v: 1, mp: 'Portofino' }],
          ['porto', '🏘️', 100, 'Portofino: praça, castelo e farol', 'Subam até a igreja de San Giorgio para a foto clássica. Até o farol são 20 min.', { mp: 'Portofino' }],
          ['b782b', '🚌', 25, 'Ônibus de volta a Santa Margherita', '', { ir: 1, v: 1, mp: 'Santa Margherita Ligure' }],
          '@alm'],
        volta: [
          ['trem2', '🚆', 60, 'Trem de volta a Gênova', 'Peguem o das 13h45 no máximo.', { ir: 1, v: 1, mp: 'Stazione Santa Margherita Ligure' }],
          ['pe2', '🚶', 15, 'Da estação ao navio', '', { ir: 1, mp: 'Stazione Marittima, Genova' }]] },
      { id: 'centro', econ: 1, i: '🏛️', nome: 'Só o centro, sem aquário', sub: 'palácios, vielas e mirante', tr: 0, alm: { rua: 'sciamadda', mesa: 'maria' },
        passos: [
          ['pe', '🚶', 20, 'Do navio ao centro, a pé', '', { ir: 1, mp: 'Via Garibaldi, Genova' }],
          ['gari', '🏛️', 45, 'Palácios da Via Garibaldi', '', { mp: 'Via Garibaldi, Genova' }],
          ['musg', '🖼️', 70, 'Museus da Strada Nuova', 'Palazzo Rosso, Bianco e Tursi. Fecham às segundas.', { e: 9, ab: '09:00', fe: '18:30', fx: [1], mp: 'Musei di Strada Nuova' }],
          ['cast', '🌆', 35, 'Mirante de Castelletto', '', { an: 8, bolso: 2, mp: 'Spianata Castelletto, Genova' }],
          ['lor', '⛪', 30, 'Catedral de San Lorenzo e vielas', '', { an: 12, mp: 'Cattedrale di San Lorenzo, Genova' }],
          '@alm',
          ['anti', '⚓', 40, 'Porto Antico', '', { an: 5, o: 1, mp: 'Porto Antico, Genova' }]],
        volta: [['pe2', '🚶', 25, 'A pé de volta ao navio', '', { ir: 1, mp: 'Stazione Marittima, Genova' }]] }]
  },
  napoles: {
    nome: 'Nápoles', pais: 'Itália', l: 'it', centro: 'Spaccanapoli, Napoli', porto: 'Stazione Marittima, Napoli', zona: 'em Nápoles', tarde: 1,
    comer: [
      { id: 'michele', t: 'rua', nome: "L'Antica Pizzeria da Michele", e: 8, m: 60, ini: '10:00', fim: '23:00', v: 1, onde: 'Via Cesare Sersale, 1', x: 'Só margherita e marinara, desde 1870, a 10 min da estação Garibaldi. Peguem a senha assim que chegarem.' },
      { id: 'trianon', t: 'mesa', nome: 'Trianon da Ciro', e: 10, m: 65, ini: '11:00', fim: '23:30', onde: 'Via Pietro Colletta, 42', x: 'Em frente à da Michele, com mais mesas e mais sabores.' },
      { id: 'sorbillo', t: 'mesa', nome: 'Gino e Toto Sorbillo', e: 12, m: 70, ini: '12:00', fim: '23:30', fx: [0], onde: 'Via dei Tribunali, 32', x: 'No centro histórico. A fila é longa à noite.' }],
    progs: [
      { id: 'pompeia', i: '🌋', nome: 'Pompeia e pizza em Nápoles', sub: 'a cidade parada no ano 79', pad: 1, tr: 6.4, jantaTerra: 1, alm: { rua: 'michele', mesa: 'trianon' }, levar: ['Documento com foto: o ingresso de Pompeia é nominal', 'Tênis, água e boné: quase não há sombra', 'Bolsa pequena: mala grande não entra'],
        passos: [
          ['gar', '🚇', 30, 'Do navio até a estação Garibaldi', 'Metrô 1, de Municipio a Garibaldi, ou táxi de tabela, de € 10 a 13 o carro. A pé são 30 min.', { ir: 1, v: 1, mp: 'Napoli Porta Nolana Circumvesuviana' }],
          ['circ', '🚆', 45, 'Trem Circumvesuviana até Pompei Scavi', '33 a 40 min, de € 3,20 a 3,80. Desçam em "Pompei Scavi, Villa dei Misteri". Cuidado com a carteira.', { ir: 1, v: 1, mp: 'Pompei Scavi Villa dei Misteri' }],
          ['pom', '🌋', 135, 'Ruínas de Pompeia', 'Fórum, termas, Casa do Fauno e os corpos em gesso. A última entrada é às 17h30 nesta época. Comprem o ingresso nominal no site.', { e: 22, ab: '09:00', fe: '19:00', ul: '17:30', v: 1, u: 'https://pompeiisites.org/en/visiting-info/timetables-and-tickets/', mp: 'Pompei Scavi' }],
          ['circ2', '🚆', 45, 'Trem de volta a Nápoles', '', { ir: 1, v: 1, mp: 'Napoli Garibaldi' }],
          '@alm'],
        volta: [['tx', '🚕', 25, 'Táxi ou metrô até o navio', 'Tarifa de tabela da estação ao porto, € 10 a 13 o carro: combinem antes de entrar.', { ir: 1, v: 1, mp: 'Stazione Marittima, Napoli' }]] },
      { id: 'cidade', econ: 1, i: '🍕', nome: 'Nápoles a pé e Cristo Velado', sub: 'sem trem, com pizza', tr: 0, jantaTerra: 1, alm: { rua: 'michele', mesa: 'sorbillo' }, levar: ['Bolsa fechada, na frente do corpo'],
        passos: [
          ['pe', '🚶', 20, 'Do navio ao centro histórico, a pé', 'Passa pelo Castel Nuovo.', { ir: 1, mp: 'Piazza del Gesù Nuovo, Napoli' }],
          ['spa', '🏘️', 40, 'Spaccanapoli e Piazza del Gesù', 'A rua que corta a cidade ao meio.', { mp: 'Spaccanapoli' }],
          ['san', '🗿', 40, 'Cappella Sansevero, o Cristo Velado', 'Esgota: comprem no site semanas antes. Das 9h às 19h, fecha às terças.', { an: 5, e: 12, ab: '09:00', fe: '19:00', ul: '18:30', fx: [2], v: 1, u: 'https://www.museosansevero.it/', mp: 'Cappella Sansevero' }],
          ['duo', '⛪', 30, 'Duomo e Via San Gregorio Armeno', 'A rua dos presépios.', { an: 8, o: 2, mp: 'Duomo di Napoli' }],
          ['museu', '🏺', 90, 'Museu Arqueológico', 'O que foi tirado de Pompeia está aqui. Fecha às terças.', { an: 12, e: 20, ab: '09:00', fe: '19:30', ul: '18:30', fx: [2], opc: 1, mp: 'Museo Archeologico Nazionale di Napoli' }],
          ['gal', '☕', 40, 'Galleria Umberto e Piazza del Plebiscito', 'Café em pé no balcão: ~€ 1,50.', { an: 12, bolso: 3, o: 1, mp: 'Piazza del Plebiscito' }],
          '@alm'],
        volta: [['pe2', '🚶', 25, 'A pé ou de táxi até o navio', '', { ir: 1, mp: 'Stazione Marittima, Napoli' }]] }]
  },
  valletta: {
    nome: 'Valletta', pais: 'Malta', l: 'en', centro: 'Republic Street, Valletta', porto: 'Valletta Waterfront', zona: 'em Valletta',
    comer: [
      { id: 'cordina', t: 'rua', nome: 'Pastizzi e café', e: 3, m: 30, ini: '08:00', fim: '18:00', onde: 'Republic Street', x: 'Pastizzi de ricota ou ervilha, de € 0,50 a 1 na pastelaria e um pouco mais nos cafés.' },
      { id: 'suq', t: 'rua', nome: 'Is-Suq tal-Belt', e: 12, m: 45, ini: '09:00', fim: '22:00', onde: 'Merchants Street', x: 'Mercado vitoriano com praça de alimentação. De € 8 a 16.' },
      { id: 'nenu', t: 'mesa', nome: 'Nenu the Artisan Baker', e: 8, m: 65, ini: '11:45', fim: '14:30', fx: [1], onde: "St Dominic's Street, 143", x: 'Ftira, o pão maltês recheado, assado na hora. Um guia fala em € 12 a 18 com bebida.' }],
    progs: [
      { id: 'classico', i: '🎨', nome: 'Caravaggio, jardins e canhão', sub: 'o centro inteiro a pé', pad: 1, tr: 1, alm: { rua: 'cordina', mesa: 'nenu' }, levar: ['Ombros e joelhos cobertos na catedral', 'Sem salto fino: não deixam entrar'],
        passos: [
          ['elev', '🛗', 25, 'A pé até o elevador Barrakka', '500 m do navio. Sobe até o jardim por cerca de € 1; descer é de graça.', { ir: 1, mp: 'Upper Barrakka Lift' }],
          ['coc', '🎨', 75, 'Co-Catedral de São João', 'O maior quadro de Caravaggio. Segunda a sábado, 9h às 16h45, última entrada 16h. Façam de manhã.', { pf: [20, 'Co-Catedral de São João por fora', 'No nível econômico a entrada (€ 15) fica de fora. Se sobrar, vale cada euro.'], an: 8, e: 15, ab: '09:00', fe: '16:45', ul: '16:00', fx: [0], v: 1, u: 'https://www.stjohnscocathedral.com/visit/', mp: "St John's Co-Cathedral" }],
          ['can', '💥', 25, 'Salva de canhão nos Upper Barrakka Gardens', 'Ao meio-dia em ponto. De graça, do parapeito do jardim. Cheguem 10 min antes.', { an: 8, h: '11:50', v: 1, mp: 'Upper Barrakka Gardens' }],
          '@alm',
          ['pal', '🏰', 60, 'Palácio do Grão-Mestre', 'Salões e armaduras dos cavaleiros. € 12.', { an: 6, e: 12, ab: '09:00', fe: '17:00', opc: 1, v: 1, u: 'https://heritagemalta.mt/explore/the-grand-masters-palace/', mp: "Grandmaster's Palace Valletta" }],
          ['tres', '⛵', 75, 'Barco até as Três Cidades', 'Travessia de 10 min até Birgu e volta. Cerca de € 4 ida e volta: o bilhete inclui o elevador.', { bolso: 4, o: 1, v: 1, mp: 'Three Cities Ferry Valletta' }],
          ['rep', '🛍️', 30, 'Republic Street e varandas coloridas', '', { o: 2, mp: 'Republic Street, Valletta' }]],
        volta: [['desc', '🛗', 25, 'Elevador e caminhada até o navio', '', { ir: 1, mp: 'Valletta Waterfront' }]] },
      { id: 'mdina', i: '🏯', nome: 'Mdina, a cidade silenciosa', sub: 'muralhas no alto da ilha', tr: 6, alm: { rua: 'cordina', mesa: 'nenu' }, levar: ['Ombros e joelhos cobertos na catedral'],
        passos: [
          ['elev', '🛗', 25, 'A pé até o elevador Barrakka e o terminal de ônibus', '', { ir: 1, mp: 'Valletta Bus Terminus' }],
          ['bus', '🚌', 40, 'Ônibus até Mdina', 'Linhas 51, 52, 53 ou 56, cerca de € 2,50, no cartão.', { ir: 1, mp: 'Mdina, Malta' }],
          ['mdi', '🏯', 90, 'Mdina e o mirante', 'Sem carros, com a ilha inteira à vista. Bolo no Fontanella.', { mp: 'Mdina, Malta' }],
          ['bus2', '🚌', 40, 'Ônibus de volta a Valletta', '', { ir: 1, mp: 'Valletta Bus Terminus' }],
          '@alm',
          ['coc', '🎨', 65, 'Co-Catedral de São João', 'Última entrada 16h.', { an: 5, e: 15, ab: '09:00', fe: '16:45', ul: '16:00', fx: [0], v: 1, u: 'https://www.stjohnscocathedral.com/visit/', mp: "St John's Co-Cathedral" }]],
        volta: [['desc', '🛗', 25, 'Elevador e caminhada até o navio', '', { ir: 1, mp: 'Valletta Waterfront' }]] }]
  },
  barcelona: {
    nome: 'Barcelona', pais: 'Espanha', l: 'es', centro: 'Plaça de Catalunya, Barcelona', porto: 'Moll Adossat, Barcelona', zona: 'no centro de Barcelona',
    comer: [
      { id: 'menu', t: 'mesa', nome: 'Menu do dia num restaurante de bairro', e: 15, m: 70, ini: '13:00', fim: '16:00', onde: 'Eixample ou Gótico', x: 'Entrada, prato, sobremesa e bebida. Mais comum de segunda a sexta. Barcelona almoça depois das 13h.' },
      { id: 'boqueria', t: 'rua', nome: 'Mercado da Boqueria', e: 12, m: 50, ini: '08:00', fim: '20:30', fx: [0], onde: 'La Rambla, 91', x: 'Tapas no balcão, presunto e suco. Fecha aos domingos.' },
      { id: 'cem', t: 'rua', nome: '100 Montaditos', e: 9, m: 40, ini: '12:00', fim: '24:00', onde: 'várias lojas no centro', x: 'Sanduichinhos baratos: bom para matar a fome sem gastar.' },
      { id: 'portes', t: 'mesa', nome: '7 Portes, paella', e: 32, m: 90, ini: '13:00', fim: '24:00', onde: 'Passeig Isabel II, 14', x: 'De 1836, a paella mais tradicional da cidade. Reservem.' },
      { id: 'culleretes', t: 'mesa', nome: 'Can Culleretes', e: 26, m: 80, ini: '13:00', fim: '15:45', fx: [1], onde: "Carrer d'en Quintana, 5", x: 'De 1786, comida catalã. Costuma fechar domingo à noite e segunda.' }],
    livre: [
      { id: 'gaudi', i: '🏰', nome: 'Sagrada Família e Gaudí', sub: 'com hora marcada', pad: 1, tr: 5, alm: { rua: 'cem', mesa: 'menu' }, levar: ['Ingresso da Sagrada Família no celular', 'Ombros cobertos na basílica'],
        passos: [
          ['met', '🚇', 25, 'Metrô até a Sagrada Família', 'Linhas 2 e 5. O cartão T-casual tem 10 viagens, mas é de uma pessoa só.', { ir: 1, mp: 'Sagrada Família metro' }],
          ['sag', '🏰', 105, 'Sagrada Família', 'No domingo abre às 10h30. Comprem no site oficial, com hora marcada, umas 4 semanas antes.', { e: 26, ab: '10:30', fe: '18:00', ul: '17:15', v: 1, u: 'https://www.sagradafamilia.org/en/opening-hours', mp: 'Sagrada Família' }],
          '@alm',
          ['gra', '🏠', 50, 'Passeig de Gràcia: Casa Batlló e La Pedrera por fora', 'De graça da calçada.', { an: 15, o: 2, mp: 'Casa Batlló' }],
          ['got', '🏛️', 60, 'Bairro Gótico, catedral e Plaça Reial', '', { an: 15, o: 1, mp: 'Barri Gòtic, Barcelona' }],
          ['guell', '🦎', 90, 'Parque Güell', 'Zona paga com hora marcada, no alto da cidade.', { an: 20, e: 18, ab: '09:30', fe: '17:30', opc: 1, mp: 'Park Güell' }]],
        volta: [['met2', '🚇', 20, 'De volta ao hotel', '', { ir: 1 }]] },
      { id: 'praia', fim: 1, i: '🏖️', nome: 'Barceloneta e porto', sub: 'dia leve e barato', tr: 5, alm: { rua: 'cem', mesa: 'portes' },
        passos: [
          ['met', '🚇', 25, 'Metrô até Barceloneta', 'Linha 4.', { ir: 1, mp: 'Barceloneta metro' }],
          ['praia', '🏖️', 90, 'Praia da Barceloneta e calçadão', 'Cuidado com as bolsas na areia.', { mp: 'Platja de la Barceloneta' }],
          ['velho', '⛵', 45, 'Port Vell e Rambla de Mar', '', { an: 10, mp: 'Port Vell, Barcelona' }],
          '@alm',
          ['born', '🏛️', 60, 'El Born e Santa Maria del Mar', '', { an: 8, o: 1, mp: 'Santa Maria del Mar, Barcelona' }]],
        volta: [['met2', '🚇', 20, 'De volta ao hotel', '', { ir: 1 }]] },
      { id: 'montjuic', i: '🚠', nome: 'Montjuïc, a montanha do porto', sub: 'vista do navio e jardins', tr: 5, alm: { rua: 'cem', mesa: 'menu' },
        passos: [
          ['met', '🚇', 30, 'Metrô até Paral·lel e funicular', 'O funicular entra no mesmo bilhete.', { ir: 1, mp: 'Funicular de Montjuïc' }],
          ['tel', '🚠', 30, 'Teleférico até o castelo', 'Cerca de € 17 ida e volta. A pé são 30 min de subida.', { e: 17, ab: '10:00', fe: '18:00', mp: 'Telefèric de Montjuïc' }],
          ['cas', '🏯', 60, 'Castelo de Montjuïc', 'De cima dá para ver o terminal dos cruzeiros. Domingo à tarde costuma ser grátis.', { e: 12, ab: '10:00', fe: '18:00', mp: 'Castell de Montjuïc' }],
          '@alm',
          ['mnac', '🖼️', 60, 'Terraço do Museu Nacional e Plaça Espanya', '', { an: 20, o: 1, mp: "Museu Nacional d'Art de Catalunya" }]],
        volta: [['met2', '🚇', 25, 'De volta ao hotel', '', { ir: 1 }]] }]
  }
};
const NOME_PORTO = [['palma', /palma/i], ['palermo', /palermo/i], ['roma', /civitavecchia|roma/i], ['savona', /savona/i], ['marselha', /marselha|marseille/i], ['genova', /g[eê]nova/i], ['napoles', /n[aá]poles/i], ['valletta', /valletta|malta/i], ['barcelona', /barcelona/i]];

// frases de bolso: [português, original, como se fala]
const FRASES = {
  es: { nome: 'Espanhol', onde: 'Barcelona e Palma', l: [
    ['Bom dia', 'Buenos días', 'buênos días'], ['Uma mesa para {n}, por favor', 'Una mesa para {n}, por favor', 'uma mêssa para {n}'], ['O cardápio, por favor', 'La carta, por favor', 'la carta'], ['Tem menu do dia?', '¿Tienen menú del día?', 'tiênen menú del día'],
    ['A conta, por favor', 'La cuenta, por favor', 'la cuênta'], ['Quanto custa?', '¿Cuánto cuesta?', 'cuânto cuêsta'], ['Onde fica o banheiro?', '¿Dónde está el baño?', 'dônde está el bánho'], ['Para o porto de cruzeiros, por favor', 'Al puerto de cruceros, por favor', 'al puêrto de crucêros'],
    ['Este ônibus vai para o centro?', '¿Este autobús va al centro?', 'êste autobús bá al cêntro'], ['Água sem gás', 'Agua sin gas', 'água sin gás'], ['Preciso de um médico', 'Necesito un médico', 'necessíto un médico'], ['Obrigado / obrigada', 'Gracias', 'grácias']] },
  it: { nome: 'Italiano', onde: 'todos os portos da Itália', l: [
    ['Bom dia', 'Buongiorno', 'buondjôrno'], ['Uma mesa para {n}, por favor', 'Un tavolo per {n}, per favore', 'un távolo per {n}, per favôre'], ['O cardápio, por favor', 'Il menù, per favore', 'il menú'], ['Um pedaço deste, por favor', 'Un pezzo di questo, per favore', 'un pétso di cuêsto'],
    ['A conta, por favor', 'Il conto, per favore', 'il cônto'], ['Quanto custa?', 'Quanto costa?', 'cuânto cósta'], ['Onde fica o banheiro?', "Dov'è il bagno?", 'dovê il bânho'], ['Para o porto, por favor', 'Al porto, per favore', 'al pôrto'],
    ['Que horas sai o próximo trem?', 'A che ora parte il prossimo treno?', 'a quê óra párte il próssimo trêno'], ['Qual é a plataforma?', 'Quale binario?', 'cuále binário'], ['Uma água sem gás', "Un'acqua naturale", 'unácua naturále'], ['Preciso de um médico', 'Ho bisogno di un medico', 'ó bizônho di un médico'], ['Obrigado / obrigada', 'Grazie', 'grátsie']] },
  fr: { nome: 'Francês', onde: 'Marselha', l: [
    ['Bom dia', 'Bonjour', 'bonjúr'], ['Uma mesa para {n}, por favor', "Une table pour {n}, s'il vous plaît", 'ün tábl pur {n}, sil vu plé'], ['O cardápio, por favor', "La carte, s'il vous plaît", 'la cárt'], ['O prato do dia', 'Le plat du jour', 'le plá dü júr'],
    ['A conta, por favor', "L'addition, s'il vous plaît", 'ladissiôn'], ['Quanto custa?', "C'est combien ?", 'cé combiã'], ['Onde ficam os banheiros?', 'Où sont les toilettes ?', 'u son lê tualét'], ['Onde passa o ônibus para o porto de cruzeiros?', 'Où est le bus pour le port de croisière ?', 'u é le büs pur le pór de cruaziér'],
    ['Uma jarra de água (de graça)', "Une carafe d'eau", 'ün caráf dô'], ['Preciso de um médico', "J'ai besoin d'un médecin", 'jé bezuã dan medsã'], ['Obrigado / obrigada', 'Merci', 'mercí']] },
  en: { nome: 'Inglês', onde: 'Malta (muita gente também fala italiano)', l: [
    ['Bom dia', 'Good morning', 'gud mórnin'], ['Uma mesa para {n}, por favor', 'A table for {n}, please', 'a têibol for {n}, plis'], ['A conta, por favor', 'The bill, please', 'de bil, plis'], ['Quanto custa?', 'How much is it?', 'ráu mâtch is it'],
    ['Onde fica o banheiro?', 'Where is the toilet?', 'uér is de tóilet'], ['Para o porto de cruzeiros, por favor', 'To the cruise terminal, please', 'tu de cruz términal, plis'], ['Preciso de um médico', 'I need a doctor', 'ai nid a dóctor'], ['Obrigado / obrigada', 'Thank you', 'fénk iu']] }
};
const NUMERO = { es: ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho'], it: ['', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto'], fr: ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit'], en: ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'], pt: ['', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito'] };

const FONTES_GUIA = [
  ['Bufê e turnos do Costa Toscana', 'https://noicrocieristi.it/buffet-costa-crociere/'], ['Piscinas e shows do Costa Toscana', 'https://www.cruisecritic.com/cruise/costa/costa-toscana/activities'],
  ['Shows e festas do MSC Seashore', 'https://cruiseprism.com/msc-seashore-entertainment-schedule-theme-nights/'], ['Catedral de Palma', 'https://catedraldemallorca.org/en/visits/opening-hours/'], ['Mercat de l\'Olivar', 'https://www.mallorca.com/es/eventos/mercados/mercat-de-lolivar'],
  ['Civitavecchia a Roma', 'https://bluekeys.it/blog/civitavecchia-rome-transfer-fl5-train'], ['Coliseu', 'https://colosseo.it/en/opening-times-and-tickets/'], ['Panteão a € 7', 'https://www.finestresullarte.info/attualita/da-luglio-2026-biglietto-d-accesso-al-pantheon-costera-7-euro'],
  ['Aquário de Gênova', 'https://www.acquariodigenova.it/'], ['Porto de Marselha', 'https://www.marseille-tourisme.com/en/organize-your-stay/practical-information/access-to-marseille-cruise-port/'], ['Pompeia', 'https://pompeiisites.org/en/visiting-info/timetables-and-tickets/'],
  ['Cappella Sansevero', 'https://www.museosansevero.it/orari-e-tariffe/'], ['Co-Catedral de Valletta', 'https://www.stjohnscocathedral.com/visit/'], ['Sagrada Família', 'https://www.sagradafamilia.org/en/opening-hours'], ['Aerobús', 'https://aerobusbarcelona.es/en/rates/'], ['Porto de Barcelona', 'https://www.artvisitguide.com/barcelona-cruise-port-guide/']];
Object.assign(BORDO, BORDO_BR); Object.assign(PORTOS, PORTOS_BR);                     // guia da viagem pelo Brasil (brasil_dados.js)

// =====================================================================================================
// DIA A DIA, parte 2 de 3: o motor. Monta cada dia de trás para a frente e da frente para trás:
// chegada do navio -> hora de descer -> café -> acordar; passeio com horário de abertura e almoço;
// volta com folga antes do "todos a bordo"; piscina, jantar no turno, show e hora de dormir.
// Tudo em minutos desde a meia-noite. O que o usuário escolhe fica em G.dia[opção].
// =====================================================================================================
const hm = t => { const p = String(t).split(':'); return +p[0] * 60 + +(p[1] || 0); };
const rel = m => { const x = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(x / 60)).padStart(2, '0') + 'h' + String(x % 60).padStart(2, '0'); };
const hm2 = m => rel(m).replace('h', ':');
const cinco = m => Math.round(m / 5) * 5, acima5 = m => Math.ceil(m / 5) * 5;
const dura = m => m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : '');
const mapaURL = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);

// ---- o que foi escolhido
const diaCfg = op => (G.dia || {})[op.id] || {};
const diaG = (op, k, pad) => { const g = diaCfg(op).g || {}; return g[k] != null && g[k] !== '' ? g[k] : pad; };
const diaD = (op, iso) => (diaCfg(op).d || {})[iso] || {};
function gravaG(op, k, v) { const x = G.dia[op.id] = G.dia[op.id] || {}; x.g = x.g || {}; if (v == null) delete x.g[k]; else x.g[k] = v; salvarG(); }
function gravaD(op, iso, f) {
  const x = G.dia[op.id] = G.dia[op.id] || {}; x.d = x.d || {}; const c = x.d[iso] = x.d[iso] || {}; f(c);
  Object.keys(c).forEach(k => { const v = c[k]; if (v == null || (typeof v === 'object' && !Object.keys(v).length)) delete c[k]; });
  if (!Object.keys(c).length) delete x.d[iso]; salvarG();
}

// ---- os dias da viagem, com porto, horários e tipo
function horasPorto(h) {
  const x = String(h || '').replace(/\s+/g, ' '), p = r => { const m = x.match(r); return m ? +m[1] * 60 + +m[2] : null; };
  return { chega: p(/Chega (\d\d?)h(\d\d)/i), sai: p(/(?:Sai|Zarpa) (\d\d?)h(\d\d)/i), bordo: p(/bordo (\d\d?)h(\d\d)/i) };
}
const DIAS_OP = new WeakMap();                                                      // não muda durante o uso: calcula uma vez
function listaDias(op) {
  if (op.br) return listaBR(op);
  if (DIAS_OP.has(op)) return DIAS_OP.get(op);
  const ds = diasRoteiro(op), nums = ds.filter(d => typeof d.n === 'number'), fim = nums[nums.length - 1], temLivre = ds.some(d => d.n === '🏛️');
  const L = ds.map((d, i) => {
    const num = typeof d.n === 'number', mar = /MAR\b/i.test(d.porto) && /DIA/i.test(d.porto);
    const tipo = d.voo ? (i === 0 ? 'ida' : 'volta') : !num ? (d.n === '🏨' ? 'chegada' : 'livre') : d.n === 1 ? 'embarque' : d === fim ? 'desembarque' : mar ? 'mar' : 'porto';
    const pk = tipo === 'porto' ? (NOME_PORTO.find(x => x[1].test(acento(d.porto))) || [])[0] : tipo === 'mar' ? null : 'barcelona';
    return Object.assign({}, d, { tipo, pk, temLivre, sem: diaSem(d.iso), h: horasPorto(d.horario), mes: +d.iso.slice(5, 7), dow: new Date(d.iso + 'T12:00').getDay() });
  });
  DIAS_OP.set(op, L); return L;
}
const nomeDia = d => d.nome || ({ ida: 'Voo de ida', chegada: 'Chegada em Barcelona', livre: 'Barcelona', embarque: 'Embarque', mar: 'Dia no mar', desembarque: 'Desembarque', volta: 'Voo de volta' })[d.tipo] || (PORTOS[d.pk] || {}).nome || capit(d.porto);
const iconeDia = d => d.icone || ({ ida: '✈️', volta: '✈️', chegada: '🏨', livre: '🏛️', embarque: '🚢', mar: '🌊', desembarque: '🧳' })[d.tipo] || '⚓';
const fusoBR = d => (d.mes >= 4 && d.mes <= 10) ? 5 : 4;                              // horas a mais na Europa

// ---- programas de um porto (os do guia mais: excursão do navio e ficar a bordo)
const PROG_NAVIO = { id: 'navio', i: '🏊', nome: 'Ficar no navio', sub: 'piscina vazia e sem fila', tr: 0, passos: [], volta: [] };
const PROG_EXC = { id: 'excursao', i: '🚌', nome: 'Excursão do navio', sub: 'se atrasar, o navio espera', tr: 0, passos: [], volta: [] };
const PRECO_EXC = { roma: 95, napoles: 75 };
// por conta própria: só o caminho de ida, o almoço e a hora de voltar
function progSolto(p) {
  const b = p.progs.find(x => x.econ) || p.progs.find(x => x.pad), ida = []; for (const q of b.passos) { if (typeof q === 'string' || !(q[5] || {}).ir) break; ida.push(q); }
  return { id: 'solto', i: '🎒', nome: 'Por conta, sem roteiro', sub: 'só a hora de voltar', tr: b.tr, alm: b.alm, jantaTerra: b.jantaTerra, passos: ida.concat([['solto', '🎒', 120, 'Tempo de vocês', 'Andem sem plano. Os compromissos que vocês acrescentarem lá embaixo aparecem aqui no meio.', {}], '@alm']), volta: b.volta };
}
function programas(d) {
  if (d.br && d.tipo !== 'porto') return d.passeia ? PORTOS[d.pk].livre.filter(x => !(d.estrada && x.cheio)) : [];
  if (d.tipo === 'livre' || d.tipo === 'desembarque') return PORTOS.barcelona.livre;
  const p = PORTOS[d.pk]; if (d.tipo !== 'porto' || !p) return [];
  return p.progs.filter(x => !x.meses || x.meses.indexOf(d.mes) >= 0).concat([PROG_EXC, progSolto(p), PROG_NAVIO]);
}
// programa sugerido: no nível econômico, o que não depende de entrada; no último dia, outro lado de Barcelona
function padDe(d, st) {
  const l = programas(d); return (d.tipo === 'porto' && nivelTerra(st) === 'economico' && l.find(x => x.econ)) || ((d.br ? d.tipo === 'ida' : d.tipo === 'desembarque' && d.temLivre) && l.find(x => x.fim)) || l.find(x => x.pad) || l[0] || null;
}
function progDe(op, d, st) { const c = diaD(op, d.iso); return programas(d).find(x => x.id === c.prog) || padDe(d, st); }
const precoExc = (op, d) => { const c = diaD(op, d.iso); return c.exc != null ? c.exc : PRECO_EXC[d.pk] || PRECO_EXC_BR[d.pk] || 60; };

// ---- comida em terra
const nivelTerra = st => ((st || S).programa || 'completo');
function mesasDe(d, pr) {
  if (!pr) return []; if (pr.comer) return pr.comer;
  const marcas = pr.passos.filter(p => typeof p === 'string').map(p => p.split(':')[1]).filter(Boolean);
  return ((PORTOS[d.pk] || {}).comer || []).filter(r => (pr.z ? r.z === pr.z : !r.z || marcas.indexOf(r.z) >= 0));
}
const tipoAlm = (st, d) => (d && d.passeia) || nivelTerra(st) === 'completo' ? 'mesa' : 'rua';
function almocoPadrao(d, pr, st) { const l = mesasDe(d, pr), id = pr && pr.alm ? pr.alm[tipoAlm(st, d)] : null, x = l.find(r => r.id === id); return x && !fechaHoje(x, d) ? x : l.find(r => r.t === tipoAlm(st, d) && !fechaHoje(r, d)) || x || l[0] || null; }
const fechaHoje = (r, d) => !!(r.fx && r.fx.indexOf(d.dow) >= 0);
function almocoDe(op, d, pr, st) { const c = diaD(op, d.iso), l = mesasDe(d, pr); return l.find(r => r.id === c.alm) || almocoPadrao(d, pr, st); }

// ---- a bordo
const navioDe = op => op.br ? navioBR(op) : BORDO[op.navio];                          // no Brasil os preços do navio, em dólar, já vêm em reais com IOF
const frioDe = (op, d) => !op.br && (d.mes <= 4 || d.mes >= 11);
const docDescer = op => op.br ? 'Documento com foto, cartão da cabine, dinheiro trocado ou Pix, protetor solar e água.' : 'Documento com foto, cartão da cabine, cartão em euro e casaco.';
function cafeDe(op, d) { const nv = navioDe(op), c = diaD(op, d.iso), id = c.cafe || (d.tipo === 'desembarque' ? 'bufe' : diaG(op, 'cafe', 'bufe')); return nv.cafe.find(x => x.id === id) || nv.cafe[0]; }
function almBordo(op, d) { const nv = navioDe(op), c = diaD(op, d.iso); return nv.almoco.find(x => x.id === c.almb) || nv.almoco[0]; }
function jantaPadrao(op, d, st) { const pc = (navioDe(op).pacotes || {})[(st || S).jantares], id = pc && pc[d.n]; return navioDe(op).janta.find(x => x.id === id) || navioDe(op).janta[0]; }
// € por pessoa do jantar daquela noite dentro do pacote escolhido no simulador (o da MSC tem preço fechado: divide pelas noites)
function precoPacote(op, d, st) {
  const id = (st || S).jantares, pc = (navioDe(op).pacotes || {})[id]; if (!pc || !pc[d.n]) return 0;
  const jt = navioDe(op).rateio && ((op.escolhas || {}).jantares || []).find(j => j.id === id); return jt && jt.eur ? (op.br ? emReais(jt.eur) : jt.eur) / D.pessoas / +id : jantaPadrao(op, d, st).e || 0;
}
function jantaDe(op, d, st) { const c = diaD(op, d.iso); return navioDe(op).janta.find(x => x.id === c.jan) || jantaPadrao(op, d, st); }
function noiteDe(op, d) { const nv = navioDe(op), c = diaD(op, d.iso), id = c.noi || diaG(op, 'noi', 'show'); return nv.noite.find(x => x.id === id) || nv.noite[0]; }
const TARDES = [
  { id: 'piscina', i: '🏊', nome: 'Piscina e hidro' }, { id: 'descanso', i: '😴', nome: 'Descansar na cabine' },
  { id: 'spa', i: '💆', nome: 'Spa', e: 40 }, { id: 'jogos', i: '🎲', nome: 'Jogos, dança e música' }];
const tardesDe = op => op.br ? TARDES.map(x => x.e ? Object.assign({}, x, { e: Math.round(emReais(x.e)) }) : x) : TARDES;
const tardeDe = (op, d, k, pad) => { const l = tardesDe(op); return l.find(x => x.id === (diaD(op, d.iso)[k] || pad)) || l[0]; };
const horaTurno = op => { const nv = navioDe(op), t = nv.turnos.find(x => x.id === diaG(op, 'turno', '1')) || nv.turnos[0]; return hm(diaG(op, 'hj', t.h)); };
const ritmoLento = op => diaG(op, 'rit', 'completo') === 'tranquilo';

// ---- voos: horário de exemplo até a passagem ser comprada
function voo(op, L) {
  const v = diaCfg(op).voo || {}, ida = L.find(d => d.tipo === 'ida'), vol = L.find(d => d.tipo === 'volta') || L[L.length - 1], sai = hm(v.ida || '18:10'), volta = hm(v.volta || '13:10');
  const chega = v.chega ? hm(v.chega) : (sai + 630 + (ida ? fusoBR(ida) : 4) * 60) % 1440;
  return { sai, chega, volta, emCasa: ((volta + 660 - fusoBR(vol) * 60) % 1440 + 1440) % 1440, casa: +(v.casa || 90), exemplo: !v.ida && !v.volta };
}

// ---- manhã: de trás para a frente
function manha(op, L, i) {
  const d = L[i], c = diaD(op, d.iso), lento = ritmoLento(op), pr = progDe(op, d), aj = (c.aj || {}).acordar || 0;
  let r;
  if (op.br && MANHA_BR(op, d)) r = MANHA_BR(op, d); else
  if (d.tipo === 'porto' && pr && pr.id !== 'navio' && d.h.chega != null && d.h.chega < 660) {
    const cf = cafeDe(op, d), meta = d.h.chega + (lento ? 60 : 30), sobe = cf.id === 'cabine' ? 5 : 15;
    const ini = Math.max(hm(cf.ini), meta - sobe - cf.m), desce = Math.max(meta, ini + cf.m + sobe);
    r = { acordar: ini - (cf.id === 'cabine' ? 35 : lento ? 60 : 45), cafe: ini, desce, atraso: desce - meta };
  } else if (d.tipo === 'porto' || d.tipo === 'mar') { const cf = cafeDe(op, d), a = lento ? 510 : 480, ini = Math.min(a + 45, hm(cf.fim) - cf.m); r = { acordar: Math.min(a, ini - 30), cafe: ini }; }
  else if (d.tipo === 'embarque') r = { acordar: 510, cafe: 555 };
  else if (d.tipo === 'desembarque') r = { acordar: 390, cafe: 430 };
  else if (d.tipo === 'livre') r = { acordar: lento ? 540 : 510, cafe: lento ? 585 : 555 };
  else if (d.tipo === 'volta') { const p = voo(op, L).volta - 180; r = p > 960 ? { acordar: 510, cafe: 555 } : { acordar: p - 145, cafe: p - 105 }; }
  else r = { acordar: 480, cafe: 510 };
  r.acordar += aj; r.cafe += aj; if (r.desce != null) r.desce += aj; return r;
}

// ---- linha do tempo: cada passo empurra o seguinte
const TIRAVEIS = ['ult', 'leve', 'got', 'expl', 'sesta', 'tour', 'livre', 'cha', 'zarpa', 'calma', 'man'];
function linhaT(c, ini, R0) {
  const aj = c.aj || {}, tira = c.tira || {}, ln = { t: ini, p: [] };
  ln.add = (id, ic, t, m, x, o) => {
    if (tira[id] && TIRAVEIS.indexOf(id) >= 0) { R0.tirados.push({ id, i: ic, t, m }); return null; }
    o = o || {}; let a = ln.t + (o.an || 0); if (o.em != null) a = o.em;
    const mexe = o.mexe != null ? o.mexe : 'dur', dl = mexe ? aj[id] || 0 : 0; if (mexe === 'ini' && !o.pronto) a += dl;                 // pronto: a hora que veio já conta o ajuste
    const md = m ? Math.max(5, m + (mexe === 'dur' ? dl : 0)) : 0;
    const q = Object.assign({ id, i: ic, t, x: x || '', k: 'navio' }, o, { ini: a, fim: a + md, m: md, aj: dl, mexe });
    ln.p.push(q); ln.t = a + md; return q;
  };
  ln.marco = (id, ic, t, em, x, o) => { ln.p.push(Object.assign({ id, i: ic, t, x: x || '', k: 'marco', ini: em, fim: em, m: 0, mexe: '' }, o || {})); };
  return ln;
}

// ---- passeio em terra: encaixa almoço, horários de abertura e o limite de volta
function passeio(op, d, pr, ini, limite, st) {
  const c = diaD(op, d.iso), tira = c.tira || {}, mais = c.mais || {}, aj = c.aj || {}, econ = d.tipo === 'porto' && nivelTerra(st) === 'economico' && pr === padDe(d, st), fator = ritmoLento(op) ? 1.15 : 1;
  const alm = almocoDe(op, d, pr, st), out = { cortes: [], sug: [], tirados: [], fechados: [], av: [], alm };
  const marcas = pr.passos.filter(p => typeof p === 'string'), marca = alm && alm.z && marcas.indexOf('@alm:' + alm.z) >= 0 ? '@alm:' + alm.z : '@alm';
  const noite = !!pr.jantaTerra, minAlm = noite ? 1020 : 705, maxAlm = noite ? 1260 : 850;
  let itens = [];
  pr.passos.forEach(p => {
    if (typeof p === 'string') {
      if (p !== marca || !alm || d.estrada) return;                    // na viagem longa o almoço já foi na estrada
      const q = { id: 'alm', i: alm.t === 'rua' ? '🥙' : '🍽️', m: alm.m, t: (noite ? 'Jantar em terra: ' : 'Almoço: ') + alm.nome, x: alm.x, onde: alm.onde, k: 'comer', ab: alm.ini, fe: alm.fim, e: alm.e, esc: 'alm', mp: alm.nome + ', ' + alm.onde + ', ' + (PORTOS[d.pk].nome).split(' (')[0], v: alm.v, an: 8, com: 1 };
      if (fechaHoje(alm, d)) out.av.push(['atencao', alm.nome + ' costuma fechar neste dia da semana. Escolham outro no próprio passo do almoço.']);
      (tira.alm ? out.tirados : itens).push(q); return;
    }
    const o = p[5] || {}, q = Object.assign({ id: p[0], i: p[1], m: p[2], t: p[3], x: p[4], k: (p[5] || {}).ir ? 'ir' : 'ver' }, o);
    if (o.fx && o.fx.indexOf(d.dow) >= 0) { out.fechados.push(q); return; }
    const semEntrada = econ && o.e;                                    // nível econômico: a entrada paga vira opcional
    if (!o.opc && !semEntrada) { (tira[q.id] ? out.tirados : itens).push(q); return; }
    if (mais[q.id]) { itens.push(q); return; }
    out.sug.push(q);
    if (!o.opc && o.pf && !tira[q.id]) itens.push({ id: q.id, i: q.i, m: o.pf[0], t: o.pf[1], x: o.pf[2], k: 'ver', an: o.an, o: o.o, mp: o.mp, porFora: 1 });
  });
  // caminha pela lista e devolve os horários
  const corre = lst => {
    let t = ini; const p = [];
    lst.forEach((q, n) => {
      const an = n ? (q.an || 0) : 0, dl = aj[q.id] || 0; let a = acima5(t + an);
      const m = Math.max(10, cinco(q.m * (q.ir || q.com ? 1 : fator)) + dl), alvo = Math.max(q.ab ? hm(q.ab) : 0, q.h ? hm(q.h) : 0, q.com ? minAlm : 0);
      if (alvo > a) { if (alvo - a >= 20) p.push({ id: 'esp-' + q.id, i: '☕', t: q.com ? 'Volta por perto até a hora de comer' : q.h ? 'Pausa até a hora marcada' : 'Volta por perto até abrir', x: q.com ? 'Vitrines, fotos, um café. Se quiserem usar melhor este tempo, acrescentem um passeio logo abaixo.' : 'Café, foto ou uma vitrine: ' + q.t + (q.h ? ' começa às ' : ' abre às ') + rel(alvo) + '.', k: 'livre', ini: a, fim: alvo, m: alvo - a, mexe: '' }); a = alvo; }
      p.push(Object.assign({}, q, { ini: a, fim: a + m, m, anda: an, aj: dl, mexe: 'dur' })); t = a + m;
    });
    return { p, t };
  };
  // procura o melhor encaixe: que visitas opcionais entram, onde fica o almoço e se é preciso encurtar algo
  const PESO = { 1: 1, 2: 1.6, 3: 2.2, 4: 3.5 }, opc = itens.filter(q => q.o && !mais[q.id]).slice(0, 6);
  const nota = (lst, r, f, desl) => {
    let n = -Math.abs(desl) * .15 - (f < 1 ? .7 : 0); lst.forEach(q => { if (q.o) n += PESO[q.o]; });
    r.p.forEach(q => {
      if (/^esp-/.test(q.id)) n -= q.m * .025; if (q.h && q.ini > hm(q.h) + 10) n -= 3;
      if (q.ul && q.ini > hm(q.ul)) n -= 5; else if (q.fe && !q.com && q.fim > hm(q.fe)) n -= 1;
      if (q.com) { if (q.ini > maxAlm) n -= .5 + (q.ini - maxAlm) * .03; if (q.fim > hm(q.fe) + 10) n -= 3; }
    });
    return n;
  };
  let bom = null, curto = null;
  [1, .8].forEach(f => {
    for (let b = 0; b < 1 << opc.length; b++) {
      const base = itens.filter(q => { const k = opc.indexOf(q); return k < 0 || (b >> k & 1); }).map(q => f < 1 && !q.ir && !q.com ? Object.assign({}, q, { m: Math.max(15, cinco(q.m * f)) }) : q), k = base.findIndex(q => q.com);
      [0, -1, 1, -2, 2].forEach(sh => {
        if (sh && (k < 0 || k + sh < 0 || k + sh >= base.length || base.slice(Math.min(k, k + sh), Math.max(k, k + sh) + 1).some(q => q.ir))) return;
        const lst = base.slice(); if (sh) lst.splice(k + sh, 0, lst.splice(k, 1)[0]);
        const r = corre(lst), x = { lst, r, f, n: nota(lst, r, f, sh) };
        if (r.t <= limite && (!bom || x.n > bom.n + 1e-9)) bom = x; if (!curto || r.t < curto.r.t || (r.t === curto.r.t && x.n > curto.n)) curto = x;
      });
    }
  });
  const fim = bom || curto, r = fim.r, ficou = fim.lst.map(q => q.id);
  opc.forEach(q => { if (ficou.indexOf(q.id) < 0) out.cortes.push(q); });
  if (fim.f < 1) out.av.push(['normal', 'As visitas foram encurtadas um pouco para caber no horário do navio.']);
  if (r.t > limite) out.apertado = r.t - limite;
  // hora marcada que ficou para trás e visita que passa da última entrada
  r.p.forEach(q => {
    if (q.cedo && q.ini < hm(q.cedo[0])) out.av.push(['normal', q.cedo[1]]);
    if (q.h && q.ini > hm(q.h) + 10) out.av.push(['atencao', q.t + ' era às ' + rel(hm(q.h)) + ' e o roteiro só chega às ' + rel(q.ini) + '.']);
    if (q.ul && q.ini > hm(q.ul)) out.av.push(['atencao', q.t + ': última entrada às ' + rel(hm(q.ul)) + ', e o roteiro chega às ' + rel(q.ini) + '. Tirem alguma coisa antes ou acordem mais cedo.']);
    else if (q.fe && !q.com && q.fim > hm(q.fe)) out.av.push(['atencao', q.t + ' fecha às ' + rel(hm(q.fe)) + ': a visita fica curta.']);
    if (q.com && q.fim > hm(q.fe) + 10) out.av.push(['atencao', q.t.replace(/^.*?: /, '') + ' fecha às ' + rel(hm(q.fe)) + ' e vocês chegam às ' + rel(q.ini) + '.']);
  });
  out.p = r.p; out.t = r.t; return out;
}

// ---- noite a bordo
function noiteBordo(op, L, i, ln, R0, o) {
  o = o || {};
  const nv = navioDe(op), d = L[i], c = diaD(op, d.iso), aj = c.aj || {}, jan = jantaDe(op, d), nt = noiteDe(op, d), gala = d.tipo === 'mar', ultima = L[i + 1] && L[i + 1].tipo === 'desembarque', prep = gala ? 60 : 45;
  const amanha = L[i + 1] ? manha(op, L, i + 1).acordar : 480, sess = nv.sessoes.map(hm);
  let j = null;
  if (!o.jantou) {
    let q = jan, em;
    if (q.id === 'principal') {
      em = horaTurno(op);
      if (em < ln.t + 25) { q = nv.janta.find(x => x.id === 'bufe'); R0.av.push(['atencao', 'O turno das ' + rel(em) + ' começa antes de vocês voltarem: hoje o jantar passa para o bufê. Dá para pedir o outro turno no restaurante.']); }
    }
    if (q.id !== 'principal') em = Math.max(hm(q.ini), Math.min(Math.max(ln.t + prep, q.id === 'bufe' ? hm(q.ini) : 1170), hm(q.fim) - 30));
    j = { q, em: em + (aj.jantar || 0) };
    if (q.id !== 'principal' && ln.t + 20 > hm(q.fim)) R0.av.push(['atencao', q.nome + ' fecha às ' + rel(hm(q.fim)) + '.']);
  }
  let n = null; const livreDe = ln.t + (j ? prep : 30);
  if (nt.id !== 'cedo') {
    const fimJ = j ? j.em + j.q.m : ln.t;
    if (nt.id === 'show' || nt.id === 'arena' || nt.id === 'cabaret') {
      const pode = sess.filter(s => s >= fimJ + (j ? 5 : 30)), dep = j ? pode[0] : pode.filter(s => s <= 1275).pop() || pode[0], ant = j ? sess.filter(s => s >= livreDe && s + nt.m <= j.em - 5).pop() : null;
      if (dep != null) n = { q: nt, em: dep }; else if (ant != null) n = { q: nt, em: ant };
      else { n = { q: nv.noite.find(x => x.id === 'musica'), em: acima5(fimJ + 10) }; R0.av.push(['normal', 'O jantar bate com as sessões do show de hoje: no lugar, música ao vivo.']); }
    } else n = { q: nt, em: nt.late ? Math.max(hm(nt.h || '23:00'), fimJ + 10) : acima5(fimJ + 10) };
    n.em += aj.noite || 0;
  }
  const cedo = Math.min(j ? j.em : 9999, n ? n.em : 9999), arr = cedo < 9999 ? cedo - prep : 9999;
  // tarde a bordo: chá, saída do porto e a atividade escolhida
  const fixos = [], sai = d.h.sai, tirado = (id, ic, t) => (c.tira || {})[id] ? (R0.tirados.push({ id, i: ic, t }), true) : false;
  if (nv.chaDas && ln.t <= hm(nv.chaDas) + 10 && arr >= hm(nv.chaDas) + 30 && d.tipo !== 'embarque' && !tirado('cha', '🍰', 'Doce e chá no bufê')) fixos.push(['cha', '🍰', 'Doce e chá no bufê', hm(nv.chaDas), 25, nv.chaTxt || 'De graça, das 16h30 às 17h30 no deck 8. Depois o bufê fecha até o jantar.', { k: 'comer' }]);
  if (sai != null && sai >= ln.t && sai + 20 <= arr + 5 && !tirado('zarpa', '🌅', 'Ver o navio zarpar')) fixos.push(['zarpa', '🌅', 'Ver o navio zarpar, no deck mais alto', sai, 20, 'O navio sai às ' + rel(sai) + (d.escurece && d.escurece !== '—' ? '. Escurece às ' + d.escurece : '') + (op.br ? '. Venta bastante lá em cima.' : '. Levem casaco: venta.'), { k: 'navio' }]);
  const tarde = tardeDe(op, d, 'tar', o.tarde || 'piscina'), frio = frioDe(op, d), pc = nv.pisc[frio ? 'frio' : 'calor'];
  const poeTarde = ate => {
    const v = ate - ln.t; if (o.semTarde || v < 25) return;
    if (v < 45 || R0.temTarde) { if (v >= 25) ln.add('folga' + ln.p.length, '🛋️', 'Descanso na cabine ou no deck', v, '', { k: 'livre', mexe: '' }); return; }
    R0.temTarde = 1;
    const m = Math.min(v, 90), tx = tarde.id === 'piscina' ? [pc[0], pc[2], pc[1]] : tarde.id === 'spa' ? ['Spa', 'Reservem no ' + nv.app + '. Preço estimado: confirmem.'] : tarde.id === 'jogos' ? ['Jogos, aula de dança e música', 'A lista do dia fica no ' + nv.app + '.'] : ['Descanso na cabine', 'Pés para cima: amanhã tem mais.'];
    ln.add('tarde', tarde.i, tx[0], m, tx[1], { k: 'navio', esc: 'tar', e: tarde.e, onde: tx[2] }); if (ate - ln.t >= 25) ln.add('folga' + ln.p.length, '🛋️', 'Tempo livre a bordo', ate - ln.t, 'Bar, loja, foto ou cochilo.', { k: 'livre', mexe: '' });
  };
  fixos.sort((a, b) => a[3] - b[3]).forEach(f => { poeTarde(Math.max(ln.t, f[3])); ln.add(f[0], f[1], f[2], f[4], f[5], Object.assign({ em: Math.max(ln.t, f[3]) }, f[6])); });
  if (arr < 9999) {
    poeTarde(Math.max(ln.t, arr));
    ln.add('arrumar', gala ? '🤵' : '🚿', gala ? 'Banho e roupa de noite elegante' : 'Banho e troca de roupa', Math.max(20, Math.min(prep, cedo - Math.max(ln.t, arr))), gala ? 'Vestido ou camisa social. A noite de gala costuma cair no dia de mar.' : 'Roupa casual arrumada para o restaurante: sem chinelo nem roupa de banho.', { em: Math.max(ln.t, arr), mexe: '' });
  }
  const poeJ = () => { if (!j) return; const pb = j.q.id === jantaPadrao(op, d).id ? precoPacote(op, d) : 0; ln.add('jantar', j.q.i, 'Jantar: ' + j.q.nome, j.q.m, j.q.x, { em: Math.max(ln.t, j.em), onde: j.q.onde, k: 'comer', esc: 'jan', e: pb || j.q.e, pac: !!pb, mexe: 'ini', pronto: 1, v: j.q.v }); R0.jan = j.q; };
  const poeN = () => { if (!n) return; ln.add('noite', n.q.i, n.q.nome, n.q.m, n.q.x, { em: Math.max(ln.t, n.em), onde: n.q.onde, k: 'show', esc: 'noi', mexe: 'ini', pronto: 1, v: n.q.v, est: 1 }); R0.noi = n.q; };
  if (n && j && n.em < j.em) { poeN(); poeJ(); } else { poeJ(); poeN(); }
  if (!n) ln.p[ln.p.length - 1].escDepois = 'noi';
  if (ultima) ln.add('malas', '🧳', 'Malas etiquetadas do lado de fora da porta', 20, 'A tripulação recolhe de madrugada (o horário limite vem no aviso da cabine). Fiquem com documentos, remédios, pijama e a roupa de amanhã.', { k: 'navio' });
  const dorme = Math.max(acima5(ln.t + 20), nt.id === 'cedo' ? 1290 : 1320), sono = amanha + 1440 - dorme, px = L[i + 1];
  if (dorme - ln.t >= 40) ln.add('calma', '🌙', px && px.tipo === 'porto' ? 'Cabine: mochila de amanhã pronta' : 'Última volta pelo deck', dorme - ln.t, px && px.tipo === 'porto' ? (op.br ? 'Documento, protetor solar, repelente e garrafa de água. ' : 'Documento, cartão em euro, casaco e garrafa de água. ') + 'Confiram no ' + nv.app + ' a hora de descer em ' + nomeDia(px).split(' (')[0] + '.' : 'Ar fresco antes de dormir.', { k: 'livre', mexe: '' });
  ln.add('dormir', '😴', 'Dormir', 0, 'Amanhã o despertador toca às ' + rel(amanha) + ': dá ' + dura(cinco(sono)) + ' de sono.', { em: dorme, k: 'dormir', mexe: '' });
  R0.dorme = dorme; R0.sono = sono;
  if (sono < 400) R0.av.push(['normal', 'Noite curta: só ' + dura(cinco(sono)) + ' de sono. Troquem a noite de hoje por algo mais cedo.']);
}

// ---- passeio pela cidade em dia de Barcelona e jantar fora
const cidadeBase = op => PORTOS[op.br ? op.base : 'barcelona'];
function jantaTerra(op, d) { const c = diaD(op, d.iso), P0 = cidadeBase(op), l = P0.comer, id = (P0.padrao || {}).jantar || 'cem'; return l.find(x => x.id === c.jant) || l.find(x => x.id === id); }
function noiteTerra(op, L, i, ln, R0) {
  const d = L[i], q = jantaTerra(op, d), am = L[i + 1] ? manha(op, L, i + 1).acordar : 480, em = Math.max(1200, ln.t + 45);
  if (em - ln.t > 60) ln.add('descansoH', '🛏️', 'Descanso no hotel', em - ln.t - 20, '', { k: 'livre', mexe: '' });
  ln.add('jantar', q.t === 'rua' ? '🥙' : '🍽️', 'Jantar: ' + q.nome, q.m, q.x, { em, k: 'comer', esc: 'jant', e: q.e, onde: q.onde, mp: q.nome + ', ' + cidadeBase(op).nome, mexe: 'ini' });
  R0.jan = q; const dorme = acima5(Math.max(ln.t + 45, 1335)), sono = am + 1440 - dorme;
  ln.add('dormir', '😴', 'Dormir', 0, 'Amanhã o despertador toca às ' + rel(am) + '.', { em: dorme, k: 'dormir', mexe: '' }); R0.dorme = dorme; R0.sono = sono;
}

// ---- cada tipo de dia
const MONTA = {
  ida(op, L, i, ln, R0) {
    const v = voo(op, L), pa = v.sai - 180;
    ln.t = 480; ln.add('acordar', '⏰', 'Acordar', 0, 'Dia de voo: nada de correria.', { em: Math.min(480, pa - v.casa - 240) , k: 'dormir', mexe: 'ini' });
    ln.add('docs', '🛂', 'Conferir documentos e fechar as malas', 45, 'Passaporte, autorização de viagem (ETIAS), seguro, reservas do hotel e do cruzeiro, cartões e remédios na bagagem de mão.', { an: 45, k: 'navio' });
    ln.add('almc', '🍛', 'Almoço em casa', 60, 'Comida leve: o jantar é no avião.', { em: Math.min(Math.max(ln.t, 720), pa - v.casa - 75), k: 'comer', mexe: '' });
    ln.add('sair', '🚗', 'Sair de casa para o aeroporto', v.casa, 'O tempo de estrada é uma estimativa: mudem no quadro dos voos.', { em: pa - v.casa, k: 'ir', mexe: '' });
    ln.add('desp', '🧳', 'Check-in e despacho das malas', 45, 'Cheguem 3 horas antes. Confiram se a etiqueta diz BCN.', { em: pa, k: 'navio' });
    ln.add('raio', '🛂', 'Raio-X e controle de passaporte', 35, 'Garrafas de água só vazias. Aparelhos e casaco na bandeja.', { k: 'navio' });
    ln.add('port', '☕', 'Lanche perto do portão', Math.max(15, v.sai - 50 - ln.t), '', { k: 'comer', mexe: '' });
    ln.add('emb', '🎫', 'Embarque no avião', 50, '', { em: v.sai - 50, k: 'ir', mexe: '' });
    ln.marco('dec', '🛫', 'Decolagem', v.sai, 'Voo direto de cerca de 10h30.');
    ln.add('janta', '🍱', 'Jantar a bordo e um filme', 75, 'Acertem já o relógio para a hora de Barcelona (' + fusoBR(L[i]) + ' horas a mais).', { em: v.sai + 75, k: 'comer', mexe: '' });
    ln.add('dormir', '😴', 'Dormir no avião', 0, 'Máscara, tampão e casaco. Quanto antes dormirem, menos o fuso pesa.', { k: 'dormir', mexe: '' }); R0.dorme = ln.t;
  },
  chegada(op, L, i, ln, R0) {
    const v = voo(op, L), d = L[i];
    ln.add('acordar', '⏰', 'Café da manhã no avião', 30, 'Servido cerca de 1h30 antes do pouso.', { em: v.chega - 90, k: 'comer', mexe: '' });
    ln.marco('pouso', '🛬', 'Pouso em Barcelona', v.chega, 'Hora local.');
    ln.add('imi', '🛂', 'Imigração', 75, 'Na primeira entrada recolhem foto e digitais no sistema novo da Europa: a fila pode ir de 30 min a 2 horas. Tenham à mão a reserva do hotel, a do cruzeiro e o seguro.', { em: v.chega + 15, k: 'navio' });
    ln.add('mala', '🧳', 'Pegar as malas', 20, '', { k: 'navio' });
    ln.add('aero', '🚌', 'Aerobús até a Plaça de Catalunya', 45, 'Sai a cada poucos minutos em frente ao terminal, 25 a 35 min. € 7,45 a ida ou € 12,85 ida e volta. Para um grupo, comparem com táxi (~€ 40 o carro).', { k: 'ir', v: 1, mp: 'Aerobús Plaça de Catalunya' });
    ln.add('hotel', '🏨', 'Deixar as malas no hotel', 30, 'O quarto costuma liberar às 15h, mas guardam as malas antes.', { k: 'navio' });
    if (ln.t < 765) ln.add('leve', '🚶', 'Primeira volta: Rambla e Mercado da Boqueria', Math.min(90, 780 - ln.t), 'Sem hora marcada: é dia de fuso. Cuidado com bolso e bolsa na Rambla.', { k: 'ver', mp: 'La Rambla, Barcelona' });
    const alm = PORTOS.barcelona.comer.find(x => x.id === (diaD(op, d.iso).alm || 'menu')) || PORTOS.barcelona.comer[0]; R0.alm = alm;
    ln.add('alm', alm.t === 'rua' ? '🥙' : '🍽️', 'Almoço: ' + alm.nome, alm.m, alm.x, { em: Math.max(ln.t, 780), k: 'comer', esc: 'alm', e: alm.e, onde: alm.onde, mp: alm.nome + ', Barcelona' });
    ln.add('check', '🔑', 'Check-in e descanso', 100, 'Banho e cochilo de no máximo 1 hora: mais que isso atrapalha a noite.', { em: Math.max(ln.t, 900), k: 'livre' });
    ln.add('got', '🏛️', 'Passeio leve no Bairro Gótico', 90, 'Catedral, Plaça Reial e ruelas, tudo a pé.', { k: 'ver', mp: 'Barri Gòtic, Barcelona' });
    noiteTerra(op, L, i, ln, R0);
  },
  livre(op, L, i, ln, R0) {
    const d = L[i], m = manha(op, L, i);
    ln.add('acordar', '⏰', 'Acordar', 0, '', { em: m.acordar, k: 'dormir', mexe: 'ini', pronto: 1 });
    ln.add('cafe', '🥐', 'Café da manhã', 35, 'No hotel ou numa padaria perto: café com leite e croissant, cerca de € 5.', { em: m.cafe, k: 'comer', bolso: 5 });
    MONTA.cidade(op, L, i, ln, R0, ln.t + 10, 1110);
    if (d.dow === 0) R0.av.push(['normal', 'É domingo: muitas lojas fecham. Farmácia e mercado, só os de plantão.']);
    noiteTerra(op, L, i, ln, R0);
  },
  // passeio por Barcelona entre duas horas
  cidade(op, L, i, ln, R0, de, ate) {
    const d = L[i], pr = progDe(op, d), vm = pr.volta.reduce((a, p) => a + p[2], 0), t = passeio(op, d, pr, de, ate - vm); R0.pr = pr; juntaPasseio(R0, t); R0.alm = t.alm;
    ln.p.push(...t.p); ln.t = t.t; pr.volta.forEach(p => ln.add(p[0], p[1], p[3], p[2], p[4], Object.assign({ k: 'ir' }, p[5])));
  },
  embarque(op, L, i, ln, R0) {
    const d = L[i], nv = navioDe(op), m = manha(op, L, i), c = diaD(op, d.iso), cedo = c.emb === 'cedo', no = d.h.bordo || 1020;
    ln.add('acordar', '⏰', 'Acordar', 0, 'Dia de embarque não é dia de passeio.', { em: m.acordar, k: 'dormir', mexe: 'ini', pronto: 1 });
    ln.add('cafe', '🥐', 'Café da manhã', 40, 'No hotel ou na padaria.', { em: m.cafe, k: 'comer', bolso: 5 });
    if (!cedo) ln.add('ult', '🛒', 'Última volta e compras de farmácia', 60, 'Água, remédio para enjoo e o que tiver faltado. No navio tudo custa mais.', { k: 'ver', mp: 'supermercado perto, Barcelona' });
    ln.add('out', '🔑', 'Fechar as malas e sair do hotel', 45, 'Prendam as etiquetas do cruzeiro. Documentos, remédios e roupa de banho na bolsa de mão: a mala só chega à cabine no fim da tarde.', { k: 'navio' });
    ln.add('taxi', '🚕', 'Táxi até o porto', 30, nv.terminal + '. Do centro, uns € 15 a 25 por carro. Com malas, vale mais que o ônibus do porto (€ 3,50).', { em: Math.max(ln.t, cedo ? 660 : 735), esc: 'emb', k: 'ir', v: 1, mp: 'Moll Adossat, Barcelona' });
    ln.add('chk', '🛂', 'Entregar as malas, check-in e raio-X', 45, 'Passaporte e cartão de embarque na mão. A maioria embarca entre 12h e 16h.', { k: 'navio' });
    const ab = almBordo(op, d); ln.add('almb', ab.i, 'Primeiro almoço a bordo: ' + ab.nome, ab.m, 'Já está incluído.' + (ab.id === 'abufe' ? ' ' + ab.x : ''), { em: Math.max(ln.t, hm(ab.ini)), k: 'comer', esc: 'almb', e: ab.e, onde: ab.onde });
    ln.add('app', '📱', 'Reservas no ' + nv.app, 20, nv.reservar[1][1], { k: 'navio' });
    ln.add('cab', '🛏️', 'Conhecer a cabine', 25, 'Costuma liberar entre 13h30 e 15h. Vejam o cartão com o restaurante e o turno do jantar.', { em: Math.max(ln.t, 840), k: 'navio' });
    ln.add('tour', '🗺️', 'Volta de reconhecimento pelo navio', 60, 'Comecem pelo deck mais alto e desçam: piscinas, bufê, teatro, restaurante de vocês.', { k: 'navio' });
    ln.add('trein', '🦺', 'Treinamento de segurança', 30, 'Obrigatório para todos, antes de sair. A hora e o ponto de encontro estão no cartão da cabine.', { em: Math.max(ln.t, no - 40), k: 'navio', mexe: '' });
    ln.marco('limite', '🔔', 'Limite para estar a bordo', no, 'Depois disso o embarque fecha.');
    noiteBordo(op, L, i, ln, R0, { tarde: 'jogos' });
  },
  mar(op, L, i, ln, R0) {
    const d = L[i], nv = navioDe(op), m = manha(op, L, i), cf = cafeDe(op, d), man = tardeDe(op, d, 'man', 'piscina'), frio = frioDe(op, d), pc = nv.pisc[frio ? 'frio' : 'calor'];
    ln.add('acordar', '⏰', 'Acordar sem pressa', 0, 'Nenhum porto hoje.', { em: m.acordar, k: 'dormir', mexe: 'ini', pronto: 1 });
    ln.add('cafe', cf.i, 'Café da manhã: ' + cf.nome, cf.m + 10, cf.x, { em: m.cafe, k: 'comer', esc: 'cafe', e: cf.e, onde: cf.onde });
    ln.add('man', man.i, man.id === 'piscina' ? pc[0] : man.nome, 130, man.id === 'piscina' ? 'Desçam antes das 10h para pegar espreguiçadeira.' : 'Vejam a lista do dia no ' + nv.app + '.', { an: 15, k: 'navio', esc: 'man', e: man.e, onde: man.id === 'piscina' ? pc[1] : '' });
    const ab = almBordo(op, d); ln.add('almb', ab.i, 'Almoço: ' + ab.nome, ab.m, ab.x, { em: Math.max(ln.t + 10, hm(ab.ini), 750), k: 'comer', esc: 'almb', e: ab.e, onde: ab.onde });
    ln.add('sesta', '😴', 'Descanso depois do almoço', 50, 'Cabine, deck coberto ou biblioteca.', { an: 5, k: 'livre' });
    ln.add('expl', '🗺️', 'Explorar o navio', 60, nv.explorar ? 'Passem por ' + nv.explorar : op.navio === 'toscana' ? 'Passarela de vidro no alto, museu do design e o deck de caminhada do 8.' : 'Passarela de vidro, ponte e a promenade do deck 8, que dá a volta no navio.', { k: 'navio' });
    noiteBordo(op, L, i, ln, R0, { tarde: 'jogos' });
  },
  porto(op, L, i, ln, R0) {
    const d = L[i], P0 = PORTOS[d.pk], nv = navioDe(op), pr = progDe(op, d), m = manha(op, L, i), cf = cafeDe(op, d), lento = ritmoLento(op), h = d.h; R0.pr = pr;
    ln.marco('atraca', '⚓', (P0.tender ? 'O navio para em frente a ' : 'O navio atraca em ') + P0.nome.split(' (')[0].replace('Roma', 'Civitavecchia'), h.chega, P0.tender ? 'Aqui não há cais para o navio: a descida é de barquinho.' : '');
    ln.add('acordar', '⏰', 'Acordar', 0, pr.id !== 'navio' && h.chega < 660 ? (op.br ? 'Mochila pronta na véspera: documento, cartão da cabine, roupa de banho, protetor solar e água.' : 'Mochila pronta na véspera: documento, cartão da cabine, cartão em euro, água e casaco.') : 'Sem pressa.', { em: m.acordar, k: 'dormir', mexe: 'ini', pronto: 1 });
    ln.add('cafe', cf.i, 'Café da manhã: ' + cf.nome, cf.m, cf.x, { em: m.cafe, k: 'comer', esc: 'cafe', e: cf.e, onde: cf.onde, v: cf.v });
    const sexc = pr.id === 'excursao';
    if (pr.id === 'navio') {
      const man = tardeDe(op, d, 'man', 'piscina'), frio = frioDe(op, d), pc = nv.pisc[frio ? 'frio' : 'calor'], ab = almBordo(op, d);
      ln.add('man', man.i, man.id === 'piscina' ? pc[0] : man.nome, 130, 'Com quase todo mundo em terra, a piscina fica vazia.', { an: 20, k: 'navio', esc: 'man', e: man.e, onde: man.id === 'piscina' ? pc[1] : '' });
      ln.add('almb', ab.i, 'Almoço: ' + ab.nome, ab.m, ab.x, { em: Math.max(ln.t + 10, hm(ab.ini)), k: 'comer', esc: 'almb', e: ab.e, onde: ab.onde });
      ln.add('sesta', '😴', 'Descanso', 60, '', { k: 'livre' });
      ln.marco('limite', '🔔', 'Todos a bordo', h.bordo, ''); return noiteBordo(op, L, i, ln, R0, {});
    }
    let desce = m.desce;
    if (h.chega >= 660) {                                              // escala de tarde: manhã inteira no navio
      const man = tardeDe(op, d, 'man', 'piscina'), frio = frioDe(op, d), pc = nv.pisc[frio ? 'frio' : 'calor'], ab = almBordo(op, d);
      desce = h.chega + (lento ? 45 : 30); const alm0 = Math.max(hm(ab.ini), desce - ab.m - 20);
      ln.add('man', man.i, man.id === 'piscina' ? pc[0] : man.nome, Math.min(130, alm0 - ln.t - 35), 'Manhã no mar: aproveitem antes de descer.', { an: 20, k: 'navio', esc: 'man', e: man.e, onde: man.id === 'piscina' ? pc[1] : '' });
      ln.add('almb', ab.i, 'Almoço no navio: ' + ab.nome, ab.m, 'Comam antes de descer: hoje só se pisa em terra depois das ' + rel(h.chega) + '.', { em: alm0, k: 'comer', esc: 'almb', e: ab.e, onde: ab.onde });
      desce = Math.max(desce, ln.t + 15);
    } else if (m.atraso > 4) R0.av.push(['normal', 'Com o café escolhido vocês descem ' + m.atraso + ' min mais tarde.']);
    if (h.chega < 660 && desce - ln.t >= 10) ln.add('pega', '🎒', 'Pegar a mochila na cabine', desce - ln.t, docDescer(op), { k: 'navio', mexe: '' });
    const margem = (lento ? 60 : 40) + (P0.margem || 0);
    ln.add('descer', '🚶', sexc ? 'Ponto de encontro da excursão' : 'Descer do navio', sexc ? 20 : 10, sexc ? 'O local e a hora vêm no bilhete da excursão: quase sempre o teatro.' : P0.tender ? 'Vão ao salão indicado no aplicativo com a senha na mão. Passem o cartão da cabine na saída.' : 'Passem o cartão da cabine na saída. A liberação costuma levar uns 30 min depois de atracar.', { em: desce, k: 'ir', mexe: '' });
    R0.desce = desce;
    if (sexc) {
      const fim = h.bordo - 45, longe = d.pk === 'roma' ? 95 : P0.tender ? 60 : 40;
      ln.add('busi', P0.tender ? '🛥️' : '🚌', P0.tender ? 'Barquinho e transporte da excursão' : 'Ônibus da excursão', longe, 'Fiquem com o número do ônibus e o telefone do guia.', { k: 'ir', mexe: '' });
      ln.add('exc', '🧭', 'Passeio guiado e tempo livre', fim - longe - ln.t, op.br ? 'Perguntem se o almoço está incluído.' : 'Perguntem se o almoço está incluído e se o guia fala português ou espanhol.', { k: 'ver', e: precoExc(op, d), mexe: '', esc: 'exc' });
      ln.add('busv', P0.tender ? '🛥️' : '🚌', P0.tender ? 'Transporte e barquinho de volta' : 'Ônibus de volta ao navio', longe, 'Se a excursão atrasar, o navio espera: é isso que se paga na excursão.', { k: 'ir', mexe: '' }); R0.volta = ln.t;
    } else {
      const vm = pr.volta.reduce((a, p) => a + p[2], 0), lim = h.bordo - margem - vm, t = passeio(op, d, pr, ln.t, lim); juntaPasseio(R0, t); R0.alm = t.alm;
      ln.p.push(...t.p); ln.t = t.t;
      const folga = lim - ln.t, livre = pr.id === 'solto' ? folga : Math.min(folga, lento ? 25 : 60);
      if (folga >= 20) ln.add('livre', '🛍️', 'Tempo livre ' + (pr.z === 'sav' ? 'em Savona' : P0.zona), cinco(livre), 'Compras, café, foto. Se preferirem piscina, tirem este passo e voltem antes.', { k: 'livre' });
      pr.volta.forEach(p => ln.add(p[0], p[1], p[3], p[2], p[4], Object.assign({ k: 'ir' }, p[5])));
      R0.volta = ln.t;
    }
    R0.folga = h.bordo - ln.t;
    ln.add('abordo', '🛳️', 'De volta ao navio', 10, 'Raio-X na entrada. Água e doces podem entrar; bebida alcoólica fica guardada até o fim.', { k: 'navio', mexe: '' });
    ln.marco('limite', '🔔', 'Todos a bordo: hora limite', h.bordo, 'O navio sai às ' + rel(h.sai) + ' e não espera quem está por conta própria.');
    if (R0.folga < 25) R0.av.push(['caro', 'Risco de perder o navio: a volta deixa só ' + Math.max(0, R0.folga) + ' min de folga. Tirem um passeio ou diminuam o tempo de algum.']);
    if (P0.alerta && !sexc && pr.id !== 'civita') R0.av.push(['atencao', P0.alerta]);
    noiteBordo(op, L, i, ln, R0, { jantou: !!pr.jantaTerra && !(diaD(op, d.iso).tira || {}).alm });
  },
  desembarque(op, L, i, ln, R0) {
    const d = L[i], m = manha(op, L, i), cf = cafeDe(op, d), v = voo(op, L), hojeVoa = !L[i + 1];
    ln.marco('atraca', '⚓', 'O navio atraca em Barcelona', d.h.chega || 480, '');
    ln.add('acordar', '⏰', 'Acordar', 0, 'Última manhã. Confiram gavetas, cofre e tomadas.', { em: m.acordar, k: 'dormir', mexe: 'ini', pronto: 1 });
    ln.add('cafe', cf.i, 'Último café a bordo: ' + cf.nome, cf.m, cf.x, { em: Math.max(m.cafe, hm(cf.ini)), k: 'comer', esc: 'cafe', e: cf.e, onde: cf.onde });
    ln.add('lib', '🚪', 'Liberar a cabine', 20, 'Em geral até as 8h. Conferiram a conta no aplicativo? O acerto é automático no cartão cadastrado.', { em: Math.max(ln.t, 475), k: 'navio' });
    ln.add('cham', '🛋️', 'Esperar a chamada pela cor da etiqueta', 40, 'Desembarque entre 8h e 10h. Peçam uma etiqueta das primeiras se o voo for cedo.', { k: 'livre' });
    ln.add('malaP', '🧳', 'Descer e pegar as malas no terminal', 30, 'As malas ficam separadas por cor.', { k: 'navio' });
    if (hojeVoa) {
      const pa = v.volta - 180, folga = pa - (ln.t + 35);
      if (folga >= 210) {
        ln.add('guarda', '🧳', 'Táxi até o centro e guarda-volumes', 50, 'Há guarda-volumes perto da Plaça de Catalunya, de € 5 a 10 por mala.', { k: 'ir', mp: 'consigna equipajes Plaça de Catalunya Barcelona' });
        MONTA.cidade(op, L, i, ln, R0, ln.t, pa - 75);
        ln.add('pegam', '🧳', 'Pegar as malas e ir para o aeroporto', 75, 'Aerobús da Plaça de Catalunya: 25 a 35 min.', { em: Math.max(ln.t, pa - 75), k: 'ir' });
      } else ln.add('taxia', '🚕', 'Táxi do porto ao aeroporto', 35, 'Do Moll Adossat ao aeroporto, uns € 40 a 45 o carro.', { k: 'ir', mp: 'Aeroport de Barcelona' });
      if (folga < 0) R0.av.push(['caro', 'O voo das ' + rel(v.volta) + ' é cedo demais: o desembarque termina perto das ' + rel(ln.t) + ' e o ideal é chegar 3 horas antes.']);
      else if (folga < 60) R0.av.push(['atencao', (v.exemplo ? 'O voo de exemplo sai às ' : 'O voo sai às ') + rel(v.volta) + ': dá certo, mas com só ' + dura(Math.max(5, folga)) + ' de sobra sobre as 3 horas do aeroporto. Se puderem escolher, peguem um voo mais tarde.']);
      MONTA.voar(op, L, i, ln, R0);
    } else {
      ln.add('hotel', '🚕', 'Táxi até o hotel e deixar as malas', 45, 'O voo é só amanhã. O quarto costuma liberar às 15h.', { k: 'ir' });
      MONTA.cidade(op, L, i, ln, R0, ln.t, 1110); noiteTerra(op, L, i, ln, R0);
    }
  },
  volta(op, L, i, ln, R0) {
    const v = voo(op, L), m = manha(op, L, i), pa = v.volta - 180;
    ln.add('acordar', '⏰', 'Acordar', 0, 'Dia de voltar para casa.', { em: m.acordar, k: 'dormir', mexe: 'ini', pronto: 1 });
    ln.add('cafe', '🥐', 'Café da manhã', 35, 'No hotel ou na padaria.', { em: m.cafe, k: 'comer', bolso: 5 });
    if (pa > 960) MONTA.cidadeLeve(ln, pa); else ln.add('out', '🔑', 'Fechar as malas e sair do hotel', 20, 'Líquidos comprados vão na mala despachada.', { k: 'navio' });
    ln.add('aero', '🚌', 'Aerobús ou táxi até o aeroporto', 45, 'Aerobús da Plaça de Catalunya, € 7,45; táxi, ~€ 40 o carro.', { em: pa - 45, k: 'ir', v: 1, mp: 'Aerobús Plaça de Catalunya', mexe: '' });
    MONTA.voar(op, L, i, ln, R0);
  },
  cidadeLeve(ln, pa) { ln.add('out', '🔑', 'Sair do quarto e deixar as malas na recepção', 30, '', { k: 'navio' }); ln.add('compras', '🛍️', 'Última manhã: compras e almoço no centro', pa - 75 - ln.t, 'Fiquem perto do hotel.', { k: 'ver', mexe: '' }); },
  voar(op, L, i, ln, R0) {
    const v = voo(op, L);
    ln.add('desp', '🧳', 'Check-in, malas e devolução de imposto', 60, 'Compras acima de € 90 numa mesma loja podem ter imposto devolvido (guichê DIVA), antes de despachar.', { em: Math.max(ln.t, v.volta - 180), k: 'navio', mexe: '' });
    ln.add('raio', '🛂', 'Raio-X e passaporte', 40, 'Guardem o passaporte até o portão.', { k: 'navio', mexe: '' });
    const fim = v.volta - 50; if (fim - ln.t >= 20) ln.add('almav', '🥪', 'Comer algo antes do portão', fim - ln.t, 'Aeroporto é caro: uns € 12 por pessoa.', { k: 'comer', bolso: 12, mexe: '' });
    ln.add('emb', '🎫', 'Embarque no avião', 50, '', { em: fim, k: 'ir', mexe: '' });
    ln.marco('dec', '🛫', 'Decolagem para o Brasil', v.volta, 'Cerca de 11 horas de voo.');
    ln.marco('casa', '🏠', 'Chegada em São Paulo às ' + rel(v.emCasa) + ', hora de Brasília', v.volta + 1, v.emCasa < v.volta ? 'Já é o dia seguinte.' : 'No mesmo dia.'); R0.dorme = null;
  }
};
function juntaPasseio(R0, t) { ['cortes', 'sug', 'tirados', 'fechados'].forEach(k => { R0[k] = R0[k].concat(t[k]); }); t.av.forEach(a => R0.av.push(a)); if (t.apertado) R0.apertado = t.apertado; }

function montarDia(op, L, i) {
  const d = L[i], c = diaD(op, d.iso), R0 = { d, cortes: [], sug: [], tirados: [], fechados: [], av: [], alm: null, jan: null, noi: null, pr: null }, ln = linhaT(c, 480, R0);
  ((op.br && MONTA_BR[d.tipo]) || MONTA[d.tipo])(op, L, i, ln, R0);
  (c.meus || []).forEach((x, k) => {
    const a = hm(x.h), junto = ln.p.find(q => q.m && q.ini <= a && q.fim > a && q.k !== 'meu');
    ln.p.push({ id: 'meu' + k, i: '📌', t: x.t, x: junto ? 'Cai dentro de: ' + junto.t + '.' : 'Compromisso de vocês.', k: 'meu', ini: a, fim: a + (+x.m || 0), m: +x.m || 0, mexe: '', meu: k + 1 });
  });
  R0.p = ln.p.map((q, k) => ({ q, k })).sort((a, b) => a.q.ini - b.q.ini || (a.q.k === 'marco' ? -1 : 0) - (b.q.k === 'marco' ? -1 : 0) || a.k - b.k).map(x => x.q);
  const a = R0.p.find(q => q.id === 'acordar'); R0.acorda = a ? a.ini : null;
  if (R0.apertado && !R0.av.some(x => x[0] === 'caro')) R0.av.push(['atencao', 'O passeio passa ' + R0.apertado + ' min do ideal. Diminuam alguma visita.']);
  return R0;
}

// ---- quanto custa (por pessoa, em euro na Europa e em real no Brasil): o que está no orçamento e o que muda com as escolhas
function custoDia(op, L, i, st) {
  st = st || S; const d = L[i], c = diaD(op, d.iso), tira = c.tira || {}, mais = c.mais || {}, it = [], lv = nivelTerra(st), add = (n, e, b, o) => { if (e || b) it.push(Object.assign({ n, e, b }, o || {})); };
  const pr = progDe(op, d, st), ehPad = pr && pr === padDe(d, st);
  if (d.tipo === 'porto' && pr) {
    const rp = op.br ? null : (((D.roteiros || {})[op.navio] || {}).portos || []).find(p => (NOME_PORTO.find(x => x[1].test(p.porto)) || [])[0] === d.pk) || {};
    const pad = padDe(d, st) || pr, bT = rp ? +rp.transp || pad.tr || 0 : pad.tr || 0, bA = !rp ? (almocoPadrao(d, pad, st) || {}).e || 0 : lv === 'completo' ? +rp.sentado || 0 : +rp.barato || 0, bE = lv === 'economico' ? 0 : rp ? +rp.entradas || 0 : entradasBR(pad, d);
    const pagos = pr.passos.filter(p => typeof p !== 'string' && (p[5] || {}).e).map(p => ({ id: p[0], e: p[5].e, opc: p[5].opc, ab: !(p[5].fx && p[5].fx.indexOf(d.dow) >= 0) }));
    let ent = 0;
    if (ehPad) { ent = bE; pagos.forEach(p => { if (p.opc || lv === 'economico') { if (mais[p.id] && p.ab) ent += p.e; } else if (tira[p.id]) ent -= p.e; }); if (ent < .01) ent = 0; }
    else if (pr.id === 'excursao') ent = precoExc(op, d);
    else pagos.forEach(p => { if (p.ab && (p.opc ? mais[p.id] : !tira[p.id])) ent += p.e; });
    const alm = almocoDe(op, d, pr, st), ap = almocoPadrao(d, pr, st), semAlm = pr.id === 'navio' || tira.alm;
    add('Transporte', ehPad ? bT : pr.tr, bT); add(pr.id === 'excursao' ? 'Excursão do navio' : 'Entradas', ent, bE);
    add(pr.jantaTerra ? 'Pizza em terra' : 'Almoço em terra', semAlm ? 0 : pr.id === 'excursao' || !alm || (!op.br && ap && alm.id === ap.id) ? bA : alm.e, bA);
    if (pr.id === 'navio' || d.h.chega >= 660) add('Almoço a bordo', almBordo(op, d).e || 0, 0);
  }
  if (op.br && d.passeia && pr) {
    const cp = Object.assign({}, st, { programa: 'completo' }), pad = padDe(d, st), me = (almocoPadrao(d, pad, cp) || {}).e || 0, P0 = PORTOS[d.pk], ce = (P0.comer.find(x => x.id === P0.padrao.jantar) || {}).e || 0;
    const soma = p => p.tr + p.passos.filter(x => typeof x !== 'string' && (x[5] || {}).e && !(x[5].fx && x[5].fx.indexOf(d.dow) >= 0)).reduce((a, x) => a + ((x[5].opc ? mais[x[0]] : !tira[x[0]]) ? x[5].e : 0), 0);
    add('Almoço', tira.alm ? 0 : (almocoDe(op, d, pr, cp) || {}).e || 0, me); add('Jantar', jantaTerra(op, d).e, ce); add('Passeios e transporte', soma(pr), pad.tr + entradasBR(pad, d));
  }
  if (op.br && d.tipo === 'desembarque' && op.custos.comida.volta) add('Almoço na volta', op.custos.comida.volta, op.custos.comida.volta);
  if (!op.br && (d.tipo === 'chegada' || d.tipo === 'livre' || (d.tipo === 'desembarque' && (L[i + 1] || pr && voo(op, L).volta >= 1020)))) {
    const B = PORTOS.barcelona.comer, me = B.find(x => x.id === 'menu').e, ce = B.find(x => x.id === 'cem').e;
    const al = d.tipo === 'chegada' ? B.find(x => x.id === (c.alm || 'menu')) : almocoDe(op, d, pr, Object.assign({}, st, { programa: 'completo' }));
    add('Almoço', tira.alm ? 0 : (al || {}).e || me, me); if (d.tipo !== 'desembarque' || L[i + 1]) add('Jantar', jantaTerra(op, d).e, ce);
    if (d.tipo !== 'chegada' && pr) {
      const pad = padDe(d, st), soma = p => p.tr + p.passos.filter(x => typeof x !== 'string' && (x[5] || {}).e).reduce((a, x) => a + ((x[5].opc ? mais[x[0]] : !tira[x[0]]) ? x[5].e : 0), 0);
      add('Entradas e metrô', soma(pr), pad.tr + pad.passos.filter(x => typeof x !== 'string' && (x[5] || {}).e && !x[5].opc).reduce((a, x) => a + x[5].e, 0));
    }
  }
  if (d.tipo === 'mar' || d.tipo === 'embarque') add('Almoço a bordo', almBordo(op, d).e || 0, 0);
  if (['porto', 'mar', 'desembarque'].indexOf(d.tipo) >= 0) add('Café na cabine', cafeDe(op, d).e || 0, 0);
  if (['porto', 'mar', 'embarque'].indexOf(d.tipo) >= 0) {
    if (!(d.tipo === 'porto' && pr && pr.jantaTerra && !tira.alm)) { const q = jantaDe(op, d, st), pb = precoPacote(op, d, st); add('Jantar a bordo', q.id === jantaPadrao(op, d, st).id ? pb || q.e || 0 : q.e || 0, pb); }
    const usaMan = d.tipo === 'mar' || (d.tipo === 'porto' && (pr.id === 'navio' || d.h.chega >= 660));
    const spa = (k, id) => { const e = tardeDe(op, d, k, 'piscina').e || 0; return e && montarDia(op, L, i).p.some(q => q.id === id) ? e : 0; };   // só conta se coube no dia
    add('Spa', spa('tar', 'tarde') + (usaMan ? spa('man', 'man') : 0), 0);
  }
  const s = (k) => it.reduce((a, x) => a + (x[k] || 0), 0); return { it, e: s('e'), b: s('b'), dif: s('e') - s('b') };
}
function difRoteiro(op, st) { const L = listaDias(op); return L.reduce((a, d, i) => a + custoDia(op, L, i, st).dif, 0); }

// =====================================================================================================
// DIA A DIA, parte 3 de 3: as telas "Dia a dia", "A bordo" e "Em terra".
// =====================================================================================================
const SELDIA = {};                                                                   // dia aberto em cada opção (só na memória)
let TROCA = '', HORA_COMIDA = null, PORTO_SEL = '';
const eu = v => (ehBR() ? 'R$ ' : '€ ') + num(v, Math.abs(v % 1) > .004 ? 2 : 0), euDif = v => (v < 0 ? '− ' : '+ ') + eu(Math.abs(v));
const eurR = () => ehBR() ? 1 : calculaTaxa(forma(S.forma));                             // real por euro, com IOF e spread; no Brasil o guia já está em reais
const grupoN = () => nDe(S), icGasto = () => moe().i;
const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const numDia = d => typeof d.n === 'number' ? 'Dia ' + d.n + ' do cruzeiro' : { ida: 'Dia da ida', volta: 'Dia da volta' }[d.tipo] || (d.br ? PORTOS[d.pk].nome : 'Barcelona');
const botIr = (aba, t) => '<button type="button" class="btn sec peq" data-ir="' + aba + '">' + t + '</button>';
const linkFora = (u, t) => '<a class="mb" href="' + esc(u) + '" target="_blank" rel="noopener">' + t + '</a>';
const fechaEm = fx => (fx || []).length ? 'fecha ' + fx.map(x => x === 0 || x === 6 ? 'no ' + SEMANA[x] : 'na ' + SEMANA[x]).join(' e ') : '';

function semNavio(el, aba, op) { el.innerHTML = blocoOpcoes(aba) + '<p class="vazio">Ainda não há guia para este navio.</p>'; ligarOpcoes(el); }
function diaAberto(op, L) {
  let i = L.findIndex(d => d.iso === SELDIA[op.id]);
  if (i < 0) { i = L.findIndex(d => d.iso === hojeISO); if (i < 0) i = Math.max(0, L.findIndex(d => d.tipo === 'porto')); SELDIA[op.id] = L[i].iso; }
  return i;
}
// aplica uma escolha; se ela muda o custo, o orçamento passa a somar o roteiro
function mudaRot(op, f) {
  const antes = difRoteiro(op, S); f(); const dif = difRoteiro(op, S);
  if (Math.abs(dif - antes) > .004 && S.roteiro !== 'sim' && !S.roteiroFixo) S.roteiro = 'sim';
  salvar(); renderTudo();
}
function abreDia(op, iso) { SELDIA[op.id] = iso; TROCA = ''; mostrarAba('dias'); if (pendente.dias === false) renderAba('dias'); irAte('diaC'); }

// ---------------------------------------------------------------- o que dá para trocar em cada passo
function escolhas(op, L, i, k) {
  const d = L[i], nv = navioDe(op), c = diaD(op, d.iso), B = cidadeBase(op).comer.filter(x => !op.br || hm(x.fim) >= 1260), faixa = x => x.ini ? rel(hm(x.ini)) + ' às ' + rel(hm(x.fim)) : '';
  const l = (arr, at, pad) => arr.map(x => ({ id: x.id, i: x.t ? (x.t === 'rua' ? '🥙' : '🍽️') : x.i, nome: x.nome, e: x.e || 0, sub: [x.t ? (x.t === 'rua' ? 'rápido e barato' : 'sentado à mesa') : '', x.onde, faixa(x)].filter(Boolean).join(' · '), x: x.x, ativo: x.id === at, fechado: fechaHoje(x, d), pad: x.id === pad }));
  const pr = progDe(op, d), q = {
    cafe: () => l(nv.cafe, cafeDe(op, d).id, d.tipo === 'desembarque' ? 'bufe' : diaG(op, 'cafe', 'bufe')).filter(x => d.tipo !== 'desembarque' || x.id !== 'cabine'),
    almb: () => l(nv.almoco, almBordo(op, d).id, nv.almoco[0].id), jan: () => l(nv.janta, jantaDe(op, d).id, jantaPadrao(op, d).id).map(x => x.id === 'principal' ? Object.assign(x, { sub: x.sub + ' · ' + rel(horaTurno(op)) }) : x.pad ? Object.assign(x, { e: precoPacote(op, d) || x.e }) : x),
    noi: () => l(nv.noite, noiteDe(op, d).id, diaG(op, 'noi', 'show')), jant: () => l(B, jantaTerra(op, d).id, (cidadeBase(op).padrao || {}).jantar || 'cem'),
    alm: () => d.tipo === 'chegada' ? l(B, c.alm || 'menu', 'menu') : l(mesasDe(d, pr), (almocoDe(op, d, pr) || {}).id, (almocoPadrao(d, pr) || {}).id),
    tar: () => tardesDe(op).map(x => ({ id: x.id, i: x.i, nome: x.nome, e: x.e || 0, sub: '', ativo: tardeDe(op, d, 'tar', d.tipo === 'mar' || d.tipo === 'embarque' ? 'jogos' : 'piscina').id === x.id, pad: x.id === (d.tipo === 'mar' || d.tipo === 'embarque' ? 'jogos' : 'piscina') })),
    man: () => tardesDe(op).map(x => ({ id: x.id, i: x.i, nome: x.nome, e: x.e || 0, sub: '', ativo: tardeDe(op, d, 'man', 'piscina').id === x.id, pad: x.id === 'piscina' })),
    emb: () => [{ id: 'normal', i: '🚕', nome: op.br ? 'Embarcar perto das 12h30' : 'Embarcar perto das 12h45', e: 0, sub: 'manhã livre para a última volta', ativo: c.emb !== 'cedo', pad: 1 }, { id: 'cedo', i: '🏃', nome: op.br ? 'Embarcar assim que o terminal abre' : 'Embarcar cedo, às 11h30', e: 0, sub: 'mais tempo de navio e almoço a bordo com calma', ativo: c.emb === 'cedo' }]
  }[k]; return q ? q() : [];
}
function blocoTroca(op, L, i, k) {
  if (k === 'exc') return '<div class="troca"><label class="nota">Preço da excursão por pessoa, em ' + (op.br ? 'real' : 'euro') + ' (vejam no aplicativo da companhia): <input type="number" min="0" step="5" data-exc="1" value="' + precoExc(op, L[i]) + '"></label></div>';
  const l = escolhas(op, L, i, k), at = l.find(x => x.ativo) || l[0] || { e: 0 };
  return '<div class="troca">' + l.map(x => { const df = x.e - at.e; return '<button type="button" class="tb' + (x.ativo ? ' ativo' : '') + (x.fechado ? ' fechado' : '') + '" data-poe="' + k + '|' + esc(x.id) + '|' + (x.pad ? 1 : 0) + '"><b>' + x.i + ' ' + esc(x.nome) + '</b>' + (x.sub ? '<small>' + esc(x.sub) + '</small>' : '') +
    '<span class="' + (x.ativo ? '' : df < 0 ? 'desce' : df > 0 ? 'sobe' : '') + '">' + (x.ativo ? '✓ escolhido' : x.fechado ? 'fechado neste dia' : df ? euDif(df) + ' por pessoa' : x.e ? eu(x.e) + ' por pessoa' : 'sem custo a mais') + '</span></button>'; }).join('') + '</div>';
}

// ---------------------------------------------------------------- linha do tempo
function passoHTML(op, L, i, R0, q, agM) {
  const d = L[i], curto = !!G.dia.curto && TROCA !== q.esc;
  if (q.k === 'marco') return '<li class="pm' + (q.id === 'limite' ? ' alerta' : '') + '"><b>' + rel(q.ini) + '</b><span>' + q.i + ' ' + esc(q.t) + (q.x ? ' <small>' + esc(q.x) + '</small>' : '') + '</span></li>';
  const ag = agM != null && agM >= q.ini && agM < Math.max(q.fim, q.ini + 10), tg = [];
  if (q.onde) tg.push('📍 ' + q.onde); if (q.e) tg.push(icGasto() + ' ' + eu(q.e) + ' por pessoa' + (q.pac ? ', no pacote de jantares' : '')); if (q.bolso) tg.push('👛 ~' + eu(q.bolso) + ' do dinheiro livre');
  if (q.ab && q.fe) tg.push('🕘 ' + rel(hm(q.ab)) + ' às ' + rel(hm(q.fe)) + (q.ul ? ', última entrada ' + rel(hm(q.ul)) : ''));
  if (q.k === 'show') tg.push('📱 confirmem a hora no programa do dia');
  const bt = [];
  if (q.esc) bt.push('<button type="button" class="mb forte" data-troca="' + q.esc + '" aria-expanded="' + (TROCA === q.esc) + '">🔁 ' + (q.esc === 'exc' ? 'Preço' : 'Trocar') + '</button>');
  if (q.mp) bt.push(linkFora(mapaURL(q.mp), '🗺️ Mapa')); if (q.u) bt.push(linkFora(q.u, '🎫 Site oficial'));
  if (q.mexe) bt.push('<span class="aj' + (q.aj ? ' on' : '') + '"><button type="button" data-aj="' + esc(q.id) + '|-15">' + (q.mexe === 'ini' ? '‹ 15 min antes' : '− 15 min') + '</button><button type="button" data-aj="' + esc(q.id) + '|15">' + (q.mexe === 'ini' ? '15 min depois ›' : '+ 15 min') + '</button></span>');
  if (q.k === 'meu') bt.push('<button type="button" class="mb" data-apaga="' + q.meu + '">✕ Apagar</button>');
  else if ((q.k === 'ver' && q.id !== 'exc' && (R0.pr || TIRAVEIS.indexOf(q.id) >= 0) && q.id !== 'compras') || TIRAVEIS.indexOf(q.id) >= 0 || q.id === 'alm' && d.tipo !== 'chegada') bt.push('<button type="button" class="mb" data-tira="' + esc(q.id) + '">✕ Tirar</button>');
  return (q.anda ? '<li class="anda">🚶 ' + q.anda + ' min a pé</li>' : '') + '<li class="ps k-' + q.k + (ag ? ' agora' : '') + '"><div class="ph"><b>' + rel(q.ini) + '</b>' + (q.m ? '<small>' + dura(q.m) + '</small>' : '') + '</div><div class="pi" aria-hidden="true">' + q.i + '</div><div class="pt">' + (ag ? '<span class="agr">AGORA</span>' : '') + '<h4>' + esc(q.t) + (q.v ? ' <span class="cf" title="Conferido na internet em dezembro de 2026">✔ conferido</span>' : '') + '</h4>' + (curto ? (q.onde ? '<small class="nota">📍 ' + esc(q.onde) + '</small>' : '') + '</div></li>' : (q.x ? '<p>' + esc(q.x) + '</p>' : '') +
    (tg.length ? '<div class="tags">' + tg.map(t => '<span>' + esc(t) + '</span>').join('') + '</div>' : '') + (bt.length ? '<div class="pa">' + bt.join('') + '</div>' : '') + (q.esc && TROCA === q.esc ? blocoTroca(op, L, i, q.esc) : '') + '</div></li>');
}
const minAgora = d => { if (d.iso !== hojeISO) return null; const r = new Date(); return r.getHours() * 60 + r.getMinutes(); };
const corFolga = f => f >= 40 ? 'bom' : f >= 25 ? 'normal' : 'caro';

function cartaoDia(op, L, i, R0, cst) {
  const d = L[i], c = diaD(op, d.iso), P0 = PORTOS[d.pk], agM = minAgora(d), tg = [], mud = (diaCfg(op).d || {})[d.iso];
  if (d.tipo === 'porto' || d.tipo === 'embarque') { if (d.h.chega != null) tg.push('⚓ chega ' + rel(d.h.chega)); if (d.h.sai != null) tg.push('🚢 sai ' + rel(d.h.sai)); if (d.h.bordo != null) tg.push('🔔 todos a bordo ' + rel(d.h.bordo)); }
  if (d.temp && d.temp !== '—') tg.push('🌡️ ' + d.temp); if (d.escurece && d.escurece !== '—') tg.push('🌙 escurece ' + d.escurece);
  const jan = R0.p.find(q => q.id === 'jantar') || R0.p.find(q => /^Jantar em terra/.test(q.t)), kp = [];
  if (R0.acorda != null) kp.push(['⏰ Acordar', rel(R0.acorda)]); if (R0.desce != null) kp.push(['🚶 Descer', rel(R0.desce)]);
  if (R0.volta != null) kp.push(['🛳️ De volta', rel(R0.volta), R0.folga != null ? [corFolga(R0.folga), dura(Math.max(0, R0.folga)) + ' de folga'] : null]); if (jan) kp.push(['🍽️ Jantar', rel(jan.ini)]); if (R0.dorme != null && (d.tipo !== 'ida' || d.passeia)) kp.push(['😴 Dormir', rel(R0.dorme)]);
  if (cst.e || cst.b) kp.push([icGasto() + ' Por pessoa', eu(cst.e), Math.abs(cst.dif) > .004 ? [cst.dif < 0 ? 'bom' : 'normal', euDif(cst.dif) + ' sobre o previsto'] : ['neutro', 'dentro do previsto']]);
  let s = '<div class="card mt diaC d-' + d.tipo + '" id="diaC"><div class="diaT"><button type="button" class="seta" data-passa="-1"' + (i ? '' : ' disabled') + ' aria-label="Dia anterior">‹</button><div><small>' + numDia(d) + ' · ' + SEMANA[d.dow] + ', ' + dt(d.iso) + '</small><h2>' + iconeDia(d) + ' ' + esc(nomeDia(d)) + '</h2>' + (tg.length ? '<div class="tags">' + tg.map(t => '<span>' + esc(t) + '</span>').join('') + '</div>' : '') + '</div><button type="button" class="seta" data-passa="1"' + (i < L.length - 1 ? '' : ' disabled') + ' aria-label="Próximo dia">›</button></div>';
  s += '<div class="kpis kd">' + kp.map(k => '<div class="kpi"><small>' + k[0] + '</small><b>' + k[1] + '</b>' + (k[2] ? '<span class="pill peq ' + k[2][0] + '">' + esc(k[2][1]) + '</span>' : '') + '</div>').join('') + '</div>';
  if (agM != null) { const pr = R0.p.find(q => q.ini > agM && q.k !== 'marco'); if (pr) s += '<div class="aviso">⏱️ <b>A seguir, às ' + rel(pr.ini) + ':</b> ' + esc(pr.t) + ' (em ' + dura(pr.ini - agM) + ')</div>'; }
  s += R0.av.map(a => '<div class="av av-' + a[0] + '">' + ({ caro: '⛔', atencao: '⚠️', normal: 'ℹ️' })[a[0]] + ' ' + esc(a[1]) + '</div>').join('');
  // o que fazer no porto
  const pgs = d.tipo === 'livre' || d.passeia || (R0.pr && d.tipo === 'desembarque') || d.tipo === 'porto' ? programas(d) : [];
  if (pgs.length) {
    const at = progDe(op, d), pad = padDe(d, S), pago = p => p.id === 'excursao' ? precoExc(op, d) : p.passos.reduce((a, x) => a + (typeof x !== 'string' && (x[5] || {}).e && !x[5].opc ? x[5].e : 0), p.tr || 0);
    s += '<h3 class="mt">O que fazer ' + (d.tipo === 'porto' ? 'neste porto' : 'neste dia') + '</h3><div class="progs">' + pgs.map(p => { const v = pago(p); return '<button type="button" class="prog' + (p.id === at.id ? ' ativo' : '') + '" data-prog="' + p.id + '|' + (p === pad ? 1 : 0) + '"><i>' + p.i + '</i><span><b>' + esc(p.nome) + '</b><small>' + esc(p.sub) + '</small><em>' + (p === pad ? '★ sugestão · ' : '') + (p.id === 'excursao' ? eu(v) + ', preço estimado' : v ? eu(v) + ' de transporte e entradas' : 'de graça') + '</em></span></button>'; }).join('') + '</div>';
    if (at.levar) s += '<div class="cuidar">🎒 <b>Levem:</b> ' + esc(at.levar.join(' · ')) + '</div>';
  }
  const ch = (l, dado, tx) => l.map(q => '<button type="button" data-' + dado + '="' + esc(q.id) + '">' + tx + ' ' + q.i + ' ' + esc(q.t) + (q.m ? ' · ' + dura(q.m) : '') + (q.e ? ' · ' + eu(q.e) : '') + '</button>').join('');
  s += '<div class="diaG"><div><div class="tl"><h3>Hora por hora</h3><div class="chips"><button type="button" data-curto="0" class="' + (G.dia.curto ? '' : 'ativo') + '">Com detalhes</button><button type="button" data-curto="1" class="' + (G.dia.curto ? 'ativo' : '') + '">Só os horários</button></div></div><ol class="lt' + (G.dia.curto ? ' curto' : '') + '">' + R0.p.map(q => passoHTML(op, L, i, R0, q, agM)).join('') + '</ol></div><aside>';
  if (R0.sug.length) s += '<div class="extraD"><b>➕ Cabe mais alguma coisa?</b><div class="chips">' + ch(R0.sug, 'mais', '＋') + '</div></div>';
  const mais = Object.keys(c.mais || {}).map(k => R0.p.find(q => q.id === k)).filter(Boolean); if (mais.length) s += '<div class="extraD"><b>Vocês acrescentaram</b><div class="chips">' + ch(mais, 'menos', '✕') + '</div></div>';
  if (R0.cortes.length) s += '<div class="extraD"><b>⏳ Ficou de fora por falta de tempo</b><div class="chips">' + ch(R0.cortes, 'mais', '＋') + '</div></div>';
  if (R0.tirados.length) s += '<div class="extraD"><b>Vocês tiraram</b><div class="chips">' + ch(R0.tirados, 'volta', '↩︎') + '</div></div>';
  if (R0.fechados.length) s += '<div class="extraD"><b>Fechado neste dia da semana:</b> ' + esc(R0.fechados.map(q => q.t).join(', ')) + '</div>';
  s += '<div class="extraD"><b>📌 Compromisso de vocês</b><div class="linhaf"><label>Hora<input type="time" id="meuH" value="15:00"></label><label>Duração<select id="meuM"><option value="15">15 min</option><option value="30" selected>30 min</option><option value="60">1 hora</option><option value="120">2 horas</option></select></label><label class="cresce">O quê<input type="text" id="meuT" maxlength="80" placeholder="Ex.: ligar para casa"></label><button type="button" class="btn" data-novo="1">Acrescentar</button></div></div>';
  s += '<div class="extraD"><b>📝 Anotações</b><textarea class="nota-dia" id="notaD" placeholder="Reservas, endereços, códigos...">' + esc(G.notas[op.id + ':' + d.iso] || '') + '</textarea></div>';
  s += '<div class="acoesD"><button type="button" class="btn" data-copia="1">📋 Copiar este dia</button><button type="button" class="btn sec" data-imprime="1">🖨️ Todos os dias, sem preços</button>' + (!NO_CLAUDE || BAIXAR ? '<button type="button" class="btn sec" data-ics="1">📆 Pôr na agenda do celular</button>' : '') + (P0 && d.tipo === 'porto' ? '<button type="button" class="btn sec" data-porto="' + d.pk + '">📍 Guia de ' + esc(P0.nome.split(' (')[0]) + '</button>' : '') + (mud ? '<button type="button" class="btn sec" data-zera="1">↺ Voltar este dia ao original</button>' : '') + '</div></aside></div>';
  return s + '</div>';
}

// ---------------------------------------------------------------- tela "Dia a dia"
function renderDias() {
  const el = $('#aba-dias'), op = opcao(S.opcao); if (!op) return;
  const L = listaDias(op); if (!L.length || !navioDe(op)) return semNavio(el, 'dias', op);
  const i = diaAberto(op, L), R0 = montarDia(op, L, i), nv = navioDe(op), vo = voo(op, L), g = diaCfg(op).voo || {};
  const bg = (k, itens, pad) => itens.map(x => '<button type="button" data-g="' + k + '|' + x[0] + '|' + (x[0] === pad ? 1 : 0) + '" class="' + (diaG(op, k, pad) === x[0] ? 'ativo' : '') + '">' + x[1] + '</button>').join('');
  let s = '<p class="dica-txt">A viagem hora por hora, do despertador ao boa-noite. Toquem em <b>Trocar</b> em qualquer passo: o resto do dia se ajusta sozinho e o orçamento acompanha.</p>' + blocoOpcoes('dias');
  const od = String(S.dataCruz || '').split('|'); if (od[0] === op.id && od[1]) s += '<div class="aviso">📅 O simulador está com a saída de ' + dt(od[1]) + '. O dia a dia abaixo segue a saída de ' + dt(op.embarque) + (op.br ? '. Nas outras datas a rota é a mesma, mas mudam a maré e o pôr do sol.' : ', a única com portos e horários conferidos.') + '</div>';
  s += '<div class="faixa" id="faixaD">' + L.map((d, k) => '<button type="button" class="fd d-' + d.tipo + (k === i ? ' ativo' : '') + (d.iso === hojeISO ? ' hoje' : '') + '" data-dia="' + d.iso + '"><i>' + iconeDia(d) + '</i><b>' + esc(nomeDia(d).split(' (')[0].replace(/ de Maiorca| em Barcelona/, '')) + '</b><small>' + d.sem + ' ' + dtc(d.iso) + '</small></button>').join('') + '</div>';
  s += '<details class="card mt gosto"' + (G.dia.gosto ? ' open' : '') + '><summary><b>🎛️ O jeito de vocês</b> <span class="nota">ritmo, café, turno do jantar, noite e ' + (op.br ? 'a viagem até o navio' : 'voos') + ': vale para todos os dias</span></summary><div class="grade g2 mt">' +
    '<div><div class="rotulo">Ritmo</div><div class="chips">' + bg('rit', [['completo', '🏃 Aproveitar tudo'], ['tranquilo', '🐢 Com mais calma']], 'completo') + '</div>' +
    '<div class="rotulo">Café da manhã de costume</div><div class="chips">' + bg('cafe', nv.cafe.map(x => [x.id, x.i + ' ' + ({ bufe: 'No bufê', mesa: 'No restaurante', cabine: 'Na cabine' })[x.id]]), 'bufe') + '</div>' +
    '<div class="rotulo">Turno do jantar incluído</div><div class="chips">' + bg('turno', nv.turnos.map(t => [t.id, t.nome + ' · ' + rel(hm(t.h))]), '1') + '</div>' +
    '<label class="nota">Quando o cartão da cabine chegar, coloquem a hora certa: <input type="time" data-hj="1" value="' + hm2(horaTurno(op)) + '"></label></div>' +
    '<div><div class="rotulo">Depois do jantar, de preferência</div><div class="chips">' + bg('noi', nv.noite.map(x => [x.id, x.i + ' ' + x.nome.replace(/ no .*| na .*| nos .*/, '')]), 'show') + '</div>' +
    (op.br ? camposIdaBR(op) : '<div class="rotulo">Voos ' + (vo.exemplo ? '(horário de exemplo: mudem depois de comprar)' : '') + '</div><div class="linhaf"><label>Ida sai às<input type="time" data-voo="ida" value="' + hm2(vo.sai) + '"></label><label>Chega em Barcelona às<input type="time" data-voo="chega" value="' + hm2(vo.chega) + '"></label><label>Volta sai às<input type="time" data-voo="volta" value="' + hm2(vo.volta) + '"></label><label>De casa ao aeroporto (min)<input type="number" min="15" max="300" step="15" data-voo="casa" value="' + vo.casa + '"></label></div>') + '</div></div></details>';
  s += cartaoDia(op, L, i, R0, custoDia(op, L, i)) + quadroViagem(op, L, i) + cartaoCusto(op, L);
  el.innerHTML = s; ligarOpcoes(el); ligarIr(el);
  const fx = $('#faixaD', el), at = $('.fd.ativo', el); if (fx && at) fx.scrollLeft = at.offsetLeft - fx.offsetLeft - (fx.clientWidth - at.offsetWidth) / 2;
  $('.gosto', el).addEventListener('toggle', ev => { const x = ev.target.open ? 1 : 0; if ((G.dia.gosto || 0) !== x) { G.dia.gosto = x; salvarG(); } });
  el.onclick = ev => cliqueDias(ev, op, L, i, R0); el.onchange = ev => mudancaDias(ev, op, L, i);
}
function cliqueDias(ev, op, L, i, R0) {
  const b = ev.target.closest('button'); if (!b || b.disabled) return; const x = b.dataset, iso = L[i].iso, no = f => mudaRot(op, () => gravaD(op, iso, f)), mapa = (c, k, id, v) => { const m = Object.assign({}, c[k]); if (v == null) delete m[id]; else m[id] = v; c[k] = m; };
  if (x.dia) { SELDIA[op.id] = x.dia; TROCA = ''; renderAba('dias'); if (b.closest('#quadroD')) irAte('diaC'); }
  else if (x.passa) { SELDIA[op.id] = L[Math.max(0, Math.min(L.length - 1, i + +x.passa))].iso; TROCA = ''; renderAba('dias'); irAte('diaC'); }
  else if (x.troca) { TROCA = TROCA === x.troca ? '' : x.troca; renderAba('dias'); const f = $('[data-troca="' + x.troca + '"]', $('#aba-dias')); if (f) f.focus({ preventScroll: true }); }
  else if (x.poe) { const p = x.poe.split('|'); TROCA = ''; no(c => { if (p[2] === '1') delete c[p[0]]; else c[p[0]] = p[1]; }); }
  else if (x.prog) { const p = x.prog.split('|'); TROCA = ''; no(c => { if (p[1] === '1') delete c.prog; else c.prog = p[0]; ['alm', 'mais', 'tira'].forEach(k => delete c[k]); }); }
  else if (x.aj) { const p = x.aj.split('|'), a = ((diaD(op, iso).aj || {})[p[0]] || 0) + +p[1]; no(c => mapa(c, 'aj', p[0], a || null)); }
  else if (x.tira) no(c => { mapa(c, 'tira', x.tira, 1); mapa(c, 'mais', x.tira, null); });
  else if (x.volta) no(c => mapa(c, 'tira', x.volta, null));
  else if (x.mais) no(c => mapa(c, 'mais', x.mais, 1)); else if (x.menos) no(c => mapa(c, 'mais', x.menos, null));
  else if (x.novo) { const t = $('#meuT').value.trim(), h = $('#meuH').value; if (!t || !h) { $('#meuT').focus(); return; } no(c => { c.meus = (c.meus || []).concat([{ h, t, m: +$('#meuM').value }]); }); }
  else if (x.apaga) no(c => { c.meus = (c.meus || []).filter((m, k) => k !== +x.apaga - 1); });
  else if (x.curto) { if (x.curto === '1') G.dia.curto = 1; else delete G.dia.curto; TROCA = ''; salvarG(); renderAba('dias'); }
  else if (x.g) { const p = x.g.split('|'); mudaRot(op, () => { gravaG(op, p[0], p[2] === '1' ? null : p[1]); if (p[0] === 'turno') gravaG(op, 'hj', null); }); }
  else if (x.copia) copiar(textoDia(L[i], R0), b);
  else if (x.imprime) abrirHoras(op, L); else if (x.ics) baixarAgenda(op, L);
  else if (x.porto) { PORTO_SEL = x.porto; mostrarAba('terra'); renderAba('terra'); window.scrollTo(0, 0); }
  else if (x.zera) perguntar('Voltar este dia ao roteiro original? As trocas deste dia são desfeitas.', 'Voltar ao original', () => no(c => Object.keys(c).forEach(k => delete c[k])));
  else if (x.soma) { S.roteiro = x.soma; S.roteiroFixo = 1; salvar(); renderTudo(); }
}
function mudancaDias(ev, op, L, i) {
  const t = ev.target, x = t.dataset, iso = L[i].iso;
  if (x.exc) mudaRot(op, () => gravaD(op, iso, c => { c.exc = Math.max(0, +t.value || 0); }));
  else if (x.hj) mudaRot(op, () => gravaG(op, 'hj', t.value || null));
  else if (x.voo) mudaRot(op, () => { const o = G.dia[op.id] = G.dia[op.id] || {}; o.voo = Object.assign({}, o.voo); if (t.value) o.voo[x.voo] = t.value; else delete o.voo[x.voo]; if (x.voo === 'ida') delete o.voo.chega; salvarG(); });
  else if (t.id === 'notaD') { const k = op.id + ':' + iso; if (t.value.trim()) G.notas[k] = t.value; else delete G.notas[k]; salvarG(); pendente.roteiro = true; }
}
// ---------------------------------------------------------------- a viagem inteira num quadro e o custo
function quadroViagem(op, L, sel) {
  return '<div class="card mt" id="quadroD"><h2>🗓️ A viagem inteira num quadro</h2><p class="dica-txt">Toquem num dia para abrir.</p><div class="rolar"><table class="quadro"><tr><th>Dia</th><th class="num">Acordar</th><th class="num">Descer</th><th>O que fazer</th><th>Almoço</th><th class="num">Volta</th><th>Jantar</th><th>Noite</th><th class="num">Dormir</th><th class="num">' + (op.br ? 'R$' : '€') + ' por pessoa</th></tr>' +
    L.map((d, i) => { const r = montarDia(op, L, i), c = custoDia(op, L, i), al = r.p.find(q => q.id === 'alm' && !/^Jantar/.test(q.t)) || r.p.find(q => q.id === 'almb'), ja = r.p.find(q => q.id === 'jantar') || r.p.find(q => /^Jantar em terra/.test(q.t)), h = v => v == null ? '—' : rel(v), nm = q => q ? esc(q.t.replace(/^[^:]*: /, '').replace(/^Restaurante incluído.*/, 'Incluído')) + ' <small>' + rel(q.ini) + '</small>' : '—';
      return '<tr class="' + (i === sel ? 'mudou' : '') + '"><td><button type="button" class="lk" data-dia="' + d.iso + '">' + iconeDia(d) + ' ' + esc(nomeDia(d).split(' (')[0]) + '</button><div class="nota">' + d.sem + ' ' + dtc(d.iso) + '</div></td><td class="num">' + h(r.acorda) + '</td><td class="num">' + h(r.desce) + '</td><td>' + esc(r.pr ? r.pr.nome : d.tipo === 'mar' ? 'Piscina, jogos e noite elegante' : d.tipo === 'embarque' ? 'Check-in e conhecer o navio' : '—') + '</td><td>' + nm(al) + '</td><td class="num">' + h(r.volta) + '</td><td>' + nm(ja) + '</td><td>' + (r.noi ? esc(r.noi.nome.replace(/ no .*| na .*| nos .*/, '')) : '—') + '</td><td class="num">' + (d.tipo === 'ida' && !d.passeia ? '—' : h(r.dorme)) + '</td><td class="num">' + (c.e ? eu(c.e) : '—') + (Math.abs(c.dif) > .004 ? '<div class="' + (c.dif < 0 ? 'desce' : 'sobe') + '">' + euDif(c.dif) + '</div>' : '') + '</td></tr>'; }).join('') + '</table></div></div>';
}
function cartaoCusto(op, L) {
  const m = {}; let e = 0, b = 0; L.forEach((d, i) => { const c = custoDia(op, L, i); e += c.e; b += c.b; c.it.forEach(x => { m[x.n] = m[x.n] || [0, 0]; m[x.n][0] += x.e; m[x.n][1] += x.b; }); });
  const n = grupoN(), dif = e - b, on = S.roteiro === 'sim', com = r => calcula(op, Object.assign({}, S, { roteiro: r })).total, tot = calcula(op, S).total;
  return '<div class="card mt"><h2>' + icGasto() + ' Quanto o dia a dia pesa</h2><p class="dica-txt">Transporte, entradas, almoços nos portos e jantares especiais, por pessoa. O previsto já está nas outras linhas do orçamento: só a diferença entra na conta.</p><div class="rolar"><table><tr><th></th><th class="num">Escolhido</th><th class="num">Previsto</th><th class="num">Diferença</th></tr>' +
    Object.keys(m).map(k => '<tr><td>' + esc(k) + '</td><td class="num">' + eu(m[k][0]) + '</td><td class="num">' + eu(m[k][1]) + '</td><td class="num">' + (Math.abs(m[k][0] - m[k][1]) > .004 ? '<span class="' + (m[k][0] < m[k][1] ? 'desce' : 'sobe') + '">' + euDif(m[k][0] - m[k][1]) + '</span>' : '—') + '</td></tr>').join('') +
    '<tr class="total"><td>Por pessoa</td><td class="num">' + eu(e) + '</td><td class="num">' + eu(b) + '</td><td class="num">' + (Math.abs(dif) > .004 ? euDif(dif) : '—') + '</td></tr></table></div>' +
    '<div class="kpis"><div class="kpi"><small>Diferença para o grupo (' + n + ')</small><b>' + (Math.abs(dif) > .004 ? Rs(com('sim') - com('nao')) : 'R$ 0') + '</b></div><div class="kpi"><small>Total da viagem agora</small><b>' + R(tot) + '</b></div></div>' +
    '<div class="rotulo mt">Somar as trocas do dia a dia no orçamento?</div><div class="chips"><button type="button" data-soma="sim" class="' + (on ? 'ativo' : '') + '">Somar</button><button type="button" data-soma="nao" class="' + (on ? '' : 'ativo') + '">Não somar</button></div>' + botIr('simulador', '🧮 Ver no simulador') + '</div>';
}
function textoDia(d, R0) {
  return '*' + iconeDia(d) + ' ' + nomeDia(d) + ', ' + d.sem + ' ' + dt(d.iso) + '*\n' + R0.p.filter(q => !/^(esp-|folga)/.test(q.id)).map(q => rel(q.ini) + ' ' + q.i + ' ' + q.t + (q.onde ? ' (' + q.onde + ')' : '')).join('\n') + (R0.pr && R0.pr.levar ? '\n🎒 Levar: ' + R0.pr.levar.join(', ') : '');
}
function abrirHoras(op, L) {
  let f = $('#familia'); if (!f) { f = document.createElement('section'); f.id = 'familia'; document.querySelector('main').appendChild(f); }
  f.innerHTML = '<div class="card"><h2>⏰ A viagem hora por hora</h2><p>' + esc(op.nome) + '. Horários de show, jantar e porto se confirmam no programa do dia, a bordo.</p></div>' + L.map((d, i) => { const r = montarDia(op, L, i); return '<div class="card mt diaP"><h3>' + iconeDia(d) + ' ' + esc(nomeDia(d)) + ' <small>' + SEMANA[d.dow] + ', ' + dt(d.iso) + '</small></h3><table class="hp">' + r.p.filter(q => !/^folga/.test(q.id)).map(q => '<tr class="' + (q.id === 'limite' ? 'lim' : '') + '"><td>' + rel(q.ini) + '</td><td>' + q.i + ' ' + esc(q.t) + (q.onde ? ' <small>' + esc(q.onde) + '</small>' : '') + '</td></tr>').join('') + '</table>' + (r.pr && r.pr.levar ? '<p class="nota">🎒 ' + esc(r.pr.levar.join(' · ')) + '</p>' : '') + '</div>'; }).join('') +
    '<p class="mt">' + (NO_CLAUDE ? '' : '<button type="button" class="btn" id="famP">🖨️ Imprimir ou salvar em PDF</button> ') + '<button type="button" class="btn sec" id="famV">Voltar ao painel</button></p>';
  document.body.classList.add('familia'); window.scrollTo(0, 0); if (!NO_CLAUDE) $('#famP', f).addEventListener('click', () => window.print());
  $('#famV', f).addEventListener('click', () => { document.body.classList.remove('familia'); window.scrollTo(0, 0); });
}
// agenda (.ics): tudo em hora universal, então o celular mostra a hora local de onde estiver
function textoICS(op, L) {
  const utc = (iso, m, of) => new Date(Date.parse(iso + 'T00:00:00Z') + (m - of * 60) * 6e4).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', tx = s => String(s).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
  const dobra = l => { const o = []; let x = Array.from(l); while (x.length > 60) { o.push(x.slice(0, 60).join('')); x = [' '].concat(x.slice(60)); } return o.concat(x.join('')).join('\r\n'); }, o = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Monitor da Viagem//Dia a dia//PT', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Viagem: dia a dia'], ja = utc(hojeISO, 720, 0);
  L.forEach((d, i) => { const of = d.br || d.tipo === 'ida' ? -3 : d.mes >= 4 && d.mes <= 10 ? 2 : 1; montarDia(op, L, i).p.forEach(q => {
    if (/^(esp-|folga|pega|abordo|arrumar|casa|atraca|dormir|calma)/.test(q.id)) return; const alarme = q.id === 'limite' ? 90 : q.id === 'acordar' ? 0 : null;
    o.push('BEGIN:VEVENT', 'UID:' + op.id + '-' + d.iso + '-' + q.id + '@monitor-da-viagem', 'DTSTAMP:' + ja, 'DTSTART:' + utc(d.iso, q.ini, of), 'DTEND:' + utc(d.iso, Math.max(q.fim, q.ini + 10), of), 'SUMMARY:' + tx(q.i + ' ' + q.t), 'DESCRIPTION:' + tx(q.x || ''), 'LOCATION:' + tx(q.mp || q.onde || ''));
    if (alarme != null) o.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + tx(q.t), 'TRIGGER:-PT' + alarme + 'M', 'END:VALARM'); o.push('END:VEVENT');
  }); });
  return o.concat('END:VCALENDAR').map(dobra).join('\r\n') + '\r\n';
}
function baixarAgenda(op, L) {
  const x = textoICS(op, L), nome = 'dia-a-dia-' + op.id + '.ics';
  if (NO_CLAUDE) { BAIXAR.save({ filename: nome, data: x }).catch(e => { if ((e && e.code) !== 'declined') avisar('Não deu para salvar aqui. Usem o app do celular ou o painel do PC.'); }); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([x], { type: 'text/calendar' })); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

// ---------------------------------------------------------------- tela "A bordo"
function renderBordo() {
  const el = $('#aba-bordo'), op = opcao(S.opcao); if (!op) return; const L = listaDias(op), nv = navioDe(op); if (!L.length || !nv) return semNavio(el, 'bordo', op);
  const noites = L.map((d, i) => ({ d, i })).filter(x => ['embarque', 'porto', 'mar'].indexOf(x.d.tipo) >= 0), n = grupoN(), feito = diaCfg(op).r || {};
  let s = '<p class="dica-txt">Como funciona o navio: onde comer a cada hora, que jantar fazer em cada noite, piscinas, shows e o que reservar antes.</p>' + blocoOpcoes('bordo');
  // jantar de cada noite
  const jt = ((op.escolhas || {}).jantares || []).find(x => x.id === S.jantares); let soma = jt && jt.eur ? (op.br ? emReais(jt.eur) : jt.eur) / D.pessoas : 0; const linhas = noites.map(x => { const r = montarDia(op, L, x.i), terra = x.d.tipo === 'porto' && r.pr && r.pr.jantaTerra && !((diaD(op, x.d.iso).tira || {}).alm), q = jantaDe(op, x.d), j = r.p.find(p => p.id === 'jantar'); if (!terra && q.id !== jantaPadrao(op, x.d).id) soma += (q.e || 0) - precoPacote(op, x.d);
    return '<div class="nj"><button type="button" class="lk" data-abre="' + x.d.iso + '">Noite ' + x.d.n + '<small>' + x.d.sem + ' ' + dtc(x.d.iso) + ' · ' + esc(nomeDia(x.d).split(' (')[0]) + '</small></button>' + (terra ? '<span class="nota">🍕 Pizza em terra. Para jantar no navio, tirem a pizza no Dia a dia.</span>' : '<select data-njan="' + x.d.iso + '" aria-label="Restaurante da noite ' + x.d.n + '">' + nv.janta.map(o => '<option value="' + o.id + '"' + (o.id === q.id ? ' selected' : '') + '>' + esc(o.i + ' ' + (o.id === 'principal' ? 'Restaurante incluído' : o.nome + (o.e ? ' · ' + eu(o.e) : ' · incluído'))) + '</option>').join('') + '</select><b>' + (j ? rel(j.ini) : '—') + '</b>') + '</div>'; }).join('');
  s += '<div class="grade g2"><div><div class="card"><h2>⭐ O jantar de cada noite</h2><p class="dica-txt">O restaurante incluído tem mesa e hora marcadas. Nas noites que quiserem, troquem por um especial.</p><div class="chips">' + nv.turnos.map(x => '<button type="button" data-tu="' + x.id + '" class="' + (diaG(op, 'turno', '1') === x.id ? 'ativo' : '') + '">' + esc(x.nome) + ' · ' + rel(hm(x.h)) + '</button>').join('') + '</div>' + linhas + '<div class="kpis"><div class="kpi"><small>Jantares pagos</small><b>' + eu(soma) + '</b><span class="nota"> por pessoa</span></div><div class="kpi"><small>Para o grupo (' + n + ')</small><b>' + R(soma * n * eurR()) + '</b></div></div><div class="acoesD">' + [['0', 'Todos incluídos'], ['3', '⭐ 3 noites especiais'], ['7', '⭐ 7 noites especiais']].map(p => '<button type="button" class="btn ' + (S.jantares === p[0] ? '' : 'sec ') + 'peq" data-pac="' + p[0] + '">' + p[1] + '</button>').join('') + '</div>' + (S.jantares === '7' && op.navio === 'toscana' ? '<p class="nota">O pacote de 7 noites já conta € 20 por pessoa de pizza, sorvete e poke.</p>' : '') + '</div>';
  s += '<div class="card mt"><h2>📌 O que reservar, e quando</h2>' + nv.reservar.map((r, k) => '<div class="acao' + (feito[k] ? ' feito' : '') + '"><button type="button" class="caixa' + (feito[k] ? ' ok' : '') + '" data-res="' + k + '" aria-label="marcar">' + (feito[k] ? '✓' : '') + '</button><div class="tx"><b>' + esc(r[0]) + '</b><small>' + esc(r[1]) + '</small></div></div>').join('') + '</div></div>';
  s += '<div class="card"><h2>🍽️ Os restaurantes</h2><div class="listaR">' + nv.janta.map(o => '<div class="lr"><i>' + o.i + '</i><div><b>' + esc(o.nome) + '</b> <span class="pill peq ' + (o.e ? 'normal' : 'bom') + '">' + (o.e ? eu(o.e) : 'incluído') + '</span><p>' + esc(o.x) + '</p><small>' + esc([o.onde, o.ini ? rel(hm(o.ini)) + ' às ' + rel(hm(o.fim)) : ''].filter(Boolean).join(' · ')) + '</small></div></div>').join('') + '</div></div></div>';
  // o que está aberto a cada hora
  const h0 = 360, h1 = 1560, pos = m => ((Math.min(h1, m) - h0) / (h1 - h0) * 100).toFixed(2); if (HORA_COMIDA == null) { const r = new Date().getHours(); HORA_COMIDA = r >= 6 ? r * 60 : 960; }
  s += '<div class="card mt" id="comidaH"><h2>🕒 Onde tem comida a esta hora?</h2><p class="dica-txt">' + esc(nv.buraco) + '</p><div class="legenda"><span><i style="background:var(--c1)"></i>Incluído</span><span><i style="background:var(--c2)"></i>Pago à parte</span></div><div class="ch">' +
    nv.comida.map(c => '<div class="chl"><div><b>' + esc(c[0]) + '</b><small>' + esc(c[1]) + '</small></div><div class="cht">' + c[3].map(f => '<span class="' + (c[2] ? 'pg2' : 'gr2') + '" style="left:' + pos(hm(f[0])) + '%;width:' + (pos(hm(f[1])) - pos(hm(f[0]))).toFixed(2) + '%" title="' + esc(f[2] + ', ' + rel(hm(f[0])) + ' às ' + rel(hm(f[1]))) + '"><em>' + esc(f[2]) + '</em></span>').join('') + '<u style="left:' + pos(HORA_COMIDA) + '%"></u></div></div>').join('') +
    '<div class="chl esc"><div></div><div class="cht">' + [6, 9, 12, 15, 18, 21, 24].map(h => '<small style="left:' + pos(h * 60) + '%">' + h % 24 + 'h</small>').join('') + '</div></div></div><label class="hq" for="horaC">Que horas são? <b id="horaT"></b></label><input type="range" id="horaC" min="360" max="1500" step="30" value="' + HORA_COMIDA + '"><div id="abertoH" class="aviso mt"></div></div>';
  // piscinas, shows, reservas
  const card = l => '<div class="listaR">' + l.map(o => '<div class="lr"><i>' + o[0] + '</i><div><b>' + esc(o[1]) + '</b><p>' + esc(o[3]) + '</p><small>' + esc(o[2]) + '</small></div></div>').join('') + '</div>';
  s += '<div class="grade g2 mt"><div class="card"><h2>🏊 Piscinas e diversão</h2>' + card(nv.piscinas) + '</div><div class="card"><h2>🎭 Shows e noite</h2><p class="dica-txt">Sessões mais comuns: ' + nv.sessoes.map(h => rel(hm(h))).join(', ') + '. A hora certa sai no ' + esc(nv.app) + ' a cada dia.</p>' + card(nv.noite.filter(o => o.m).map(o => [o.i, o.nome, o.onde, o.x])) + '<h3 class="mt">Noites temáticas</h3>' + Object.keys(nv.temas).map(k => '<div class="hora"><b>Noite ' + k + '</b><div>' + esc(nv.temas[k]) + '</div></div>').join('') + '</div></div>';
  s += '<div class="card mt"><h2>💡 Bom saber</h2><ul>' + nv.dicas.map(t => '<li>' + esc(t) + '</li>').join('') + '<li>Embarque: ' + esc(nv.terminal) + '.</li><li>O cartão da cabine é chave, documento de bordo e cartão de compras: vale prender num cordão.</li><li>Cada cabine paga a própria conta no fim. Confiram os lançamentos todo dia no aplicativo.</li></ul><p class="nota">' + (op.br ? 'Os preços a bordo são em dólar: aqui já aparecem em reais, com o dólar de hoje, o IOF e o spread da forma de pagamento escolhida.' : 'Preços e horários de restaurantes: pesquisa da planilha e das fontes no fim da aba Em terra.') + ' A companhia pode mudar.</p></div>';
  el.innerHTML = s; ligarOpcoes(el);
  const pinta = () => { const t = HORA_COMIDA, ab = nv.comida.map(c => { const f = c[3].find(x => t >= hm(x[0]) && t < hm(x[1])); return f ? { n: c[0], o: c[1], p: c[2], ate: f[1] } : null; }).filter(Boolean), g = ab.filter(a => !a.p); $('#horaT', el).textContent = rel(t); $$('.cht u', el).forEach(u => { u.style.left = pos(t) + '%'; });
    $('#abertoH', el).innerHTML = (g.length ? '✅ <b>De graça agora:</b> ' + g.map(a => esc(a.n) + ' (' + esc(a.o) + ', até ' + rel(hm(a.ate)) + ')').join('; ') + '.' : '🚫 <b>Nada incluído aberto às ' + rel(t) + '.</b>') + (ab.length > g.length ? '<br>' + icGasto() + ' Pago: ' + ab.filter(a => a.p).map(a => esc(a.n)).join(', ') + '.' : ''); };
  $('#horaC', el).addEventListener('input', ev => { HORA_COMIDA = +ev.target.value; pinta(); }); pinta();
  el.onchange = ev => { const iso = ev.target.dataset.njan; if (!iso) return; const d = L.find(x => x.iso === iso), v = ev.target.value; mudaRot(op, () => gravaD(op, iso, c => { if (v === jantaPadrao(op, d).id) delete c.jan; else c.jan = v; })); };
  el.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const x = b.dataset;
    if (x.abre) abreDia(op, x.abre);
    else if (x.res) { const o = G.dia[op.id] = G.dia[op.id] || {}; o.r = Object.assign({}, o.r); if (o.r[x.res]) delete o.r[x.res]; else o.r[x.res] = 1; salvarG(); renderAba('bordo'); }
    else if (x.pac) mudaPacote(op, L, x.pac);
    else if (x.tu) mudaRot(op, () => { gravaG(op, 'turno', x.tu === '1' ? null : x.tu); gravaG(op, 'hj', null); });
  };
}
function mudaPacote(op, L, p) { L.forEach(d => { if (diaD(op, d.iso).jan) gravaD(op, d.iso, c => { delete c.jan; }); }); S.jantares = p; salvar(); renderTudo(); }

// ---------------------------------------------------------------- tela "Em terra"
const falar = (t, l) => { try { const u = new SpeechSynthesisUtterance(t); u.lang = { es: 'es-ES', it: 'it-IT', fr: 'fr-FR', en: 'en-GB' }[l]; u.rate = .88; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { } };
function renderTerra() {
  const el = $('#aba-terra'), op = opcao(S.opcao); if (!op) return; const L = listaDias(op); if (!L.length || !navioDe(op)) return semNavio(el, 'terra', op);
  const bs = op.br ? op.base : 'barcelona', pks = L.map(d => d.pk).filter((k, i, a) => k && a.indexOf(k) === i); if (pks.indexOf(PORTO_SEL) < 0) { const at = L.find(d => d.iso === SELDIA[op.id]); PORTO_SEL = at && at.pk && at.pk !== bs ? at.pk : pks.find(k => k !== bs) || pks[0]; }
  const k = PORTO_SEL, P0 = PORTOS[k], d = L.find(x => x.pk === k && (x.tipo === 'porto' || x.tipo === 'livre')) || L.find(x => x.pk === k && x.passeia) || L.find(x => x.pk === k && x.tipo === 'desembarque') || L.find(x => x.pk === k), i = L.indexOf(d), pgs = P0.progs || P0.livre, at = programas(d).length ? progDe(op, d) : null, n = grupoN();
  let s = '<p class="dica-txt">O guia de cada parada: como sair do porto, o que ver, a que horas abre' + (op.br ? ' e onde comer' : ', onde comer e o que dizer') + '.</p>' + blocoOpcoes('terra') + '<div class="chips grandes">' + pks.map(p => '<button type="button" data-pk="' + p + '" class="' + (p === k ? 'ativo' : '') + '">' + (p === bs ? '🏛️ ' : '⚓ ') + esc(PORTOS[p].nome.split(' (')[0]) + '</button>').join('') + '</div>';
  const r = montarDia(op, L, i), tg = []; if (d.tipo === 'porto') tg.push('⚓ ' + rel(d.h.chega) + ' às ' + rel(d.h.sai), '🔔 todos a bordo ' + rel(d.h.bordo)); if (d.temp && d.temp !== '—') tg.push('🌡️ ' + d.temp); if (d.escurece && d.escurece !== '—') tg.push('🌙 escurece ' + d.escurece);
  s += '<div class="card diaC d-' + d.tipo + '"><div class="diaT"><div><small>' + SEMANA[d.dow] + ', ' + dt(d.iso) + ' · ' + esc(P0.pais) + '</small><h2>📍 ' + esc(P0.nome) + '</h2><div class="tags">' + tg.map(t => '<span>' + esc(t) + '</span>').join('') + '</div></div></div><div class="acoesD"><button type="button" class="btn" data-abre="' + d.iso + '">⏰ Ver o dia hora por hora</button>' + '<a class="btn sec" href="' + esc(mapaURL(P0.centro)) + '" target="_blank" rel="noopener">🗺️ Mapa do centro</a><a class="btn sec" href="' + esc(mapaURL(P0.porto)) + '" target="_blank" rel="noopener">🚢 Mapa do porto</a></div>' + (P0.alerta ? '<div class="av av-atencao mt">⚠️ ' + esc(P0.alerta) + '</div>' : '') + '</div>';
  // roteiros prontos
  s += '<h2 class="sec">Roteiros prontos</h2><div class="grade g3">' + pgs.filter(p => !p.meses || p.meses.indexOf(d.mes) >= 0).map(p => { const ir = p.passos.slice(0, p.passos.findIndex(x => typeof x === 'string' || !(x[5] || {}).ir)), ver = p.passos.filter(x => typeof x !== 'string' && !(x[5] || {}).ir && !(x[5] || {}).opc), pg = ver.reduce((a, x) => a + ((x[5] || {}).e || 0), 0);
    return '<div class="card' + (at && at.id === p.id ? ' marcado' : '') + '"><h3>' + p.i + ' ' + esc(p.nome) + '</h3><p class="nota">' + esc(p.sub) + '</p>' + (ir.length ? '<div class="nota">Ida: ' + ir.map(x => x[1] + ' ' + x[2] + ' min').join(' + ') + '</div>' : '') + '<ul class="lv">' + ver.map(x => '<li>' + x[1] + ' ' + esc(x[3]) + ' <small>' + dura(x[2]) + ((x[5] || {}).e ? ' · ' + eu(x[5].e) : '') + '</small></li>').join('') + '</ul><div class="nota"><b>' + (pg ? eu(pg) + ' de entradas' : 'Sem entrada paga') + '</b>' + (p.tr ? ' · ' + eu(p.tr) + ' de transporte' : ' · dá para ir a pé') + '</div>' + (at ? '<div class="acoesD"><button type="button" class="btn ' + (at.id === p.id ? 'sec ' : '') + 'peq" data-usa="' + p.id + '">' + (at.id === p.id ? '✓ no roteiro de vocês' : 'Usar este roteiro') + '</button></div>' : '') + '</div>'; }).join('') + '</div>';
  // atrações
  const vis = {}; pgs.forEach(p => p.passos.concat(p.volta).forEach(x => { if (typeof x === 'string' || (x[5] || {}).ir || ['solto', 'alug'].indexOf(x[0]) >= 0) return; if (!vis[x[0]]) vis[x[0]] = x; }));
  s += '<div class="card mt"><h2>🎟️ O que ver</h2><div class="rolar"><table class="quadro ver"><tr><th>Lugar</th><th>Horário</th><th class="num">Entrada</th><th>Neste dia</th><th></th></tr>' + Object.keys(vis).map(id => { const x = vis[id], o = x[5] || {}, fe = o.fx && o.fx.indexOf(d.dow) >= 0; return '<tr><td><b>' + x[1] + ' ' + esc(x[3]) + '</b>' + (o.v ? ' <span class="cf">✔ conferido</span>' : '') + '<div class="nota">' + esc(x[4]) + '</div></td><td>' + (o.ab ? rel(hm(o.ab)) + ' às ' + rel(hm(o.fe || '18:00')) + (o.ul ? '<div class="nota">última entrada ' + rel(hm(o.ul)) + '</div>' : '') : o.h ? rel(hm(o.h)) : 'sem hora marcada') + '</td><td class="num">' + (o.e ? eu(o.e) : o.bolso ? '~' + eu(o.bolso) : 'grátis') + '</td><td>' + (fe ? '<span class="erro">fechado</span>' : o.ab || o.fx ? '<span class="ok">aberto</span>' : '—') + (o.fx ? '<div class="nota">' + fechaEm(o.fx) + '</div>' : '') + '</td><td class="lk2">' + (o.mp ? linkFora(mapaURL(o.mp), '🗺️ Mapa') : '') + (o.u ? linkFora(o.u, '🎫 Site') : '') + '</td></tr>'; }).join('') + '</table></div></div>';
  // onde comer
  const mesas = P0.comer.concat((P0.progs || (op.br ? P0.livre : null) || []).reduce((a, p) => a.concat(p.comer || []), [])), pode = at ? mesasDe(d, at).map(x => x.id) : [], agora0 = r.alm ? r.alm.id : null, ref = at && at.jantaTerra ? 'jantar' : 'almoço';
  s += '<div class="card mt"><h2>🍝 Onde comer</h2><div class="grade g3">' + mesas.map(x => { const fe = fechaHoje(x, d), on = agora0 === x.id && pode.indexOf(x.id) >= 0; return '<div class="mesa' + (on ? ' marcado' : '') + '"><div><b>' + (x.t === 'rua' ? '🥙' : '🍽️') + ' ' + esc(x.nome) + '</b> <span class="pill peq ' + (x.t === 'rua' ? 'bom' : 'neutro') + '">' + eu(x.e) + '</span></div><p>' + esc(x.x) + '</p><small>📍 ' + esc(x.onde) + ' · ' + rel(hm(x.ini)) + ' às ' + rel(hm(x.fim)) + (x.fx && x.fx.length ? ' · ' + fechaEm(x.fx) : '') + (x.v ? ' · ✔ conferido' : '') + '</small><div class="acoesD">' + linkFora(mapaURL(x.nome + ', ' + x.onde + ', ' + P0.nome.split(' (')[0]), '🗺️ Mapa') + (fe ? '<span class="erro">fechado neste dia</span>' : pode.indexOf(x.id) >= 0 ? '<button type="button" class="mb forte" data-come="' + x.id + '">' + (on ? '✓ ' + ref + ' de vocês' : 'Escolher para o ' + ref) + '</button>' : at ? '<span class="nota">fora do roteiro escolhido</span>' : '') + '</div></div>'; }).join('') + '</div></div>';
  // frases
  const fr = FRASES[P0.l]; if (op.br) s += telefonesBR(); else s += '<div class="card mt"><h2>💬 Frases de bolso em ' + fr.nome.toLowerCase() + '</h2><p class="dica-txt">Serve para ' + esc(fr.onde) + '. ' + ('speechSynthesis' in window ? 'Toquem no 🔊 para ouvir.' : 'Mostrem a tela para a pessoa.') + '</p><div class="frases">' + fr.l.map((f, q) => '<div class="fr"><div><small>' + esc(f[0].replace('{n}', NUMERO.pt[n] || n)) + '</small><b>' + esc(f[1].replace('{n}', NUMERO[P0.l][n] || n)) + '</b><i>' + esc(f[2].replace('{n}', NUMERO[P0.l][n] || n)) + '</i></div>' + ('speechSynthesis' in window ? '<button type="button" class="mb" data-fala="' + q + '" aria-label="Ouvir">🔊</button>' : '') + '</div>').join('') + '</div><p class="nota">Emergência em toda a União Europeia: <b>112</b>, de graça e de qualquer telefone.</p></div>';
  s += '<details class="card mt"><summary><b>🔎 De onde vêm os horários e preços</b> (conferidos em ' + (op.br ? 24 : 23) + '/12/2026)</summary><p class="nota">O que tem ✔ foi conferido nas páginas abaixo. O resto é estimativa e pode mudar até a viagem: confirmem na semana anterior.</p><ul>' + (op.br ? FONTES_BR : ((D.textos || {}).fonte_escalas ? [['Rotas e horários de porto', D.textos.fonte_escalas]] : []).concat(FONTES_GUIA)).map(f => '<li><a href="' + esc(f[1]) + '" target="_blank" rel="noopener">' + esc(f[0]) + '</a></li>').join('') + '</ul></details>';
  el.innerHTML = s; ligarOpcoes(el);
  el.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const x = b.dataset;
    if (x.pk) { PORTO_SEL = x.pk; renderAba('terra'); } else if (x.abre) abreDia(op, x.abre);
    else if (x.usa) { const pad = padDe(d, S).id === x.usa; mudaRot(op, () => gravaD(op, d.iso, c => { if (pad) delete c.prog; else c.prog = x.usa; ['alm', 'mais', 'tira'].forEach(q => delete c[q]); })); }
    else if (x.come) { const pad = d.tipo === 'chegada' ? 'menu' : (almocoPadrao(d, at) || {}).id; mudaRot(op, () => gravaD(op, d.iso, c => { if (x.come === pad) delete c.alm; else c.alm = x.come; })); }
    else if (x.fala) falar(fr.l[+x.fala][1].replace('{n}', NUMERO[P0.l][n] || n), P0.l);
  };
}

// ---------------------------------------------------------------- durante a viagem e novidades
function emViagem() { const op = opcao(S.opcao), L = op && navioDe(op) ? listaDias(op) : []; return L.length > 0 && hojeISO >= L[0].iso && hojeISO <= L[L.length - 1].iso; }
// o "agora" anda sozinho enquanto a tela do dia está aberta (sem atrapalhar quem está digitando)
function andaAgora() {
  if (document.hidden || !$('#aba-dias.ativa') || !emViagem()) return;
  const f = document.activeElement; if (f && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName)) return; const y = window.scrollY; renderAba('dias'); window.scrollTo(0, y);
}
setInterval(andaAgora, 60e3); document.addEventListener('visibilitychange', andaAgora);
// bolinha nas abas novas até a primeira visita
const ABAS_NOVAS = ['dias', 'bordo', 'terra', 'comparar'];
function marcaNovas(id) {
  const v = G.vistas = G.vistas || {}; if (ABAS_NOVAS.indexOf(id) >= 0 && !v[id]) { v[id] = 1; salvarG(); }
  ABAS_NOVAS.forEach(k => { const b = $('.abas [data-aba="' + k + '"]'), n = b && $('.nv', b); if (n && v[k]) n.remove(); else if (b && !n && !v[k]) b.insertAdjacentHTML('beforeend', '<i class="nv" title="Aba nova"></i>'); });
}

// desenha só a aba aberta (as outras são desenhadas quando você entra nelas)
const RENDER = { resumo: renderResumo, comparar: renderComparar, precos: renderPrecos, simulador: renderSimulador, pagamentos: renderPagamentos, preparar: renderPreparar, dias: renderDias, bordo: renderBordo, terra: renderTerra, roteiro: renderRoteiro, promocoes: renderPromocoes, planilha: renderPlanilha, fontes: renderFontes };
const pendente = {};
function renderAba(id) { if (!RENDER[id]) return; pendente[id] = false; RENDER[id](); ativarGraficos($('#aba-' + id)); }
function renderTudo() { cabecalho(); renderBarra(); Object.keys(RENDER).forEach(k => { pendente[k] = true; }); const a = $('.aba.ativa'); if (a) renderAba(a.id.slice(4)); }
renderTudo();
mostrarAba((location.hash || (emViagem() ? '#dias' : '#resumo')).slice(1));                // durante a viagem, abre no dia de hoje
window.addEventListener('hashchange', () => mostrarAba((location.hash || '#resumo').slice(1)));
// recarrega sozinho (dados novos a cada hora), só se você não estiver mexendo; no claude.ai não recarrega
let ultimoUso = Date.now();
['click', 'keydown', 'scroll', 'mousemove', 'touchstart'].forEach(e => window.addEventListener(e, () => { ultimoUso = Date.now(); }, { passive: true }));
{ const mq = window.matchMedia('(max-width:640px)'); if (mq.addEventListener) mq.addEventListener('change', () => renderTudo()); } // girou o celular: refaz os gráficos
if (NO_PC) setInterval(() => { if (Date.now() - ultimoUso > 5 * 60e3) location.reload(); }, 15 * 60e3);
if (NO_SITE) document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - relogio.getTime() > 60 * 60e3 && Date.now() - ultimoUso > 5 * 60e3) location.reload(); });
};
