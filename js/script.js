/* GradientGen — paradas arrastáveis, ângulo por "dial", CSS e exportação em PNG */

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const banco = {
  ler(k, padrao) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? padrao; } catch { return padrao; } },
  salvar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem storage */ } }
};
const escapar = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const P = (cor, pos, a = 100) => ({ cor, pos, a });
const PRONTOS = [
  ['Pôr do sol', { tipo: 'linear', ang: 135, paradas: [P('#ff7e5f', 0), P('#feb47b', 100)] }],
  ['Oceano', { tipo: 'linear', ang: 160, paradas: [P('#2193b0', 0), P('#6dd5ed', 100)] }],
  ['Aurora', { tipo: 'linear', ang: 120, paradas: [P('#00c9a7', 0), P('#845ec2', 55), P('#2c73d2', 100)] }],
  ['Uva', { tipo: 'linear', ang: 90, paradas: [P('#8e2de2', 0), P('#4a00e0', 100)] }],
  ['Pêssego', { tipo: 'linear', ang: 45, paradas: [P('#ffecd2', 0), P('#fcb69f', 100)] }],
  ['Neon', { tipo: 'linear', ang: 90, paradas: [P('#f72585', 0), P('#7209b7', 50), P('#4cc9f0', 100)] }],
  ['Mata', { tipo: 'linear', ang: 180, paradas: [P('#134e5e', 0), P('#71b280', 100)] }],
  ['Algodão-doce', { tipo: 'linear', ang: 135, paradas: [P('#fbc2eb', 0), P('#a6c1ee', 100)] }],
  ['Holofote', { tipo: 'radial', forma: 'circle', cx: 30, cy: 30, paradas: [P('#fdfbfb', 0), P('#ebedee', 40), P('#1e2a3a', 100)] }],
  ['Brasa', { tipo: 'radial', forma: 'ellipse', cx: 50, cy: 100, paradas: [P('#ffd200', 0), P('#f7971e', 35), P('#c0392b', 100)] }],
  ['Arco-íris', { tipo: 'conic', ang: 0, cx: 50, cy: 50, paradas: [P('#ff595e', 0), P('#ffca3a', 20), P('#8ac926', 40), P('#1982c4', 60), P('#6a4c93', 80), P('#ff595e', 100)] }],
  ['Meia-noite', { tipo: 'linear', ang: 200, paradas: [P('#0f2027', 0), P('#203a43', 50), P('#2c5364', 100)] }]
];
const PADRAO = { tipo: 'linear', ang: 90, forma: 'circle', cx: 50, cy: 50, paradas: [P('#8b7bff', 0), P('#ff7ab6', 100)] };
let g = { ...PADRAO, ...banco.ler('gg_atual', {}) }, sel = 0, salvos = banco.ler('gg_salvos', []);
g.paradas = g.paradas.map((p) => ({ ...p }));

/* ---------- Cores ---------- */
const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgbHex = (r, gg, b) => '#' + [r, gg, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const corCss = (p) => (p.a >= 100 ? p.cor : `rgba(${hexRgb(p.cor).join(', ')}, ${+(p.a / 100).toFixed(2)})`);
const ordenadas = (gr = g) => [...gr.paradas].sort((a, b) => a.pos - b.pos);
function corEm(pos) { // interpola para nova parada
  const ps = ordenadas(); if (pos <= ps[0].pos) return ps[0].cor; if (pos >= ps.at(-1).pos) return ps.at(-1).cor;
  const i = ps.findIndex((p) => p.pos >= pos), a = ps[i - 1], b = ps[i], t = (pos - a.pos) / (b.pos - a.pos || 1);
  const [r1, g1, b1] = hexRgb(a.cor), [r2, g2, b2] = hexRgb(b.cor);
  return rgbHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}
function cssGrad(gr = g) {
  const stops = ordenadas(gr).map((p) => `${corCss(p)} ${p.pos}%`).join(', ');
  if (gr.tipo === 'linear') return `linear-gradient(${gr.ang}deg, ${stops})`;
  if (gr.tipo === 'radial') return `radial-gradient(${gr.forma || 'circle'} at ${gr.cx ?? 50}% ${gr.cy ?? 50}%, ${stops})`;
  return `conic-gradient(from ${gr.ang ?? 0}deg at ${gr.cx ?? 50}% ${gr.cy ?? 50}%, ${stops})`;
}
function media() { const ps = g.paradas; const s = ps.reduce((acc, p) => hexRgb(p.cor).map((v, i) => acc[i] + v), [0, 0, 0]); return rgbHex(...s.map((v) => v / ps.length)); }

/* ---------- Render ---------- */
function render() {
  const css = cssGrad();
  document.documentElement.style.setProperty('--grad', css);
  $('.regua').style.background = `linear-gradient(90deg, ${ordenadas().map((p) => `${corCss(p)} ${p.pos}%`).join(', ')})`;
  // reaproveita os botões (para não perder o arraste em andamento)
  const bts = $$('.parada');
  if (bts.length !== g.paradas.length) $('#paradas').innerHTML = g.paradas.map((_, i) => `<button class="parada" data-i="${i}"><i></i></button>`).join('');
  $$('.parada').forEach((b, i) => { const p = g.paradas[i]; b.classList.toggle('sel', i === sel); b.style.left = p.pos + '%'; b.firstChild.style.background = corCss(p); b.setAttribute('aria-label', `Cor ${p.cor} em ${p.pos}%`); });
  const p = g.paradas[sel];
  $('#p-cor').value = p.cor; if (document.activeElement !== $('#p-hex')) $('#p-hex').value = p.cor.toUpperCase();
  if (document.activeElement !== $('#p-pos')) $('#p-pos').value = p.pos;
  $('#p-alfa').value = p.a; $('#p-tirar').disabled = g.paradas.length <= 2;
  $$('[data-tipo]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tipo === g.tipo));
  $('#ctrl-linear').hidden = g.tipo === 'radial'; $('#ctrl-radial').hidden = g.tipo === 'linear';
  $('#ctrl-linear label').firstChild.textContent = g.tipo === 'conic' ? 'Começa em ' : 'Ângulo ';
  $('#ang').value = g.ang; $('#ang-v').textContent = g.ang + '°'; $('#dial-mao').style.transform = `rotate(${g.ang + 180}deg)`; $('#dial').setAttribute('aria-valuenow', g.ang);
  $('#rad-forma').value = g.forma || 'circle'; $('#cx').value = g.cx ?? 50; $('#cy').value = g.cy ?? 50;
  $('#css').textContent = ($('#fallback').checked ? `background: ${media()};\n` : '') + `background: ${css};`;
  banco.salvar('gg_atual', g);
}
function renderGaleria() {
  const item = (nome, gr, i, tirar) => `<li class="amostra"><button class="usar" data-${tirar ? 'salvo' : 'pronto'}="${i}"><span class="cor" style="background:${cssGrad(gr)}"></span><span class="nome">${escapar(nome)}</span></button>${tirar ? `<button class="tirar" data-tirar="${i}" aria-label="Apagar">✕</button>` : ''}</li>`;
  $('#prontos').innerHTML = PRONTOS.map(([n, gr], i) => item(n, gr, i)).join('');
  $('#salvos').innerHTML = salvos.map((gr, i) => item(`Salvo ${i + 1}`, gr, i, true)).join('');
  $('#t-salvos').hidden = !salvos.length;
}
function aplicar(gr) { g = { ...PADRAO, ...JSON.parse(JSON.stringify(gr)) }; sel = 0; render(); }

/* ---------- Paradas: clicar, arrastar, editar ---------- */
const pctNaRegua = (x) => { const r = $('#regua').getBoundingClientRect(); return Math.max(0, Math.min(100, Math.round(((x - r.left) / r.width) * 100))); };
$('#regua').addEventListener('click', (e) => { const pos = pctNaRegua(e.clientX); g.paradas.push(P(corEm(pos), pos)); sel = g.paradas.length - 1; render(); });
let arrastando = null;
$('#paradas').addEventListener('pointerdown', (e) => {
  const b = e.target.closest('.parada'); if (!b) return;
  sel = +b.dataset.i; arrastando = { y0: e.clientY }; b.setPointerCapture(e.pointerId); render();
});
$('#paradas').addEventListener('pointermove', (e) => {
  if (!arrastando) return;
  // puxar para baixo remove a cor (como em editores de imagem)
  if (e.clientY - arrastando.y0 > 60 && g.paradas.length > 2) { g.paradas.splice(sel, 1); sel = 0; arrastando = null; render(); toast('Cor removida'); return; }
  g.paradas[sel].pos = pctNaRegua(e.clientX); render();
});
addEventListener('pointerup', () => { arrastando = null; });
$('#paradas').addEventListener('keydown', (e) => {
  const b = e.target.closest('.parada'); if (!b) return;
  const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (d) { e.preventDefault(); sel = +b.dataset.i; const p = g.paradas[sel]; p.pos = Math.max(0, Math.min(100, p.pos + d * (e.shiftKey ? 10 : 1))); render(); $(`.parada[data-i="${sel}"]`).focus(); }
  if (e.key === 'Delete' && g.paradas.length > 2) { g.paradas.splice(+b.dataset.i, 1); sel = 0; render(); }
});
$('#p-cor').addEventListener('input', (e) => { g.paradas[sel].cor = e.target.value; render(); });
$('#p-hex').addEventListener('input', (e) => { let v = e.target.value.trim(); if (!v.startsWith('#')) v = '#' + v; if (/^#[0-9a-f]{3}$/i.test(v)) v = '#' + [...v.slice(1)].map((c) => c + c).join(''); if (/^#[0-9a-f]{6}$/i.test(v)) { g.paradas[sel].cor = v.toLowerCase(); render(); } });
$('#p-pos').addEventListener('input', (e) => { const v = Math.max(0, Math.min(100, +e.target.value || 0)); g.paradas[sel].pos = v; render(); });
$('#p-alfa').addEventListener('input', (e) => { g.paradas[sel].a = +e.target.value; render(); });
$('#p-tirar').addEventListener('click', () => { if (g.paradas.length <= 2) return; g.paradas.splice(sel, 1); sel = 0; render(); });

/* ---------- Ângulo ---------- */
function angDoPonteiro(e) { const r = $('#dial').getBoundingClientRect(); const a = Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180 / Math.PI; return (Math.round(a) + 360) % 360; }
let girando = false;
$('#dial').addEventListener('pointerdown', (e) => { girando = true; $('#dial').setPointerCapture(e.pointerId); g.ang = angDoPonteiro(e); render(); });
$('#dial').addEventListener('pointermove', (e) => { if (!girando) return; let a = angDoPonteiro(e); if (e.shiftKey) a = Math.round(a / 15) * 15; g.ang = a % 360; render(); });
$('#dial').addEventListener('pointerup', () => { girando = false; });
$('#dial').addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (d) { e.preventDefault(); g.ang = (g.ang + d * (e.shiftKey ? 15 : 1) + 360) % 360; render(); } });
$('#ang').addEventListener('input', (e) => { g.ang = +e.target.value; render(); });
$('#atalhos-ang').innerHTML = [[0, '↑'], [45, '↗'], [90, '→'], [135, '↘'], [180, '↓'], [225, '↙'], [270, '←'], [315, '↖']].map(([a, s]) => `<button data-ang="${a}" aria-label="${a} graus">${s}</button>`).join('');
$('#atalhos-ang').addEventListener('click', (e) => { const b = e.target.closest('[data-ang]'); if (b) { g.ang = +b.dataset.ang; render(); } });
$('#rad-forma').addEventListener('change', (e) => { g.forma = e.target.value; render(); });
$('#cx').addEventListener('input', (e) => { g.cx = +e.target.value; render(); });
$('#cy').addEventListener('input', (e) => { g.cy = +e.target.value; render(); });

/* ---------- Ações ---------- */
$$('[data-tipo]').forEach((b) => b.addEventListener('click', () => { g.tipo = b.dataset.tipo; render(); }));
$$('[data-forma]').forEach((b) => b.addEventListener('click', () => {
  $$('[data-forma]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  const f = $('#forma'); f.className = 'previa__forma ' + (b.dataset.forma === 'ret' ? '' : b.dataset.forma);
  f.textContent = b.dataset.forma === 'botao' ? 'Começar agora' : b.dataset.forma === 'texto' ? 'Degradê' : '';
}));
$('#aleatorio').addEventListener('click', () => {
  const h = Math.random() * 360, n = 2 + Math.floor(Math.random() * 2);
  const hsl = (hh, s, l) => { const a = s * Math.min(l, 1 - l), f = (k) => { const kk = (k + hh / 30) % 12; return l - a * Math.max(-1, Math.min(kk - 3, 9 - kk, 1)); }; return rgbHex(f(0) * 255, f(8) * 255, f(4) * 255); };
  g.paradas = Array.from({ length: n }, (_, i) => P(hsl((h + i * (40 + Math.random() * 60)) % 360, 0.7 + Math.random() * 0.25, 0.5 + Math.random() * 0.15), Math.round((i / (n - 1)) * 100)));
  g.ang = Math.round(Math.random() * 24) * 15; sel = 0; render();
});
$('#inverter').addEventListener('click', () => { g.paradas.forEach((p) => { p.pos = 100 - p.pos; }); render(); });
$('#salvar').addEventListener('click', () => { const s = JSON.stringify(g); if (salvos.some((x) => JSON.stringify(x) === s)) return toast('Esse degradê já está salvo'); salvos.unshift(JSON.parse(s)); salvos = salvos.slice(0, 24); banco.salvar('gg_salvos', salvos); renderGaleria(); toast('Degradê salvo ♥'); });
$('#copiar').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('#css').textContent); toast('CSS copiado!'); } catch { toast('Não foi possível copiar'); } });
$('#fallback').addEventListener('change', render);
$('.galeria').addEventListener('click', (e) => {
  const t = e.target.closest('[data-tirar]'); if (t) { salvos.splice(+t.dataset.tirar, 1); banco.salvar('gg_salvos', salvos); renderGaleria(); return; }
  const b = e.target.closest('.usar'); if (!b) return;
  aplicar(b.dataset.pronto != null ? PRONTOS[+b.dataset.pronto][1] : salvos[+b.dataset.salvo]);
  if (innerWidth < 900) scrollTo({ top: 0, behavior: 'smooth' });
});

/* ---------- PNG ---------- */
$('#png').addEventListener('click', () => {
  const W = 1920, H = 1080, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const cx = (g.cx ?? 50) / 100 * W, cy = (g.cy ?? 50) / 100 * H;
  let gr;
  if (g.tipo === 'linear') {
    const a = g.ang * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), len = Math.abs(W * dx) + Math.abs(H * dy);
    gr = c.createLinearGradient(W / 2 - dx * len / 2, H / 2 - dy * len / 2, W / 2 + dx * len / 2, H / 2 + dy * len / 2);
  } else if (g.tipo === 'radial') {
    const r = Math.max(...[[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => Math.hypot(x - cx, y - cy)));
    if (g.forma === 'ellipse') { c.translate(cx, cy); c.scale(W / H, 1); c.translate(-cx, -cy); }
    gr = c.createRadialGradient(cx, cy, 0, cx, cy, g.forma === 'ellipse' ? r * H / W * 1.0 : r);
  } else gr = c.createConicGradient((g.ang - 90) * Math.PI / 180, cx, cy);
  ordenadas().forEach((p) => gr.addColorStop(p.pos / 100, corCss(p)));
  c.fillStyle = gr; c.fillRect(-W, -H, W * 3, H * 3);
  const a = document.createElement('a'); a.download = 'degrade.png'; a.href = cv.toDataURL('image/png'); a.click();
  toast('PNG 1920×1080 baixado');
});

let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2200); }
render(); renderGaleria();
