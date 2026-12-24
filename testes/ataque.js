// ataque ao acaso, com regras conferidas a cada jogada: node testes/ataque.js /caminho/index.html SEMENTE SEGUNDOS celular|computador|deitado
const {chromium}=require('playwright');const fs=require('fs');const [,,F,SD,SEG,AP]=process.argv;let seed=+SD;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff},ri=n=>Math.floor(rnd()*n),um=a=>a[ri(a.length)];
const VP={computador:{viewport:{width:1280,height:800}},celular:{viewport:{width:390,height:780},hasTouch:true,isMobile:true},deitado:{viewport:{width:800,height:380},hasTouch:true,isMobile:true}}[AP];
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const c=await b.newContext(VP);const p=await c.newPage();const erros=new Map(),hist=[];let n=0,rolou=0,ganhou=0;
const falha=m=>{const k=m.replace(/\d+/g,'#').slice(0,90);if(!erros.has(k))erros.set(k,[m,hist.slice(-7).join(' > ')])};p.on('pageerror',e=>falha('exceção: '+e.message));p.on('console',m=>{if(m.type()==='error')falha('console: '+m.text())});
await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync('node_modules/three/build/three.min.js'),contentType:'application/javascript'}));
const srv=require('http').createServer((q,r)=>{r.setHeader('content-type','text/html; charset=utf-8');r.end(fs.readFileSync(F))}).listen(0),U='http://localhost:'+srv.address().port+'/';
// tudo mais rápido, para caber mais jogadas por minuto (o relógio das animações e das esperas anda 6 vezes mais depressa)
await p.addInitScript(()=>{const pn=performance.now.bind(performance),t0=pn();performance.now=()=>t0+(pn()-t0)*6;const st=window.setTimeout.bind(window);window.setTimeout=(f,m,...a)=>st(f,(m||0)/6,...a)});
const leve=()=>p.evaluate(()=>{const W=window.__game&&window.__game.W3;if(W&&W.renderer&&!W.leve){W.leve=1;W.renderer.setPixelRatio(.08);W.renderer.shadowMap.enabled=false}}).catch(()=>{});await p.goto(U);await p.waitForTimeout(400);await leve();
const caixa=async s=>{const e=await p.$(s);if(!e)return null;const r=await e.boundingBox().catch(()=>null);return r&&r.width?r:null};
const meio=r=>[r.x+r.width*(.2+rnd()*.6),r.y+r.height*(.2+rnd()*.6)];
const cd=await c.newCDPSession(p),toque=!!VP.hasTouch;
const arrasta=async(a,z,corta)=>{if(toque){const X=(t,q)=>cd.send('Input.dispatchTouchEvent',{type:t,touchPoints:q.map(([x,y])=>({x,y}))}).catch(()=>{});await X('touchStart',[a]);for(let k=1;k<=4;k++)await X('touchMove',[[a[0]+(z[0]-a[0])*k/4,a[1]+(z[1]-a[1])*k/4]]);if(corta)await corta();await X(rnd()<.06?'touchCancel':'touchEnd',[])}
 else{await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...z,{steps:4});if(corta)await corta();await p.mouse.up()}};
const toca=async s=>{const r=await caixa(s);if(!r)return;const q=meio(r);if(q[1]<0||q[1]>VP.viewport.height)return;if(toque)await p.touchscreen.tap(...q);else await p.mouse.click(...q)};
const btn=i=>p.evaluate(i=>document.getElementById(i)?.click(),i);
const A={
 async tocaBolsa(){const k=await p.$$eval('#bolsa [data-c]',e=>e.map(x=>x.dataset.c));if(k.length)await toca(`#bolsa [data-c="${um(k)}"]`)},
 async tocaLugar(){await toca(`.slot[data-i="${ri(18)}"]`)},
 async arrastaBolsa(){const k=await p.$$eval('#bolsa [data-c]',e=>e.map(x=>x.dataset.c));if(!k.length)return;const a=await caixa(`#bolsa [data-c="${um(k)}"]`),z=await caixa(`.slot[data-i="${ri(18)}"]`);if(a&&z)await arrasta(meio(a),[z.x+z.width*(rnd()*1.4-.2),z.y+z.height*(.2+rnd()*.9)])},
 async arrastaLugar(){const a=await caixa(`.slot[data-i="${ri(18)}"]`),z=rnd()<.2?await caixa('#bolsa'):await caixa(`.slot[data-i="${ri(18)}"]`);if(a&&z)await arrasta(meio(a),[z.x+z.width*(rnd()*1.4-.2),z.y+z.height*(.2+rnd()*.9)])},
 async arrastaEaperta(){const a=await caixa(rnd()<.5?`.slot[data-i="${ri(12)}"]`:'#bolsa [data-c]'),z=await caixa(`.slot[data-i="${ri(12)}"]`),q=um(['rolar','desfaz','limpa','nextlv','prev','homebtn','camModo','helpbtn']);if(a&&z){hist.push('  no meio: '+q);await arrasta(meio(a),meio(z),()=>btn(q));}},
 async solucao(){await p.evaluate(()=>{const G=window.__game;if(document.body.dataset.modo!=='tela'||document.body.classList.contains('rodando')||!document.getElementById('home').hidden||document.querySelector('dialog[open]'))return;const l=G.WORLDS[G.S.w].levels[G.S.lv];G.S.p.fill(null);l.sol.forEach((c,k)=>G.S.p[k]={...c});(l.fn||[]).forEach((c,k)=>G.S.p[12+k]={...c});G.render();document.getElementById('rolar').click()})},
 rolar:()=>toca('#rolar'),desfaz:()=>toca('#desfaz'),limpa:()=>rnd()<.3?toca('#limpa'):0,pausa:()=>toca('#rpause'),passo:()=>toca('#rstep'),para:()=>toca('#rstop'),vel:()=>toca('#rspeed'),de_novo:()=>toca('#again'),proxima:()=>toca('#next'),
 mais:()=>toca('#nextlv'),menos:()=>toca('#prev'),inicio:()=>rnd()<.4?toca('#lvlbtn'):0,ajuda:()=>rnd()<.3?toca('#helpbtn'):0,fecha:()=>p.keyboard.press('Escape'),
 mundo:()=>toca(`#wtabs [data-w="${ri(3)}"]`),fase:()=>toca(`#lvgrid [data-lv="${ri(50)}"]`),jogar:()=>toca('#hgo'),apostila:()=>rnd()<.3?toca('#hcam'):0,camModo:()=>rnd()<.15?toca('#camModo'):0,telaModo:()=>toca('#telaModo'),
 tecla:()=>p.keyboard.press(um(['Enter','Delete','ArrowLeft','ArrowRight','Tab','v','Control+z',' '])),voltar:()=>rnd()<.3?p.goBack({timeout:800}).catch(()=>{}):0,recarrega:async()=>{if(rnd()<.12){await p.reload();await p.waitForTimeout(200);await leve()}},
 link:()=>rnd()<.2?p.evaluate(h=>{location.hash=h},`#m${1+ri(3)}f${1+ri(50)}`):0,espera:()=>p.waitForTimeout(60+ri(400))};
const pesos={tocaBolsa:9,arrastaBolsa:8,arrastaLugar:7,arrastaEaperta:3,tocaLugar:4,solucao:4,espera:7},nomes=Object.keys(A).flatMap(k=>Array(pesos[k]||1).fill(k));
const confere=()=>p.evaluate(()=>{const G=window.__game,S=G.S,$=i=>document.getElementById(i),E=[],w3=S.w===2,tela=document.body.dataset.modo==='tela',W=G.WORLDS[S.w],l=W.levels[S.lv],r=document.body.classList.contains('rodando'),q=c=>c?c.t+(c.d||c.v||''):'-';
 if(S.p.length!==(w3?18:12))E.push('tamanho do programa '+S.p.length);if(w3&&!tela)E.push('Mundo 3 fora da tela');
 const dom=[...document.querySelectorAll('#prog .slot')];if(dom.length!==S.p.length)E.push('lugares na tela '+dom.length);
 dom.forEach((e,i)=>{const k=e.querySelector('.cap'),t=k?k.dataset.t:'-';if(t!==(S.p[i]?S.p[i].t:'-'))E.push('desenho diferente do programa no lugar '+i);if(k&&S.p[i]&&S.p[i].v&&k.textContent!==String(S.p[i].v))E.push('número diferente')});
 if(S.p.slice(12).some(c=>c&&c.t==='F'))E.push('F dentro da função');if(l.fix&&l.fn.some((c,k)=>q(c)!==q(S.p[12+k])))E.push('função pronta foi mexida');if(!w3&&S.p.some(c=>c&&c.t==='F'))E.push('F fora do Mundo 3');if(S.w===0&&tela&&S.p.some(c=>c&&c.t!=='A'))E.push('tampinha que não é seta no Mundo 1');
 const n=new Set(S.p.filter(Boolean));if(n.size!==S.p.filter(Boolean).length)E.push('mesma tampinha em dois lugares');
 const home=!$('home').hidden,run=!$('rowRun').hidden,win=!$('win').hidden,ed=!$('rowTela').hidden;if(tela&&(run+win+ed)!==1)E.push('barra: rodando '+run+' vitória '+win+' montar '+ed);if(r&&!run)E.push('rodando sem os botões de rodar');if(home&&r)E.push('rodando na tela inicial');if(home&&document.querySelector('#top').inert!==true)E.push('jogo acessível atrás da tela inicial');if(!home&&$('dock').inert)E.push('jogo travado');
 if(document.querySelectorAll('#cunha').length>(document.body.classList.contains('pegou')?1:0))E.push('marca de encaixe sobrando');
 if(tela&&!r&&!home&&!win){const n=S.p.filter(Boolean).length;if($('rolar').disabled!==!n)E.push('botão Rolar errado');if(document.querySelectorAll('.bol i.f,.bol i.x').length!==Math.min(12,n))E.push('bolinhas da meta '+document.querySelectorAll('.bol i.f,.bol i.x').length+' de '+n)}
 if(win&&$('win').classList.contains('ok')){let ok=false;try{const a=G.compile();let x=l.s[0],y=l.s[1];const D={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};for(const m of a){x+=D[m.d][0];y+=D[m.d][1];if(x===l.g[0]&&y===l.g[1]){ok=true;break}}}catch(e){}if(!ok)E.push('vitória com um programa que não chega')}
 return{E,r,win,x:r+'|'+S.w+'-'+S.lv+'|'+S.p.map(q).join('')+'|'+$('lhint').textContent,sol:document.querySelectorAll('#fan').length,pg:document.body.classList.contains('pegou')}});
let igual=0,ant='';const fimT=Date.now()+SEG*1000;while(Date.now()<fimT&&erros.size<6){const k=um(nomes);hist.push(k);n++;await Promise.race([Promise.resolve(A[k]()).catch(e=>{if(!/closed|detached|navig|destroyed/i.test(e.message))falha('ação '+k+': '+e.message.split('\n')[0])}),new Promise(r=>setTimeout(r,2500))]);
 const e=await confere().catch(()=>null);if(!e)continue;if(e.r)rolou++;if(e.win)ganhou++;e.E.forEach(falha);if(e.pg)falha('tampinha presa na mão depois de '+k);
 if(e.r&&e.x===ant){if(++igual>60&&!await p.evaluate(()=>document.getElementById('rpause').classList.contains('on')))falha('programa rodando parado')}else igual=0;ant=e.x}
await p.waitForTimeout(500);if(await p.$$eval('#fan',e=>e.length))falha('tampinha solta esquecida na tela');
console.log(`${AP} semente ${SD}: ${n} jogadas, ${rolou} com o programa rodando, ${ganhou} com vitória na tela, ${erros.size} problemas`);for(const[m,h]of erros.values())console.log('   BUG '+m+'\n       '+h);await b.close();srv.close()})()
