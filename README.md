# Tampou! 🧢

**Programação com tampinhas de garrafa.** Os estudantes montam o programa com tampinhas e o contêiner faz o caminho em 3D até a bandeira. Dá para jogar de dois jeitos: **na tela**, arrastando as tampinhas, ou **com a apostila** impressa e tampinhas PET, conferindo com a câmera do celular.

- **Tampinha com seta**: anda uma casa na direção da seta (direções absolutas: a seta para cima sempre leva ao alto da folha).
- **Tampinha R + tampinha com número**: repete o trecho até o próximo **R**, que fecha a repetição.
- **Tampinha F** (só na tela): faz tudo o que está na caixinha da função, que tem 6 lugares próprios.
- **Mundo 1 (Sequência)**, **Mundo 2 (Repetição)** e **Mundo 3 (Função)**, com 50 fases cada. Todas as fases têm obstáculos. O Mundo 3 é só na tela, por enquanto.

## Jogar na tela

1. Abra o site no celular, tablet ou computador e toque em **Jogar na tela**.
2. Arraste as tampinhas para os lugares da folha, da esquerda para a direita. Tocar numa tampinha também a leva para o próximo lugar vazio.
3. Para tirar uma tampinha, solte fora da folha. Para pôr uma no meio, solte entre duas. O botão de desfazer volta um passo.
4. Toque em **Rolar!**. Se der errado, a tampinha com problema fica marcada e é só arrumar ali mesmo.

As bolinhas da meta contam as tampinhas usadas, e a faixa amarela mostra o trecho que se repete. As fases dos Mundos 1 e 2 são as mesmas da apostila.

No **Mundo 3**, a folha ganha uma caixinha verde: o estudante monta a função ali dentro e chama com a **F** no programa. As fases 1 a 4 trazem a função pronta; da 5 em diante, ele monta. A partir da 29, cabe repetição dentro da função e, no fim, a F dentro da repetição. A meta soma as tampinhas do programa e da função, e nenhuma fase alcança a meta sem usar a F.

## Como usar em sala, com a apostila

1. Imprima a apostila (`apostila-tampou.pdf`) em cores. Os planos de aula, a partir da página 107, dizem quais páginas usar em cada aula.
2. Cada grupo prepara 18 tampinhas de **qualquer cor**: 12 com seta, 3 com **R** e 3 com número de 2 a 9 (a apostila traz adesivos redondos para recortar, com o desenho em preto). O desenho precisa aparecer bem: caneta escura em tampinha clara, ou desenho claro em tampinha escura.
3. No celular, abra o site, toque em **Usar a apostila**, escolha a fase, toque em **Ler tampinhas** e aponte a câmera, de cima, para as tampinhas. Os círculos ficam verdes e o código roda sozinho. A folha pode estar de lado ou de cabeça para baixo.
4. Se uma tampinha ficar com **?**, chegue mais perto ou toque em **Revisar** para escolher a certa. Em **Mais opções** dá para tirar uma foto ou escolher uma da galeria.
5. Durante o programa, **Pausar** e **Um passo** mostram um comando de cada vez, e **2×** acelera.

Um link com `#m1f7` no fim do endereço abre direto o Mundo 1, fase 7.

O leitor não usa a cor da tampinha: ele acha o círculo e lê o desenho. Valem tampinhas PET com adesivo, papel colado ou caneta e discos de EVA com piloto, de qualquer cor, inclusive branca, cinza e preta.

A leitura da câmera e da foto acontece no próprio aparelho: nenhuma imagem é enviada para a internet. O site pode ser instalado na tela inicial do celular e abre mesmo com internet fraca.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | O aplicativo (um arquivo só, usa three.js r128) |
| `three.min.js` | three.js r128 (licença MIT), servido pelo próprio site para o 3D abrir mesmo com outros endereços bloqueados |
| `apostila-tampou.pdf` | Apostila com as 100 fases, capa, como jogar, adesivos das tampinhas, 12 planos de aula (com BNCC e avaliação), gabarito, folha para criar fases e certificado |
| `gerador/` | Scripts que geram a apostila a partir das fases do jogo (`planos.js` tem os planos de aula) |
| `gerador/mundo3/` | Programas em C++ que criaram as fases do Mundo 3 e provam que a meta é o menor código encontrado |
| `testes/` | Testes do jogo: arrastar com mouse e dedo, a caixinha da função, as 150 fases em 14 tamanhos de tela, defeitos já corrigidos (`provas.js`), jogadas ao acaso (`ataque.js`), uso sem internet (`offline.js`) e o rastro do 3D (`rastro.js`) |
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
