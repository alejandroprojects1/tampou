// node teste.js ../index.html teste/t0.json [saida.json] : mede o leitor por estilo e dificuldade
const {chromium}=require('playwright');const fs=require('fs');
const [,,IDX,TR='teste/t0.json',OUT]=process.argv;
(async()=>{const b=await chromium.launch();const T=JSON.parse(fs.readFileSync(TR)),R=Array(T.length);let nx=0;const errs=[];
const fmt=c=>c.t==='A'?({U:'↑',D:'↓',L:'←',R:'→'})[c.d]:c.t==='R'?'R':String(c.v);
await Promise.all([0,1,2,3].map(async()=>{const p=await b.newPage();p.on('pageerror',e=>{if(!/THREE/.test(e.message))errs.push(e.message)});
  await p.route('**/three.min.js',r=>r.abort());await p.route('https://fonts.g*/**',r=>r.abort());await p.goto('file://'+require('path').resolve(IDX));await p.waitForTimeout(500);
  while(nx<T.length){const i=nx++,t=T[i];const url='data:image/jpeg;base64,'+fs.readFileSync(t.file).toString('base64');
    R[i]=await p.evaluate(async u=>{const G=window.__game,im=new Image();im.src=u;await im.decode();const t0=performance.now();let q=0,caps;
      if(G.readBest){const r=G.readBest(im);caps=r.caps;q=r.rot}else{caps=G.readCaps(im);q=G.autoRot(im,caps);if(q)caps=G.readCaps(G.rotImg(im,q))}
      return{ms:performance.now()-t0,q,c:caps.map(x=>({t:x.t,ok:x.ok,x:x.x,y:x.y,r:x.r,p:x.p}))}},url)}}));
await b.close();const G={};const add=(k,o)=>{const g=G[k]=G[k]||{n:0,ok:0,wrongSure:0,cnt:0,caps:0,capsOk:0};g.n++;for(const f in o)g[f]+=o[f]};let ms=0;const bad=[];
T.forEach((t,i)=>{const r=R[i];ms+=r.ms;const e=t.truth.map(fmt),g=r.c.map(x=>fmt(x.t)),same=e.join()===g.join(),sure=r.c.length>0&&r.c.every(x=>x.ok);
  const o={ok:+same,wrongSure:+(!same&&sure),cnt:+(e.length===g.length),caps:e.length,capsOk:e.length===g.length?e.filter((x,j)=>x===g[j]).length:0};
  add('TOTAL',o);add(t.style,o);add('dif '+t.hard,o);if(!same)bad.push([t.file.split('/').pop(),'q'+r.q,e.join(' '),'=>',r.c.map((x,j)=>g[j]+(x.ok?'':'?')).join(' ')].join(' '))});
for(const k in G){const g=G[k];console.log(k.padEnd(10),`fotos ${g.ok}/${g.n} (${Math.round(100*g.ok/g.n)}%)`.padEnd(24),`contagem certa ${g.cnt}/${g.n}`.padEnd(24),`errada sem aviso ${g.wrongSure}`.padEnd(22),`simbolos ${(100*g.capsOk/g.caps).toFixed(1)}%`)}
console.log('ms medio',Math.round(ms/T.length),'erros',errs.slice(0,3));if(process.env.V)console.log(bad.slice(0,+process.env.V).join('\n'));if(OUT)fs.writeFileSync(OUT,JSON.stringify(R))})();
