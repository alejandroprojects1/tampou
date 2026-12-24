// câmera ao vivo com mão tremendo: node teste_camera.js ../index.html teste/t0.json 24 [lentidao]
const {chromium,devices}=require('playwright');const fs=require('fs');const [,,IDX,TR,NN='24',TH='1']=process.argv;
(async()=>{const b=await chromium.launch();let T=JSON.parse(fs.readFileSync(TR));T=T.filter((_,i)=>i%Math.max(1,Math.floor(T.length/+NN))===0).slice(0,+NN);let nx=0;const R=[];
const fmt=c=>c.t==='A'?({U:'↑',D:'↓',L:'←',R:'→'})[c.d]:c.t==='R'?'R':String(c.v);const PAR=+TH>1?2:3;
await Promise.all(Array(PAR).fill(0).map(async()=>{const ctx=await b.newContext({...devices['Pixel 7'],deviceScaleFactor:1});const p=await ctx.newPage();p.on('pageerror',e=>{if(!/THREE/.test(e.message))console.log('ERRO',e.message)});
 await p.route('**/three.min.js',r=>r.abort());await p.route('https://fonts.g*/**',r=>r.abort());
 await p.addInitScript(()=>{navigator.mediaDevices.getUserMedia=async()=>{const im=window.__img,c=document.createElement('canvas');c.width=960;c.height=1280;const g=c.getContext('2d');let t=Math.random()*9;const k=window.__corta?Math.max(960/im.width,1280/im.height):Math.min(700/im.width,1280/im.height);
   const dr=()=>{t+=.07;g.setTransform(1,0,0,1,0,0);g.fillStyle='#222';g.fillRect(0,0,960,1280);g.filter=`brightness(${1+Math.sin(t*2.3)*.06}) blur(${Math.max(0,Math.sin(t*3.1)*1.6)}px)`;g.translate(480+Math.sin(t*5)*9+Math.sin(t)*14,640+Math.cos(t*4)*8+Math.cos(t*.8)*14);g.rotate(Math.sin(t*1.7)*.025);const s=k*(1+Math.sin(t*1.1)*.015);g.scale(s,s);g.drawImage(im,-im.width/2,-im.height/2)};clearInterval(window.__iv);window.__iv=setInterval(dr,66);dr();return c.captureStream(15)}});
 await p.addInitScript(c=>{window.__corta=c},!!process.env.CORTA);await p.goto('file://'+require('path').resolve(IDX));await p.waitForTimeout(300);await p.click('#hcam');await p.evaluate(()=>window.__game.loadLevel(9,false,1));if(+TH>1){const c=await ctx.newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:+TH})}
 while(nx<T.length){const t=T[nx++];const u='data:image/jpeg;base64,'+fs.readFileSync(t.file).toString('base64');
  const r=await p.evaluate(async u=>{const G=window.__game;const im=new Image();im.src=u;await im.decode();window.__img=im;document.getElementById('photo').open&&document.getElementById('photo').close();G.LIVE.last='';G.stop();document.getElementById('photobtn').click();const t0=performance.now();let fr=0,last=null;
    while(performance.now()-t0<9000){await new Promise(r=>setTimeout(r,40));if(G.LIVE.p>=1&&G.LIVE.last){return{ms:performance.now()-t0,c:G.LIVE.caps.map(c=>({t:c.t,ok:c.ok}))}}}
    const c=G.LIVE.caps.map(c=>({t:c.t,ok:c.ok}));document.getElementById('photo').close();return{ms:-1,c,msg:document.getElementById('phLiveNote').textContent}},u);
  await p.waitForTimeout(700);
  const g=r.c.map(x=>fmt(x.t)+(x.ok?'':'?')).join(' '),e=t.truth.map(fmt).join(' ');R.push({ok:r.ms>0&&g===e,run:r.ms>0,ms:r.ms,e,g,f:t.file.split('/').pop(),msg:r.msg})}}));
await b.close();const ran=R.filter(r=>r.run),ms=ran.map(r=>r.ms).sort((a,b)=>a-b);console.log(`certas ${R.filter(r=>r.ok).length}/${R.length} | rodou errada ${ran.filter(r=>!r.ok).length} | não rodou ${R.length-ran.length} | tempo mediano ${Math.round(ms[ms.length>>1])} ms, pior ${Math.round(ms[ms.length-1])} ms`);
for(const r of R)if(!r.ok)console.log(r.f,r.run?'RODOU':'parou',r.e,'=>',r.g,r.msg||'')})();
