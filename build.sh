#!/bin/sh
# Monta o site do GitHub Pages a partir do index.html do aplicativo (o mesmo do artefato).
# Uso: sh build.sh /caminho/do/index.html
set -e
SRC=${1:-../cubo/index.html}
python3 - "$SRC" <<'PY'
import sys
s=open(sys.argv[1],encoding='utf-8').read()
head='''<meta name="theme-color" content="#2f7fe6">
<meta name="description" content="Tampou! Programação com tampinhas de garrafa: monte o programa na apostila e confira com a câmera do celular.">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="favicon.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta property="og:title" content="Tampou!">
<meta property="og:description" content="Monte o programa com tampinhas de garrafa na apostila e confira com a câmera do celular.">
<meta property="og:image" content="icon-512.png">
'''
s=s.replace('<title>Tampou!</title>','<title>Tampou!</title>\n'+head,1)
foot='''<script>
// só no site: guarda o app para abrir sem internet e mostra o link da apostila
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
(()=>{const f=document.querySelector('.hfoot');if(f)f.insertAdjacentHTML('afterbegin','<a class="btn" href="apostila-tampou.pdf" download style="margin:0 auto 12px;display:flex;width:max-content;text-decoration:none;color:var(--ink)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>Baixar a apostila (PDF)</a>')})();
</script>
</body>'''
s=s.replace('</body>',foot,1)
open('index.html','w',encoding='utf-8').write(s)
PY
echo "index.html pronto"
