// Mundo 3: node testes/funcao.js /caminho/index.html computador,celular,tablet,deitado  (precisa de playwright e three@0.128.0 em node_modules)
const {chromium}=require('playwright');const fs=require('fs');let bad=0;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const go=async(nome,w,h,touch)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});const p=await c.newPage();p.on('pageerror',e=>{bad++;console.log(nome,'ERRO',e.message)});
 await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync('node_modules/three/build/three.min.js'),contentType:'application/javascript'}));await p.goto('file://'+process.argv[2]+'#m3f30');await p.waitForTimeout(500);
 const cd=await c.newCDPSession(p),ctr=async s=>{const r=await (await p.$(s)).boundingBox();return[r.x+r.width/2,r.y+r.height/2,r.width]};
 const slot=i=>ctr(`#prog .slot[data-i="${i}"]`),bag=n=>ctr(`#bolsa [aria-label="${n}"]`);
 const arr=async(de,pa)=>{const lift=touch?(await slot(0))[2]*1.16*.22:0,A=de,B=[pa[0],pa[1]+lift];
  if(touch){const T=(t,x,y)=>cd.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});await T('touchStart',A[0],A[1]);for(let k=1;k<=5;k++)await T('touchMove',A[0]+(B[0]-A[0])*k/5,A[1]+(B[1]-A[1])*k/5);await p.waitForTimeout(40);await T('touchEnd')}
  else{await p.mouse.move(A[0],A[1]);await p.mouse.down();await p.mouse.move(B[0],B[1],{steps:5});await p.mouse.up()}await p.waitForTimeout(260)};
 const tap=async q=>{touch?await p.touchscreen.tap(q[0],q[1]):await p.mouse.click(q[0],q[1]);await p.waitForTimeout(40)};
 const P=()=>p.evaluate(()=>{const s=window.__game.S.p.map(c=>c?c.d||c.v||(c.t==='R'?'#':c.t):'.').join('');return s.slice(0,12)+'|'+s.slice(12)});
 const ok=async(t,e)=>{const v=await P();if(v!==e){bad++;console.log(nome,'FALHOU',t,'veio',v,'esperado',e)}};
 const N={L:'Seta para a esquerda',U:'Seta para cima',D:'Seta para baixo',R:'Seta para a direita',F:'Função F'};
 const base=async(s,f='',lv=29)=>{await p.evaluate(([s,f,lv])=>{const G=window.__game;G.loadLevel(lv,false,2);const c=x=>x==='.'?null:/\d/.test(x)?{t:'N',v:+x}:x==='#'?{t:'R'}:x==='F'?{t:'F'}:{t:'A',d:x};[...(s.padEnd(12,'.')+f.padEnd(6,'.'))].forEach((x,i)=>G.S.p[i]=c(x));G.render()},[s,f,lv]);await p.waitForTimeout(40)};
 const g=async(i,l)=>{const s=await slot(i);return[s[0]+l*s[2]*.45,s[1]]};
 await base('');await arr(await bag(N.U),await slot(12));await ok('seta na função','............|U.....');
 await tap(await bag(N.R));await ok('toque segue na função','............|UR....');await tap(await bag(N.F));await ok('F vai para o programa','F...........|UR....');
 await arr(await bag(N.F),await slot(14));await ok('F não entra na função','F...........|UR....');
 await arr(await slot(0),await slot(15));await ok('F do programa não entra na função','F...........|UR....');
 await arr(await slot(12),await slot(0));await ok('trocar seta da função com a F: não','F...........|UR....');
 await arr(await slot(13),await slot(3));await ok('da função para o programa','F..R........|U.....');
 await arr(await slot(3),await g(12,-1));await ok('do programa, antes da 1 da função','F...........|RU....');
 await arr(await bag('Número 3'),await g(12,1));await ok('encaixar na função','F...........|R3U...');
 await arr(await slot(0),[...(await bag(N.D)).slice(0,2)]);await ok('tirar a F','............|R3U...');
 await p.click('#desfaz');await ok('desfazer','F...........|R3U...');
 await tap(await slot(5));await tap(await bag(N.L));await ok('marcar lugar no programa','F....L......|R3U...');await tap(await bag(N.D));await ok('toque volta ao programa','F....LD.....|R3U...');
 await base('LUDRLUDRLUDR','UUDDL.');await arr(await slot(3),await g(13,1));await ok('programa cheio para a função','LUD.LUDRLUDR|UURDDL');
 await arr(await bag(N.R),await g(12,1));await ok('função cheia: troca','LUD.LUDRLUDR|RURDDL');
 await tap(await slot(15));await tap(await slot(3));await ok('tocar e levar para o programa','LUDDLUDRLUDR|RUR.DL');
 await p.click('#limpa');await ok('limpar tudo','............|......');
 // função pronta: não sai do lugar
 await base('','RRR',0);await arr(await slot(12),await slot(2));await arr(await bag(N.U),await slot(16));await ok('função pronta não muda','............|RRR...');
 await tap(await bag(N.F));await tap(await bag(N.U));await p.click('#limpa');await ok('limpar guarda a função pronta','............|RRR...');
 // erros com mensagem
 const erro=async(t,s,f,re,lv=29)=>{await base(s,f,lv);await p.click('#rolar');await p.waitForFunction(()=>document.querySelector('.mission.erro'),null,{timeout:20000}).catch(()=>{});const m=await p.evaluate(()=>[document.querySelector('.mission.erro #lhint')?.textContent||'',document.querySelectorAll('.slot.bad').length]);if(!re.test(m[0])){bad++;console.log(nome,'mensagem',t,m)}return m};
 await p.evaluate(()=>{const b=document.getElementById('rspeed');if(!/2/.test(b.textContent))b.click()});
 await erro('função vazia','FF','',/função está vazia/);await erro('F dentro','F','RF',/para sempre/);await erro('falta F','','RR',/Ponha a F/);await erro('falta F depois','R','RR',/Falta a tampinha F/);await erro('R aberto na função','F','#3R',/Falta um R/);
 const m=await erro('batida na função','FFF','LLL',/da função, o contêiner/,0);if(m[1]!==1){bad++;console.log(nome,'marcas',m)}
 // fase resolvida arrastando
 const L=await p.evaluate(()=>{const l=window.__game.WORLDS[2].levels[4];window.__game.loadLevel(4,false,2);return{f:l.fn,s:l.sol}});let k=12;for(const c of L.f)await arr(await bag(N[c.d]),await slot(k++));k=0;for(const c of L.s)await arr(await bag(c.t==='F'?N.F:N[c.d]),await slot(k++));
 await p.click('#rolar');let viva=0;for(let i=0;i<80;i++){await p.waitForTimeout(120);viva=Math.max(viva,await p.evaluate(()=>(document.querySelectorAll('.fbox.viva').length&&document.querySelectorAll('.slot.cham').length&&document.querySelectorAll('.fbox .slot.on').length)||0));if(await p.isVisible('#win'))break}
 const wi=await p.evaluate(()=>[document.getElementById('wint').textContent,document.getElementById('wstars').getAttribute('aria-label')]);if(wi[1]!=='3 de 3 estrelas'||!viva){bad++;console.log(nome,'fim',wi,viva)}
 console.log(nome,'fim:',m[0],'|',wi.join(' '));await c.close()};
const Q={computador:[1280,800,false],celular:[390,664,true],tablet:[768,1024,true],deitado:[844,390,true]};
await Promise.all(process.argv[3].split(',').map(n=>go(n,...Q[n]).catch(e=>{bad++;console.log(n,'PAROU',e.message.split('\n')[0])})));await b.close();console.log(bad?bad+' FALHAS':'TUDO CERTO')})()
