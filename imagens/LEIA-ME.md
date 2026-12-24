# Imagens do site

As fotos da página inicial e os ícones são renderizados no Blender (módulo `bpy` 5, Python 3.11, motor Cycles).

```sh
node folha.js                                   # folha.png: a página impressa usada como textura
python cena.py hero  hero.png  2000 1580 110    # folha com tampinhas (imagem principal)
python cena.py monta monta.png 900 698 96       # passo 1
python cena.py fone  fone.png  900 698 90       # passo 2 (usa tela.png na tela do celular)
python cena.py chega chega.png 900 698 96 7     # passo 3
COR=azul python cena.py tampa cap_azul.png 256 280 64   # tampinha lisa (azul, verm ou amar)
python cena.py icone ico.png 640 640 70         # contêiner do ícone
mkdir -p web && python web.py                   # reduz e converte para webp
python marca.py                                 # ícones do aplicativo
```

`folha.js` precisa de Playwright e `@fontsource/fredoka`. `fredoka700.ttf` é a fonte Fredoka (licença SIL OFL 1.1) com os contornos unidos. A fonte do site é a Gabarito (SIL OFL 1.1), embutida no `index.html`.

## Figuras da apostila

`fases3d.py`, `compor.py`, `extras3d.py` e `limpa.py` usam as mesmas peças de `cena.py`. A ordem dos comandos está no `README.md` principal. `limpa.py` também aproveita `monta.png`, `fone.png`, `chega.png` e as três `cap_*.png` geradas acima, então faça essas primeiro.
