# Leitor de tampinhas

O leitor que roda no celular está dentro do `index.html` (procure por "leitor de tampinhas"). Ele acha os discos coloridos na imagem e usa uma rede neural pequena (21 mil pesos) para dizer o que está desenhado em cada um: seta para cima, direita, baixo ou esquerda, **R**, número de 2 a 9, desenho girado ou "não é tampinha".

A rede foi treinada só com imagens geradas por computador: tampinhas PET com adesivo ou caneta e discos de EVA com piloto, sobre as páginas da apostila ou sobre a mesa, com sombra, luz colorida, inclinação e desfoque. Os scripts desta pasta refazem esse treino.

| Arquivo | O que faz |
|---|---|
| `tampinhas.py`, `cena.py` | desenham as tampinhas e montam a "foto" |
| `recorte.py` | transforma cada tampinha numa grade 24x24 (igual à função `patch` do aplicativo) |
| `gerar.py` | cria os exemplos de treino em `dados/` |
| `cenas.py`, `colher.js` | criam fotos e colhem os casos difíceis que o próprio leitor encontra nelas |
| `treinar.py` | treina a rede e grava `pesos.json` |
| `pesos.py` | coloca os pesos novos no aplicativo |
| `cenas_teste.py`, `teste.js`, `teste_camera.js` | criam fotos de teste e medem os acertos, na foto e na câmera ao vivo |

## Refazer o treino

Precisa de Python com `jax optax numpy opencv-python-headless pillow`, Node com Playwright e `npm install mnist` nesta pasta. Coloque fontes `.ttf` variadas em `fontes/` e as páginas da apostila em `paginas/p-001.jpg`, `p-002.jpg`... (130 dpi).

```sh
mkdir -p dados
for w in 0 1 2; do python3 gerar.py $w 21000 260 & done; wait
python3 treinar.py 12                 # primeira rede
python3 pesos.py ../index.html
for w in 0 1 2; do python3 cenas.py $w 150 & done; wait
node colher.js $PWD/../index.html     # casos difíceis
python3 treinar.py 9 .75              # treina de novo com eles
python3 pesos.py ../index.html
python3 cenas_teste.py 0 && node teste.js ../index.html teste/t0.json
```

Para melhorar com tampinhas de verdade, junte fotos reais e compare o que o leitor diz com o que está na foto.
