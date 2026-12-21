// Tira a imagem 3D (do próprio jogo, sem interface) de cada fase, para a apostila.
// Uso: node fotos3d.js <index.html do jogo> <three.min.js> <pasta de saída> [mundo fase]  (sem mundo/fase = todas)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [, , GAME, THREEJS, OUTDIR, ONE_W, ONE_L] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 1.5 }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route('**/three.min.js', r => r.fulfill({ body: fs.readFileSync(THREEJS), contentType: 'application/javascript' }));
  await p.route('https://fonts.googleapis.com/**', r => r.abort());
  await p.emulateMedia({ colorScheme: 'light' });
  await p.goto('file://' + path.resolve(GAME)); await p.waitForTimeout(1500);
  const list = await p.evaluate(() => window.__game.WORLDS.map(w => w.levels.length));
  // câmera fixa: 60° de inclinação, enquadra a matriz inteira (com folga para as torres)
  await p.evaluate(() => {
    const W3 = window.__game.W3, T = THREE, cam = W3.camera;
    document.getElementById('home').hidden = true;
    const st = document.createElement('style'); st.textContent = 'body>*:not(#stage){display:none!important}#stage{position:fixed;inset:0}'; document.head.appendChild(st);
    cam.setViewOffset = function () { }; cam.clearViewOffset(); cam.fov = 30; cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
    const a = 60 * Math.PI / 180, corners = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const y of [0, 1.1]) corners.push(new T.Vector3(sx * 5.2, y, sz * 4.2));
    const c2 = cam.clone(); let d = 4;
    for (; d < 60; d += .05) { c2.position.set(0, Math.sin(a) * d, Math.cos(a) * d); c2.lookAt(0, 0, 0); c2.updateMatrixWorld();
      if (corners.every(v => { const q = v.clone().project(c2); return Math.abs(q.x) <= .97 && Math.abs(q.y) <= .97 && q.z > -1 && q.z < 1 })) break; }
    window.__shot = () => { cam.fov = 30; cam.aspect = innerWidth / innerHeight; cam.clearViewOffset(); cam.updateProjectionMatrix();
      cam.position.set(0, Math.sin(a) * d, Math.cos(a) * d); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); W3.renderer.render(W3.scene, cam) };
  });
  for (let w = 0; w < list.length; w++) for (let l = 0; l < list[w]; l++) {
    if (ONE_W != null && (w !== +ONE_W || l !== +ONE_L)) continue;
    await p.evaluate(([w, l]) => { const G = window.__game, W3 = G.W3; W3.paused = false; G.loadLevel(l, false, w); W3.lastAct = performance.now() + 1e9 }, [w, l]);
    await p.waitForTimeout(1400);
    await p.evaluate(() => { const W3 = window.__game.W3; W3.nextBlink = 1e12; W3.blinkT = -10; W3.lastAct = performance.now() + 1e9 });
    await p.waitForTimeout(500);
    await p.evaluate(() => { window.__game.W3.paused = true; window.__shot() });
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(OUTDIR, `m${w + 1}-f${String(l + 1).padStart(2, '0')}.png`) });
    process.stdout.write(`${w + 1}.${l + 1} `);
  }
  console.log('\nerros:', errs); await b.close();
})();
