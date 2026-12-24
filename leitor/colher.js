// colhe os candidatos que o detector do app encontra nas cenas de treino e rotula pela verdade
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();let T=[];for(const f of fs.readdirSync('treino').filter(f=>new RegExp(process.argv[3]||'^t').test(f)))T.push(...JSON.parse(fs.readFileSync('treino/'+f)));
const X=[],Y=[];let nx=0,pos=0,neg=0,lost=0;const A='URDL';
await Promise.all([0,1,2,3].map(async()=>{const p=await b.newPage();await p.route('**/three.min.js',r=>r.abort());await p.route('https://fonts.g*/**',r=>r.abort());await p.goto('file://'+process.argv[2]);await p.waitForTimeout(400);
 while(nx<T.length){const t=T[nx++];const url='data:image/jpeg;base64,'+fs.readFileSync(t.file).toString('base64');
  const r=await p.evaluate(async([u,CRU])=>{const im=new Image();im.src=u;await im.decode();const G=window.__game;if(CRU)window.__cru=1;const F=G.findCaps(im),k=F.I.k;let L=F.all;if(CRU){L=F.raw.filter(c=>c.round>=.28);for(const c of L){c.px=G.patch(F.I,c.x,c.y,c.r);c.s=c.q=1}L=L.filter(c=>c.px.k0>=.1)}return L.map(c=>({x:c.x/k,y:c.y/k,r:c.r/k,s:c.s,q:c.q,b:btoa(String.fromCharCode(...Array.from(c.px,v=>Math.round(v*255))))}))},[url,!process.env.REDE]);
  const hit=t.pts.map(()=>0);
  for(const c of r){let bi=0,bd=1e9;t.pts.forEach((P,i)=>{const d=Math.hypot(P[0]-c.x,P[1]-c.y);if(d<bd){bd=d;bi=i}});const e=bd/t.k,rr=c.r/t.k;let y=-1;
   if(e<.32&&rr>.78&&rr<1.25){hit[bi]=1;const s=t.truth[bi],q=t.turn/90;if(s.t==='A')y=(A.indexOf(s.d)+q)%4;else{const v=s.t==='R'?4:3+s.v;if(!q)y=v;else if(q===2&&[2,5,6,8,9].includes(s.v))y=-1;else y=13}}
   else if(e>.75||rr<.6||rr>1.55)y=14;
   if(y<0)continue;if(y===14&&(process.env.REDE?c.s<.12&&Math.random()<.85:Math.random()<.86))continue;if(y!==14&&!process.env.REDE&&Math.random()<.35)continue;X.push(Buffer.from(c.b,'base64'));Y.push(y);y===14?neg++:pos++}
  lost+=hit.filter(x=>!x).length}}));
await b.close();fs.writeFileSync('dados/colhido'+(process.argv[4]||'')+'.bin',Buffer.concat(X));fs.writeFileSync('dados/colhido'+(process.argv[4]||'')+'.y',Buffer.from(Y));console.log('cenas',T.length,'pos',pos,'neg',neg,'tampinhas sem candidato',lost,'de',T.reduce((s,t)=>s+t.pts.length,0))})();
