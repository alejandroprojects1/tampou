// node testes/arrastar.js /caminho/index.html computador,celular,tablet,deitado,baixo  (precisa de playwright e three@0.128.0 em node_modules)
const {chromium}=require('playwright');const fs=require('fs');let bad=0;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const go=async(nome,w,h,touch)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});const p=await c.newPage();p.on('pageerror',e=>{bad++;console.log(nome,'ERRO',e.message)});
 await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync('node_modules/three/build/three.min.js'),contentType:'application/javascript'}));await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);await p.click('#hgo');await p.waitForTimeout(200);
 const cd=await c.newCDPSession(p);
 const ctr=async s=>{const r=await (await p.$(s)).boundingBox();return[r.x+r.width/2,r.y+r.height/2,r.width]};
 const slot=i=>ctr(`#prog .slot[data-i="${i}"]`),bag=n=>ctr(`#bolsa [aria-label="${n}"]`);
 // o dedo mira um pouco abaixo da tampinha, que sobe para não ficar escondida
 const arr=async(de,pa,fim='up')=>{const lift=touch?(await slot(0))[2]*1.16*.22:0,A=de,B=[pa[0],pa[1]+lift];
  if(touch){const T=(t,x,y)=>cd.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'||t==='touchCancel'?[]:[{x,y}]});await T('touchStart',A[0],A[1]);for(let k=1;k<=5;k++)await T('touchMove',A[0]+(B[0]-A[0])*k/5,A[1]+(B[1]-A[1])*k/5);await p.waitForTimeout(40);await T(fim==='up'?'touchEnd':'touchCancel')}
  else{await p.mouse.move(A[0],A[1]);await p.mouse.down();await p.mouse.move(B[0],B[1],{steps:5});if(fim!=='up')await p.keyboard.press('Escape');await p.mouse.up()}await p.waitForTimeout(260)};
 const tap=async q=>{touch?await p.touchscreen.tap(q[0],q[1]):await p.mouse.click(q[0],q[1]);await p.waitForTimeout(30)};
 const P=()=>p.evaluate(()=>window.__game.S.p.map(c=>c?c.d||c.v||c.t:'.').join(''));
 const ok=async(t,e)=>{const v=await P();if(v!==e){bad++;console.log(nome,'FALHOU',t,'veio',v,'esperado',e)}};
 const N={L:'Seta para a esquerda',U:'Seta para cima',D:'Seta para baixo',R:'Seta para a direita'};
 const base=async s=>{await p.evaluate(s=>{const G=window.__game;G.loadLevel(4,false,1);[...s].forEach((c,i)=>{G.S.p[i]=c==='.'?null:/\d/.test(c)?{t:'N',v:+c}:c==='#'?{t:'R'}:{t:'A',d:c}});G.render()},s.padEnd(12,'.'));await p.waitForTimeout(40)};
 await base('');await arr(await bag(N.U),await slot(0));await ok('pôr no 1',  'U...........');
 await arr(await bag('Número 7'),await slot(4));await ok('pôr no 5',          'U...7.......');
 await arr(await bag(N.D),await slot(0));await ok('trocar o 1',               'D...7.......');
 await arr(await slot(4),await slot(9));await ok('mudar de lugar',            'D........7..');
 await arr(await slot(0),await slot(9));await ok('trocar entre si',           '7........D..');
 await arr(await slot(9),[...(await bag(N.D)).slice(0,2)]);await ok('tirar',  '7...........');
 await base('LUDR');const g=async(i,l)=>{const s=await slot(i);return[s[0]+l*s[2]*.45,s[1]]};
 await arr(await bag('Número 5'),await g(1,1));await ok('encaixar entre 2 e 3','LU5DR.......');
 await arr(await bag('Número 3'),await g(0,-1));await ok('encaixar antes da 1','3LU5DR......');
 await arr(await slot(5),await g(1,-1));await ok('levar a 6 para depois da 1', '3RLU5D......');
 await arr(await slot(0),await g(3,1));await ok('levar a 1 para depois da 4',  'RLU35D......');
 await p.click('#desfaz');await ok('desfazer',                                 '3RLU5D......');await p.click('#desfaz');await p.click('#desfaz');await ok('desfazer 3x','LU5DR.......');
 await base('LUDRLUDRLUD.');await arr(await bag('Número 9'),await g(1,1));await ok('encaixar com 1 vazio','LU9DRLUDRLUD');
 await arr(await bag('Número 8'),await g(1,1));await ok('folha cheia troca',   'L89DRLUDRLUD');
 await tap(await bag(N.L));await ok('tocar com folha cheia',                    'L89DRLUDRLUD');
 await arr(await slot(3),await slot(8),'cancela');await ok('cancelar',         'L89DRLUDRLUD');
 await p.click('#limpa');await ok('limpar',                                    '............');await p.click('#desfaz');await ok('desfazer limpar','L89DRLUDRLUD');
 await base('');for(const n of ['Repetição R','Número 4',N.R,'Repetição R',N.U])await tap(await bag(n));await ok('tocar em sequência','R4RRU.......');
 await tap(await slot(4));await tap(await slot(10));await ok('tocar e mudar',   'R4RR......U.');
 await tap(await slot(1));await tap(await bag('Número 6'));await ok('tocar e trocar','R6RR......U.');
 await tap(await slot(10));await p.click('#limpa');await ok('tocar e tirar uma','R6RR........');
 await tap(await slot(7));await tap(await bag(N.D));await ok('lugar vazio marcado','R6RR...D....');
 // soltar fora vindo da mesa não põe nada
 const st=await ctr('#stage');await arr(await bag(N.L),st);await ok('soltar no 3D',   'R6RR...D....');
 // durante o programa nada muda; depois de mexer, o contêiner volta ao começo
 await p.evaluate(()=>{const G=window.__game;G.loadLevel(12,false,1);G.WORLDS[1].levels[12].sol.forEach((c,i)=>G.S.p[i]=c);G.render()});await p.click('#rolar');await p.waitForTimeout(400);await arr(await slot(0),await slot(9));await tap(await bag(N.L));await ok('travado rodando','R9RRUUU.....');
 if(!await p.evaluate(()=>document.body.classList.contains('rodando'))){bad++;console.log(nome,'não estava rodando')}
 await p.click('#rstop');
 // erro: mensagem na folha, tampinha marcada e tudo pronto para arrumar
 await p.evaluate(()=>{const G=window.__game;G.loadLevel(0,false,0);['L','L','L'].forEach((d,i)=>G.S.p[i]={t:'A',d});G.render()});await p.click('#rolar');await p.waitForFunction(()=>document.querySelector('.mission.erro'),null,{timeout:15000});
 const er=await p.evaluate(()=>[document.getElementById('lhint').textContent,document.querySelectorAll('.slot.bad').length,document.getElementById('rolar').disabled,document.getElementById('win').hidden]);if(er[1]!==1||er[2]||!er[3]){bad++;console.log(nome,'erro',er)}
 await arr(await bag(N.R),await slot(0));await ok('arrumar depois do erro','RLL.........');
 const lim=await p.evaluate(()=>[document.querySelectorAll('.slot.bad,.mission.erro').length,window.__game.W3.cube.position.x,window.__game.S.p.length]);if(lim[0]){bad++;console.log(nome,'marca de erro ficou',lim)}
 // acerto por toque até as estrelas, e rascunho guardado ao voltar
 await p.evaluate(()=>{const G=window.__game;G.S.p.fill(null);G.render()});for(const c of await p.evaluate(()=>window.__game.WORLDS[0].levels[0].sol))await tap(await bag(N[c.d]));await p.click('#rolar');await p.waitForSelector('#win:not([hidden])',{timeout:20000});
 const wi=await p.evaluate(()=>[document.getElementById('wint').textContent,document.getElementById('wstars').getAttribute('aria-label')]);if(wi[1]!=='3 de 3 estrelas'){bad++;console.log(nome,wi)}
 await p.click('#next');await ok('próxima fase vazia','............');await p.click('#prev');await ok('volta com o que montou','RRR.........');
 console.log(nome,'fim:',er[0],'|',wi.join(' '));await c.close()};
const Q={computador:[1280,800,false],baixo:[1366,650,false],celular:[390,664,true],tablet:[768,1024,true],deitado:[844,390,true]};await Promise.all(process.argv[3].split(',').map(n=>go(n,...Q[n]).catch(e=>{bad++;console.log(n,'PAROU',e.message.split('\n')[0])})));await b.close();console.log(bad?bad+' FALHAS':'TUDO CERTO')})()
