#!/bin/sh
# Monta o site do GitHub Pages a partir do index.html do aplicativo (o mesmo do artefato).
# Uso: sh build.sh /caminho/do/index.html
set -e
SRC=${1:-../cubo/index.html}
python3 - "$SRC" <<'PY'
import sys
s=open(sys.argv[1],encoding='utf-8').read()
SITE='https://alejandroprojects1.github.io/tampou/'
head=f'''<meta name="theme-color" content="#f1f2f3" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#14171c" media="(prefers-color-scheme: dark)">
<meta name="description" content="Tampou! Programação com tampinhas de garrafa: arraste as tampinhas na tela ou monte na apostila e confira com a câmera do celular.">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="favicon.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="canonical" href="{SITE}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:url" content="{SITE}">
<meta property="og:title" content="Tampou! Programação com tampinhas">
<meta property="og:description" content="Arraste as tampinhas na tela ou monte na apostila e confira com a câmera do celular.">
<meta property="og:image" content="{SITE}compartilhar.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
'''
s=s.replace('<title>Tampou!</title>','<title>Tampou!</title>\n'+head,1)
foot='''<script>
// só no site: guarda o app para abrir sem internet
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
</script>
</body>'''
# botões da apostila (só no site: o artefato não tem o PDF)
SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>'
A='href="apostila-tampou.pdf" download'
def troca(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a)
    s=s.replace(a,b)
troca('<button class="hlink" type="button" id="hhelp">',f'<a class="hlink" {A}>Apostila</a><button class="hlink" type="button" id="hhelp">')
troca('<!--apostila-->',f'<a class="btn big" {A}>{SVG}Apostila e planos de aula</a>')
# o 3D (three.js r128) vem do próprio site: funciona mesmo se a rede da escola bloquear outros endereços
troca('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>','<script src="three.min.js"></script>')
s=s.replace('</body>',foot,1)
open('index.html','w',encoding='utf-8').write(s)
PY
echo "index.html pronto"
