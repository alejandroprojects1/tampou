// sem internet, internet travada e página de erro: node testes/offline.js
const {chromium}=require('playwright');const fs=require('fs'),http=require('http'),path=require('path');const SITE=path.resolve(__dirname,'..');
const teste=async(nome,sw,home)=>{const T=(n,ok,x='')=>console.log(nome.padEnd(6),(ok?'certo ':'BUG   ')+n,x);let modo='bom';
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]).replace('/tampou','');if(modo==='caiu')return q.socket.destroy();if(modo==='lento'&&(u==='/'||u==='/index.html'))return;if(modo==='erro'){r.writeHead(503,{'content-type':'text/html'});return r.end('<title>erro</title>erro do servidor')}
 if(modo==='wifi'){r.writeHead(302,{location:'/login'});if(u!=='/login')return r.end()}if(q.url==='/login'){r.writeHead(200,{'content-type':'text/html'});return r.end('<title>login do wifi</title>')}
 const f=u==='/sw.js'?sw:path.join(SITE,u==='/'?(home||'index.html'):u);if(!fs.existsSync(f)){r.writeHead(404,{'content-type':'text/html'});return r.end('<title>404</title>')}
 r.setHeader('content-type',{'.html':'text/html; charset=utf-8','.js':'application/javascript','.png':'image/png','.jpg':'image/jpeg','.webmanifest':'application/manifest+json'}[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f))}).listen(0);
const U='http://localhost:'+srv.address().port+'/tampou/';const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const novo=async()=>{const c=await b.newContext();const p=await c.newPage();await p.goto(U);await p.evaluate(()=>navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready)).catch(e=>console.log(nome,'sw:',e.message.slice(0,90)));await p.waitForTimeout(900);await p.reload();await p.waitForTimeout(700);return p};
const joga=p=>p.evaluate(()=>document.title==='Tampou!'&&!!(window.__game&&window.__game.W3.ok)).catch(()=>false);
let p=await novo();modo='caiu';await p.reload().catch(()=>{});await p.waitForTimeout(700);T('sem internet, o jogo e o 3D abrem',await joga(p));
modo='bom';await p.goto(U+'compartilhar.jpg');await p.waitForTimeout(300);modo='caiu';await p.goto(U).catch(()=>{});await p.waitForTimeout(700);T('ver uma imagem do site não estraga a cópia guardada',await joga(p));await p.context().close();
modo='bom';p=await novo();modo='erro';await p.reload().catch(()=>{});await p.waitForTimeout(500);T('servidor com erro: o jogo abre pela cópia',await joga(p));modo='caiu';await p.goto(U).catch(()=>{});await p.waitForTimeout(500);T('a página de erro não fica guardada',await joga(p));await p.context().close();
modo='bom';p=await novo();modo='lento';const t0=Date.now();await p.goto(U,{timeout:9000}).catch(()=>{});await p.waitForTimeout(500);T('internet travada: abre em poucos segundos',await joga(p),((Date.now()-t0)/1000).toFixed(1)+' s');
await b.close();srv.closeAllConnections();srv.close()};
(async()=>{await teste('site',SITE+'/sw.js')})()
