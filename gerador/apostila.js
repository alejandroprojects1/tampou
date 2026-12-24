// Gera a apostila do Tampou! (HTML -> PDF A4) a partir das fases do jogo.
// Uso: node apostila.js fases.json saida.pdf <pasta com gabarito-400..800.woff2> <pasta das fases em jpg> <pasta das outras imagens>
// As imagens vêm da cena 3D em ../imagens (fases3d.py + compor.py, extras3d.py + limpa.py).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const [, , LV, OUT, FONTE, FASES, IMGS] = process.argv;
const SITE = 'https://alejandroprojects1.github.io/tampou/', SITE_TXT = SITE.replace(/^https:\/\/|\/$/g, '');
const W = JSON.parse(fs.readFileSync(LV)), LOGO = fs.readFileSync(path.join(__dirname, 'logo.txt'), 'utf8').trim();
const b64 = f => fs.readFileSync(f).toString('base64');
const img = (n, cls = '') => `<img class="${cls}" alt="" src="data:image/${n.endsWith('png') ? 'png' : 'jpeg'};base64,${b64(path.join(IMGS, n))}">`;
const foto = (w, i) => `<img alt="" src="data:image/jpeg;base64,${b64(path.join(FASES, `m${w + 1}-f${String(i + 1).padStart(2, '0')}.jpg`))}">`;

const C = { ink: '#14161b', muted: '#59606b', line: '#dfe2e7', soft: '#f3f4f5', blue: '#1266e3', red: '#d62a22', sun: '#ffc21a' };
const WC = [C.blue, C.red];
const A = d => ({ t: 'A', d }), R = { t: 'R' }, N = v => ({ t: 'N', v });
const ROT = { U: 0, R: 90, D: 180, L: 270 }, SETA = 'M0,-9.5 L9,0 L3.5,0 L3.5,9.5 L-3.5,9.5 L-3.5,0 L-9,0 Z';

/* ---------- peças ---------- */
const logo = `<svg class="logo" viewBox="0 -745 3839 985">${LOGO}</svg>`;
// tampinha de foto (tampa lisa renderizada + desenho) e tampinha simples (para o gabarito)
const cap = (c, mm) => `<span class="cap ${c.t}" style="width:${mm}mm;font-size:${mm * .6}mm">${c.t === 'A' ? `<svg viewBox="-12 -12 24 24"><path d="${SETA}" transform="rotate(${ROT[c.d]})"/></svg>` : `<b>${c.t === 'R' ? 'R' : c.v}</b>`}</span>`;
const caps = (a, mm) => `<span class="caps">${a.map(c => cap(c, mm)).join('')}</span>`;
const mini = (c, x, y, r) => `<g transform="translate(${x},${y})"><circle r="${r}" fill="${c.t === 'A' ? C.blue : c.t === 'R' ? C.red : C.sun}"/>${c.t === 'A' ? `<path d="${SETA}" transform="rotate(${ROT[c.d]}) scale(${r / 15})" fill="#fff"/>` : `<text y="${r * .43}" font-size="${r * 1.25}" text-anchor="middle" font-weight="700" fill="${c.t === 'R' ? '#fff' : '#2a1f00'}">${c.t === 'R' ? 'R' : c.v}</text>`}</g>`;
const ESTRELA = 'M0,-9.6 L2.9,-3.6 L9.4,-2.8 L4.6,1.8 L5.8,8.3 L0,5.1 L-5.8,8.3 L-4.6,1.8 L-9.4,-2.8 L-2.9,-3.6 Z';
const estrelas = (cheias, mm, total = 3) => `<svg class="est" viewBox="0 0 ${total * 22} 22" width="${total * mm}mm" height="${mm}mm">${Array.from({ length: total }, (_, i) => `<path transform="translate(${i * 22 + 11},11.6)" d="${ESTRELA}" fill="${i < cheias ? C.sun : '#fff'}" stroke="${i < cheias ? '#e2a400' : '#aab1bc'}" stroke-width="1.3" stroke-linejoin="round"/>`).join('')}</svg>`;
// painel de contêiner: cor do mundo com a chapa ondulada bem de leve
const chapa = (w, h, cor) => `<svg class="chapa" viewBox="0 0 ${w} ${h}" width="${w}mm" height="${h}mm"><defs><clipPath id="c${cor.slice(1)}${h}"><rect width="${w}" height="${h}" rx="9"/></clipPath></defs><g clip-path="url(#c${cor.slice(1)}${h})"><rect width="${w}" height="${h}" fill="${cor}"/>${Array.from({ length: Math.ceil(w / 15.5) }, (_, i) => `<rect x="${i * 15.5 + 4}" width="3.4" height="${h}" fill="#000" opacity=".07"/><rect x="${i * 15.5 + 11.8}" width="3" height="${h}" fill="#fff" opacity=".07"/>`).join('')}</g></svg>`;

/* ---------- página de fase ---------- */
// 12 lugares: círculo de 29,2 mm, um a cada 31 mm (a tampinha PET tem 28 mm)
function lugares(n = 12, cols = 6, p = 31, r = 14.6) {
  let o = `<svg viewBox="0 0 ${cols * p} ${n / cols * p}" width="${cols * p}mm" height="${n / cols * p}mm">`;
  for (let k = 0; k < n; k++) { const x = (k % cols + .5) * p, y = (Math.floor(k / cols) + .5) * p;
    o += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#c6cbd3" stroke-width=".55" stroke-dasharray="2.65 1.935"/><text x="${x}" y="${y + 2.7}" font-size="7.6" text-anchor="middle" fill="#cfd4db" font-weight="500">${k + 1}</text>`; }
  return o + '</svg>';
}
// a meta desenhada na mesma ordem dos 12 lugares
const conta = m => `<svg viewBox="0 0 39 13" width="39mm" height="13mm">${Array.from({ length: 12 }, (_, k) => `<circle cx="${(k % 6) * 6.5 + 3.25}" cy="${Math.floor(k / 6) * 6.5 + 3.25}" r="2.6" fill="#fff" stroke="${k < m ? C.ink : '#d5d9df'}" stroke-width="${k < m ? .7 : .3}"/>`).join('')}</svg>`;
const dica = l => { const t = l.intro || l.h, n = /^Novidade[:!] ?/.test(t), f = n ? t.replace(/^Novidade[:!] ?/, '').replace(/^./, c => c.toUpperCase()) : t; return (n ? '<mark>Novidade</mark>' : '') + f + (/[!?.]$/.test(f) ? '' : '.'); };
const fase = (w, i) => { const l = W[w].levels[i]; return `<section class="page fase" style="--w:${WC[w]}">
  <div class="ftop"><div><div class="mundo"><b>Mundo ${w + 1}</b><span>${W[w].name}</span></div><h1>Fase <b>${i + 1}</b></h1></div>
  <div class="meta"><div class="disco">${l.meta}</div><div><p>Meta: <b>${l.meta} tampinhas</b></p>${conta(l.meta)}</div></div></div><p class="dica">${dica(l)}</p>
  <div class="mapa">${foto(w, i)}</div>
  <div class="prog"><div class="pt"><b>Coloque as tampinhas aqui</b><span>da esquerda para a direita <svg viewBox="0 0 20 8" width="9mm" height="3.6mm"><path d="M1 4h17M14.5 1 18 4l-3.500 3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div>${lugares()}</div>
  <footer>${logo}<span>Terminou? Confira com a câmera do celular.</span><span class="pinte">Pinte suas estrelas ${estrelas(0, 8.5)}</span></footer></section>`; };

/* ---------- capa ---------- */
const capa = `<section class="page capa">${logo}<h1>Programação com tampinhas</h1><p>100 fases para montar, conferir e ver acontecer.</p>
  <div class="arte">${img('capa.png')}</div>
  <div class="painel">${chapa(186, 66, C.blue)}<div class="campos"><label class="l"><span>Nome</span></label><label><span>Turma</span></label><label><span>Grupo</span></label></div></div></section>`;

/* ---------- como jogar: pouco texto e muita figura (1º ano) ---------- */
const jogar = `<section class="page"><h1 class="tit">Como jogar</h1>
  <ol class="passos"><li>${img('monta.jpg')}<h3>1. Monte</h3><p>Leve o contêiner até a bandeira. Monte o caminho com as tampinhas.</p></li><li>${img('fone.jpg')}<h3>2. Aponte a câmera</h3><p>Olhe de cima, com todas as tampinhas aparecendo.</p></li><li>${img('chega.jpg')}<h3>3. Veja acontecer</h3><p>Chegou à bandeira? Tampou!</p></li></ol>
  <h2>Cada tampinha é uma ordem</h2>
  <ul class="ordens"><li>${caps([A('U')], 21)}<div><h3>Seta</h3><p>Anda <b>uma casa</b>.</p></div></li><li>${caps([R, N(3)], 21)}<div><h3>R e número</h3><p><b>Repete</b> o que vem depois. Só no Mundo 2.</p></div></li><li>${caps([R], 21)}<div><h3>R sozinho</h3><p><b>Fecha</b> a repetição.</p></div></li></ul>
  <div class="dois"><div><h2>A seta segue a folha</h2><div class="rosa">${['U', 'L', 'R', 'D'].map((d, i) => `<div class="r${d}">${cap(A(d), 17)}<span>${['cima', 'esquerda', 'direita', 'baixo'][i]}</span></div>`).join('')}</div></div>
  <div><h2>Aqui não passa</h2><div class="nao">${img('obst.jpg')}<div class="leg"><span style="width:59%">torres</span><span style="width:41%">muro</span></div><p>E o contêiner não sai da matriz.</p></div></div></div>
  <h2>Quantas estrelas?</h2><div class="pontos"><div>${estrelas(1, 9)}<span>chegou</span></div><div>${estrelas(2, 9)}<span>chegou perto da meta</span></div><div>${estrelas(3, 9)}<span>bateu a meta</span></div></div>
  </section>`;

/* ---------- professor ---------- */
const prof = qr => `<section class="page prof"><h1 class="tit">Para o professor</h1>
  <div class="cel"><div class="qr">${qr}<b>${SITE_TXT}</b></div><div><h2>Conferir com o celular</h2><ol><li>Abra o Tampou! pelo código ao lado. Ele fica guardado no celular e abre mesmo com internet fraca.</li><li>Escolha o mundo e a fase que está na folha.</li><li>Toque em <b>Ler tampinhas</b> e aponte a câmera de cima. Quando os círculos ficam verdes, o programa roda sozinho.</li><li>Apareceu <b>?</b> em uma tampinha? Chegue mais perto ou toque em <b>Revisar</b>.</li></ol></div></div>
  <h2>Preparar as tampinhas</h2>
  <div class="kit"><div>${cap(A('U'), 17)}<b>12</b><span>setas</span></div><div>${cap(R, 17)}<b>3</b><span>letras R</span></div><div>${cap(N(3), 17)}<b>3</b><span>números</span></div></div><p class="sub kp">Para cada grupo. Use tampinhas de garrafa PET lisas por cima, de <b>qualquer cor</b>.</p>
  <ul class="tp"><li>Recorte os adesivos da próxima página e cole bem no meio da tampinha.</li><li>Os números vão de 2 a 9: use o que a fase pedir e guarde os outros.</li><li>Para desenhar: caneta <b>escura em tampinha clara</b> e <b>branca em tampinha escura</b>.</li><li>Fita adesiva transparente por cima deixa o adesivo mais durável.</li></ul>
  <h2>Bom saber</h2><ul class="tp"><li>As setas seguem a folha, não o contêiner: a seta para cima sempre leva ao alto da página.</li><li>Chegar à bandeira já vale. A meta é o menor número de tampinhas.</li><li>Antes de conferir, peça ao grupo que faça o caminho com o dedo na folha.</li><li>Deu errado? O aplicativo mostra onde foi. Mude só o que precisar e leia de novo.</li></ul>
  <h2>Planos de aula</h2><p class="pla">Doze aulas prontas, em sequência, com BNCC e avaliação, nas páginas <b>${num.ini} a ${num.ficha}</b>. As crianças só precisam das páginas 2 e 5 a ${num.ini - 1}.</p></section>`;

// adesivos redondos com desenho preto: servem em tampinha de qualquer cor
const adesivo = (k, dentro) => `<g transform="translate(${15.5 + (k % 6) * 31},${15.5 + Math.floor(k / 6) * 31})"><circle r="12.5" fill="#fff" stroke="#9aa1ac" stroke-width=".35" stroke-dasharray="1.4 1"/>${dentro}</g>`;
const adesivos = `<section class="page"><h1 class="tit">Adesivos para recortar</h1><p class="sub">Uma folha para cada grupo. Servem em tampinha PET de qualquer cor.</p>
  <svg class="folha" viewBox="0 0 186 124" width="186mm" height="124mm">${Array.from({ length: 12 }, (_, i) => adesivo(i, `<path d="${SETA}" transform="scale(.98)" fill="#111"/>`)).join('')}${['R', 'R', 'R', 'R', 2, 3, 4, 5, 6, 7, 8, 9].map((t, i) => adesivo(12 + i, `<text y="6.7" font-size="19" text-anchor="middle" fill="#111" style="font-family:Fredoka" font-weight="700">${t}</text>`)).join('')}</svg>
  <div class="recorte"><div><b>1</b><p>Recorte na linha tracejada.</p></div><div><b>2</b><p>Cole bem no meio da tampinha.</p></div><div><b>3</b><p>Gire a seta para mudar a direção.</p></div></div>
  <div class="todas">${img('adesivos.jpg')}<p>Todas estas funcionam.</p></div></section>`;

/* ---------- abertura de cada mundo: painel e mapa das 50 fases para pintar ---------- */
const trilha = w => `<svg class="trilha" viewBox="0 0 186 114" width="186mm" height="114mm">${W[w].levels.map((_, i) => { const x = (i % 10) * 18.6 + 9.3, y = Math.floor(i / 10) * 23 + 8; return `<circle cx="${x}" cy="${y}" r="7.4" fill="#fff" stroke="${WC[w]}" stroke-width=".55" stroke-dasharray="1.7 1.3"/><text x="${x}" y="${y + 2.3}" font-size="6.4" text-anchor="middle" font-weight="600" fill="${WC[w]}">${i + 1}</text>${[-1, 0, 1].map(k => `<path transform="translate(${x + k * 4.5},${y + 11.2}) scale(.2)" d="${ESTRELA}" fill="#fff" stroke="#aab1bc" stroke-width="1.6" stroke-linejoin="round"/>`).join('')}`; }).join('')}</svg>`;
const mundo = (w, txt, extra) => `<section class="page mundo-p" style="--w:${WC[w]}"><div class="painel">${chapa(186, 118, WC[w])}<div class="mt"><span>Mundo ${w + 1}</span><h1>${W[w].name}</h1><p>${txt}</p></div>${extra}${img(`m${w + 1}.png`, 'cena c' + w)}</div>
  <h2>Minhas fases</h2><p class="sub">Venceu a fase? Pinte a tampinha e as estrelas.</p>${trilha(w)}</section>`;

/* ---------- gabarito ---------- */
const chave = w => `<section class="page chave" style="--w:${WC[w]}"><h1 class="tit">Gabarito <span>Mundo ${w + 1}, ${W[w].name}</span></h1><p class="sub">Uma solução com o menor número de tampinhas. Outros caminhos também valem.</p>
  <div class="lista">${W[w].levels.map((l, i) => `<div><b>${i + 1}</b><svg viewBox="0 0 74 6.200" width="74mm" height="6.2mm">${l.sol.map((c, k) => mini(c, 3.1 + k * 6.1, 3.1, 2.75)).join('')}</svg></div>`).join('')}</div><footer>${logo}<span>Para o professor</span></footer></section>`;

/* ---------- planos de aula (planos.js) ---------- */
// ordem das páginas: capa, como jogar, professor, adesivos, Mundo 1 + 50, Mundo 2 + 50, planos, 2 gabaritos, folhas para copiar
const P = { adesivos: 4, planos: 4 + 51 + 51 + 1 };
const PL = require('./planos.js')({ C, A, R, N, caps, cap, foto, img, estrelas, logo, lugares, chapa, W, P });
const { planos, folhas, num } = PL.monta(P.planos, P.planos + PL.n + 2);

const css = `
${[400, 500, 600, 700, 800].map(p => `@font-face{font-family:Gabarito;font-weight:${p};src:url(data:font/woff2;base64,${b64(path.join(FONTE, `gabarito-${p}.woff2`))}) format('woff2')}`).join('')}
@font-face{font-family:Fredoka;font-weight:700;src:url(data:font/woff2;base64,${b64(path.join(FONTE, 'fredoka-700.woff2'))}) format('woff2')}
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font:400 4.500mm/1.38 Gabarito,sans-serif;color:${C.ink};-webkit-print-color-adjust:exact;print-color-adjust:exact}
b{font-weight:600}ul,ol{list-style:none}img,svg{display:block}
.page{width:210mm;height:297mm;padding:13mm 12mm 0;page-break-after:always;position:relative;overflow:hidden}
.logo{height:6.4mm;width:auto}
.tit{font:800 17mm/1 Gabarito;letter-spacing:-.4mm;margin-bottom:8mm}
h2{font:700 7.4mm/1.1 Gabarito;letter-spacing:-.1mm;margin-bottom:4mm}h3{font:700 5.6mm/1.15 Gabarito}
.sub{color:${C.muted};font-size:4.9mm}
.cap{position:relative;display:inline-grid;place-items:center;aspect-ratio:220/225;background:center/100% 100% no-repeat;color:#fff;flex:none}
.cap.A{background-image:url(data:image/png;base64,${b64(path.join(IMGS, 'cap_azul.png'))})}.cap.R{background-image:url(data:image/png;base64,${b64(path.join(IMGS, 'cap_verm.png'))})}.cap.N{background-image:url(data:image/png;base64,${b64(path.join(IMGS, 'cap_amar.png'))});color:#2a1f00}
.cap>*{position:relative;top:-5%}.cap svg{width:54%;fill:currentColor}.cap b{font-weight:700;line-height:1}
.caps{display:flex;flex:none}.caps .cap+.cap{margin-left:-4mm}
.painel{position:relative}.painel .chapa{position:absolute;inset:0}
footer{position:absolute;left:12mm;right:12mm;bottom:9mm;display:flex;align-items:center;justify-content:space-between;color:${C.muted};font-size:4.1mm}

.fase .ftop{display:flex;justify-content:space-between;align-items:flex-start;position:relative;z-index:2}
.mundo{display:flex;align-items:center;gap:3mm;font-size:5.200mm;line-height:1}.mundo b{background:var(--w);color:#fff;border-radius:2mm;padding:1.700mm 3mm 1.900mm}.mundo span{color:${C.muted}}
.fase h1{font:800 25mm/.95 Gabarito;letter-spacing:-.8mm;margin:3mm 0 2.2mm -.8mm}.fase h1 b{font-weight:800;color:var(--w)}
.dica{font-size:5.400mm;line-height:7mm;color:${C.muted};white-space:nowrap;position:relative;z-index:2}.dica mark{display:inline-block;margin-right:2.200mm;padding:0 3mm;border-radius:4mm;background:${C.sun};color:${C.ink};font-weight:600;font-size:4.700mm}
.meta{display:flex;align-items:center;gap:4mm;margin-top:11.5mm}.meta p{font-size:4.9mm;line-height:1;margin-bottom:2.2mm}
.disco{min-width:21mm;height:17mm;padding:0 3.500mm .8mm;border-radius:4mm;background:${C.sun};display:grid;place-items:center;font:800 13mm/1 Gabarito;letter-spacing:-.5mm}
.mapa{position:absolute;left:10mm;top:52mm;width:190mm}.mapa img{width:190mm}
.prog{position:absolute;left:12mm;top:198mm}
.pt{display:flex;align-items:baseline;justify-content:space-between;margin:0 .8mm 1.600mm}.pt b{font:700 6.400mm/1 Gabarito}.pt span{display:flex;align-items:center;gap:2mm;color:${C.muted};font-size:4.3mm}
.pinte{display:flex;align-items:center;gap:2.500mm}

.capa{padding-top:17mm}.capa .logo{height:33mm;margin-left:-.5mm}.capa h1{font:700 11.500mm/1.05 Gabarito;letter-spacing:-.25mm;margin:9mm 0 2.500mm}.capa>p{font-size:5.600mm;color:${C.muted}}
.capa .arte{position:absolute;left:7mm;top:74mm;width:196mm;z-index:2}.capa .arte img{width:196mm}
.capa .painel{position:absolute;left:12mm;bottom:12mm;width:186mm;height:66mm}
.campos{position:absolute;inset:9mm;display:grid;grid-template-columns:1fr 1fr;gap:6mm}.campos label{background:#fff;border-radius:5mm;padding:2.600mm 5mm;font-size:4.400mm;color:${C.muted}}.campos .l{grid-column:1/-1}

.passos{display:grid;grid-template-columns:repeat(3,1fr);gap:7mm;margin-bottom:10mm}.passos img{width:100%;height:44mm;object-fit:cover;border-radius:6mm;margin-bottom:3mm}.passos p{color:${C.muted};font-size:4.500mm;line-height:1.3;margin-top:.8mm}
.ordens{display:grid;grid-template-columns:48mm 1fr 52mm;gap:5mm;margin-bottom:10mm}.ordens li{display:flex;align-items:center;gap:3.500mm}.ordens p{color:${C.muted};font-size:4.400mm;line-height:1.25;margin-top:.6mm}.ordens p b{color:${C.ink}}
.dois{display:grid;grid-template-columns:76mm 1fr;gap:12mm;margin-bottom:9mm}
.rosa{position:relative;height:60mm;width:70mm}.rosa div{position:absolute;display:flex;align-items:center;gap:1.600mm;font-size:4.700mm;font-weight:500}.rosa .rU{left:26.500mm;top:0}.rosa .rD{left:26.500mm;top:42mm}.rosa .rL{left:7.500mm;top:20.500mm}.rosa .rR{left:45.500mm;top:20.500mm}.rosa .rL>span:last-child,.rosa .rR>span:last-child{position:absolute;top:18.500mm;left:0;width:17mm;text-align:center}
.nao img{width:100%}.leg{display:flex;font-size:4.700mm;font-weight:500;text-align:center;margin-top:1mm}.leg span{display:block}.nao p{color:${C.muted};margin-top:3mm}
.pontos{display:grid;grid-template-columns:repeat(3,1fr);gap:7mm}.pontos div{display:flex;flex-direction:column;gap:1.500mm;font-size:4.700mm;font-weight:500}

.cel{display:grid;grid-template-columns:52mm 1fr;gap:11mm;margin-bottom:9mm}.qr svg{width:52mm;height:52mm}.qr b{display:block;margin-top:2.500mm;font-size:3.230mm;text-align:center;white-space:nowrap}
.cel ol{counter-reset:a}.cel li{counter-increment:a;position:relative;padding-left:8.500mm;margin-bottom:2.200mm;line-height:1.32}.cel li::before{content:counter(a);position:absolute;left:0;top:0;font-weight:700;color:${C.blue};font-size:5.600mm;line-height:1.08}
.kit{display:flex;align-items:center;gap:14mm;margin-bottom:4mm}.kp{margin-bottom:5mm}.kp b{color:${C.ink}}.prof h2{margin-top:0}.prof .tp{margin-bottom:9mm}.kit div{display:flex;align-items:center;gap:2mm;font-size:5mm;white-space:nowrap}.kit div>b{font:800 10mm/1 Gabarito;margin-left:1mm}.kit p{color:${C.muted};font-size:4.200mm;line-height:1.3}.kit p b{color:${C.ink}}
.tp li{position:relative;padding-left:5mm;margin-bottom:1.500mm;line-height:1.35}.tp li::before{content:'';position:absolute;left:.5mm;top:2.300mm;width:1.800mm;height:1.800mm;border-radius:50%;background:${C.blue}}
.pla{line-height:1.35}.todas{margin-top:11mm}.todas img{width:186mm}.todas p{text-align:center;color:${C.muted};margin-top:-1mm}
.folha{margin-top:9mm}.recorte{display:grid;grid-template-columns:repeat(3,1fr);gap:8mm;margin-top:9mm}.recorte div{display:flex;gap:3.500mm;align-items:flex-start}.recorte b{font:800 13mm/.85 Gabarito;color:${C.blue}}.recorte p{font-size:4.900mm;line-height:1.25}

.mundo-p .painel{height:118mm;margin-bottom:10mm;color:#fff}.mt{position:absolute;left:11mm;top:12mm}.mt>span:first-child{font-size:7.500mm;font-weight:500}.mt h1{font:800 27mm/1 Gabarito;letter-spacing:-.9mm;margin:1mm 0 4mm -.6mm}.mt p{font-size:5.700mm;line-height:1.3;max-width:112mm}
.mundo-p .cena{position:absolute;right:-3mm;bottom:-6mm;width:142mm}.mundo-p .c1{bottom:3mm}.mundo-p h2{font-size:9.500mm;margin-bottom:1.500mm}.trilha{margin-top:7mm}
.igual{position:absolute;left:10mm;bottom:9mm;z-index:2;display:flex;align-items:center;gap:3mm;background:#fff;color:${C.ink};border-radius:13mm;padding:3mm 5mm 2.600mm;font-size:12mm;font-weight:700;line-height:1}.igual .cap+.cap{margin-left:-1.400mm}
.chave .tit{margin-bottom:3mm}.chave .tit span{font-weight:600;font-size:8mm;color:var(--w);letter-spacing:0;margin-left:2mm}
.lista{column-count:2;column-gap:10mm;margin-top:7mm}.lista div{display:flex;align-items:center;gap:3mm;height:9.100mm;border-bottom:.2mm solid ${C.line};break-inside:avoid}.lista b{width:9mm;font:700 5.200mm/1 Gabarito;color:var(--w)}
${PL.css}`;
(async () => {
  const qr = fs.readFileSync(path.join(__dirname, 'qr.svg'), 'utf8'); // código do endereço SITE (pacote qrcode do npm)
  const SO = process.env.SO && process.env.SO.split(',');  // SO=1-12,2-15 gera só essas fases (para conferir o desenho)
  const ff = w => W[w].levels.map((_, i) => SO && !SO.includes(`${w + 1}-${i + 1}`) ? '' : fase(w, i)).join('');
  const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Tampou! Apostila de fases</title><style>${css}</style></head><body>${capa}${jogar}${prof(qr)}${adesivos}
  ${mundo(0, 'Só setas. Leve o contêiner até a bandeira e desvie das torres e dos muros.', '')}${ff(0)}
  ${mundo(1, 'R e um número repetem as tampinhas até o próximo R. Assim você gasta menos.', `<div class="igual">${caps([R, N(4), A('R'), R], 17)}<span>=</span>${caps([A('R'), A('R'), A('R'), A('R')], 17)}</div>`)}${ff(1)}${planos}${chave(0)}${chave(1)}${folhas}</body></html>`;
  fs.writeFileSync(OUT.replace(/\.pdf$/, '.html'), html);
  const b = await chromium.launch(), p = await b.newPage(); await p.setContent(html, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
  const passa = await p.evaluate(() => [...document.querySelectorAll('.page')].map((s, i) => { const q = s.getBoundingClientRect(), o = [...s.querySelectorAll('p,h1,h2,h3,li,span,b,footer,div')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > q.right - 15 || r.bottom > q.bottom - 12 || r.left < q.left + 15) && !e.closest('.arte,.mapa') && !e.matches('.cena') }); return o.length ? `pág ${i + 1}: ${o[0].tagName}.${o[0].className} ${o[0].textContent.slice(0, 40)}` : '' }).filter(Boolean));
  if (passa.length) console.log('perto da borda:', passa.slice(0, 8));
  // nas páginas dos planos: o texto não pode encostar no rodapé nem nas caixas de baixo
  const cobre = await p.evaluate(() => [...document.querySelectorAll('.aula,.plano')].flatMap(s => { const m = s.querySelector('.ajuste') || s.querySelector('footer'), t = m.getBoundingClientRect().top; return [...s.querySelectorAll('p,li,td,h2,h3,.cod')].filter(e => !m.contains(e) && e.getBoundingClientRect().bottom > t - 6).map(e => s.querySelector('h1').textContent + ': ' + e.textContent.slice(0, 40)); }));
  if (cobre.length) console.log('encosta embaixo:', cobre);
  await p.pdf({ path: OUT, format: 'A4', printBackground: true, preferCSSPageSize: true }); await b.close(); console.log('ok', OUT, (fs.statSync(OUT).size / 1e6).toFixed(1) + ' MB');
})();
