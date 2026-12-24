// Planos de aula da apostila: 12 aulas em sequência, com organização da turma, BNCC, avaliação e folhas para copiar.
// Usado por apostila.js. Os códigos de exemplo foram simulados nas fases (onde batem, onde chegam).
module.exports = h => {
  const { C, A, R, N, caps, cap, foto, img, estrelas, logo, lugares, chapa, W } = h;
  const ST = { '↑': A('U'), '↓': A('D'), '←': A('L'), '→': A('R') };
  const cod = (s, mm = 9) => `<span class="cod">${[...s].map(c => cap(ST[c] || (c === 'R' ? R : N(+c)), mm)).join('')}</span>`;
  const cor = a => a.mundo === 2 ? C.red : a.mundo === 1 ? C.blue : C.ink;
  const ordem = t => `<ol class="fz">${t.map(x => `<li>${x}</li>`).join('')}</ol>`;
  const TEMPO = ['Roda', 'Mão na tampinha', 'Conversa', 'Registro'];

  /* ---------- as 12 aulas ---------- */
  // chão da Aula 1, visto de cima: contêiner, bandeira, cadeira e a fila de setas
  const chao = () => { const p = 11, g = 5; let o = ''; for (let y = 0; y < g; y++) for (let x = 0; x < g; x++) o += `<rect x="${x * p + 4}" y="${y * p + 9}" width="${p}" height="${p}" fill="#fff" stroke="#c6cbd3" stroke-width=".4"/>`;
    const c = (x, y) => [x * p + 4 + p / 2, y * p + 9 + p / 2], [px, py] = c(1, 3), [bx, by] = c(3, 1), [kx, ky] = c(2, 3);
    return `<svg viewBox="0 0 63 68" width="100%"><rect x="4" y="1" width="55" height="5.500" rx="1.500" fill="${C.ink}"/><text x="31.500" y="5" font-size="3.800" font-weight="600" fill="#fff" text-anchor="middle">cima</text>${o}
      <path d="M${px},${py - 6} V${by} H${bx - 5}" fill="none" stroke="${C.blue}" stroke-width="1" stroke-dasharray="2 1.500" stroke-linecap="round"/>
      <circle cx="${px}" cy="${py}" r="4" fill="${C.blue}"/><circle cx="${px}" cy="${py - .6}" r="1.900" fill="#fff"/><path d="M${px - 3},${py + 2.300} a3.200,2.600 0 0 1 6,0" fill="#fff"/>
      <rect x="${kx - 3}" y="${ky - 3}" width="6" height="6" rx="1" fill="#cb8440"/><rect x="${kx - 3}" y="${ky - 3}" width="6" height="1.800" rx=".8" fill="#9c5c22"/>
      <path d="M${bx - 2.500},${by + 3.500} V${by - 4}" stroke="${C.ink}" stroke-width=".8" stroke-linecap="round"/><path d="M${bx - 2.500},${by - 4} h6 v4 h-6z" fill="${C.sun}"/></svg>`; };
  const AULAS = [
    { t: 'Siga a seta', mundo: 0, onde: 'No chão da sala ou no pátio', obj: 'Seguir uma fila de setas, uma casa de cada vez.', palavra: ['Comando', 'uma ordem que diz exatamente o que fazer.'], bncc: ['EF01CO02', 'EF01MA11'],
      mat: 'Fita crepe ou giz, 12 folhas com uma seta desenhada, uma bandeira e uma cadeira.', min: [10, 25, 10, 5],
      et: ['Antes da aula, marque no chão 5 por 5 casas e cole a palavra “cima” na parede da frente. Pergunte: “Como eu explico o caminho até a porta sem apontar?”. Combine as quatro setas.',
        ordem(['Uma criança é o contêiner. Outra mostra uma seta por vez.', 'A cada seta, o contêiner anda uma casa <b>sem girar o corpo</b>. Para o lado, anda de lado. Para baixo, anda de costas.', 'Ponha a bandeira. A turma monta a fila de setas no chão, e só depois o contêiner anda.', 'Ponha a cadeira no caminho: é a torre. Montem outra fila.']),
        '“O que aconteceu quando faltou uma seta?” “E quando sobrou?” Mostre que o contêiner não adivinha: ele só faz o que a seta manda.',
        'No caderno, cada criança desenha três setas em fila e marca aonde elas levam.'],
      fig: () => `${chao()}<p class="lg">O contêiner sobe duas casas e anda para a direita.</p>`,
      perg: ['Qual é a próxima seta?', 'Quantas casas faltam?', 'Dá para chegar por outro lado?'], olho: 'Anda uma casa por seta? Espera o comando? Sabe qual é a direita?',
      facil: 'Use só duas setas no começo. Uma fita no pulso ajuda a lembrar a direita.', desaf: 'Quem comanda fica de costas e usa só a voz.' },

    { t: 'Oficina das tampinhas', mundo: 1, onde: 'Mundo 1, Fases 1 e 2', fs: [1,2], obj: 'Preparar as tampinhas do grupo e montar os primeiros códigos.', palavra: ['Código', 'a fila de comandos que o contêiner lê.'], bncc: ['EF01CO02', 'EF01MA12'],
      mat: () => `Para cada grupo: 12 tampinhas, os adesivos de seta (página ${h.P.adesivos}), tesoura sem ponta, cola e as Fases 1 e 2.`, min: [5, 30, 10, 5],
      et: ['Mostre uma tampinha. “De onde ela veio? Para onde iria se fosse para o lixo?” Conte que hoje ela vai virar um comando.',
        ordem(['Cada criança recorta e cola três ou quatro setas, bem no meio da tampinha.', 'O grupo monta a Fase 1 com você: uma tampinha em cada lugar, <b>da esquerda para a direita</b>.', 'O grupo monta a Fase 2 sem ajuda. Todos conferem com o dedo.', 'Guardem as tampinhas em um potinho com o nome do grupo.']),
        `Apresente as funções do grupo (página ${'@org'}). Combine que elas trocam a cada fase, para todo mundo programar.`,
        'Cada criança pinta as tampinhas 1 e 2 na página “Minhas fases”.'],
      fig: () => `${foto(0, 0)}<p class="lg">Fase 1</p>${cod('→→→', 12)}`,
      perg: ['Onde está a bandeira?', 'Quantas casas até ela?', 'Qual tampinha vem primeiro?'], olho: 'Conta a partir da casa <b>seguinte</b>? É comum contar a casa onde o contêiner já está e montar uma seta a mais.',
      facil: 'Entregue os adesivos já recortados.', desaf: 'Montem a Fase 3 sem falar, só com gestos.' },

    { t: 'Meu primeiro algoritmo', mundo: 1, onde: 'Mundo 1, Fases 3 a 6', fs: [3,6], obj: 'Planejar com o dedo, montar com as tampinhas e conferir com a câmera.', palavra: ['Algoritmo', 'os passos, em ordem, para resolver um problema.'], bncc: ['EF01CO02', 'EF01CO03'],
      mat: 'Tampinhas, Fases 3 a 6 e um celular com o Tampou! aberto.', min: [10, 25, 10, 5],
      et: ['“O que a gente faz para escovar os dentes?” Escreva os passos no quadro. Troque dois de lugar e leia de novo. “Ainda funciona?” Isso é um algoritmo: a ordem importa.',
        ordem(['Ensine a rotina: <b>dedo, tampinha, câmera</b>.', 'O grupo faz o caminho com o dedo e só depois monta.', 'Você passa com o celular e confere. Enquanto espera, o grupo começa a próxima fase.', 'Deu certo? Pinte as estrelas da página.']),
        'Um grupo lê seu código em voz alta: “esquerda, esquerda…”. A turma segue com o dedo e diz se chegou.',
        'Desenhar em três quadros um algoritmo do dia a dia, como lavar as mãos.'],
      fig: () => `${img('fone.jpg')}<p class="lg">Aponte a câmera de cima.</p>`,
      perg: ['O que vem antes? E depois?', 'O dedo chegou à bandeira?', 'Quantas setas iguais seguidas?'], olho: 'Usa o dedo antes de montar? As tampinhas estão na mesma ordem do dedo?',
      facil: 'Entregue uma tampinha por vez, a cada casa que o dedo anda.', desaf: 'Digam quantas tampinhas vão usar antes de montar. Acertaram?' },

    { t: 'Olha a torre!', mundo: 1, onde: 'Mundo 1, Fases 7 a 15', fs: [7,15], obj: 'Achar um caminho que desvia da torre.', palavra: ['Planejar', 'pensar no caminho antes de começar.'], bncc: ['EF01CO03', 'EF01MA12'],
      mat: 'Tampinhas, Fases 7 a 15, caderno e celular.', min: [10, 25, 10, 5],
      et: ['Mostre a Fase 7. “Se ele descer direto, o que acontece?” Deixe a turma apontar por onde dá para passar.',
        ordem(['Os grupos resolvem as Fases 7 a 10, com a rotina dedo, tampinha, câmera.', 'As funções trocam a cada fase.', 'Quem terminar segue até a 15, no seu ritmo.']),
        'Ponha no quadro os dois códigos ao lado. “Qual está certo?” Os dois! Um problema pode ter mais de uma solução.',
        'Copiar a Fase 7 no caderno e desenhar os dois caminhos, cada um de uma cor.'],
      fig: () => `${foto(0, 6)}<p class="lg">Fase 7: os dois códigos chegam.</p>${cod('←↓↓', 12)}${cod('↓←↓', 12)}`,
      perg: ['Por onde não dá para passar?', 'Tem outro jeito?', 'Em que casa você vai virar?'], olho: 'Vê a torre antes de montar, ou só depois de bater?',
      facil: 'Risque de leve o caminho na folha, a lápis, antes das tampinhas.', desaf: 'Fases 12 e 14, com 8 e 9 tampinhas.' },

    { t: 'Caça ao erro', mundo: 1, onde: 'Mundo 1, Fases 7, 8 e 10', fs: [7, 8, 10], obj: 'Achar o erro de um código e consertar.', palavra: ['Depurar', 'achar e consertar o erro, que também se chama <b>bug</b>.'], bncc: ['EF01CO03', 'EF15CO02'],
      mat: 'Tampinhas, Fases 7, 8 e 10 e celular.', min: [10, 25, 10, 5],
      et: ['Diga à turma: “Todo programador erra. O segredo é saber procurar”. Monte o primeiro código com erro. “Onde ele vai parar?” Façam uma votação antes de conferir.',
        ordem(['O grupo monta os códigos do quadro <b>do jeito que estão</b>, um por vez.', 'Com o dedo, descobre onde o contêiner para.', 'Confere com a câmera.', 'Conserta mexendo em uma tampinha só e confere de novo.', 'Sobrou tempo? Um grupo cria um erro para o outro achar.']),
        'Dê nome aos três erros: <b>faltou</b>, <b>virou errado</b> e <b>trocou de lugar</b>. “Qual foi o mais difícil de achar?”',
        'Desenhar um código errado e o mesmo código certo. Circular o que mudou.'],
      fig: () => `<div class="erros">${[['Fase 8', '←↑←', 'Falta uma casa. Ponha mais uma seta.', '←↑←←'], ['Fase 10', '←↑←←←', 'Foi para longe. Vire a segunda seta.', '←↓←←←'], ['Fase 7', '↓↓←', 'Bate na torre. Mude a última de lugar.', '←↓↓']].map(([f, a, b, d]) => `<div><b>${f}</b><div class="lc"><i>errado</i>${cod(a, 8)}</div><p>${b}</p><div class="lc"><i>certo</i>${cod(d, 8)}</div></div>`).join('')}</div>`,
      perg: ['Onde ele parou?', 'Até onde estava certo?', 'O que dá para mudar?'], olho: 'Explica o erro antes de mudar? Mexe só no necessário ou desmonta tudo?',
      facil: 'Siga o código junto, tocando em uma tampinha por vez.', desaf: 'Escondam dois erros no mesmo código.' },

    { t: 'O menor caminho', mundo: 1, onde: 'Mundo 1, Fases 16 a 30', fs: [16,30], obj: 'Comparar códigos e chegar com menos tampinhas.', palavra: ['Meta', 'o menor número de tampinhas que resolve a fase.'], bncc: ['EF01CO03', 'EF15CO02'],
      mat: 'Tampinhas, Fases 16 a 30, caderno e celular.', min: [10, 25, 10, 5],
      et: ['Apresente os muros de sacos de areia: o contêiner não passa por cima. Mostre a Fase 17 com os dois códigos ao lado. “Os dois chegam. Qual é melhor? Por quê?”',
        ordem(['Os grupos fazem as Fases 16 a 20.', 'Regra do dia: <b>primeiro chegar, depois diminuir</b>.', 'Chegou acima da meta? Procurem uma volta que dá para cortar.', 'Quem terminar escolhe mais duas fases entre a 21 e a 30.']),
        'Escolha uma fase e compare os códigos de dois grupos. Contem as tampinhas juntos. “O que mudou no caminho?”',
        'Fazer uma tabela no caderno: fase, tampinhas que usei, meta.'],
      fig: () => `${foto(0, 16)}<p class="lg">Fase 17, com 7 tampinhas:</p>${cod('↑↑←↓←←↓', 8)}<p class="lg">e com 5, a meta:</p>${cod('↑←←←↓', 8)}`,
      perg: ['Quantas tampinhas você usou?', 'Tem alguma casa que não precisava?', 'Quanto falta para a meta?'], olho: 'Compara com a meta sozinho? Tenta melhorar depois de já ter chegado?',
      facil: 'Comece pelas Fases 17 e 18, com metas 5 e 6.', desaf: 'Fase 29, com meta 11.' },

    { t: 'Desafio do Mundo 1', mundo: 1, onde: 'Mundo 1, Fases 31 a 50', fs: [31,50], obj: 'Usar tudo junto: planejar, montar, conferir e consertar.', palavra: ['Decompor', 'dividir um problema grande em partes menores.'], bncc: ['EF01CO03', 'EF15CO04'],
      mat: () => `Cinco mesas, cada uma com uma fase: 31, 32, 33, 35 e 46. Tampinhas, celular e a ficha da turma (página ${'@ficha'}).`, min: [10, 25, 10, 5],
      et: ['Mostre a Fase 46. “É muito longa! Como a gente divide?” Façam juntos só o primeiro pedaço: passar do primeiro muro. Depois, o resto.',
        ordem(['Monte um circuito com cinco mesas, uma fase em cada.', 'Os grupos ficam <b>5 minutos</b> em cada mesa e trocam ao seu sinal. Mais de cinco grupos? Monte dois circuitos.', 'Não terminou? Tudo bem: anotem até onde chegaram.', 'Observe um grupo por vez e preencha a ficha.']),
        'Cada grupo conta o que fez quando travou. Anote as estratégias em um cartaz da turma.',
        'Cada criança completa: “Eu já sei…” e “Ainda quero aprender…”.'],
      fig: () => `${foto(0, 45)}<p class="lg">Fase 46. Parte 1: passar do primeiro muro.<br>Parte 2: chegar à bandeira.</p>`,
      perg: ['Qual é o primeiro pedaço?', 'Onde você quer estar no meio do caminho?', 'O que já deu certo?'], olho: 'É a avaliação da primeira parte. Marque na ficha: segue, planeja, conserta, explica e colabora.',
      facil: 'Troque uma das mesas por uma fase entre a 11 e a 15.', desaf: 'Fases 47 a 50, todas com meta 12.' },

    { t: 'De novo, de novo!', mundo: 2, onde: 'Mundo 2, Fases 1 a 8', fs: [1,8], obj: 'Usar a repetição no lugar de muitas setas iguais.', palavra: ['Repetição', 'fazer de novo sem escrever tudo outra vez.'], bncc: ['EF02CO02', 'EF15CO02'],
      mat: () => `Mais 6 tampinhas por grupo, com 3 letras R e 3 números (página ${h.P.adesivos}). Fases 1 a 8 e celular.`, min: [10, 25, 10, 5],
      et: ['Escreva no quadro “palma” seis vezes e faça a turma ler e bater. Depois escreva “6 vezes: palma”. “Qual é mais rápido de escrever?”',
        ordem(['Montem a Fase 1 só com setas: são 6.', 'Troquem por <b>R, 6, seta, R</b>: são 4 tampinhas.', 'Combinem a regra: R com número <b>abre</b>, R sozinho <b>fecha</b>.', 'Sigam com as Fases 2 a 8.']),
        '“Para repetir uma seta 3 vezes, gasto quantas tampinhas?” São 4, e sem repetir são 3. Descubram a partir de quantas casas vale a pena. Resposta: 5.',
        'Reescrever com R uma fila de 7 setas iguais.'],
      fig: () => `${foto(1, 0)}<p class="lg">Fase 1, com 6 tampinhas:</p>${cod('→→→→→→', 8.6)}<p class="lg">e com 4:</p>${cod('R6→R', 8.6)}`,
      perg: ['O que está se repetindo?', 'Quantas vezes?', 'Cadê o R que fecha?'], olho: 'Lembra de fechar com o R? O número é igual ao de casas?',
      facil: 'Ponha primeiro os dois R na folha. Depois, encham o meio.', desaf: 'Quantas tampinhas a Fase 5 economiza com a repetição? Resposta: 5.' },

    { t: 'Dentro e fora', mundo: 2, onde: 'Mundo 2, Fases 9 a 16', fs: [9,16], obj: 'Decidir o que se repete e o que acontece uma vez só.', palavra: ['Bloco', 'tudo o que fica entre o número e o R que fecha.'], bncc: ['EF02CO02', 'EF02MA12'],
      mat: 'Tampinhas, barbante, Fases 9 a 16 e celular.', min: [10, 25, 10, 5],
      et: ['Compare a repetição com um sanduíche: R e número são o pão de cima, o R sozinho é o pão de baixo. Só o <b>recheio</b> se repete. Dramatizem: 3 vezes “pula”, depois uma palma.',
        ordem(['Mostre os dois códigos ao lado. O grupo diz, com o dedo, o que cada um faz.', 'Confiram os dois com a câmera.', 'Cerquem o recheio com o barbante e resolvam as Fases 9 e 11 a 16. A 10 fica para a próxima aula.']),
        '“Os dois códigos têm as mesmas tampinhas. O que mudou?” Só o lugar do R. No segundo, a seta para cima virou recheio e se repetiu.',
        'Copiar um código da aula e pintar de amarelo só o recheio.'],
      fig: () => `${foto(1, 14)}<p class="lg">Fase 15. Este chega:</p>${cod('R6→R↑', 9.6)}<p class="lg">Este bate na torre no terceiro passo:</p>${cod('R6→↑R', 9.6)}`,
      perg: ['Isso acontece uma vez ou várias?', 'O que está dentro do barbante?', 'O que sobra para depois?'], olho: 'Separa o que se repete do que é uma vez só?',
      facil: 'Leiam em voz alta: “seis vezes: direita. Depois: cima”.', desaf: 'Na Fase 14, a seta solta pode vir antes ou depois da repetição? Testem. Resposta: os dois jeitos chegam.' },

    { t: 'A escada', mundo: 2, onde: 'Mundo 2, Fases 17 a 32', fs: [17,32], obj: 'Repetir um bloco com mais de uma seta.', palavra: ['Padrão', 'o que se repete sempre do mesmo jeito.'], bncc: ['EF02CO02', 'EF02MA12'],
      mat: 'Tampinhas, Fases 17 a 32, caderno quadriculado e celular.', min: [10, 25, 10, 5],
      et: ['Façam juntos: palma, pé, palma, pé. “Qual é o pedaço que se repete?” Desenhe uma escada no quadro. “Como é <b>um</b> degrau?” Uma casa para o lado, uma para baixo.',
        ordem(['Tentem a Fase 17 só com setas. São 14, e a folha tem 12 lugares: não cabe!', 'Montem um degrau e ponham a repetição em volta.', 'Sigam com a Fase 10 e com as Fases 18 a 25.', 'Quem terminar tenta da 26 à 32: depois da escada, falta um pedaço.']),
        '“E se a gente trocar a ordem das setas do degrau?” Testem nas Fases 17 e 20. Na 17 ele bate na torre. Na 20 ele chega.',
        'Desenhar uma escada no caderno quadriculado e circular um degrau.'],
      fig: () => `${foto(1, 16)}<p class="lg">Fase 17: 5 tampinhas em vez de 14.</p>${cod('R7←↓R', 10.6)}`,
      perg: ['Como é um degrau?', 'Quantos degraus tem?', 'Onde a escada termina?'], olho: 'Monta um degrau e repete, ou volta a pôr todas as setas?',
      facil: 'Comece pela Fase 22 ou 23, com 3 e 4 degraus.', desaf: 'Fases 28 e 29, com meta 7.' },

    { t: 'Ache o pedaço', mundo: 2, onde: 'Mundo 2, Fases 33 a 50', fs: [33,50], obj: 'Descobrir, em um caminho longo, o pedaço que se repete.', palavra: ['Volta', 'cada vez que o bloco acontece de novo.'], bncc: ['EF02CO02', 'EF15CO04'],
      mat: 'Tampinhas, Fases 33 a 50, caderno e celular.', min: [10, 25, 10, 5],
      et: [`Escreva no quadro a fila de setas da Fase 35, que está ao lado. “Quem acha o pedaço que se repete?” Circulem juntos e contem: são 4 voltas.`,
        ordem(['Escrevam o caminho no caderno, só com setas.', 'Circulem o pedaço que se repete e contem as voltas.', 'Montem com R e confiram. O aplicativo mostra em que volta está.', 'Comecem pelas Fases 33 a 36. Depois, escolham entre a 37 e a 50.']),
        'Cada grupo mostra uma fila circulada. A turma confere: “O pedaço é mesmo igual em todas as voltas?”',
        'Inventar uma fila de setas com um pedaço escondido para o colega achar.'],
      fig: () => `${foto(1, 34)}<p class="lg">Fase 35, com 12 tampinhas:</p><span class="pd">${['→→↑', '→→↑', '→→↑', '→→↑'].map(x => cod(x, 7.4)).join('')}</span><p class="lg">e com 6:</p>${cod('R4→→↑R', 9)}`,
      perg: ['Onde o pedaço começa?', 'Ele é igual todas as vezes?', 'Quantas voltas?'], olho: 'Acha o pedaço sozinho? Confere se todas as voltas são iguais?',
      facil: 'Entregue a fila de setas já escrita. A criança só circula.', desaf: 'Fases 48 e 49: além do pedaço, sobram setas.' },

    { t: 'Crie a sua fase', mundo: 0, onde: 'Folha “Crie a sua fase”', obj: 'Inventar uma fase, resolver e trocar com outro grupo.', palavra: ['Testar', 'ver se funciona antes de entregar.'], bncc: ['EF01CO03', 'EF15CO02'],
      mat: () => `Cópias da folha “Crie a sua fase” (página ${'@crie'}), lápis de cor, tampinhas e certificados (página ${'@cert'}).`, min: [10, 25, 10, 5],
      et: ['“O que uma fase precisa ter?” Façam a lista no quadro: contêiner, bandeira, torres, muros e, o mais importante, <b>uma solução</b>.',
        ordem(['O grupo desenha o contêiner, a bandeira e até 4 torres.', 'Resolve a própria fase com até 12 tampinhas e escreve a meta.', 'Troca de folha com outro grupo e resolve a fase dele.', 'Conferem com o dedo, juntos. O aplicativo não conhece fases inventadas.']),
        'Mostra da turma: cada grupo apresenta sua fase e conta a ideia. Entregue os certificados.',
        'Guardar as fases em um livro da turma. Complete a ficha de cada criança.'],
      fig: () => `${img('chega.jpg')}<p class="lg">Agora a turma inventa os caminhos.</p>`,
      perg: ['Dá para chegar?', 'Existe um caminho mais curto?', 'O outro grupo vai entender o desenho?'], olho: 'Testa a própria fase antes de trocar? Aceita a sugestão do colega e melhora?',
      facil: 'Desenhem só o contêiner, a bandeira e uma torre.', desaf: 'Inventem uma fase que só cabe em 12 lugares com repetição.' },
  ];

  /* ---------- páginas ---------- */
  const pag = a => { if (!a.fs) return ''; const f = a.fs.map(n => n + (a.mundo === 1 ? 5 : 56)); return `, páginas ${f.length === 3 ? `${f[0]}, ${f[1]} e ${f[2]}` : f[1] - f[0] === 1 ? f.join(' e ') : f.join(' a ')}`; };
  const aula = (a, i) => { const m = typeof a.mat === 'function' ? a.mat() : a.mat; return `<section class="page aula" style="--w:${cor(a)}">
    <div class="ftop"><div><div class="mundo"><b>Aula ${i + 1}</b><span>${a.onde}${pag(a)}</span></div><h1>${a.t}</h1><p class="obj">${a.obj}</p></div><div class="relo"><div class="disco">50</div><span>minutos</span></div></div>
    <div class="faixa"><div class="nova"><span>Palavra nova</span><p><b>${a.palavra[0]}:</b> ${a.palavra[1]}</p></div><div><span>Separe antes</span><p>${m}</p></div><div class="cods"><span>BNCC</span>${a.bncc.map(c => `<b>${c}</b>`).join('')}</div></div>
    <div class="cols"><div class="tempo">${a.et.map((e, k) => `<div class="et"><div class="min"><b>${a.min[k]}</b>min</div><div><h3>${TEMPO[k]}</h3>${/^<ol/.test(e) ? e : `<p>${e}</p>`}</div></div>`).join('')}</div>
    <aside><div class="fig">${a.fig()}</div><h4>Pergunte ao grupo</h4><ul class="pg">${a.perg.map(p => `<li>${p}</li>`).join('')}</ul><h4>Fique de olho</h4><p>${a.olho}</p></aside></div>
    <div class="ajuste"><div><h4>Para facilitar</h4><p>${a.facil}</p></div><div><h4>Para desafiar</h4><p>${a.desaf}</p></div></div>${pe('aula' + i)}</section>`; };
  const pe = id => `<footer>${logo}<span>Planos de aula</span><span class="np">Página @${id}</span></footer>`;

  const inicio = () => `<section class="page plano"><h1 class="tit">Planos de aula</h1><p class="lead">Doze aulas em sequência, da primeira seta à fase inventada pela turma. São 50 minutos cada: com uma por semana, dá um trimestre.</p>
    <div class="percurso">${AULAS.map((a, i) => `<div style="--w:${cor(a)}"><b>${i + 1}</b><div><h3>${a.t}</h3><p>${a.mundo ? a.onde.replace('Mundo ' + a.mundo + ', ', '') : i ? 'Folha para criar' : 'Com o corpo'}</p></div><i>${a.palavra[0]}</i></div>`).join('')}</div>
    <h2>Dois percursos</h2><div class="duo"><div><h3>1º ano</h3><p>Aulas 1 a 7 e Aula 12. São oito encontros só com setas. A repetição fica para o ano seguinte ou para quem quiser ir além.</p></div><div><h3>Do 2º ano em diante</h3><p>As doze aulas. Com crianças mais velhas, junte as Aulas 2 e 3 e use o tempo que sobrar na criação de fases.</p></div></div>
    <h2>Toda aula tem quatro momentos</h2><div class="quatro">${[['Roda', 'Uma pergunta ou brincadeira apresenta a ideia do dia.'], ['Mão na tampinha', 'Os grupos planejam, montam e conferem.'], ['Conversa', 'A turma compara códigos e dá nome ao que descobriu.'], ['Registro', 'Cada criança desenha ou escreve o que aprendeu.']].map(([t, p]) => `<div><h3>${t}</h3><p>${p}</p></div>`).join('')}</div>${pe('ini')}</section>`;

  const org = () => `<section class="page plano"><h1 class="tit">Organize a turma</h1>
    <h2>Grupos de 3 ou 4, com funções</h2><div class="quatro fun">${[['Navegador', 'Mostra o caminho com o dedo e diz as setas.'], ['Programador', 'Coloca as tampinhas na folha.'], ['Testador', 'Aponta a câmera e conta o que aconteceu.'], ['Guardião', 'Cuida das tampinhas e pinta as estrelas.']].map(([t, p]) => `<div><h3>${t}</h3><p>${p}</p></div>`).join('')}</div><p class="nota">As funções trocam a cada fase. Em grupos de 3, o Testador também é o Guardião.</p>
    <h2>Antes da primeira aula</h2><ul class="tp"><li>Peça tampinhas às famílias com duas semanas de antecedência. São 18 por grupo: para 8 grupos, 144.</li><li>Imprima um jogo de fases por grupo. Não é preciso uma apostila por criança.</li><li>Abra o Tampou! uma vez no celular, com internet. Depois ele abre mesmo sem conexão.</li><li>Teste a leitura no lugar da aula. Luz forte e sem sombra ajuda a câmera.</li></ul>
    <h2>Só um celular? Funciona</h2><ul class="tp"><li>Faça uma mesa de conferência. Enquanto um grupo confere, os outros montam a próxima fase.</li><li>O dedo também confere: um colega segue as setas na folha, casa por casa.</li><li>Com projetor ou computador, abra <b>Jogar na tela</b>: são as mesmas fases, com tampinhas para arrastar.</li></ul>
    <h2>Para todo mundo participar</h2><div class="incl">${[['Cegueira ou baixa visão', 'Contorne as setas com cola relevo e marque a matriz com barbante. A conferência é feita com o dedo, junto com um colega.'], ['Dificuldade motora', 'Na tela, basta tocar na tampinha: não é preciso arrastar. Na folha, a criança indica e o colega coloca.'], ['Autismo', 'Deixe os quatro momentos da aula à vista, com figuras. Avise antes de trocar as funções.'], ['Surdez', 'Mostre as setas em vez de falar. Combine um sinal para “rodar” e outro para “erro”.'], ['Daltonismo', 'O que vale é o desenho, não a cor. Nenhuma atividade depende de cor.']].map(([t, p]) => `<div><h3>${t}</h3><p>${p}</p></div>`).join('')}</div>${pe('org')}</section>`;

  const HAB = [['EF01CO02', 'Identificar e seguir sequências de passos para resolver problemas.'], ['EF01CO03', 'Reorganizar e criar sequências de passos: os algoritmos.'], ['EF02CO02', 'Criar e simular algoritmos com repetições simples.'], ['EF15CO02', 'Construir e simular algoritmos, sozinho ou com os colegas.'], ['EF15CO04', 'Dividir um problema em partes menores e juntar as soluções.'], ['EF01MA11', 'Dizer onde algo está em relação a si: à direita, à esquerda…'], ['EF01MA12', 'Dizer onde algo está a partir de um ponto de referência.'], ['EF02MA12', 'Registrar deslocamentos e as mudanças de direção e de sentido.']];
  const lista = c => { const n = AULAS.map((a, i) => a.bncc.includes(c) ? i + 1 : 0).filter(Boolean); return n.length > 1 ? n.slice(0, -1).join(', ') + ' e ' + n[n.length - 1] : String(n[0]); };
  const CRIT = [['Segue', 'Pula ou repete casas.', 'Segue contando junto.', 'Segue as setas sem se perder.'], ['Planeja', 'Põe por tentativa.', 'Usa o dedo se lembrado.', 'Usa o dedo antes de montar.'], ['Conserta', 'Desmonta tudo.', 'Acha o erro com uma pista.', 'Mexe só no necessário.'], ['Repete', 'Monta só com setas.', 'Usa o R com um modelo.', 'Escolhe o bloco e o número.'], ['Explica', 'Mostra, mas não conta.', 'Conta uma parte.', 'Conta o que cada tampinha faz.'], ['Colabora', 'Faz sozinho ou só olha.', 'Cumpre a função às vezes.', 'Cumpre a função e ajuda.']];
  const bncc = () => `<section class="page plano"><h1 class="tit">BNCC e avaliação</h1><h2>O que a turma desenvolve</h2>
    <table class="tb hab">${HAB.map(([c, t], i) => `${i === 0 ? '<tr class="g"><th colspan="2">Computação</th><th>Aulas</th></tr>' : i === 5 ? '<tr class="g"><th colspan="2">Matemática</th><th>Aulas</th></tr>' : ''}<tr><td><b>${c}</b></td><td>${t}</td><td>${lista(c)}</td></tr>`).join('')}</table>
    <p class="nota">Textos resumidos. A redação completa está na BNCC e no complemento de Computação, de 2022. A repetição simples (EF02CO02) é do 2º ano.</p>
    <h2>Como saber se aprendeu</h2><p class="lead m">Observe os grupos enquanto montam. O que importa é o jeito de pensar, não a quantidade de fases ou de estrelas.</p>
    <table class="tb rub"><tr><th></th><th>Ainda não</th><th>Com ajuda</th><th>Sozinho</th></tr>${CRIT.map(c => `<tr><td><b>${c[0]}</b></td><td>${c[1]}</td><td>${c[2]}</td><td>${c[3]}</td></tr>`).join('')}</table>
    <p class="nota">Avalie nas Aulas 7 e 12 e compare as duas fichas. “Repete” só vale para quem fez as Aulas 8 a 11.</p>${pe('bncc')}</section>`;

  const ficha = () => `<section class="page plano ficha"><h1 class="tit">Ficha da turma</h1><div class="cab"><span>Turma</span><span>Aula</span><span>Data</span></div><p class="nota">Marque <b>S</b> para sozinho, <b>A</b> para com ajuda e <b>N</b> para ainda não. Copie uma ficha para a Aula 7 e outra para a Aula 12.</p>
    <table class="tb fi"><tr><th>Nome</th>${CRIT.map(c => `<th>${c[0]}</th>`).join('')}</tr>${'<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>'.repeat(30)}</table>${pe('ficha')}</section>`;

  const matriz = () => { const p = 17.6, w = 10, k = 8; let o = `<svg viewBox="-.5 -.5 ${w * p + 1} ${k * p + 1}" width="${w * p + 1}mm" height="${k * p + 1}mm">`; for (let x = 1; x < w; x++) o += `<path d="M${x * p},0V${k * p}" stroke="#b8bec7" stroke-width=".35"/>`; for (let y = 1; y < k; y++) o += `<path d="M0,${y * p}H${w * p}" stroke="#b8bec7" stroke-width=".35"/>`; return o + `<rect width="${w * p}" height="${k * p}" fill="none" stroke="#8d939c" stroke-width=".9" rx="1"/></svg>`; };
  const crie = () => `<section class="page crie" style="--w:${C.ink}"><div class="ftop"><h1>Crie a sua fase</h1><div class="meta"><div class="disco vazio"></div><p>Meta de<br><b>tampinhas</b></p></div></div>
    <div class="cab"><span>Nome da fase</span><span>Criada por</span></div>
    <div class="mz">${matriz()}</div>
    <div class="prog"><div class="pt"><b>Coloque as tampinhas aqui</b><span>da esquerda para a direita</span></div>${lugares()}</div>
    <footer>${logo}<span>Desenhe o contêiner, a bandeira e as torres. Resolva antes de trocar com outro grupo.</span></footer></section>`;

  const cert = () => `<section class="page cert"><div class="moldura">${chapa(186, 271, C.blue)}<div class="dentro">${logo}<p class="s">Certificado</p><h1>Programação<br>com tampinhas</h1>${img('capa.png')}
    <p class="q">Este certificado é de</p><div class="linha"></div><p class="q">que planejou, montou, errou, consertou<br>e fez o contêiner chegar à bandeira.</p>
    <div class="ass"><span>Data</span><span>Professor ou professora</span></div></div></div></section>`;

  const ordemPag = [['ini', inicio], ['org', org], ['bncc', bncc], ...AULAS.map((a, i) => ['aula' + i, () => aula(a, i)]), ['ficha', ficha]];
  const depois = [['crie', crie], ['cert', cert]]; // folhas para copiar, no fim da apostila

  const css = `
.np{min-width:24mm;text-align:right}
.plano h2{font-size:7mm;margin:0 0 3.200mm}.plano .tit{margin-bottom:6mm}.lead{font-size:5.300mm;line-height:1.35;color:${C.muted};max-width:172mm;margin-bottom:7mm}.lead.m{font-size:4.500mm;margin-bottom:4mm}
.nota{color:${C.muted};font-size:4.100mm;line-height:1.35}.nota b{color:${C.ink}}
.percurso{display:grid;grid-template-columns:1fr 1fr;gap:2.600mm 6mm;margin-bottom:9mm;grid-auto-flow:column;grid-template-rows:repeat(6,auto)}
.percurso>div{display:grid;grid-template-columns:12mm 1fr auto;align-items:center;gap:2.600mm;border:.3mm solid ${C.line};border-radius:4mm;padding:2mm 3.500mm 2mm 2mm}
.percurso>div>b{width:12mm;height:12mm;border-radius:3mm;background:var(--w);color:#fff;display:grid;place-items:center;font:800 6.800mm/1 Gabarito}.percurso h3{font-size:4.500mm;white-space:nowrap}.percurso p{color:${C.muted};font-size:3.800mm;line-height:1.2}.percurso i{font-style:normal;font-size:3.800mm;font-weight:500;color:var(--w)}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:8mm;margin-bottom:9mm}.duo p,.quatro p,.incl p{color:${C.muted};font-size:4.200mm;line-height:1.35;margin-top:1mm}.duo h3{font-size:5.200mm}
.quatro{display:grid;grid-template-columns:repeat(4,1fr);gap:6mm}.quatro h3{font-size:4.900mm}.quatro>div{border-top:1mm solid ${C.sun};padding-top:2.500mm}
.fun{margin-bottom:3mm}.fun+.nota{margin-bottom:8mm}.plano .tp{margin-bottom:8mm;font-size:4.300mm}
.incl{display:grid;grid-template-columns:1fr 1fr;gap:3.600mm 8mm}.incl h3{font-size:4.700mm}.incl p{margin-top:.5mm;font-size:4.050mm}
.tb{width:100%;border-collapse:collapse;margin-bottom:3mm;font-size:4.150mm;line-height:1.28}.tb td,.tb th{text-align:left;vertical-align:top;padding:1.900mm 2.500mm 1.900mm 0;border-bottom:.25mm solid ${C.line}}.tb th{font-weight:600;color:${C.muted};font-size:3.900mm}.tb td b{white-space:nowrap}.ajuste p,.et p,.nota,.lead{text-wrap:pretty}
.hab td:first-child{width:27mm}.hab td:last-child,.hab th:last-child{width:33mm;padding-right:0}.hab+.nota{margin-bottom:9mm}.hab .g th{padding-top:2.800mm;color:${C.blue};border-bottom-color:${C.blue}}
.rub td:first-child{width:24mm}.rub td:nth-child(2){width:46mm}.rub td:nth-child(3){width:56mm}.rub td{color:${C.muted}}.rub td b{color:${C.ink}}
.cab{display:flex;gap:6mm;margin-bottom:5mm}.cab span{flex:1;border-bottom:.35mm solid #aab1bc;color:${C.muted};font-size:4.300mm;padding-bottom:1.200mm}
.ficha .tit{margin-bottom:5mm}.fi{margin-top:4mm}.fi th{font-size:3.900mm;color:${C.ink}}.fi td{height:6.800mm;padding:0;border-right:.25mm solid ${C.line}}.fi td:first-child{width:66mm}.fi td:last-child{border-right:0}.fi th+th{text-align:center;padding-right:0}

.aula .ftop,.crie .ftop{display:flex;justify-content:space-between;align-items:flex-start;gap:8mm}.aula h1{font:800 15.500mm/1 Gabarito;letter-spacing:-.45mm;margin:3.200mm 0 2.400mm -.4mm}.obj{text-wrap:balance;font-size:5.300mm;line-height:1.3;color:${C.muted}}
.relo{text-align:center;color:${C.muted};font-size:4.200mm;flex:none}.relo .disco{margin-bottom:1.200mm;color:${C.ink}}
.faixa{display:grid;grid-template-columns:62mm 1fr 26mm;gap:7mm;margin:5.500mm 0 6mm;padding:3.600mm 0;border-block:.3mm solid ${C.line};font-size:4.050mm;line-height:1.32}.faixa span{display:block;color:${C.muted};font-size:3.700mm;margin-bottom:.6mm}.cods b{display:block;font-size:4mm;line-height:1.4}
.cols{display:grid;grid-template-columns:1fr 62mm;gap:9mm}
.et{display:grid;grid-template-columns:13mm 1fr;gap:4mm;margin-bottom:5.200mm;position:relative}.et:not(:last-child)::before{content:'';position:absolute;left:6.400mm;top:14.500mm;bottom:-4mm;width:.35mm;background:${C.line}}
.min{width:13mm;height:13mm;border-radius:3.400mm;background:var(--w);color:#fff;display:grid;place-content:center;text-align:center;font-size:3mm;line-height:1}.min b{font:800 6mm/.95 Gabarito}
.et h3{font-size:5.300mm;margin:.4mm 0 1.200mm}.et p,.fz{font-size:4.150mm;line-height:1.36}
.fz{counter-reset:f}.fz li{counter-increment:f;position:relative;padding-left:5.400mm;margin-bottom:1.250mm}.fz li::before{content:counter(f);position:absolute;left:0;font-weight:700;color:var(--w)}
aside h4,.ajuste h4{font:700 4.500mm/1.15 Gabarito;margin-bottom:1.200mm}aside p,.pg{font-size:4.050mm;line-height:1.33}aside .pg{margin-bottom:4mm}.pg li{position:relative;padding-left:4.200mm;margin-bottom:.7mm}.pg li::before{content:'';position:absolute;left:0;top:2mm;width:1.600mm;height:1.600mm;border-radius:50%;background:var(--w)}
.fig{margin-bottom:4.500mm}.fig img{width:100%;border-radius:3mm}.cod+.cod{margin-top:2mm}.lg{color:${C.muted};font-size:3.800mm!important;line-height:1.25!important;margin:1.400mm 0 .8mm}.cod{display:flex;gap:.7mm;margin-bottom:.6mm}
.erros>div{border-bottom:.25mm solid ${C.line};padding:0 0 1.800mm;margin-bottom:1.800mm}.erros p{color:${C.muted};font-size:3.750mm;line-height:1.2;margin:.8mm 0 1mm}.lc{display:flex;align-items:center;margin-top:.6mm}.lc i{font-style:normal;color:${C.muted};font-size:3.750mm;width:13mm}
.pd{display:grid;grid-template-columns:auto auto;gap:1.600mm;justify-content:start}.pd .cod{border:.4mm solid ${C.red};border-radius:5.500mm;padding:.7mm;gap:.4mm;margin:0!important}
.ajuste{position:absolute;left:12mm;right:12mm;bottom:21mm;display:grid;grid-template-columns:1fr 1fr;gap:8mm}.ajuste>div{background:${C.soft};border-radius:4mm;padding:3.200mm 4.500mm 3.400mm}.ajuste p{font-size:4.050mm;line-height:1.32}

.crie h1{font:800 17mm/1 Gabarito;letter-spacing:-.5mm;margin-bottom:5mm}.crie .meta{margin-top:0}.crie .meta p{line-height:1.2;margin:0}.disco.vazio{background:#fff;border:.6mm solid ${C.sun}}.mz{margin:3mm 0 0 4.500mm}
.cert{padding:13mm 12mm}.moldura{position:relative;width:186mm;height:271mm}.moldura .chapa{position:absolute;inset:0}.dentro{position:absolute;inset:7mm;background:#fff;border-radius:5mm;text-align:center;padding:13mm 14mm 0}.dentro .logo{height:19mm;margin:0 auto}.dentro .s{font-size:7mm;color:${C.muted};margin-top:10mm}.dentro h1{font:800 16mm/1.02 Gabarito;letter-spacing:-.5mm;margin-top:1mm}.dentro img{width:118mm;margin:-3mm auto 0}.dentro .q{font-size:5.600mm;line-height:1.4;color:${C.muted}}.linha{border-bottom:.4mm solid ${C.ink};height:15mm;margin:0 6mm 6mm}
.ass{position:absolute;left:20mm;right:20mm;bottom:14mm;display:grid;grid-template-columns:44mm 1fr;gap:10mm}.ass span{border-top:.35mm solid #aab1bc;padding-top:1.500mm;color:${C.muted};font-size:4.300mm}
`;
  // monta as páginas e troca @nome pelo número da página
  return { css, n: ordemPag.length, monta(primeira, ultimas) { const num = {}; ordemPag.forEach(([id], i) => num[id] = primeira + i); depois.forEach(([id], i) => num[id] = ultimas + i);
    const t = l => l.map(([, f]) => f().replace(/@([a-z]+\d*)/g, (m, id) => id in num ? num[id] : m)).join(''); return { planos: t(ordemPag), folhas: t(depois), num }; } };
};
