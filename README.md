# Tampou! 🧢

**Programação com tampinhas de garrafa.** Os estudantes montam o programa com tampinhas PET sobre a apostila impressa e conferem com a câmera do celular: o contêiner faz o programa em 3D e chega (ou não) à bandeira.

- **Tampinha com seta** (azul na apostila): anda uma casa na direção da seta (direções absolutas: a seta para cima sempre leva ao alto da folha).
- **Tampinha R + tampinha com número** (vermelha e amarela na apostila): repete o trecho até o próximo **R**.
- **Mundo 1 (Sequência)** e **Mundo 2 (Repetição)**, com 50 fases cada. Todas as fases têm obstáculos.

## Como usar em sala

1. Imprima a apostila (`apostila-tampou.pdf`) em cores.
2. Cada grupo prepara 12 tampinhas azuis, 3 vermelhas e 3 amarelas (moldes na apostila).
3. No celular, abra o site, escolha o mundo e a fase, toque em **Ler tampinhas** e aponte a câmera, de cima, para as tampinhas. Os círculos ficam verdes e o código roda sozinho. A folha pode estar de lado ou de cabeça para baixo.
4. Se uma tampinha ficar com **?**, chegue mais perto ou toque em **Revisar** para escolher a certa. Em **Mais opções** dá para tirar uma foto ou escolher uma da galeria.
5. Durante o programa, **Pausar** e **Um passo** mostram um comando de cada vez, e **2×** acelera.

Um link com `#m1f7` no fim do endereço abre direto o Mundo 1, fase 7.

O leitor reconhece o desenho, não a cor: valem tampinhas PET com adesivo ou caneta e discos de EVA com piloto, de qualquer cor forte (tampinha branca não funciona).

A leitura da câmera e da foto acontece no próprio aparelho: nenhuma imagem é enviada para a internet. O site pode ser instalado na tela inicial do celular e abre mesmo com internet fraca.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | O aplicativo (um arquivo só, usa three.js r128) |
| `apostila-tampou.pdf` | Apostila com as 100 fases, capa, como jogar, moldes e gabarito |
| `gerador/` | Scripts que geram a apostila a partir das fases do jogo |
| `leitor/` | Scripts que treinam e testam o leitor de tampinhas |
| `build.sh` | Monta o `index.html` do site a partir do arquivo do aplicativo |

### Gerar a apostila de novo

Precisa de Node com Playwright, Python com Pillow e as fontes `@fontsource/fredoka` e `@fontsource/nunito`.

```sh
node gerador/fotos3d.js index.html caminho/three.min.js fotos3d      # imagem 3D de cada fase
python3 gerador/cortar.py fotos3d fotos3d-jpg                         # deixa só a matriz
node gerador/apostila.js gerador/fases.json apostila-tampou.pdf node_modules/@fontsource fotos3d-jpg
```
