// Gera a apostila do Tampou! (HTML -> PDF A4) a partir das fases do jogo.
// Uso: node apostila.js fases.json saida.pdf <pasta @fontsource> <pasta das imagens 3D em jpg>
// As imagens 3D saem do próprio jogo: node fotos3d.js ... e depois python3 cortar.py (deixa só a matriz, em jpg)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const [, , LV = 'fases.json', OUT = 'apostila.pdf', FONTS = 'node_modules/@fontsource', IMGS = 'fotos3d-jpg'] = process.argv;
const img3d = (w, i) => `data:image/jpeg;base64,${fs.readFileSync(path.join(IMGS, `m${w + 1}-f${String(i + 1).padStart(2, '0')}.jpg`)).toString('base64')}`;
const W = JSON.parse(fs.readFileSync(LV));
const GW = 10, GH = 8;
const font = (fam, file) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(FONTS, fam, 'files', file)).toString('base64')}) format('woff2')`;

/* ---------- cores (as mesmas do jogo) ---------- */
const C = { blue: '#2f7fe6', blueD: '#1d5cc0', red: '#e2342f', redD: '#b3201c', yel: '#f6c01e', yelD: '#c99700', ink: '#1d2433', muted: '#5d6675',
  cube: '#3f66d0', cubeL: '#6c8de6', cubeD: '#22397a', barrel: ['#c8472f', '#e39a22', '#3a5bb8'], crate: '#c48a4c', crateD: '#7e5226',
  sand: '#dcc58e', sandD: '#9a7f45', floor: '#f8f5f0', floor2: '#efe9e0', line: '#cdc2b2', goal: '#d9f0d0', goalD: '#4a9d4f' };
const WC = [{ c: C.blue, d: C.blueD, soft: '#e6f0fd' }, { c: C.red, d: C.redD, soft: '#fde8e7' }];
const BOX = ['#c8472f', '#3a5bb8', '#e39a22', '#3f9a5c', '#2a9aa8', '#8a5cc2'];

/* ---------- peças desenhadas (mm) ---------- */
const ROT = { U: 0, R: 90, D: 180, L: 270 };
const arrowPath = 'M0,-9.5 L9,0 L3.5,0 L3.5,9.5 L-3.5,9.5 L-3.5,0 L-9,0 Z';
function capSVG(c, x, y, r = 5) { // tampinha PET colorida
  const k = r / 12, [o, i] = c.t === 'A' ? [C.blueD, C.blue] : c.t === 'R' ? [C.redD, C.red] : [C.yelD, C.yel];
  const base = `<circle r="${r}" fill="${o}"/><circle r="${r * .84}" fill="${i}"/><ellipse cx="${-r * .3}" cy="${-r * .42}" rx="${r * .32}" ry="${r * .14}" fill="#fff" opacity=".28" transform="rotate(-25 ${-r * .3} ${-r * .42})"/>`;
  const sym = c.t === 'A' ? `<path d="${arrowPath}" transform="rotate(${ROT[c.d]}) scale(${k})" fill="#fff"/>`
    : `<text y="${r * .37}" font-size="${r * 1.08}" text-anchor="middle" fill="${c.t === 'R' ? '#fff' : C.ink}" font-family="Fredoka" font-weight="700">${c.t === 'R' ? 'R' : c.v}</text>`;
  return `<g transform="translate(${x},${y})">${base}${sym}</g>`;
}
function cube(x, y, s, happy = false) { // contêiner azul visto de cima, com olhinhos
  const h = s / 2, rid = [];
  for (let i = 1; i < 6; i++) rid.push(`<line x1="${-h + i * s / 6}" y1="${-h + 1}" x2="${-h + i * s / 6}" y2="${h - 1}" stroke="${C.cubeL}" stroke-width="${s * .035}"/>`);
  const ey = s * .02, er = s * .17, pr = s * .085;
  return `<g transform="translate(${x},${y})"><rect x="${-h}" y="${-h}" width="${s}" height="${s}" rx="${s * .08}" fill="${C.cube}" stroke="${C.cubeD}" stroke-width="${s * .03}"/>${rid.join('')}
  ${[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<rect x="${a * h - (a > 0 ? s * .16 : 0)}" y="${b * h - (b > 0 ? s * .16 : 0)}" width="${s * .16}" height="${s * .16}" rx="${s * .02}" fill="${C.cubeD}"/>`).join('')}
  <circle cx="${-s * .2}" cy="${ey}" r="${er}" fill="#fff" stroke="${C.cubeD}" stroke-width="${s * .02}"/><circle cx="${s * .2}" cy="${ey}" r="${er}" fill="#fff" stroke="${C.cubeD}" stroke-width="${s * .02}"/>
  <circle cx="${-s * .17}" cy="${ey + s * .03}" r="${pr}" fill="${C.ink}"/><circle cx="${s * .23}" cy="${ey + s * .03}" r="${pr}" fill="${C.ink}"/>
  <circle cx="${-s * .145}" cy="${ey}" r="${pr * .32}" fill="#fff"/><circle cx="${s * .255}" cy="${ey}" r="${pr * .32}" fill="#fff"/>
  ${happy ? `<path d="M${-s * .12},${s * .27} Q0,${s * .38} ${s * .12},${s * .27}" fill="none" stroke="#fff" stroke-width="${s * .04}" stroke-linecap="round"/>` : ''}</g>`;
}
function flag(x, y, s) { // bandeira quadriculada
  const fw = s * .44, fh = s * .3, q = fw / 4, sq = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) sq.push(`<rect x="${i * q}" y="${j * fh / 3}" width="${q + .05}" height="${fh / 3 + .05}" fill="${(i + j) % 2 ? '#fff' : C.ink}"/>`);
  return `<g transform="translate(${x},${y})"><ellipse cx="0" cy="${s * .32}" rx="${s * .12}" ry="${s * .04}" fill="#000" opacity=".18"/>
  <line x1="0" y1="${s * .32}" x2="0" y2="${-s * .34}" stroke="${C.ink}" stroke-width="${s * .045}" stroke-linecap="round"/>
  <g transform="translate(0,${-s * .34})">${sq.join('')}<rect width="${fw}" height="${fh}" fill="none" stroke="${C.ink}" stroke-width="${s * .02}"/></g></g>`;
}
function goal(x, y, s) {
  const h = s / 2;
  return `<g transform="translate(${x},${y})"><rect x="${-h + .7}" y="${-h + .7}" width="${s - 1.4}" height="${s - 1.4}" rx="1.5" fill="${C.goal}" stroke="${C.goalD}" stroke-width=".8" stroke-dasharray="2 1.2"/>${flag(-s * .1, s * .02, s)}</g>`;
}
const tkind = (x, y) => (x * 7 + y * 13) % 3;
function tower(x, y, s, kind, col = (x + y) % 3, ox = 0, oy = 0) {
  const r = s * .38;
  if (kind === 0) { const f = C.barrel[col]; return `<g transform="translate(${ox},${oy})"><circle r="${r}" fill="${f}" stroke="${C.ink}" stroke-width=".55"/><circle r="${r * .74}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="${r * .12}"/><circle r="${r * .25}" fill="${C.ink}" opacity=".55"/><circle cx="${r * .42}" cy="${-r * .1}" r="${r * .1}" fill="${C.ink}" opacity=".45"/></g>`; } // barril
  if (kind === 1) return `<g transform="translate(${ox},${oy})"><circle r="${r * 1.06}" fill="#24262c" stroke="#000" stroke-width=".4"/><circle r="${r * .82}" fill="none" stroke="#5a5e68" stroke-width="${r * .1}" stroke-dasharray="${r * .22} ${r * .14}"/><circle r="${r * .44}" fill="#a9adb4" stroke="#000" stroke-width=".4"/></g>`; // pneus
  const h = r * .98; return `<g transform="translate(${ox},${oy})"><rect x="${-h}" y="${-h}" width="${2 * h}" height="${2 * h}" rx=".6" fill="${C.crate}" stroke="${C.crateD}" stroke-width=".8"/><rect x="${-h + 1.3}" y="${-h + 1.3}" width="${2 * h - 2.6}" height="${2 * h - 2.6}" fill="none" stroke="${C.crateD}" stroke-width=".7"/><path d="M${-h + 1.3},${h - 1.3} L${h - 1.3},${-h + 1.3}" stroke="${C.crateD}" stroke-width="1.4"/></g>`; // caixas
}
const towerAt = (x, y, cx, cy, s) => tower(x, y, s, tkind(x, y), (x + y) % 3, cx, cy);
function sandbags(x1, y1, x2, y2, t = 2.6) { // fileira de sacos de areia
  const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.round(L / (t * 1.25))), out = [];
  for (let i = 0; i < n; i++) { const f = (i + .5) / n, x = x1 + (x2 - x1) * f, y = y1 + (y2 - y1) * f, a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    out.push(`<ellipse cx="${x}" cy="${y}" rx="${L / n * .58}" ry="${t * .66}" transform="rotate(${a} ${x} ${y})" fill="${C.sand}" stroke="${C.sandD}" stroke-width=".5"/>`); }
  return out.join('');
}
function containerRow(x, y, w, h, vertical, col) { // contêineres coloridos da borda
  const out = [`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx=".5" fill="${col}" stroke="${C.ink}" stroke-opacity=".55" stroke-width=".45"/>`];
  const L = vertical ? h : w, n = Math.floor(L / 1.7);
  for (let i = 1; i < n; i++) { const p = i * L / n; out.push(vertical ? `<line x1="${x + .7}" y1="${y + p}" x2="${x + w - .7}" y2="${y + p}" stroke="#000" stroke-opacity=".22" stroke-width=".4"/>` : `<line x1="${x + p}" y1="${y + .7}" x2="${x + p}" y2="${y + h - .7}" stroke="#000" stroke-opacity=".22" stroke-width=".4"/>`); }
  return out.join('');
}

/* ---------- mapa colorido de uma fase ---------- */
function mapSVG(l, c = 16, seed = 0) {
  const F = 8, bw = GW * c, bh = GH * c, Wt = bw + 2 * F, Ht = bh + 2 * F, ox = F, oy = F, out = [];
  out.push(`<svg viewBox="0 0 ${Wt} ${Ht}" width="${Wt}mm" height="${Ht}mm" xmlns="http://www.w3.org/2000/svg">`);
  out.push(`<rect width="${Wt}" height="${Ht}" rx="2.5" fill="#d9d3ca"/>`);
  const seg = (L, parts) => { const r = []; let p = 0; for (const f of parts) { r.push([p, L * f]); p += L * f; } return r; };
  let k = seed;
  for (const [p, len] of seg(Wt, [.3, .25, .25, .2])) out.push(containerRow(p + .5, .5, len - 1, F - 1.3, false, BOX[k++ % BOX.length]));
  for (const [p, len] of seg(bh + F, [.34, .33, .33])) { out.push(containerRow(.5, p + F - .4 + .5, F - 1.3, len - 1, true, BOX[k++ % BOX.length])); out.push(containerRow(Wt - F + .8, p + F - .4 + .5, F - 1.3, len - 1, true, BOX[(k + 2) % BOX.length])); }
  out.push(sandbags(F * .9, Ht - F / 2, Wt - F * .9, Ht - F / 2, 3));
  out.push(`<rect x="${ox}" y="${oy}" width="${bw}" height="${bh}" fill="${C.floor}"/>`);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if ((x + y) % 2) out.push(`<rect x="${ox + x * c}" y="${oy + y * c}" width="${c}" height="${c}" fill="${C.floor2}"/>`);
  for (let i = 0; i <= GW; i++) out.push(`<line x1="${ox + i * c}" y1="${oy}" x2="${ox + i * c}" y2="${oy + bh}" stroke="${C.line}" stroke-width=".4"/>`);
  for (let j = 0; j <= GH; j++) out.push(`<line x1="${ox}" y1="${oy + j * c}" x2="${ox + bw}" y2="${oy + j * c}" stroke="${C.line}" stroke-width=".4"/>`);
  out.push(`<rect x="${ox}" y="${oy}" width="${bw}" height="${bh}" fill="none" stroke="#7a6f60" stroke-width=".8"/>`);
  const cx = x => ox + x * c + c / 2, cy = y => oy + y * c + c / 2;
  out.push(goal(cx(l.g[0]), cy(l.g[1]), c));
  for (const [x, y] of l.towers) out.push(towerAt(x, y, cx(x), cy(y), c));
  for (const w of l.walls) out.push(w.o === 'h' ? sandbags(ox + w.x * c + .6, oy + w.y * c, ox + (w.x + w.len) * c - .6, oy + w.y * c, 3) : sandbags(ox + w.x * c, oy + w.y * c + .6, ox + w.x * c, oy + (w.y + w.len) * c - .6, 3));
  out.push(cube(cx(l.s[0]), cy(l.s[1]), c * .76));
  out.push('</svg>');
  return out.join('');
}
// espaços das tampinhas: neutros (sem cor) para o leitor de fotos só ver as tampinhas
function slotsSVG(n = 12, cols = 6, pitch = 31, r = 14.5) {
  const rows = Math.ceil(n / cols), Wt = cols * pitch, Ht = rows * pitch, out = [`<svg viewBox="0 0 ${Wt} ${Ht}" width="${Wt}mm" height="${Ht}mm" xmlns="http://www.w3.org/2000/svg">`];
  for (let i = 0; i < n; i++) { const x = (i % cols) * pitch + pitch / 2, y = Math.floor(i / cols) * pitch + pitch / 2;
    out.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#a9a9a9" stroke-width=".7" stroke-dasharray="2.2 1.6"/><text x="${x}" y="${y + 3.4}" font-size="10" text-anchor="middle" fill="#cfcfcf" font-family="Fredoka" font-weight="600">${i + 1}</text>`);
    if (i % cols < cols - 1) out.push(`<path d="M${x + r + .9},${y - 1.2} l1.6,1.2 l-1.6,1.2" fill="none" stroke="#c4c4c4" stroke-width=".5"/>`); }
  out.push('</svg>'); return out.join('');
}
const compass = (w = 30) => `<svg viewBox="-17 -17 34 34" width="${w}mm" height="${w}mm"><circle r="16.3" fill="#fff" stroke="#d6dbe3" stroke-width=".7"/>
${['U', 'R', 'D', 'L'].map(d => `<path d="${arrowPath}" transform="rotate(${ROT[d]}) translate(0,-6.4) scale(.4)" fill="${C.blue}"/>`).join('')}
<circle r="2.2" fill="${C.cube}"/>
<text y="-12.3" font-size="3.4" text-anchor="middle" font-family="Fredoka" font-weight="700" fill="${C.ink}">cima</text><text y="14.8" font-size="3.4" text-anchor="middle" font-family="Fredoka" font-weight="700" fill="${C.ink}">baixo</text>
<text x="-15.6" y="-3.2" font-size="3" font-family="Fredoka" font-weight="700" fill="${C.ink}">esq.</text><text x="15.6" y="-3.2" font-size="3" text-anchor="end" font-family="Fredoka" font-weight="700" fill="${C.ink}">dir.</text></svg>`;
const starSVG = (n = 3, s = 6, col = '#f6b800') => `<svg viewBox="0 0 ${n * 12} 12" width="${n * s}mm" height="${s}mm">${Array.from({ length: n }, (_, i) => `<path transform="translate(${i * 12 + 6},6.3)" d="M0,-5.4 L1.6,-1.7 L5.4,-1.6 L2.5,0.9 L3.4,4.8 L0,2.7 L-3.4,4.8 L-2.5,0.9 L-5.4,-1.6 L-1.6,-1.7 Z" fill="${col}" stroke="#b07f00" stroke-width=".5"/>`).join('')}</svg>`;
const dots = n => `<svg viewBox="0 0 ${n * 8.2} 8" width="${n * 8.2 * .78}mm" height="${8 * .78}mm">${Array.from({ length: n }, (_, i) => `<circle cx="${i * 8.2 + 4.1}" cy="4" r="3.4" fill="#fff" stroke="#8a93a3" stroke-width=".8"/><circle cx="${i * 8.2 + 4.1}" cy="4" r="2.4" fill="none" stroke="#c3c9d3" stroke-width=".5"/>`).join('')}</svg>`;
const logoHTML = (cls = '') => `<span class="logo ${cls}">Tamp<svg class="lc" viewBox="-12 -12 24 24">${capSVG({ t: 'A', d: 'R' }, 0, 0, 11.5)}</svg>u!</span>`;

/* ---------- página de fase ---------- */
// página de fase: imagem 3D real do jogo (só a matriz, fundo branco), fase em destaque e espaço das tampinhas
function slots3(n = 12, cols = 6, pitch = 31, r = 14.6) {
  const Wt = cols * pitch, Ht = Math.ceil(n / cols) * pitch, o = [`<svg viewBox="0 0 ${Wt} ${Ht}" width="${Wt}mm" height="${Ht}mm">`];
  for (let k = 0; k < n; k++) { const x = (k % cols) * pitch + pitch / 2, y = Math.floor(k / cols) * pitch + pitch / 2;
    o.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#c9ced6" stroke-width=".6" stroke-dasharray="1.8 1.4"/><text x="${x}" y="${y + 2.6}" font-size="7.5" text-anchor="middle" fill="#cfd4db" font-family="Fredoka" font-weight="600">${k + 1}</text>`); }
  return o.join('') + '</svg>';
}
function levelPage(w, i) {
  const l = W[w].levels[i], wc = WC[w];
  return `<section class="page q" style="--w:${wc.c};--wd:${wc.d}">
  <div class="q-head"><div><div class="q-world">Mundo ${w + 1} · ${W[w].name}</div><div class="q-fase">Fase <b>${i + 1}</b></div><p class="q-hint">${l.h}.</p>${l.intro ? `<p class="q-new">${l.intro}</p>` : ''}</div>
    <div class="q-meta"><div class="n">${l.meta}</div><div class="t"><small>Meta</small><span>tampinhas</span><div class="d">${'<i></i>'.repeat(l.meta)}</div></div></div></div>
  <div class="q-shot"><img src="${img3d(w, i)}" alt=""></div>
  <div class="q-prog"><div class="q-pl"><b>Coloque as tampinhas aqui</b><span>da esquerda para a direita, de cima para baixo</span></div>${slots3()}</div>
  <div class="q-foot"><span class="q-logo">${logoHTML('ink')}</span><span>Tire a foto só das tampinhas e confira no aplicativo</span></div>
  </section>`;
}
const ex = (arr, r = 5.5, f = 2.3) => `<svg viewBox="0 0 ${arr.length * r * f} ${r * 2.3}" width="${arr.length * r * f}mm" height="${r * 2.3}mm">${arr.map((c, k) => capSVG(c, k * r * f + r * f / 2, r * 1.15, r)).join('')}</svg>`;
const A = d => ({ t: 'A', d }), RR = { t: 'R' }, N = v => ({ t: 'N', v });
const icon = (svg, w = 18, vb = '-9 -9 18 18') => `<svg viewBox="${vb}" width="${w}mm" height="${w}mm">${svg}</svg>`;

/* ---------- capa ---------- */
function portArt() {
  const stack = (x, y, cols) => cols.map((cl, j) => `<g transform="translate(${x},${y - j * 9})"><rect width="26" height="9" rx=".6" fill="${cl}" stroke="${C.ink}" stroke-opacity=".5" stroke-width=".4"/>${Array.from({ length: 12 }, (_, q) => `<line x1="${2 + q * 2}" y1="1" x2="${2 + q * 2}" y2="8" stroke="#000" stroke-opacity=".2" stroke-width=".45"/>`).join('')}</g>`).join('');
  return `<svg viewBox="0 0 186 118" width="186mm" height="118mm">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fcbef"/><stop offset="1" stop-color="#e9f3f4"/></linearGradient></defs>
  <rect width="186" height="118" rx="6" fill="url(#sky)"/>
  <circle cx="160" cy="22" r="10" fill="#ffd95a"/>
  <path d="M0,74 H186 V118 H0Z" fill="#3a9ccc"/><path d="M0,80 Q12,77 24,80 T48,80 T72,80 T96,80 T120,80 T144,80 T168,80 T192,80" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1"/>
  <path d="M10,62 L150,62 L142,76 L18,76 Z" fill="#2c3e66"/><rect x="18" y="72" width="124" height="2" fill="${C.red}"/>
  ${stack(24, 53, [BOX[0], BOX[2]])}${stack(52, 53, [BOX[1], BOX[3], BOX[4]])}${stack(80, 53, [BOX[2], BOX[5]])}${stack(108, 53, [BOX[3]])}
  <rect x="132" y="40" width="10" height="22" fill="#f2f2f2" stroke="${C.ink}" stroke-opacity=".4" stroke-width=".4"/><rect x="133.5" y="43" width="7" height="3" fill="#6fa8d8"/>
  <path d="M164,104 V34 M176,104 V34 M160,34 H186 M164,46 L176,34 M164,34 L176,46" stroke="${C.yel}" stroke-width="2.2" fill="none"/>
  <path d="M0,96 H186 V118 H0Z" fill="#b9b2a8"/><path d="M0,96 H186" stroke="#7b7266" stroke-width="1"/>
  ${Array.from({ length: 18 }, (_, q) => `<rect x="${q * 10.4}" y="96" width="5.2" height="2.2" fill="${C.yel}"/>`).join('')}
  <g transform="translate(93,82)">${cube(0, 0, 34, true)}</g>
  ${capSVG(A('R'), 30, 106, 8)}${capSVG(RR, 52, 109, 8)}${capSVG(N(3), 134, 109, 8)}${capSVG(A('U'), 156, 106, 8)}
  <path d="M40,24 q3,-3 6,0 q3,-3 6,0 M60,16 q2.4,-2.4 4.8,0 q2.4,-2.4 4.8,0" fill="none" stroke="${C.ink}" stroke-width=".9" stroke-linecap="round"/></svg>`;
}
const cover = `<section class="page cover">
  <div class="ctop">${logoHTML('xl')}<p class="tag">Tampou, rolou!</p><p class="sub">Programe o contêiner com tampinhas de garrafa</p></div>
  <div class="art"><img src="${img3d(0, 0)}" alt=""></div>
  <div class="cbot"><div class="wpills"><span style="background:${C.blue}">Mundo 1 · Sequência</span><span style="background:${C.red}">Mundo 2 · Repetição</span><span style="background:${C.ink}">100 fases</span></div>
  <div class="who"><span>Nome:</span><i></i></div><div class="who"><span>Turma:</span><i></i><span>Grupo:</span><i></i></div></div></section>`;

/* ---------- como jogar (para o 1º ano: pouco texto, muita figura) ---------- */
const howto = `<section class="page text"><header class="band" style="--w:${C.ink}"><div class="bl">${logoHTML('sm')}</div><div class="fase t">Como jogar</div></header>
  <div class="goalrow">${icon(cube(0, 0, 14, true), 22)}<span class="big-arrow">➜</span>${icon(goal(0, 0, 17), 22)}<p>Leve o <b>contêiner</b> até a <b>bandeira</b>.</p></div>
  <h2>Cada tampinha é uma ordem</h2>
  <div class="caps3">
   <div style="--k:${C.blue}">${ex([A('U')], 10)}<h3>Seta</h3><p>Anda <b>1 casa</b>.</p></div>
   <div style="--k:${C.red}">${ex([RR], 10)}<h3>R</h3><p><b>Repete</b>.<br><small>Mundo 2</small></p></div>
   <div style="--k:${C.yel}">${ex([N(3)], 10)}<h3>Número</h3><p><b>Quantas vezes</b>.<br><small>Mundo 2</small></p></div></div>
  <div class="two"><div><h2>A seta segue a folha</h2>${compass(44)}</div>
  <div><h2>Não pode passar</h2><div class="obs">
   <div>${icon(tower(0, 0, 17, 0, 0), 12)}${icon(tower(0, 0, 17, 1), 12)}${icon(tower(0, 0, 17, 2), 12)}<span>Torre</span></div>
   <div>${icon(sandbags(-8, 0, 8, 0, 3.4), 16)}<span>Muro</span></div>
   <div><svg viewBox="0 0 30 12" width="24mm" height="9.6mm"><path d="M2,11 V2 H28" fill="none" stroke="#8d939c" stroke-width="1.4"/><path d="M8,2 V11 M14,2 V11 M20,2 V11 M2,7 H28" stroke="#aeb3bb" stroke-width=".6"/></svg><span>Beirada</span></div></div></div></div>
  <h2>Repetição <small>(Mundo 2)</small></h2>
  <div class="exrow">${ex([RR, N(3), A('R'), A('D'), RR], 7)}<span class="eq">=</span>${ex([A('R'), A('D'), A('R'), A('D'), A('R'), A('D')], 5)}</div>
  <h2>Meta e estrelas</h2>
  <div class="starrow"><div>${starSVG(1, 7)}<span>chegou</span></div><div>${starSVG(2, 7)}<span>quase a meta</span></div><div>${starSVG(3, 7)}<span>bateu a meta</span></div></div>
  <div class="teacher"><b>Para o professor: conferindo com o celular</b><ol><li>No aplicativo <b>Tampou!</b>, escolha o mundo e a fase.</li><li>Toque em <b>Ler tampinhas</b> e aponte a câmera <b>de cima</b>: o contêiner faz o programa na tela.</li><li>Apareceu <b>?</b> em uma tampinha? Chegue mais perto ou toque em <b>Revisar</b>.</li></ol><p>As setas são absolutas: a seta para cima sempre leva para o alto da folha, não importa para onde o contêiner olha. Chegou à bandeira com qualquer número de tampinhas, vale. A meta é o menor número possível.</p></div></section>`;

// adesivos redondos com desenho preto: servem em tampinha de qualquer cor
const label = (i, c, inner) => { const x = 15.5 + (i % 6) * 31, y = 14.5 + Math.floor(i / 6) * 28.6; return `<g transform="translate(${x},${y})"><circle r="12.5" fill="#fff" stroke="#9aa1ac" stroke-width=".35" stroke-dasharray="1.4 1"/>${inner}</g>`; };
const letter = t => `<text y="6.7" font-size="19" text-anchor="middle" fill="#111" font-family="Fredoka" font-weight="700">${t}</text>`;
const plain = (body, r = 7) => `<svg viewBox="-9 -9 18 18" width="${r * 2.1}mm" height="${r * 2.1}mm"><circle r="8" fill="#fff" stroke="#111" stroke-width=".9"/>${body}</svg>`;
const prep = `<section class="page text"><header class="band" style="--w:${C.ink}"><div class="bl">${logoHTML('sm')}</div><div class="fase t">Preparando as tampinhas</div></header>
  <div class="need"><div>${plain(`<path d="${arrowPath}" transform="scale(.62)" fill="#111"/>`)}<b>12</b><span>setas</span></div><div>${plain('<text y="4.1" font-size="11.5" text-anchor="middle" fill="#111" font-family="Fredoka" font-weight="700">R</text>')}<b>3</b><span>letras R</span></div><div>${plain('<text y="4.1" font-size="11.5" text-anchor="middle" fill="#111" font-family="Fredoka" font-weight="700">4</text>')}<b>3</b><span>números</span></div><p>por grupo · tampinhas de garrafa PET de <b class="any">qualquer cor</b>, lisas por cima</p></div>
  <ul class="steps"><li>Recorte os círculos e cole um em cada tampinha, bem no meio. A cor da tampinha não importa: o aplicativo lê só o desenho.</li>
  <li>Os números vão de 2 a 9: use o que a fase pedir e guarde os outros.</li>
  <li>Prefere desenhar? Use caneta <b>escura em tampinha clara</b> e caneta <b>branca em tampinha escura</b>, com traço grosso.</li>
  <li>Fita adesiva transparente por cima deixa o adesivo mais durável.</li></ul>
  <div class="molds"><svg viewBox="0 0 186 116" width="186mm" height="116mm">
  ${Array.from({ length: 12 }, (_, i) => label(i, 0, `<path d="${arrowPath}" transform="scale(.98)" fill="#111"/>`)).join('')}
  ${['R', 'R', 'R', 'R', 2, 3, 4, 5, 6, 7, 8, 9].map((t, i) => label(12 + i, 0, letter(t))).join('')}</svg></div>
  <div class="anyc"><svg viewBox="0 0 186 26" width="186mm" height="26mm">${[['#e2342f', 'A'], ['#f4f4f2', 'A'], ['#23262d', 'R'], ['#2e9e5b', 2], ['#f6c01e', 'A'], ['#2f7fe6', 'R']].map(([c, t], i) => `<g transform="translate(${15.5 + i * 31},13)"><circle cy="1.1" r="11.4" fill="#000" opacity=".16"/><circle r="11.4" fill="${c}" stroke="#000" stroke-opacity=".28" stroke-width=".4"/><circle r="8.7" fill="#fff"/><g transform="scale(.7) rotate(${t === 'A' ? [0, 90, 0, 0, 180, 0][i] : 0})">${t === 'A' ? `<path d="${arrowPath}" transform="scale(.98)" fill="#111"/>` : letter(t)}</g></g>`).join('')}</svg><p>Todas estas funcionam.</p></div></section>`;
const divider = (w, txt, sample) => `<section class="page divider" style="--w:${WC[w].c};--wd:${WC[w].d}">${logoHTML('md w')}<div class="dn">Mundo ${w + 1}</div><div class="dt">${W[w].name}</div><p>${txt}</p><div class="samp">${sample}</div></section>`;
function key() {
  const rows = [];
  W.forEach((wd, w) => wd.levels.forEach((l, i) => rows.push(`<div class="kr"><b style="color:${WC[w].c}">M${w + 1}·${i + 1}</b><span class="km">meta ${l.meta}</span>${ex(l.sol, 2.25, 2.15)}</div>`)));
  const per = 50, pages = [];
  for (let p = 0; p * per < rows.length; p++) pages.push(`<section class="page text key"><header class="band" style="--w:${C.ink}"><div class="bl">${logoHTML('sm')}<span class="mundo">Para o professor</span></div><div class="fase t">Gabarito ${p + 1}</div></header><p class="small">Uma solução com o menor número de tampinhas (a meta) para cada fase. Outras soluções também valem: o aplicativo confere se o contêiner chega à bandeira.</p><div class="kg">${rows.slice(p * per, (p + 1) * per).join('')}</div></section>`);
  return pages.join('');
}

const css = `
@font-face{font-family:Fredoka;font-weight:600;src:${font('fredoka', 'fredoka-latin-600-normal.woff2')}}
@font-face{font-family:Fredoka;font-weight:700;src:${font('fredoka', 'fredoka-latin-700-normal.woff2')}}
@font-face{font-family:Nunito;font-weight:400;src:${font('nunito', 'nunito-latin-400-normal.woff2')}}
@font-face{font-family:Nunito;font-weight:700;src:${font('nunito', 'nunito-latin-700-normal.woff2')}}
@font-face{font-family:Nunito;font-weight:800;src:${font('nunito', 'nunito-latin-800-normal.woff2')}}
@page{size:A4;margin:0}*{box-sizing:border-box}
body{margin:0;font-family:Nunito,sans-serif;color:${C.ink};-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;padding:0 10mm 8mm;page-break-after:always;position:relative;overflow:hidden;display:flex;flex-direction:column}
.logo{font-family:Fredoka;font-weight:700;line-height:1;letter-spacing:-.2mm;display:inline-flex;align-items:center;white-space:nowrap}
.logo .lc{width:.82em;height:.82em;margin:0 .02em;transform:translateY(.04em)}
.logo.sm{font-size:7.5mm;color:#fff}.logo.xl{font-size:34mm;letter-spacing:-.8mm}.logo.md{font-size:12mm}.logo.w{color:#fff}
.band{margin:0 -10mm 4mm;padding:4mm 10mm;background:var(--w);color:#fff;display:flex;justify-content:space-between;align-items:center;min-height:24mm;border-radius:0 0 7mm 7mm}
.bl{display:flex;align-items:center;gap:4mm}
.mundo{background:#fff;color:var(--w);font-family:Fredoka;font-weight:700;font-size:6.4mm;padding:1.2mm 4.5mm;border-radius:10mm}
.fase{display:flex;align-items:center;gap:2.5mm;font-family:Fredoka;font-weight:700}
.fase small{font-size:7mm;font-weight:600;opacity:.9}.fase b{background:#fff;color:var(--w);font-size:12mm;min-width:17mm;height:17mm;padding:0 3mm;border-radius:9mm;display:flex;align-items:center;justify-content:center;line-height:1}
.fase.t{font-size:8.5mm}
.task{display:flex;align-items:center;gap:4mm;margin:0 0 3mm}
.metabox{display:flex;align-items:center;gap:3mm;background:var(--ws);border:.6mm solid var(--w);border-radius:5mm;padding:2mm 4mm 2mm 3mm}
.ml{font-family:Fredoka;font-weight:700;font-size:4.6mm;color:var(--wd);writing-mode:vertical-rl;transform:rotate(180deg);letter-spacing:.4mm;text-transform:uppercase}
.mn{width:17mm;height:17mm;border-radius:50%;background:#fff;border:1.2mm solid var(--w);color:var(--wd);font-family:Fredoka;font-weight:700;font-size:11mm;display:flex;align-items:center;justify-content:center;line-height:1;flex:none}
.mt{display:flex;flex-direction:column;gap:1mm}.mt b{font-family:Fredoka;font-weight:700;font-size:5.2mm}
.hintbox{flex:1}.hint{font-family:Fredoka;font-weight:600;font-size:5.4mm;margin:0;line-height:1.2}
.new{margin:1.5mm 0 0;font-size:4mm;background:${C.yel};border-radius:2mm;padding:1mm 2.5mm;display:inline-block;font-weight:800}
.map{display:flex;justify-content:center}
.prog{margin-top:auto;border:.6mm dashed #b9b9b9;border-radius:5mm;padding:1.5mm 1.4mm 1mm}
.pt{display:flex;align-items:center;justify-content:space-between;margin:0 2mm .5mm}.pt b{font-family:Fredoka;font-size:5.6mm;font-weight:700}
.cam{display:flex;align-items:center;gap:1.5mm;font-size:3.6mm;color:${C.muted};font-weight:800}
.cover{justify-content:space-between;align-items:center;text-align:center;padding:16mm 12mm 18mm}
.tag{font-family:Fredoka;font-weight:600;font-size:10mm;margin:3mm 0 1mm;color:${C.red}}.sub{font-size:5.4mm;margin:0;color:${C.muted};font-weight:800}
.art svg{border-radius:6mm}
.wpills{display:flex;gap:3mm;justify-content:center;margin:0 0 10mm}.wpills span{color:#fff;font-family:Fredoka;font-weight:700;font-size:5mm;padding:1.6mm 5mm;border-radius:10mm}
.who{display:flex;align-items:flex-end;gap:3mm;font-size:5.4mm;font-weight:800;width:176mm;margin-top:5mm}.who i{flex:1;border-bottom:.5mm solid ${C.ink};height:8mm}
.text h2{font-family:Fredoka;font-weight:700;font-size:7mm;margin:4mm 0 2mm}.text h2 small{font-size:4.6mm;color:${C.muted};font-weight:600}
.goalrow{display:flex;align-items:center;gap:4mm;background:#eef7ea;border-radius:6mm;padding:3mm 6mm}.goalrow p{font-family:Fredoka;font-weight:600;font-size:8mm;margin:0 0 0 4mm;line-height:1.15}.big-arrow{font-size:10mm;color:${C.muted}}
.caps3{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm}.caps3>div{border:.8mm solid var(--k);border-radius:6mm;padding:3mm;text-align:center}
.caps3 h3{font-family:Fredoka;font-weight:700;font-size:7mm;margin:1mm 0 0}.caps3 p{font-size:5.2mm;margin:0;line-height:1.2}.caps3 small{font-size:3.8mm;color:${C.muted}}
.two{display:grid;grid-template-columns:1fr 1.15fr;gap:6mm;align-items:start}.two>div:first-child{text-align:center}
.obs{display:grid;gap:3mm}.obs>div{display:flex;align-items:center;gap:2mm;background:#f6f3ee;border-radius:4mm;padding:2mm 3mm}.obs span{font-family:Fredoka;font-weight:700;font-size:6mm;margin-left:auto;color:${C.red}}
.exrow{display:flex;align-items:center;gap:3mm;flex-wrap:nowrap}.eq{font-family:Fredoka;font-size:9mm;font-weight:700}
.starrow{display:flex;gap:5mm}.starrow>div{flex:1;display:flex;flex-direction:column;align-items:center;gap:1mm;background:#fff8df;border-radius:4mm;padding:2.5mm}.starrow span{font-family:Fredoka;font-weight:600;font-size:4.8mm}
.teacher{margin-top:auto;border-top:.4mm solid #d6dbe3;padding-top:2.5mm;font-size:3.5mm;color:${C.muted};line-height:1.4}.teacher b{color:${C.ink};font-size:3.8mm}.teacher ol{margin:1mm 0;padding-left:5mm}.teacher p{margin:1mm 0 0;font-size:3.5mm}
.need{display:flex;align-items:center;gap:6mm;background:#f4f6fa;border-radius:6mm;padding:3mm 6mm;flex-wrap:wrap}.need>div{display:flex;align-items:center;gap:2mm}.need b{font-family:Fredoka;font-size:10mm}.need span{font-family:Fredoka;font-weight:600;font-size:5.4mm}.any{font-size:inherit!important;color:${C.ink}}.need p{margin:0;width:100%;font-size:4.2mm;color:${C.muted};font-weight:700}
.text li{font-size:4.3mm;line-height:1.45}.steps{padding-left:6mm;margin:4mm 0 1mm}.steps li{margin-bottom:1.4mm}
.molds{display:flex;justify-content:center;margin-top:4mm}
.anyc{margin-top:auto;text-align:center;border-top:.3mm solid #e3e6ec;padding-top:4mm}.anyc p{margin:1mm 0 0;font-family:Fredoka;font-weight:600;font-size:4.6mm;color:${C.muted}}
.divider{justify-content:center;align-items:center;text-align:center;gap:4mm;background:var(--w);color:#fff;padding:20mm}
.dn{font-family:Fredoka;font-weight:600;font-size:14mm;opacity:.92;margin-top:16mm}.dt{font-family:Fredoka;font-weight:700;font-size:28mm;line-height:1}
.divider p{font-family:Fredoka;font-weight:600;font-size:7.5mm;max-width:160mm;line-height:1.3;margin:4mm 0}
.samp{background:#fff;border-radius:8mm;padding:5mm 7mm;margin-top:4mm}
.small{font-size:3.6mm;color:${C.muted};margin:0 0 3mm}
.kg{display:grid;grid-template-columns:1fr 1fr;grid-auto-flow:column;grid-template-rows:repeat(25,auto);gap:1.3mm 6mm}.kr{display:flex;align-items:center;gap:2mm;border-bottom:.2mm solid #e3e6ec;padding-bottom:.8mm;font-size:3.3mm}.kr b{width:12mm;flex:none;font-family:Fredoka}.km{width:13mm;flex:none;color:${C.muted};white-space:nowrap}

.q{padding:13mm 12mm 10mm}.q:before{content:"";position:absolute;left:0;top:0;width:100%;height:3mm;background:var(--w)}
.q-head{display:flex;align-items:flex-end;justify-content:space-between;gap:6mm}
.q-world{display:flex;align-items:center;gap:2mm;font-family:Fredoka;font-weight:600;font-size:4.4mm;letter-spacing:.5mm;text-transform:uppercase;color:var(--w)}
.q-world:before{content:"";width:2.6mm;height:2.6mm;border-radius:50%;background:var(--w)}
.q-fase{font-family:Fredoka;font-weight:700;font-size:30mm;line-height:.86;letter-spacing:-.6mm;margin:2.5mm 0 0}.q-fase b{color:var(--w)}
.q-hint{font-family:Fredoka;font-weight:500;font-size:5.6mm;color:#7a8494;margin:3.5mm 0 0}
.q-new{display:inline-block;margin:2mm 0 0;font-family:Fredoka;font-weight:600;font-size:4.2mm;color:var(--wd);border:.4mm solid var(--w);border-radius:3mm;padding:.8mm 3mm}
.q-meta{display:flex;align-items:center;gap:4mm;background:#f4f6f9;border-radius:6mm;padding:4mm 6mm 4mm 5mm;margin-bottom:1mm;flex:none}
.q-meta .n{font-family:Fredoka;font-weight:700;font-size:17mm;line-height:.8}
.q-meta .t{display:flex;flex-direction:column;gap:1.6mm}
.q-meta small{font-family:Fredoka;font-weight:600;font-size:3.6mm;letter-spacing:.5mm;text-transform:uppercase;color:#7a8494}
.q-meta span{font-family:Fredoka;font-weight:600;font-size:5.4mm;line-height:1}
.q-meta .d{display:flex;gap:1.3mm;flex-wrap:wrap;max-width:44mm}.q-meta .d i{width:4.4mm;height:4.4mm;border-radius:50%;border:.5mm solid #b9c0ca;background:#fff}
.q-shot{margin-top:8mm;line-height:0}.q-shot img{width:100%;height:auto;display:block}
.q-prog{margin-top:auto;padding-top:5mm}
.q-pl{display:flex;align-items:baseline;justify-content:space-between;margin:0 1mm 2.2mm}.q-pl b{font-family:Fredoka;font-weight:600;font-size:5.6mm}.q-pl span{font-size:3.4mm;font-weight:700;color:#7a8494}
.q-foot{display:flex;justify-content:space-between;align-items:center;margin-top:5mm;font-size:3.2mm;font-weight:700;color:#7a8494}
.logo.ink{font-size:5.6mm;color:${C.ink}}
.art img{width:178mm;display:block}
`;
const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Tampou! Apostila de fases</title><style>${css}</style></head><body>
${cover}${howto}${prep}
${divider(0, 'Só setas! Leve o contêiner até a bandeira. Cuidado com as torres e os muros.', ex([A('R'), A('R'), A('U')], 10))}
${W[0].levels.map((_, i) => levelPage(0, i)).join('')}
${divider(1, 'Chegou a repetição! Use R e um número para repetir e gastar menos tampinhas.', ex([RR, N(4), A('R'), RR], 10))}
${W[1].levels.map((_, i) => levelPage(1, i)).join('')}
${key()}</body></html>`;

(async () => {
  fs.writeFileSync(OUT.replace(/\.pdf$/, '.html'), html);
  const b = await chromium.launch(), p = await b.newPage();
  await p.setContent(html, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: OUT, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await b.close(); console.log('ok', OUT);
})();
