/* Currículo: curso de inglês para falantes de português.
   Estrutura do Duolingo — trilha → unidade → lição → exercício — com a explicação
   como parte do exercício: o retorno é o produto, não o acerto. */

export type Exercise =
  | {
      id: string
      type: 'choice'
      prompt: string
      options: { id: string; label: string }[]
      correct: string
      explain: string
    }
  | {
      id: string
      type: 'image'
      prompt: string
      options: { id: string; label: string; glyph: string }[]
      correct: string
      explain: string
    }
  | {
      id: string
      type: 'build'
      prompt: string
      source: string
      bank: string[]
      correct: string[]
      explain: string
    }
  | {
      id: string
      type: 'fill'
      prompt: string
      sentence: string
      bank: string[]
      correct: string
      explain: string
    }
  | {
      id: string
      type: 'listen'
      prompt: string
      audio: string
      options: { id: string; label: string }[]
      correct: string
      explain: string
    }
  | {
      id: string
      type: 'speak'
      prompt: string
      target: string
      checklist: string[]
      explain: string
    }
  | {
      id: string
      type: 'order'
      prompt: string
      items: { id: string; label: string }[]
      correct: string[]
      explain: string
    }

export interface Lesson {
  id: string
  titulo: string
  resumo: string
  xp: number
  legendary?: boolean
  exercises: Exercise[]
}

export interface Unit {
  id: string
  trilhaId: string
  titulo: string
  descricao: string
  accent: 'brand' | 'ink' | 'sage' | 'slate'
  lessons: Lesson[]
}

export interface Track {
  id: string
  titulo: string
  descricao: string
  glyph: string
}

export interface Story {
  id: string
  titulo: string
  trilhaId: string
  minutos: number
  paragrafos: string[]
  pergunta: {
    prompt: string
    options: string[]
    correct: number
    explain: string
  }
}

export interface WordPack {
  id: string
  titulo: string
  trilhaId: string
  pares: { termo: string; definicao: string }[]
}

export interface Roleplay {
  id: string
  titulo: string
  contexto: string
  personagem: string
  objetivo: string
  turnos: {
    fala: string
    opcoes: {
      texto: string
      nota: 'otimo' | 'ok' | 'fraco'
      feedback: string
    }[]
  }[]
}

export const tracks: Track[] = [
  {
    id: 't-basico',
    titulo: 'Inglês básico',
    descricao:
      'O primeiro contato: apresentar-se, pedir e entender o essencial.',
    glyph: '◆',
  },
  {
    id: 't-dia',
    titulo: 'Dia a dia',
    descricao: 'Compras, restaurante, transporte e pequenas conversas.',
    glyph: '◈',
  },
  {
    id: 't-trabalho',
    titulo: 'No trabalho',
    descricao: 'Reuniões, e-mails e conversa profissional sem travar.',
    glyph: '◇',
  },
]

export const units: Unit[] = [
  {
    id: 'u-apresentar',
    trilhaId: 't-basico',
    titulo: 'Se apresentar',
    descricao: 'Nome, origem e o primeiro "hello" sem hesitar.',
    accent: 'brand',
    lessons: [
      {
        id: 'l-oa-1',
        titulo: 'Hello e nomes',
        resumo: 'As primeiras três frases de qualquer conversa.',
        xp: 20,
        exercises: [
          {
            id: 'e-oa-1',
            type: 'choice',
            prompt: 'Como se diz "Meu nome é Ana"?',
            options: [
              { id: 'a', label: 'My name is Ana' },
              { id: 'b', label: 'I name Ana' },
              { id: 'c', label: 'Me name Ana' },
            ],
            correct: 'a',
            explain:
              'Em inglês o possessivo vem sempre antes do substantivo: "my name". "I name" não existe, e "me" é objeto, não possessivo.',
          },
          {
            id: 'e-oa-2',
            type: 'build',
            prompt: 'Monte a frase em inglês.',
            source: 'Nice to meet you',
            bank: ['Nice', 'to', 'meet', 'you', 'much', 'very'],
            correct: ['Nice', 'to', 'meet', 'you'],
            explain:
              '"Nice to meet you" é a expressão fixa de primeira apresentação. Depois da primeira vez, vira "good to see you".',
          },
          {
            id: 'e-oa-3',
            type: 'fill',
            prompt: 'Complete a pergunta.',
            sentence: 'What is {{}} name?',
            bank: ['your', 'you', 'yours'],
            correct: 'your',
            explain:
              '"Your" é possessivo e vem antes do substantivo. "You" é sujeito: "you are". "Yours" fica sozinho, sem substantivo depois.',
          },
        ],
      },
      {
        id: 'l-oa-2',
        titulo: 'De onde você é',
        resumo: 'País, cidade e a preposição certa.',
        xp: 20,
        exercises: [
          {
            id: 'e-oa-4',
            type: 'choice',
            prompt: 'Qual frase está correta?',
            options: [
              { id: 'a', label: 'I am from Brazil' },
              { id: 'b', label: 'I am of Brazil' },
              { id: 'c', label: 'I from Brazil am' },
            ],
            correct: 'a',
            explain:
              'Origem usa "from": I am from Brazil / She comes from Portugal. A ordem também importa: sujeito, verbo, complemento.',
          },
          {
            id: 'e-oa-5',
            type: 'order',
            prompt: 'Ordene a frase.',
            items: [
              { id: '1', label: 'Where' },
              { id: '2', label: 'are' },
              { id: '3', label: 'you' },
              { id: '4', label: 'from' },
            ],
            correct: ['1', '2', '3', '4'],
            explain:
              'Pergunta em inglês começa com a palavra interrogativa, depois o verbo e o sujeito. "Where you are from?" é erro comum de quem traduz do português.',
          },
          {
            id: 'e-oa-6',
            type: 'speak',
            prompt: 'Leia em voz alta.',
            target: 'Hi, my name is Ana and I am from Brazil.',
            checklist: [
              'Disse "my name is" sem pausa',
              'Pronunciou o "th" de Brazil com som de "z" suave',
              'Terminou a frase com entonação descendente',
            ],
            explain:
              'Frase de apresentação completa: saudação, nome e origem. Treinar em voz alta agora evita o bloqueio na primeira conversa real.',
          },
        ],
      },
      {
        id: 'l-oa-3',
        titulo: 'Números e idade',
        resumo: 'Contar até vinte e dizer a idade.',
        xp: 25,
        exercises: [
          {
            id: 'e-oa-7',
            type: 'listen',
            prompt: 'Ouça e escolha o número.',
            audio: 'My sister is eighteen years old.',
            options: [
              { id: 'a', label: '18' },
              { id: 'b', label: '80' },
              { id: 'c', label: '8' },
            ],
            correct: 'a',
            explain:
              'Atenção à terminação: "eighteen" tem o acento no fim (-TEEN) e "eighty" no começo (EIGH-ty). É o par que mais confunde na escuta.',
          },
          {
            id: 'e-oa-8',
            type: 'fill',
            prompt: 'Complete a idade.',
            sentence: 'I {{}} twenty-five years old.',
            bank: ['am', 'have', 'is'],
            correct: 'am',
            explain:
              'Idade em inglês usa o verbo "to be": I am 25. Diferente do português, que usa "ter" — por isso "I have 25 years" é o erro clássico.',
          },
          {
            id: 'e-oa-9',
            type: 'choice',
            prompt: 'Como se diz "Ela tem trinta anos"?',
            options: [
              { id: 'a', label: 'She is thirty years old' },
              { id: 'b', label: 'She has thirty years' },
              { id: 'c', label: 'She have thirty years' },
            ],
            correct: 'a',
            explain:
              'Idade sempre com "to be": she is thirty. "She has thirty years" é tradução literal do português e soa errado para um nativo.',
          },
        ],
      },
    ],
  },
  {
    id: 'u-rotina',
    trilhaId: 't-basico',
    titulo: 'Rotina e presente',
    descricao: 'O dia a dia no presente e as horas.',
    accent: 'ink',
    lessons: [
      {
        id: 'l-or-1',
        titulo: 'Presente simples',
        resumo: 'A terceira pessoa e o "s" que muda tudo.',
        xp: 20,
        exercises: [
          {
            id: 'e-or-1',
            type: 'choice',
            prompt: 'Qual frase está correta?',
            options: [
              { id: 'a', label: 'She works every day' },
              { id: 'b', label: 'She work every day' },
              { id: 'c', label: 'She working every day' },
            ],
            correct: 'a',
            explain:
              'Na terceira pessoa do singular (he, she, it) o verbo ganha "s": she works. É a marca do presente simples.',
          },
          {
            id: 'e-or-2',
            type: 'fill',
            prompt: 'Complete.',
            sentence: 'He {{}} coffee every morning.',
            bank: ['drinks', 'drink', 'drinking'],
            correct: 'drinks',
            explain:
              'Terceira pessoa: he drinks. Nos outros sujeitos fica "drink": I drink, they drink.',
          },
          {
            id: 'e-or-3',
            type: 'build',
            prompt: 'Monte a frase.',
            source: 'I wake up at seven o clock',
            bank: ['I', 'wake', 'up', 'at', 'seven', 'o', 'clock', 'in'],
            correct: ['I', 'wake', 'up', 'at', 'seven', 'o', 'clock'],
            explain:
              'Waking up é phrasal verb: a preposição "up" fica junto do verbo. E horas usam "at": at seven.',
          },
        ],
      },
      {
        id: 'l-or-2',
        titulo: 'Perguntas e negativas',
        resumo: 'Do, does e o auxiliar que carrega a pergunta.',
        xp: 20,
        exercises: [
          {
            id: 'e-or-4',
            type: 'choice',
            prompt: 'Como se pergunta "Você gosta de café?"',
            options: [
              { id: 'a', label: 'Do you like coffee?' },
              { id: 'b', label: 'You like coffee?' },
              { id: 'c', label: 'Are you like coffee?' },
            ],
            correct: 'a',
            explain:
              'Pergunta no presente simples precisa do auxiliar "do". Sem ele, a frase soa como afirmação com ponto de interrogação.',
          },
          {
            id: 'e-or-5',
            type: 'fill',
            prompt: 'Complete a negativa.',
            sentence: 'She {{}} not live here.',
            bank: ['does', 'do', 'is'],
            correct: 'does',
            explain:
              'Terceira pessoa usa "does not" (doesn\'t). E o verbo volta à forma base: "does not live", nunca "does not lives".',
          },
          {
            id: 'e-or-6',
            type: 'order',
            prompt: 'Ordene a pergunta.',
            items: [
              { id: '1', label: 'What time' },
              { id: '2', label: 'do' },
              { id: '3', label: 'you' },
              { id: '4', label: 'start work?' },
            ],
            correct: ['1', '2', '3', '4'],
            explain:
              'A expressão interrogativa abre a frase, o auxiliar vem depois, o sujeito e o verbo no fim. "What time do you start work?"',
          },
        ],
      },
      {
        id: 'l-or-3',
        titulo: 'Revisão de desafio',
        resumo: 'Teste sem dica antes de seguir para a próxima unidade.',
        xp: 30,
        legendary: true,
        exercises: [
          {
            id: 'e-or-7',
            type: 'choice',
            prompt: 'Escolha a frase correta.',
            options: [
              { id: 'a', label: 'Does she speak English?' },
              { id: 'b', label: 'Does she speaks English?' },
              { id: 'c', label: 'Do she speak English?' },
            ],
            correct: 'a',
            explain:
              'O auxiliar "does" já carrega a terceira pessoa, então o verbo fica na base: does she speak.',
          },
          {
            id: 'e-or-8',
            type: 'build',
            prompt: 'Monte a negativa.',
            source: 'They do not work on Sunday',
            bank: ['They', 'do', 'not', 'work', 'on', 'Sunday', 'works'],
            correct: ['They', 'do', 'not', 'work', 'on', 'Sunday'],
            explain:
              'Com o auxiliar, o verbo principal nunca recebe "s". "Do not works" é o erro que a revisão de desafio pega.',
          },
        ],
      },
    ],
  },
  {
    id: 'u-compras',
    trilhaId: 't-dia',
    titulo: 'Compras e preços',
    descricao: 'Pedir, perguntar preço e pagar.',
    accent: 'brand',
    lessons: [
      {
        id: 'l-dc-1',
        titulo: 'Na loja',
        resumo: 'Quanto custa e como pagar.',
        xp: 20,
        exercises: [
          {
            id: 'e-dc-1',
            type: 'choice',
            prompt: 'Como se pergunta "Quanto custa isto?"',
            options: [
              { id: 'a', label: 'How much is this?' },
              { id: 'b', label: 'How many is this?' },
              { id: 'c', label: 'How price is this?' },
            ],
            correct: 'a',
            explain:
              'Preço usa "how much". "How many" é para quantidade contável: how many apples.',
          },
          {
            id: 'e-dc-2',
            type: 'image',
            prompt: 'Qual objeto se chama "receipt"?',
            options: [
              { id: 'a', label: 'Comprovante', glyph: '▤' },
              { id: 'b', label: 'Sacola', glyph: '▢' },
              { id: 'c', label: 'Troco', glyph: '◎' },
            ],
            correct: 'a',
            explain:
              'Receipt é o comprovante. Change é o troco e bag é a sacola — três palavras que aparecem juntas no caixa.',
          },
          {
            id: 'e-dc-3',
            type: 'fill',
            prompt: 'Complete.',
            sentence: 'Can I pay {{}} card?',
            bank: ['by', 'with', 'in'],
            correct: 'by',
            explain:
              'Forma de pagamento usa "by": by card, by cash, by transfer. "With" aparece em "pay with a card", quando há artigo.',
          },
        ],
      },
      {
        id: 'l-dc-2',
        titulo: 'Restaurante',
        resumo: 'Pedir, perguntar e agradecer.',
        xp: 20,
        exercises: [
          {
            id: 'e-dc-4',
            type: 'build',
            prompt: 'Monte o pedido.',
            source: 'I would like a coffee please',
            bank: [
              'I',
              'would',
              'like',
              'a',
              'coffee',
              'please',
              'want',
              'will',
            ],
            correct: ['I', 'would', 'like', 'a', 'coffee', 'please'],
            explain:
              '"I would like" é o pedido educado; "I want" é direto e soa exigente em restaurante.',
          },
          {
            id: 'e-dc-5',
            type: 'listen',
            prompt: 'Ouça e escolha o que o garçom pediu.',
            audio: 'Would you like anything else?',
            options: [
              { id: 'a', label: 'Se quer mais alguma coisa' },
              { id: 'b', label: 'Se quer pagar agora' },
              { id: 'c', label: 'Se quer mudar de mesa' },
            ],
            correct: 'a',
            explain:
              '"Anything else" é o "mais alguma coisa". É o que o garçom fala antes de fechar o pedido e a resposta natural é "no, thank you".',
          },
          {
            id: 'e-dc-6',
            type: 'speak',
            prompt: 'Leia em voz alta.',
            target: 'Could I have the bill, please?',
            checklist: [
              'Pronunciou "could" sem o "l" forte',
              'Fez a entonação subir no pedido',
              'Disse "please" no fim',
            ],
            explain:
              'Pedir a conta: "could I have the bill" (Reino Unido) ou "check" (Estados Unidos). O "please" não é opcional em serviço.',
          },
        ],
      },
      {
        id: 'l-dc-3',
        titulo: 'Direções',
        resumo: 'Perguntar o caminho e entender a resposta.',
        xp: 25,
        exercises: [
          {
            id: 'e-dc-7',
            type: 'choice',
            prompt: 'Como se pergunta "Onde fica a estação?"',
            options: [
              { id: 'a', label: 'Where is the station?' },
              { id: 'b', label: 'Where the station is?' },
              { id: 'c', label: 'Where are the station?' },
            ],
            correct: 'a',
            explain:
              'Na pergunta, o verbo vem antes do sujeito: where is the station. A ordem da afirmativa só aparece dentro de outra frase.',
          },
          {
            id: 'e-dc-8',
            type: 'order',
            prompt: 'Ordene a instrução.',
            items: [
              { id: '1', label: 'Go' },
              { id: '2', label: 'straight' },
              { id: '3', label: 'and' },
              { id: '4', label: 'turn left' },
            ],
            correct: ['1', '2', '3', '4'],
            explain:
              'Instrução de direção usa o imperativo: go straight, turn left, take the second street.',
          },
        ],
      },
    ],
  },
  {
    id: 'u-viagem',
    trilhaId: 't-dia',
    titulo: 'Viagem',
    descricao: 'Aeroporto, hotel e o que fazer quando algo dá errado.',
    accent: 'ink',
    lessons: [
      {
        id: 'l-dv-1',
        titulo: 'No aeroporto',
        resumo: 'Check-in, portão e bagagem.',
        xp: 20,
        exercises: [
          {
            id: 'e-dv-1',
            type: 'choice',
            prompt: 'O que significa "boarding pass"?',
            options: [
              { id: 'a', label: 'Cartão de embarque' },
              { id: 'b', label: 'Passaporte' },
              { id: 'c', label: 'Etiqueta de bagagem' },
            ],
            correct: 'a',
            explain:
              'Boarding pass é o cartão de embarque. Não confunda com "boarding gate", que é o portão.',
          },
          {
            id: 'e-dv-2',
            type: 'fill',
            prompt: 'Complete.',
            sentence: 'My flight {{}} at nine in the morning.',
            bank: ['leaves', 'leave', 'leaving'],
            correct: 'leaves',
            explain:
              '"Flight" é singular, então o verbo recebe "s": the flight leaves. É a mesma regra da terceira pessoa.',
          },
          {
            id: 'e-dv-3',
            type: 'listen',
            prompt: 'Ouça e escolha.',
            audio: 'Your flight has been delayed by two hours.',
            options: [
              { id: 'a', label: 'O voo atrasou duas horas' },
              { id: 'b', label: 'O voo foi cancelado' },
              { id: 'c', label: 'O voo embarcou mais cedo' },
            ],
            correct: 'a',
            explain:
              '"Delayed" é atrasado; "cancelled" é cancelado. São os dois avisos que mais aparecem no painel do aeroporto.',
          },
        ],
      },
      {
        id: 'l-dv-2',
        titulo: 'No hotel',
        resumo: 'Reserva, check-in e problema no quarto.',
        xp: 20,
        exercises: [
          {
            id: 'e-dv-4',
            type: 'build',
            prompt: 'Monte a frase.',
            source: 'I have a reservation for two nights',
            bank: [
              'I',
              'have',
              'a',
              'reservation',
              'for',
              'two',
              'nights',
              'night',
            ],
            correct: ['I', 'have', 'a', 'reservation', 'for', 'two', 'nights'],
            explain:
              'Depois de número maior que um, o substantivo vai no plural: two nights. "Two night" é o erro mais comum no balcão.',
          },
          {
            id: 'e-dv-5',
            type: 'choice',
            prompt: 'Como pedir para trocar de quarto?',
            options: [
              { id: 'a', label: 'Could I change rooms, please?' },
              { id: 'b', label: 'I want other room now' },
              { id: 'c', label: 'Change room me' },
            ],
            correct: 'a',
            explain:
              '"Could I" é o pedido educado. E "change rooms" fica no plural porque você troca de um quarto para outro.',
          },
        ],
      },
      {
        id: 'l-dv-3',
        titulo: 'Revisão de desafio: viagem',
        resumo: 'Feche a unidade sem dica.',
        xp: 30,
        legendary: true,
        exercises: [
          {
            id: 'e-dv-6',
            type: 'choice',
            prompt: 'Escolha a frase correta.',
            options: [
              { id: 'a', label: 'Where can I find my luggage?' },
              { id: 'b', label: 'Where I can find my luggage?' },
              { id: 'c', label: 'Where can I to find my luggage?' },
            ],
            correct: 'a',
            explain:
              'Com o modal "can", o verbo seguinte fica na base, sem "to": can I find. E o modal vem antes do sujeito na pergunta.',
          },
          {
            id: 'e-dv-7',
            type: 'fill',
            prompt: 'Complete.',
            sentence: 'The hotel is {{}} the corner.',
            bank: ['on', 'in', 'at'],
            correct: 'on',
            explain:
              'Esquina usa "on the corner". "At the corner" também aparece, mas para indicar o ponto exato; "in" não se usa aqui.',
          },
        ],
      },
    ],
  },
  {
    id: 'u-reuniao',
    trilhaId: 't-trabalho',
    titulo: 'Reuniões',
    descricao: 'Abrir, participar e fechar uma reunião em inglês.',
    accent: 'brand',
    lessons: [
      {
        id: 'l-tr-1',
        titulo: 'Abrir a reunião',
        resumo: 'Começar sem travar na primeira frase.',
        xp: 20,
        exercises: [
          {
            id: 'e-tr-1',
            type: 'choice',
            prompt: 'Como abrir uma reunião?',
            options: [
              { id: 'a', label: "Let's get started" },
              { id: 'b', label: "Let's to start" },
              { id: 'c', label: 'We get start' },
            ],
            correct: 'a',
            explain:
              '"Let\'s" já inclui o "to": let\'s get started. Colocar "to" depois de let\'s é erro de forma.',
          },
          {
            id: 'e-tr-2',
            type: 'build',
            prompt: 'Monte a frase.',
            source: 'Can everyone see my screen',
            bank: ['Can', 'everyone', 'see', 'my', 'screen', 'look', 'watch'],
            correct: ['Can', 'everyone', 'see', 'my', 'screen'],
            explain:
              'Tela se "see" em reunião, não "watch". Watch é para algo em movimento contínuo, como um vídeo.',
          },
          {
            id: 'e-tr-3',
            type: 'fill',
            prompt: 'Complete.',
            sentence: "Let's move {{}} to the next item.",
            bank: ['on', 'in', 'to'],
            correct: 'on',
            explain:
              '"Move on" é seguir para o próximo assunto. "Move to" também existe, mas pede o objeto direto: move to the next item.',
          },
        ],
      },
      {
        id: 'l-tr-2',
        titulo: 'Dar opinião',
        resumo: 'Concordar, discordar e pedir tempo para pensar.',
        xp: 20,
        exercises: [
          {
            id: 'e-tr-4',
            type: 'choice',
            prompt: 'Como discordar com educação?',
            options: [
              {
                id: 'a',
                label: "I see your point, but I'd suggest another approach",
              },
              { id: 'b', label: 'You are wrong' },
              { id: 'c', label: 'No, that is bad' },
            ],
            correct: 'a',
            explain:
              'Discordar em inglês profissional: reconhecer primeiro ("I see your point") e só depois propor. O "but" faz a transição.',
          },
          {
            id: 'e-tr-5',
            type: 'speak',
            prompt: 'Leia em voz alta.',
            target: "That's a fair point. Could we look at the numbers first?",
            checklist: [
              'Disse "that\'s" contraído',
              'Usou entonação de pergunta no fim',
              'Não travou no "th" de that',
            ],
            explain:
              'Ganhar tempo sem parecer que não entendeu: reconhecer o ponto e propor olhar o dado. Funciona em qualquer cultura.',
          },
          {
            id: 'e-tr-6',
            type: 'order',
            prompt: 'Ordene a resposta educada.',
            items: [
              { id: '1', label: "I'm not sure" },
              { id: '2', label: 'I follow' },
              { id: '3', label: 'could you repeat' },
              { id: '4', label: 'that last part?' },
            ],
            correct: ['1', '2', '3', '4'],
            explain:
              '"I\'m not sure I follow" é a forma educada de dizer que não entendeu — melhor que "I don\'t understand".',
          },
        ],
      },
      {
        id: 'l-tr-3',
        titulo: 'Revisão de desafio: trabalho',
        resumo: 'Feche a trilha sem dica.',
        xp: 30,
        legendary: true,
        exercises: [
          {
            id: 'e-tr-7',
            type: 'choice',
            prompt: 'Escolha a melhor forma de encerrar.',
            options: [
              {
                id: 'a',
                label: "Let's recap the action items before we close",
              },
              { id: 'b', label: 'We finish now' },
              { id: 'c', label: 'Meeting is over' },
            ],
            correct: 'a',
            explain:
              '"Recap the action items" é revisar o que cada um vai fazer. É o que transforma reunião em trabalho feito.',
          },
          {
            id: 'e-tr-8',
            type: 'build',
            prompt: 'Monte a frase.',
            source: 'I will send the summary by Friday',
            bank: [
              'I',
              'will',
              'send',
              'the',
              'summary',
              'by',
              'Friday',
              'until',
            ],
            correct: ['I', 'will', 'send', 'the', 'summary', 'by', 'Friday'],
            explain:
              '"By" significa até (prazo final incluído). "Until" é até, mas para ação contínua: until Friday eu trabalho; by Friday eu entrego.',
          },
        ],
      },
    ],
  },
  {
    id: 'u-email',
    trilhaId: 't-trabalho',
    titulo: 'E-mail e escrita',
    descricao: 'Pedir, agradecer e cobrar por escrito.',
    accent: 'ink',
    lessons: [
      {
        id: 'l-te-1',
        titulo: 'Pedido por e-mail',
        resumo: 'Abertura, pedido e fechamento.',
        xp: 20,
        exercises: [
          {
            id: 'e-te-1',
            type: 'choice',
            prompt: 'Qual abertura é mais natural em e-mail profissional?',
            options: [
              { id: 'a', label: 'I hope this finds you well' },
              { id: 'b', label: 'Dear sir, I write you' },
              { id: 'c', label: 'Hello, I am writing for say' },
            ],
            correct: 'a',
            explain:
              '"I hope this finds you well" é a abertura padrão. Muito formal soa distante; muito informal soa descuidado.',
          },
          {
            id: 'e-te-2',
            type: 'fill',
            prompt: 'Complete o pedido.',
            sentence: 'Could you {{}} me the report by Monday?',
            bank: ['send', 'sending', 'to send'],
            correct: 'send',
            explain:
              'Depois de "could you", o verbo fica na base: could you send. O "to" só aparece em "could you help me to send", e mesmo assim é opcional.',
          },
          {
            id: 'e-te-3',
            type: 'build',
            prompt: 'Monte o fechamento.',
            source: 'Please let me know if you have any questions',
            bank: [
              'Please',
              'let',
              'me',
              'know',
              'if',
              'you',
              'have',
              'any',
              'questions',
              'some',
            ],
            correct: [
              'Please',
              'let',
              'me',
              'know',
              'if',
              'you',
              'have',
              'any',
              'questions',
            ],
            explain:
              'Em pergunta e negativa, "any" substitui "some": if you have any questions.',
          },
        ],
      },
      {
        id: 'l-te-2',
        titulo: 'Cobrar sem incomodar',
        resumo: 'O follow-up que mantém a relação.',
        xp: 20,
        exercises: [
          {
            id: 'e-te-4',
            type: 'choice',
            prompt: 'Como cobrar uma resposta com educação?',
            options: [
              { id: 'a', label: 'Just following up on my previous message' },
              { id: 'b', label: 'Why you not answer?' },
              { id: 'c', label: 'Answer me please now' },
            ],
            correct: 'a',
            explain:
              '"Just following up" sinaliza que você não está cobrando com urgência — e funciona mesmo quando está.',
          },
          {
            id: 'e-te-5',
            type: 'order',
            prompt: 'Ordene o e-mail curto.',
            items: [
              { id: '1', label: 'Thanks for your message' },
              { id: '2', label: 'I checked the numbers' },
              { id: '3', label: 'here is what I found' },
              { id: '4', label: 'let me know what you think' },
            ],
            correct: ['1', '2', '3', '4'],
            explain:
              'E-mail curto tem a mesma ordem da conversa: agradecer, informar, entregar e abrir espaço para resposta.',
          },
          {
            id: 'e-te-6',
            type: 'speak',
            prompt: 'Leia em voz alta.',
            target:
              'Thanks for sending this over. I will review it and get back to you tomorrow.',
            checklist: [
              'Disse "get back to you" sem pausa',
              'Pronunciou "review" com acento na segunda sílaba',
              'Terminou com entonação descendente',
            ],
            explain:
              '"Get back to you" é o "te retorno" do inglês profissional. Mais natural que "I will answer you".',
          },
        ],
      },
      {
        id: 'l-te-3',
        titulo: 'Revisão final',
        resumo: 'A última lição de desafio da trilha.',
        xp: 40,
        legendary: true,
        exercises: [
          {
            id: 'e-te-7',
            type: 'choice',
            prompt: 'Escolha a frase mais profissional.',
            options: [
              {
                id: 'a',
                label: 'I would appreciate your feedback by Thursday',
              },
              { id: 'b', label: 'Give me feedback Thursday' },
              { id: 'c', label: 'I need your feedback' },
            ],
            correct: 'a',
            explain:
              '"I would appreciate" é o pedido com prazo e sem pressão. As outras duas são ordens disfarçadas.',
          },
          {
            id: 'e-te-8',
            type: 'fill',
            prompt: 'Complete.',
            sentence: 'Looking {{}} to hearing from you.',
            bank: ['forward', 'for', 'after'],
            correct: 'forward',
            explain:
              '"Look forward to" é a expressão fixa. E depois de "to" aqui vem gerúndio: to hearing.',
          },
        ],
      },
    ],
  },
]

export const stories: Story[] = [
  {
    id: 's-1',
    titulo: 'The coffee shop',
    trilhaId: 't-dia',
    minutos: 3,
    paragrafos: [
      'Ana walks into a small coffee shop near her hotel. The line is short and the room smells like bread.',
      '"Good morning! What can I get for you?" the barista asks.',
      'She wants a coffee, but she does not remember the word for milk. She points at the bottle and smiles.',
      '"With milk, please," she says. The barista nods. "A latte, then." Ana laughs and repeats the word.',
    ],
    pergunta: {
      prompt: 'What did Ana order?',
      options: ['A latte, which is coffee with milk', 'A tea', 'Only water'],
      correct: 0,
      explain:
        'She asked for coffee with milk, and the barista gave it the name "latte". Naming the drink is how you stop pointing at things.',
    },
  },
  {
    id: 's-2',
    titulo: 'The delayed flight',
    trilhaId: 't-dia',
    minutos: 3,
    paragrafos: [
      'The board changes while Marco is buying water: his flight is delayed by two hours.',
      'He goes to the desk and says, "Excuse me, my flight to Lisbon has been delayed. Do I need to do anything?"',
      'The agent checks his booking. "No, your connection is still fine. The gate changed to B12."',
      'Marco writes B12 on his boarding pass. Two hours is enough time to eat something.',
    ],
    pergunta: {
      prompt: 'What did Marco need to know?',
      options: [
        'Whether the delay affected his connection, and where the new gate was',
        'Whether he could get a refund',
        'Whether the flight was cancelled',
      ],
      correct: 0,
      explain:
        'The useful question is never just "why is it late" — it is "what do I do now". The agent answered both parts.',
    },
  },
  {
    id: 's-3',
    titulo: 'The meeting that started late',
    trilhaId: 't-trabalho',
    minutos: 2,
    paragrafos: [
      'Eight people join the call. Two of them cannot see the screen.',
      '"Can everyone see my screen?" Julia asks. Silence. Then, "I can hear you, but I see nothing."',
      'She stops sharing, shares again, and waits. "Better?" Three people say yes, one says no.',
      'Julia writes the link in the chat and waits thirty seconds. Only then does she start.',
    ],
    pergunta: {
      prompt: 'What did Julia do differently?',
      options: [
        'She waited until everyone confirmed before starting',
        'She cancelled the meeting',
        'She sent the slides by e-mail',
      ],
      correct: 0,
      explain:
        'Confirming before starting costs thirty seconds. Starting anyway costs the whole meeting for whoever cannot see.',
    },
  },
]

export const wordPacks: WordPack[] = [
  {
    id: 'w-1',
    titulo: 'Palavras do dia a dia',
    trilhaId: 't-basico',
    pares: [
      { termo: 'Breakfast', definicao: 'A primeira refeição do dia' },
      { termo: 'Neighbour', definicao: 'Quem mora ao lado' },
      { termo: 'Receipt', definicao: 'Comprovante de compra' },
      { termo: 'Change', definicao: 'O troco de um pagamento' },
      { termo: 'Weekend', definicao: 'Sábado e domingo' },
      { termo: 'Rent', definicao: 'O valor mensal do aluguel' },
    ],
  },
  {
    id: 'w-2',
    titulo: 'Na rua e na viagem',
    trilhaId: 't-dia',
    pares: [
      { termo: 'Boarding pass', definicao: 'Cartão de embarque' },
      { termo: 'Luggage', definicao: 'A bagagem que você despacha ou carrega' },
      { termo: 'Delayed', definicao: 'Atrasado' },
      { termo: 'Reservation', definicao: 'Reserva feita com antecedência' },
      { termo: 'Corner', definicao: 'Esquina' },
      { termo: 'Round trip', definicao: 'Ida e volta' },
    ],
  },
  {
    id: 'w-3',
    titulo: 'No trabalho',
    trilhaId: 't-trabalho',
    pares: [
      { termo: 'Deadline', definicao: 'Prazo final de entrega' },
      { termo: 'Follow up', definicao: 'Retomar um assunto pendente' },
      { termo: 'Feedback', definicao: 'Retorno sobre um trabalho feito' },
      { termo: 'Meeting', definicao: 'Reunião' },
      { termo: 'Draft', definicao: 'Versão inicial de um documento' },
      { termo: 'Schedule', definicao: 'Agenda ou cronograma' },
    ],
  },
]

export const roleplays: Roleplay[] = [
  {
    id: 'rp-1',
    titulo: 'Pedindo um café',
    contexto:
      'Você entra numa cafeteria em Londres e o atendente pergunta o que você quer.',
    personagem: 'Sam · barista',
    objetivo:
      'Pedir um café com leite, confirmar o tamanho e pagar sem travar.',
    turnos: [
      {
        fala: 'Hi there! What can I get for you today?',
        opcoes: [
          {
            texto: 'Hi! Could I have a latte, please?',
            nota: 'otimo',
            feedback:
              '"Could I have" é o pedido educado e "latte" já diz café com leite.',
          },
          {
            texto: 'Give me coffee with milk.',
            nota: 'fraco',
            feedback:
              'Funciona, mas soa como ordem. Em serviço, "could I have" é o padrão.',
          },
          {
            texto: 'Coffee.',
            nota: 'ok',
            feedback:
              'Direto demais: o atendente vai ter que perguntar tudo de novo.',
          },
        ],
      },
      {
        fala: 'Sure. Small, medium or large?',
        opcoes: [
          {
            texto: 'Medium, thanks. How much is it?',
            nota: 'otimo',
            feedback:
              'Respondeu e já perguntou o preço — dois turnos resolvidos em um.',
          },
          {
            texto: 'Big one.',
            nota: 'ok',
            feedback:
              'O atendente entende, mas o cardápio usa small, medium, large.',
          },
          {
            texto: 'Yes.',
            nota: 'fraco',
            feedback:
              'A pergunta pede uma das três opções. "Yes" não escolhe tamanho.',
          },
        ],
      },
      {
        fala: 'That is four pounds fifty. Paying by card?',
        opcoes: [
          {
            texto: 'Yes, by card please.',
            nota: 'otimo',
            feedback: '"By card" é a forma de pagamento correta em inglês.',
          },
          {
            texto: 'Yes, with card.',
            nota: 'ok',
            feedback: 'Entendem, mas o natural é "by card" ou "with a card".',
          },
          {
            texto: 'Card money.',
            nota: 'fraco',
            feedback: 'Não é expressão usada. "By card" resolve.',
          },
        ],
      },
    ],
  },
  {
    id: 'rp-2',
    titulo: 'No check-in do hotel',
    contexto:
      'É meia-noite e você chega ao hotel com uma reserva feita online.',
    personagem: 'Rita · recepcionista',
    objetivo:
      'Confirmar a reserva, pedir um quarto quieto e resolver um problema com o cartão.',
    turnos: [
      {
        fala: 'Good evening. Do you have a reservation with us?',
        opcoes: [
          {
            texto: 'Yes, I have a reservation for two nights under Silva.',
            nota: 'otimo',
            feedback:
              'Nome e número de noites em uma frase: é o que a recepção precisa.',
          },
          {
            texto: 'Yes, I booked.',
            nota: 'ok',
            feedback: 'Vago. O sobrenome e as noites evitam a busca demorada.',
          },
          {
            texto: 'Maybe.',
            nota: 'fraco',
            feedback: 'A recepção não consegue avançar sem a informação.',
          },
        ],
      },
      {
        fala: 'I found it. Room 302, on the street side. Is that okay?',
        opcoes: [
          {
            texto: 'Could I have a quieter room, if possible?',
            nota: 'otimo',
            feedback:
              '"Could I... if possible" pede sem exigir, e o "quieter" explica o motivo.',
          },
          {
            texto: 'No, I want another room.',
            nota: 'ok',
            feedback:
              'Consegue a troca, mas sem explicar o motivo o pedido parece implicância.',
          },
          {
            texto: 'Street side is fine.',
            nota: 'ok',
            feedback:
              'Aceitar resolve agora e cria o problema às três da manhã.',
          },
        ],
      },
      {
        fala: 'One moment... the card on file was declined. Do you have another one?',
        opcoes: [
          {
            texto: 'Yes, let me try this one. Sorry about that.',
            nota: 'otimo',
            feedback:
              'Resolveu e reconheceu sem drama. É o tom que mantém a relação.',
          },
          {
            texto: 'That is impossible, my card works.',
            nota: 'fraco',
            feedback: 'Discutir com a recepção não desbloqueia o pagamento.',
          },
          {
            texto: 'I do not understand.',
            nota: 'ok',
            feedback:
              'Verdadeiro, mas não avança. "Could you say that again?" é melhor.',
          },
        ],
      },
    ],
  },
  {
    id: 'rp-3',
    titulo: 'Abrindo uma reunião',
    contexto:
      'Você conduz uma call com colegas em três países e duas pessoas não conseguem ver sua tela.',
    personagem: 'Equipe · quatro colegas',
    objetivo: 'Abrir, confirmar que todos veem e seguir para o primeiro item.',
    turnos: [
      {
        fala: 'We are all here. Should we start?',
        opcoes: [
          {
            texto: 'Yes. Can everyone see my screen before we begin?',
            nota: 'otimo',
            feedback:
              'Confirmar a tela antes de começar evita repetir tudo depois.',
          },
          {
            texto: 'Yes, let us start.',
            nota: 'ok',
            feedback: 'Começa, e quem não vê a tela fica dez minutos perdido.',
          },
          {
            texto: 'Wait.',
            nota: 'fraco',
            feedback:
              'Sem dizer o que está esperando, ninguém sabe o que fazer.',
          },
        ],
      },
      {
        fala: 'I can hear you, but the screen is blank for me.',
        opcoes: [
          {
            texto:
              'Thanks for flagging it. Let me share again — is it better now?',
            nota: 'otimo',
            feedback: 'Reconheceu, agiu e perguntou de novo. Fechou o ciclo.',
          },
          {
            texto: 'It works for me.',
            nota: 'fraco',
            feedback: 'Verdadeiro e inútil: o problema é do outro lado.',
          },
          {
            texto: 'Try to refresh.',
            nota: 'ok',
            feedback:
              'Pode resolver, mas joga o trabalho para quem já está com problema.',
          },
        ],
      },
      {
        fala: 'Now I can see it. What is the first item?',
        opcoes: [
          {
            texto: 'First, the timeline. Then we will look at the budget.',
            nota: 'otimo',
            feedback:
              'Anunciar a ordem mantém a reunião curta e evita voltar a assuntos.',
          },
          {
            texto: 'Let us see.',
            nota: 'fraco',
            feedback: 'Sem pauta, a conversa se dispersa.',
          },
          {
            texto: 'Budget.',
            nota: 'ok',
            feedback: 'Começa, mas sem dizer o que vem depois.',
          },
        ],
      },
    ],
  },
]

export const allExercises = (): Exercise[] =>
  units.flatMap((u) => u.lessons.flatMap((l) => l.exercises))

export const lessonById = (id: string): Lesson | undefined =>
  units.flatMap((u) => u.lessons).find((l) => l.id === id)

export const unitOfLesson = (lessonId: string): Unit | undefined =>
  units.find((u) => u.lessons.some((l) => l.id === lessonId))

export const unitLessonsOrdered = (unitId: string): Lesson[] =>
  units.find((u) => u.id === unitId)?.lessons ?? []

/** Lições que têm pelo menos um exercício na fila de revisão. */
export const lessonsWithMistakes = (
  ids: string[],
): { id: string; titulo: string }[] =>
  units
    .flatMap((u) => u.lessons)
    .filter((l) => l.exercises.some((e) => ids.includes(e.id)))
    .map((l) => ({ id: l.id, titulo: l.titulo }))
