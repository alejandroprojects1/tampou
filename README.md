# Tampou! 🧢

**Programação com tampinhas de garrafa.** Os estudantes montam o programa com tampinhas PET sobre a apostila impressa e conferem com a câmera do celular: o contêiner faz o programa em 3D e chega (ou não) à bandeira.

- **Tampinha com seta**: anda uma casa na direção da seta (direções absolutas: a seta para cima sempre leva ao alto da folha).
- **Tampinha R + tampinha com número**: repete o trecho até o próximo **R**, que fecha a repetição.
- **Mundo 1 (Sequência)** e **Mundo 2 (Repetição)**, com 50 fases cada. Todas as fases têm obstáculos.

## Como usar em sala

1. Imprima a apostila (`apostila-tampou.pdf`) em cores.
2. Cada grupo prepara 18 tampinhas de **qualquer cor**: 12 com seta, 3 com **R** e 3 com número de 2 a 9 (a apostila traz adesivos redondos para recortar, com o desenho em preto). O desenho precisa aparecer bem: caneta escura em tampinha clara, ou desenho claro em tampinha escura.
3. No celular, abra o site, escolha o mundo e a fase, toque em **Ler tampinhas** e aponte a câmera, de cima, para as tampinhas. Os círculos ficam verdes e o código roda sozinho. A folha pode estar de lado ou de cabeça para baixo.
4. Se uma tampinha ficar com **?**, chegue mais perto ou toque em **Revisar** para escolher a certa. Em **Mais opções** dá para tirar uma foto ou escolher uma da galeria.
5. Durante o programa, **Pausar** e **Um passo** mostram um comando de cada vez, e **2×** acelera.

Um link com `#m1f7` no fim do endereço abre direto o Mundo 1, fase 7.

O leitor não usa a cor da tampinha: ele acha o círculo e lê o desenho. Valem tampinhas PET com adesivo, papel colado ou caneta e discos de EVA com piloto, de qualquer cor, inclusive branca, cinza e preta.

A leitura da câmera e da foto acontece no próprio aparelho: nenhuma imagem é enviada para a internet. O site pode ser instalado na tela inicial do celular e abre mesmo com internet fraca.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | O aplicativo (um arquivo só, usa three.js r128) |
| `apostila-tampou.pdf` | Apostila com as 100 fases, capa, como jogar, adesivos das tampinhas e gabarito |
| `gerador/` | Scripts que geram a apostila a partir das fases do jogo |
| `leitor/` | Scripts que treinam e testam o leitor de tampinhas |
| `imagens/` | Cena 3D (Blender) das imagens do site, dos ícones e da apostila |
| `build.sh` | Monta o `index.html` do site a partir do arquivo do aplicativo |

### Gerar a apostila de novo

As figuras vêm da mesma cena 3D do site (veja `imagens/LEIA-ME.md` para instalar o Blender como módulo). As 100 fases levam uns 20 minutos num computador de 4 núcleos; se parar no meio, é só rodar de novo que ele continua.

```sh
cd imagens && mkdir -p fases fases-jpg pagina
python fases3d.py ../gerador/fases.json fases 14 1500          # objetos e sombras de cada fase, com fundo transparente
python compor.py fases fases-jpg ../gerador/fases.json         # desenha a matriz por baixo e salva em jpg
python extras3d.py capa capa.png 2100 1700 60                  # e também: m1, m2 (1300 766), obst (1700 516), adesivos ades.png (1900 441)
python limpa.py pagina                                         # clareia as sombras e reduz as figuras das outras páginas
cd .. && node gerador/apostila.js gerador/fases.json apostila-tampou.pdf gerador/fontes imagens/fases-jpg imagens/pagina
```

`apostila.js` precisa de Playwright. Para ver só algumas fases enquanto ajusta o desenho: `SO=1-1,2-15 node gerador/apostila.js ...`. As fontes Gabarito e Fredoka têm licença SIL OFL 1.1.
