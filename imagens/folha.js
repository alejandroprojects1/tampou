// textura da folha (21 x 29,7 cm a 100 px/cm)
const {chromium}=require('playwright');const fs=require('fs');const f=n=>`url(data:font/woff2;base64,${fs.readFileSync('../node_modules/@fontsource/fredoka/files/'+n).toString('base64')})`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:2100,height:2970}});
let g='';for(let i=0;i<=6;i++)g+=`<path d="M${120+i*310} 680V1920" stroke-width="${i%6?5:12}"/>`;for(let j=0;j<=4;j++)g+=`<path d="M120 ${680+j*310}H1980" stroke-width="${j%4?5:12}"/>`;
let s='';for(let i=0;i<12;i++){const x=275+(i%6)*310,y=2240+Math.floor(i/6)*310;s+=`<circle cx="${x}" cy="${y}" r="146" fill="none" stroke="#8b93a1" stroke-width="6" stroke-dasharray="17 13"/><text x="${x}" y="${y+24}" font-size="68" text-anchor="middle" fill="#a9b0bb" font-weight="600">${i+1}</text>`}
const cell=(x,y,c)=>`<rect x="${120+x*310+16}" y="${680+y*310+16}" width="278" height="278" rx="18" fill="${c}"/>`;
await p.setContent(`<style>@font-face{font-family:F;font-weight:600;src:${f('fredoka-latin-600-normal.woff2')}}@font-face{font-family:F;font-weight:700;src:${f('fredoka-latin-700-normal.woff2')}}body{margin:0;background:#fff}text{font-family:F}</style><svg width="2100" height="2970"><rect width="2100" height="30" fill="#e2342f"/>
<circle cx="135" cy="150" r="14" fill="#e2342f"/><text x="165" y="166" font-size="46" font-weight="600" fill="#e2342f" letter-spacing="4">MUNDO 2 · REPETIÇÃO</text>
<text x="112" y="440" font-size="300" font-weight="700" letter-spacing="-6" fill="#1d2433">Fase <tspan fill="#e2342f">12</tspan></text><text x="122" y="560" font-size="60" font-weight="600" fill="#7a8494">Leve o contêiner até a bandeira.</text>
<rect x="120" y="680" width="1860" height="1240" fill="#f7f7f5"/>${cell(4,0,'#cfe2ff')}<g stroke="#8d95a3" stroke-linecap="square">${g}</g>
<text x="130" y="2050" font-size="60" font-weight="600" fill="#1d2433">Coloque as tampinhas aqui</text>${s}</svg>`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);await p.screenshot({path:'folha.png'});await b.close()})();
