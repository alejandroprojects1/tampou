// PARTE=0/2 node testes/telas.js /caminho/index.html  (precisa de playwright e three@0.128.0 em node_modules)
const {chromium}=require('playwright');const fs=require('fs');const [I,N]=(process.env.PARTE||'0/1').split('/').map(Number);
const V=[[1280,800],[1366,650],[1024,768],[1920,1000],[390,664],[360,560],[375,812],[430,850],[768,1024],[820,1180],[844,390],[667,375],[600,960],[320,568]].filter((_,i)=>i%N===I);let bad=0;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});for(const [w,h] of V){const c=await b.newContext({viewport:{width:w,height:h},hasTouch:w<900,isMobile:w<900});const p=await c.newPage();p.on('pageerror',e=>{bad++;console.log(w,h,'ERRO',e.message)});
await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync('node_modules/three/build/three.min.js'),contentType:'application/javascript'}));await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);await p.click('#hgo');await p.waitForTimeout(200);
const r=await p.evaluate(async()=>{const G=window.__game,out=[],$=i=>document.getElementById(i);let min=1e9,minS=1e9,min3=1e9,ps=0;const vis=e=>{const r=e.getBoundingClientRect();return r};G.W3.paused=true;
 for(let w=0;w<3;w++)for(let l=0;l<50;l++){G.loadLevel(l,false,w);const L=G.WORLDS[w].levels[l];
  for(const c of L.sol){const n=c.t==='F'?'[data-f]':c.t==='A'?`[data-d="${c.d}"]`:c.t==='R'?'[aria-label="Repetição R"]':`[aria-label="Número ${c.v}"]`;document.querySelector('#bolsa '+n).click()}
  if(JSON.stringify(G.S.p.slice(0,12).filter(Boolean))!==JSON.stringify(L.sol))out.push([w+1,l+1,'montagem diferente']);
  if(l%7===0)await new Promise(r=>requestAnimationFrame(()=>r()));
  const W=innerWidth,H=innerHeight,els=[...document.querySelectorAll('#prog .slot,#bolsa button,#rolar,#desfaz,#limpa,#lhint,#lmeta,#lvlbtn,.tools button,#stage,.lvl .nav')].filter(e=>e.offsetWidth);
  for(const e of els){const r=vis(e);if(r.left<-1||r.top<-1||r.right>W+1||r.bottom>H+1)out.push([w+1,l+1,'fora da tela',e.id||e.className||e.ariaLabel,Math.round(r.right-W),Math.round(r.bottom-H)])}
  const hit=(a,b)=>{const x=vis(a),y=vis(b);return x.left<y.right-1&&y.left<x.right-1&&x.top<y.bottom-1&&y.top<x.bottom-1};
  const pr=[['lhint','lmeta'],['lhint','stage'],['lvlbtn','lmeta'],['stage','prog'],['prog','bolsa'],['fbox','stage'],['mnota','wprog'],['bolsa','rowTela'],['lvlbtn','helpbtn'],['lvlbtn','lhint'],['nextlv','lmeta'],['nextlv','camModo']];for(const [a,b] of pr)if($(a)?.offsetWidth&&$(b)?.offsetWidth&&hit($(a),$(b)))out.push([w+1,l+1,'em cima',a,b]);
  document.querySelectorAll('#bolsa button').forEach(e=>min=Math.min(min,vis(e).width));minS=Math.min(minS,vis(document.querySelector('.slot')).width);min3=Math.min(min3,vis($('stage')).height)}
 return{out:out.slice(0,6),n:out.length,min:Math.round(min),minS:Math.round(minS),min3:Math.round(min3)}});
bad+=r.n;console.log(`${w}x${h}`,r.n?'PROBLEMAS '+r.n+' '+JSON.stringify(r.out):'ok','tampinha',r.min,'lugar',r.minS,'altura do 3D',r.min3);await c.close()}await b.close();console.log(bad?'FALHAS':'certo')})()
