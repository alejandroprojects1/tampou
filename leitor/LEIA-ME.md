# Leitor de tampinhas

O leitor que roda no celular está dentro do `index.html` (procure por "leitor de tampinhas"). A **cor da tampinha não conta em nenhum passo**: ele acha discos pela borda redonda e usa uma rede neural pequena (39 mil pesos) para dizer o que está desenhado em cada um: seta para cima, direita, baixo ou esquerda, **R**, número de 2 a 9, desenho girado ou "não é tampinha". Nas dúvidas, usa a regra do código: número só vem depois de **R**, e **R** sozinho fecha a repetição. Uma tampinha lida com clareza nunca é trocada, mesmo que o código esteja errado.

A rede foi treinada só com imagens geradas por computador: tampinhas PET e discos de EVA de qualquer cor (inclusive brancas, cinzas e pretas), com caneta de várias cores, adesivo ou papel colado, sobre as páginas da apostila ou sobre a mesa, com sombra, luz colorida, inclinação e desfoque. Os scripts desta pasta refazem esse treino.

| Arquivo | O que faz |
|---|---|
| `tampinhas.py`, `cena.py` | desenham as tampinhas e montam a "foto" |
| `recorte.py` | transforma cada tampinha numa grade 28x28 (igual à função `patch` do aplicativo) |
| `gerar.py` | cria os exemplos de treino em `dados/` |
| `cenas.py`, `colher.js` | criam fotos e colhem os casos difíceis que o próprio leitor encontra nelas |
| `treinar.py` | treina a rede e grava `pesos.json` |
| `rede.ts` | a conta da rede em AssemblyScript (vira WebAssembly dentro do aplicativo): `npx asc rede.ts -O3 --noAssert --runtime stub --enable simd --initialMemory 4 -o rede.wasm` |
| `pesos.py` | coloca os pesos novos no aplicativo |
| `cenas_teste.py`, `teste.js`, `teste_camera.js` | criam fotos de teste e medem os acertos, na foto e na câmera ao vivo |

## Refazer o treino

Precisa de Python com `jax optax numpy opencv-python-headless pillow`, Node com Playwright e `npm install mnist` nesta pasta. Coloque fontes `.ttf` variadas em `fontes/` e as páginas da apostila em `paginas/p-001.jpg`, `p-002.jpg`... (130 dpi).

```sh
mkdir -p dados
for w in 0 1 2; do python3 gerar.py $w 22000 160 & done; wait
for w in 0 1 2; do python3 cenas.py $w 200 & done; wait
node colher.js $PWD/../index.html '^t[012]' A      # círculos que o detector acha nas fotos
python3 treinar.py 11                              # primeira rede
python3 pesos.py ../index.html
for w in 4 5 6; do python3 cenas.py $w 230 & done; wait
REDE=1 node colher.js $PWD/../index.html '^t[456]' B   # casos em que a rede ainda se confunde
python3 treinar.py 12                              # do zero, agora com os casos difíceis juntos (cerca de 25 minutos em 4 núcleos)
python3 pesos.py ../index.html
python3 cenas_teste.py 0 teste && node teste.js ../index.html teste/t0.json
```

Para melhorar com tampinhas de verdade, junte fotos reais e compare o que o leitor diz com o que está na foto.
