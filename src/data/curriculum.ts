/* Currículo da plataforma: trilhas → unidades → lições → exercícios.
   Conteúdo autoral da TESS para formação interna (contábil, fiscal e atendimento).
   Cada exercício tem explicação própria — a explicação é o produto, não o acerto. */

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
    id: 't-fundamentos',
    titulo: 'Fundamentos contábeis',
    descricao:
      'A base que sustenta todo o resto: contas, lançamentos e demonstrações.',
    glyph: '◆',
  },
  {
    id: 't-reforma',
    titulo: 'Reforma tributária',
    descricao: 'CBS, IBS, split payment e o que muda na rotina do escritório.',
    glyph: '◈',
  },
  {
    id: 't-atendimento',
    titulo: 'Atendimento consultivo',
    descricao:
      'Escutar, diagnosticar e propor — sem prometer o que não cabe no escopo.',
    glyph: '◇',
  },
]

export const units: Unit[] = [
  {
    id: 'u-ativo-passivo',
    trilhaId: 't-fundamentos',
    titulo: 'Ativo, passivo e patrimônio',
    descricao: 'Onde cada coisa mora no balanço e por que a soma fecha.',
    accent: 'brand',
    lessons: [
      {
        id: 'l-ap-1',
        titulo: 'Onde cada coisa mora',
        resumo: 'Bens e direitos de um lado, obrigações do outro.',
        xp: 20,
        exercises: [
          {
            id: 'e-ap-1',
            type: 'choice',
            prompt:
              'Máquinas, dinheiro em caixa e contas a receber ficam em qual grupo?',
            options: [
              { id: 'a', label: 'Ativo' },
              { id: 'b', label: 'Passivo' },
              { id: 'c', label: 'Patrimônio líquido' },
            ],
            correct: 'a',
            explain:
              'Ativo reúne os bens e direitos da empresa. Passivo reúne as obrigações com terceiros e o patrimônio líquido é o que sobra para os sócios.',
          },
          {
            id: 'e-ap-2',
            type: 'fill',
            prompt: 'Complete a identidade do balanço.',
            sentence: 'Ativo = Passivo + {{}}',
            bank: ['Patrimônio líquido', 'Receita bruta', 'Caixa'],
            correct: 'Patrimônio líquido',
            explain:
              'A identidade contábil é Ativo = Passivo + Patrimônio líquido. Se ela não fecha, o lançamento está errado em algum lugar.',
          },
          {
            id: 'e-ap-3',
            type: 'order',
            prompt: 'Ordene o caminho de um lançamento, do fato ao fechamento.',
            items: [
              { id: '1', label: 'Identificar o fato econômico' },
              { id: '2', label: 'Escolher as contas envolvidas' },
              { id: '3', label: 'Registrar débito e crédito' },
              { id: '4', label: 'Conferir o razão' },
            ],
            correct: ['1', '2', '3', '4'],
            explain:
              'Primeiro se entende o fato, depois se classifica, só então se lança — e por último se confere. Lançar antes de entender é a origem do retrabalho.',
          },
        ],
      },
      {
        id: 'l-ap-2',
        titulo: 'Partidas dobradas',
        resumo: 'Todo débito tem um crédito do mesmo tamanho.',
        xp: 20,
        exercises: [
          {
            id: 'e-ap-4',
            type: 'choice',
            prompt: 'Um lançamento contábil tem, no mínimo:',
            options: [
              { id: 'a', label: 'Um débito e um crédito de igual valor' },
              { id: 'b', label: 'Dois débitos' },
              { id: 'c', label: 'Um débito apenas, quando for despesa' },
            ],
            correct: 'a',
            explain:
              'Pelo método das partidas dobradas, cada débito corresponde a um crédito de mesmo valor. Sem isso o balanço não fecha.',
          },
          {
            id: 'e-ap-5',
            type: 'build',
            prompt: 'Monte a regra em uma frase.',
            source: 'Todo débito tem um crédito de igual valor.',
            bank: [
              'Todo',
              'débito',
              'tem',
              'um',
              'crédito',
              'de',
              'igual',
              'valor',
              'sempre',
              'nunca',
            ],
            correct: [
              'Todo',
              'débito',
              'tem',
              'um',
              'crédito',
              'de',
              'igual',
              'valor',
            ],
            explain:
              'A frase é a própria definição do método. Ela também explica por que a soma dos débitos é sempre igual à soma dos créditos.',
          },
          {
            id: 'e-ap-6',
            type: 'fill',
            prompt: 'Complete a conferência.',
            sentence: 'A soma dos débitos é {{}} à soma dos créditos.',
            bank: ['igual', 'maior', 'menor'],
            correct: 'igual',
            explain:
              'É exatamente essa igualdade que permite conferir um período inteiro com um único teste: o balancete fecha ou não fecha.',
          },
        ],
      },
      {
        id: 'l-ap-3',
        titulo: 'Demonstração do resultado',
        resumo: 'Da receita ao lucro, na ordem certa.',
        xp: 25,
        exercises: [
          {
            id: 'e-ap-7',
            type: 'order',
            prompt: 'Ordene as linhas da DRE.',
            items: [
              { id: '1', label: 'Receita bruta' },
              { id: '2', label: 'Deduções e impostos sobre venda' },
              { id: '3', label: 'Receita líquida' },
              { id: '4', label: 'Custos dos produtos e serviços' },
              { id: '5', label: 'Lucro bruto' },
            ],
            correct: ['1', '2', '3', '4', '5'],
            explain:
              'A DRE é uma cascata: cada linha parte da anterior. Trocar a ordem muda o resultado e esconde o problema.',
          },
          {
            id: 'e-ap-8',
            type: 'fill',
            prompt: 'Complete o cálculo.',
            sentence: 'Lucro bruto = Receita líquida − {{}}',
            bank: ['custos', 'despesas financeiras', 'dividendos'],
            correct: 'custos',
            explain:
              'Custo é o que se gasta para entregar o serviço ou produto. Despesa é o que sustenta a estrutura. Misturar os dois distorce a margem.',
          },
          {
            id: 'e-ap-9',
            type: 'choice',
            prompt: 'Receita menos custos e despesas resulta em:',
            options: [
              { id: 'a', label: 'Lucro ou prejuízo do período' },
              { id: 'b', label: 'Caixa disponível' },
              { id: 'c', label: 'Patrimônio líquido' },
            ],
            correct: 'a',
            explain:
              'Resultado do período é competência, não caixa. Uma empresa pode ter lucro e estar sem dinheiro — e é justamente aí que o cliente precisa de conversa.',
          },
        ],
      },
    ],
  },
  {
    id: 'u-fechamento',
    trilhaId: 't-fundamentos',
    titulo: 'Fechamento do mês',
    descricao:
      'Competência, conciliação e o que se provisiona antes de fechar.',
    accent: 'ink',
    lessons: [
      {
        id: 'l-fe-1',
        titulo: 'Regime de competência',
        resumo: 'O fato gerador manda mais que o extrato.',
        xp: 20,
        exercises: [
          {
            id: 'e-fe-1',
            type: 'choice',
            prompt: 'No regime de competência, a receita é reconhecida:',
            options: [
              {
                id: 'a',
                label:
                  'Quando o fato gerador ocorre, independente do recebimento',
              },
              { id: 'b', label: 'Quando o cliente paga' },
              { id: 'c', label: 'Quando o contrato é assinado' },
            ],
            correct: 'a',
            explain:
              'Competência olha o fato gerador. Caixa olha o pagamento. Confundir os dois é a causa mais comum de número divergente entre cliente e escritório.',
          },
          {
            id: 'e-fe-2',
            type: 'fill',
            prompt: 'Complete a distinção.',
            sentence:
              'Regime de caixa reconhece pela {{}}, competência pelo fato gerador.',
            bank: [
              'movimentação financeira',
              'assinatura do contrato',
              'nota fiscal emitida',
            ],
            correct: 'movimentação financeira',
            explain:
              'São duas réguas diferentes. A contabilidade oficial usa competência; o fluxo de caixa usa a movimentação financeira.',
          },
        ],
      },
      {
        id: 'l-fe-2',
        titulo: 'Conciliação',
        resumo: 'Razão e extrato precisam contar a mesma história.',
        xp: 20,
        exercises: [
          {
            id: 'e-fe-3',
            type: 'choice',
            prompt: 'A conciliação bancária serve para:',
            options: [
              {
                id: 'a',
                label:
                  'Explicar a diferença entre o razão contábil e o extrato',
              },
              { id: 'b', label: 'Somar o saldo das contas' },
              { id: 'c', label: 'Calcular imposto' },
            ],
            correct: 'a',
            explain:
              'Conciliar é explicar cada diferença, não zerar por ajuste. Item não identificado é pendência, não é despesa.',
          },
          {
            id: 'e-fe-4',
            type: 'order',
            prompt: 'Ordene uma conciliação.',
            items: [
              { id: '1', label: 'Comparar saldo do razão com o extrato' },
              { id: '2', label: 'Listar as diferenças' },
              { id: '3', label: 'Identificar a origem de cada uma' },
              { id: '4', label: 'Lançar o ajuste ou registrar a pendência' },
            ],
            correct: ['1', '2', '3', '4'],
            explain:
              'O passo 3 é o que dá trabalho e o que dá valor. Pular direto para o ajuste transforma erro em despesa.',
          },
        ],
      },
      {
        id: 'l-fe-3',
        titulo: 'Provisões e contingências',
        resumo: 'Obrigação provável entra; possível só se divulga.',
        xp: 25,
        exercises: [
          {
            id: 'e-fe-5',
            type: 'choice',
            prompt:
              'Uma causa trabalhista com perda provável e valor estimável deve ser:',
            options: [
              { id: 'a', label: 'Provisionada no passivo' },
              { id: 'b', label: 'Ignorada até o trânsito em julgado' },
              { id: 'c', label: 'Registrada como ativo' },
            ],
            correct: 'a',
            explain:
              'Perda provável e mensurável vira provisão. Perda possível apenas se divulga em nota. Improvável não se registra.',
          },
          {
            id: 'e-fe-6',
            type: 'fill',
            prompt: 'Complete a regra.',
            sentence: 'Perda possível: divulga em {{}}, não provisiona.',
            bank: ['nota explicativa', 'conta de resultado', 'ativo'],
            correct: 'nota explicativa',
            explain:
              'A nota explicativa é a memória do julgamento. Sem ela, a decisão fica só na cabeça de quem fechou o mês.',
          },
        ],
      },
    ],
  },
  {
    id: 'u-cbs-ibs',
    trilhaId: 't-reforma',
    titulo: 'CBS e IBS',
    descricao: 'Quem substitui quem e o que muda na emissão.',
    accent: 'brand',
    lessons: [
      {
        id: 'l-rf-1',
        titulo: 'Quem substitui quem',
        resumo: 'Dois tributos no lugar de cinco.',
        xp: 20,
        exercises: [
          {
            id: 'e-rf-1',
            type: 'choice',
            prompt: 'A CBS substitui quais tributos?',
            options: [
              { id: 'a', label: 'PIS e COFINS' },
              { id: 'b', label: 'ICMS e ISS' },
              { id: 'c', label: 'IRPJ e CSLL' },
            ],
            correct: 'a',
            explain:
              'CBS é federal e ocupa o lugar de PIS e COFINS. IBS é subnacional e ocupa o lugar de ICMS e ISS.',
          },
          {
            id: 'e-rf-2',
            type: 'image',
            prompt: 'Qual par corresponde ao IBS?',
            options: [
              { id: 'a', label: 'ICMS e ISS', glyph: '◈' },
              { id: 'b', label: 'PIS e COFINS', glyph: '◇' },
              { id: 'c', label: 'IPI e IOF', glyph: '◆' },
            ],
            correct: 'a',
            explain:
              'IBS substitui ICMS (estadual) e ISS (municipal). Ele é compartilhado entre estados e municípios.',
          },
          {
            id: 'e-rf-3',
            type: 'build',
            prompt: 'Monte a frase que resume a reforma.',
            source: 'CBS substitui PIS e COFINS; IBS substitui ICMS e ISS.',
            bank: [
              'CBS',
              'substitui',
              'PIS',
              'e',
              'COFINS',
              'IBS',
              'ICMS',
              'ISS',
              'IPI',
            ],
            correct: ['CBS', 'substitui', 'PIS', 'e', 'COFINS'],
            explain:
              'Guardar essa correspondência resolve a maioria das dúvidas de tela e de nota: cada tributo antigo tem um destino novo.',
          },
        ],
      },
      {
        id: 'l-rf-2',
        titulo: 'Destino, não origem',
        resumo: 'O imposto passa a ser do lugar de quem consome.',
        xp: 20,
        exercises: [
          {
            id: 'e-rf-4',
            type: 'choice',
            prompt: 'No IBS, a cobrança passa a ocorrer no:',
            options: [
              { id: 'a', label: 'Destino, onde o bem ou serviço é consumido' },
              { id: 'b', label: 'Origem, onde a empresa está' },
              { id: 'c', label: 'Onde o contrato é assinado' },
            ],
            correct: 'a',
            explain:
              'A migração para o destino elimina a guerra fiscal e muda a lógica de crédito entre estados. É a mudança de fundo da reforma.',
          },
          {
            id: 'e-rf-5',
            type: 'fill',
            prompt: 'Complete o princípio.',
            sentence:
              'IBS e CBS são não cumulativos: o crédito acompanha {{}}.',
            bank: [
              'a operação anterior',
              'o faturamento da matriz',
              'o número de funcionários',
            ],
            correct: 'a operação anterior',
            explain:
              'Crédito amplo sobre a etapa anterior é o que evita imposto em cascata — e o que exige organização de documento e XML.',
          },
        ],
      },
      {
        id: 'l-rf-3',
        titulo: 'Imposto Seletivo',
        resumo: 'Um terceiro tributo, sobre o que faz mal.',
        xp: 25,
        exercises: [
          {
            id: 'e-rf-6',
            type: 'choice',
            prompt: 'O Imposto Seletivo incide sobre:',
            options: [
              {
                id: 'a',
                label:
                  'Bens e serviços prejudiciais à saúde ou ao meio ambiente',
              },
              { id: 'b', label: 'Toda venda de serviço' },
              { id: 'c', label: 'Folha de pagamento' },
            ],
            correct: 'a',
            explain:
              'O IS é extrafiscal: quer desestimular o consumo, não arrecadar por arrecadar. Ele convive com CBS e IBS na mesma nota.',
          },
          {
            id: 'e-rf-7',
            type: 'build',
            prompt: 'Monte a definição.',
            source:
              'O Imposto Seletivo incide sobre bens prejudiciais à saúde.',
            bank: [
              'O',
              'Imposto',
              'Seletivo',
              'incide',
              'sobre',
              'bens',
              'prejudiciais',
              'à',
              'saúde',
              'todos',
            ],
            correct: [
              'O',
              'Imposto',
              'Seletivo',
              'incide',
              'sobre',
              'bens',
              'prejudiciais',
              'à',
              'saúde',
            ],
            explain:
              'Uma empresa pode ter CBS, IBS e IS na mesma operação. Quem monta nota precisa saber onde cada grupo entra.',
          },
        ],
      },
    ],
  },
  {
    id: 'u-operacao-reforma',
    trilhaId: 't-reforma',
    titulo: 'Split payment e rotina',
    descricao:
      'O tributo separado no pagamento e o impacto no caixa do cliente.',
    accent: 'ink',
    lessons: [
      {
        id: 'l-rf-4',
        titulo: 'Split payment',
        resumo: 'O imposto sai junto com o pagamento.',
        xp: 20,
        exercises: [
          {
            id: 'e-rf-8',
            type: 'choice',
            prompt: 'No split payment, o tributo é:',
            options: [
              {
                id: 'a',
                label:
                  'Separado no momento do pagamento e recolhido automaticamente',
              },
              { id: 'b', label: 'Pago só no fim do ano' },
              { id: 'c', label: 'Isento quando o cliente é empresa' },
            ],
            correct: 'a',
            explain:
              'A segregação acontece na liquidação financeira. Para o cliente, muda o caixa: ele não recebe o valor cheio e depois paga.',
          },
          {
            id: 'e-rf-9',
            type: 'fill',
            prompt: 'Complete o efeito no caixa.',
            sentence: 'Com split payment, o valor líquido recebido {{}}.',
            bank: ['diminui', 'aumenta', 'não muda'],
            correct: 'diminui',
            explain:
              'O caixa livre no dia do recebimento diminui — o que exige planejamento de capital de giro, não só de emissão de nota.',
          },
        ],
      },
      {
        id: 'l-rf-5',
        titulo: 'Crédito e documento',
        resumo: 'Sem documento correto, não há crédito.',
        xp: 20,
        exercises: [
          {
            id: 'e-rf-10',
            type: 'choice',
            prompt: 'Para tomar crédito de CBS e IBS, o essencial é:',
            options: [
              {
                id: 'a',
                label: 'Documento fiscal válido com o destaque correto',
              },
              { id: 'b', label: 'Ter contrato assinado' },
              { id: 'c', label: 'Pagar em dia' },
            ],
            correct: 'a',
            explain:
              'Crédito nasce do documento e do destaque. Nota sem o grupo correto vira crédito perdido — e prejuízo direto no cliente.',
          },
          {
            id: 'e-rf-11',
            type: 'order',
            prompt: 'Ordene a rotina de validação de uma nota.',
            items: [
              { id: '1', label: 'Conferir dados do emitente e destinatário' },
              { id: '2', label: 'Validar NCM ou código de serviço' },
              { id: '3', label: 'Conferir classificação tributária' },
              { id: '4', label: 'Validar o grupo de IBS e CBS' },
            ],
            correct: ['1', '2', '3', '4'],
            explain:
              'A ordem importa: erro de cadastro contamina a classificação. Validar o grupo antes de conferir o cadastro só esconde o problema.',
          },
        ],
      },
      {
        id: 'l-rf-6',
        titulo: 'Revisão de reforma',
        resumo: 'Teste rápido antes de encostar em nota real.',
        xp: 30,
        legendary: true,
        exercises: [
          {
            id: 'e-rf-12',
            type: 'choice',
            prompt: 'Quais tributos convivem na mesma nota após a reforma?',
            options: [
              { id: 'a', label: 'CBS, IBS e, quando aplicável, IS' },
              { id: 'b', label: 'Somente CBS' },
              { id: 'c', label: 'Somente IBS' },
            ],
            correct: 'a',
            explain:
              'CBS e IBS sempre, e o IS quando o bem estiver na lista. A nota passa a ter mais de um grupo de tributo.',
          },
          {
            id: 'e-rf-13',
            type: 'fill',
            prompt: 'Complete.',
            sentence: 'O IBS é compartilhado entre {{}}.',
            bank: ['estados e municípios', 'estados apenas', 'a União'],
            correct: 'estados e municípios',
            explain:
              'O IBS é subnacional e dividido entre estados e municípios, com gestão compartilhada — por isso a sigla fala em bem e serviço.',
          },
        ],
      },
    ],
  },
  {
    id: 'u-escuta',
    trilhaId: 't-atendimento',
    titulo: 'Escuta e diagnóstico',
    descricao: 'Entender antes de oferecer.',
    accent: 'brand',
    lessons: [
      {
        id: 'l-at-1',
        titulo: 'Pergunta aberta',
        resumo: 'A pergunta que faz o cliente falar.',
        xp: 20,
        exercises: [
          {
            id: 'e-at-1',
            type: 'choice',
            prompt:
              'Qual pergunta abre espaço para o cliente explicar o problema?',
            options: [
              {
                id: 'a',
                label: 'O que mudou no seu dia a dia desde o mês passado?',
              },
              { id: 'b', label: 'Você está com problema no fechamento?' },
              { id: 'c', label: 'Você já pagou o imposto?' },
            ],
            correct: 'a',
            explain:
              'Pergunta aberta não sugere a resposta. As outras duas fecham em sim ou não e cortam a informação que importa.',
          },
          {
            id: 'e-at-2',
            type: 'build',
            prompt: 'Monte a pergunta de diagnóstico.',
            source: 'O que mudou no seu processo neste mês?',
            bank: [
              'O',
              'que',
              'mudou',
              'no',
              'seu',
              'processo',
              'neste',
              'mês',
              'nada',
              'você',
            ],
            correct: [
              'O',
              'que',
              'mudou',
              'no',
              'seu',
              'processo',
              'neste',
              'mês',
            ],
            explain:
              'Mudança de processo costuma explicar erro de número. Perguntar sobre ela antes de abrir o balanço economiza horas.',
          },
        ],
      },
      {
        id: 'l-at-2',
        titulo: 'Diagnóstico antes da proposta',
        resumo: 'A ordem que evita proposta errada.',
        xp: 20,
        exercises: [
          {
            id: 'e-at-3',
            type: 'order',
            prompt: 'Ordene a conversa consultiva.',
            items: [
              { id: '1', label: 'Escutar o relato do cliente' },
              { id: '2', label: 'Confirmar o entendimento' },
              { id: '3', label: 'Diagnosticar a causa' },
              { id: '4', label: 'Propor o que resolve' },
              { id: '5', label: 'Combinar próximo passo' },
            ],
            correct: ['1', '2', '3', '4', '5'],
            explain:
              'Confirmar o entendimento antes de diagnosticar evita resolver o problema errado. Proposta vem depois do diagnóstico, nunca antes.',
          },
          {
            id: 'e-at-4',
            type: 'choice',
            prompt: 'Cliente pede "um relatório". O primeiro passo é:',
            options: [
              {
                id: 'a',
                label: 'Perguntar que decisão ele vai tomar com o relatório',
              },
              { id: 'b', label: 'Enviar o modelo padrão' },
              { id: 'c', label: 'Prometer para amanhã' },
            ],
            correct: 'a',
            explain:
              'Relatório sem decisão é custo. Saber a decisão define recorte, período e nível de detalhe — e evita retrabalho.',
          },
        ],
      },
      {
        id: 'l-at-3',
        titulo: 'Linguagem e registro',
        resumo: 'Falar simples e registrar o combinado.',
        xp: 25,
        exercises: [
          {
            id: 'e-at-5',
            type: 'fill',
            prompt: 'Complete a frase de alinhamento.',
            sentence: 'Só para confirmar: o que você precisa é {{}}, certo?',
            bank: [
              'do relatório de margem por cliente',
              'de tudo',
              'do sistema novo',
            ],
            correct: 'do relatório de margem por cliente',
            explain:
              'Confirmar com a palavra do cliente, não com o jargão interno, é o que fecha o entendimento.',
          },
          {
            id: 'e-at-6',
            type: 'speak',
            prompt: 'Leia em voz alta a confirmação de entendimento.',
            target:
              'Só para confirmar: você precisa da margem por cliente até sexta.',
            checklist: [
              'Disse o prazo em voz alta',
              'Repetiu a palavra que o cliente usou',
              'Terminou pedindo confirmação',
            ],
            explain:
              'Verbalizar prazo e confirmar no fim são os dois hábitos que mais reduzem retrabalho em atendimento consultivo.',
          },
        ],
      },
    ],
  },
  {
    id: 'u-proposta',
    trilhaId: 't-atendimento',
    titulo: 'Proposta e follow-up',
    descricao: 'Escopo claro, prazo real e acompanhamento.',
    accent: 'ink',
    lessons: [
      {
        id: 'l-at-4',
        titulo: 'Escopo',
        resumo: 'O que está dentro e o que fica de fora.',
        xp: 20,
        exercises: [
          {
            id: 'e-at-7',
            type: 'choice',
            prompt: 'Uma proposta boa deixa explícito:',
            options: [
              {
                id: 'a',
                label: 'Escopo, prazo, preço e o que não está incluído',
              },
              { id: 'b', label: 'Apenas o preço' },
              { id: 'c', label: 'Apenas o prazo' },
            ],
            correct: 'a',
            explain:
              'O "não incluído" é a parte que protege a relação. Sem ele, toda dúvida futura vira cobrança e desgaste.',
          },
          {
            id: 'e-at-8',
            type: 'build',
            prompt: 'Monte a frase de escopo.',
            source:
              'Este escopo não inclui a revisão de exercícios anteriores.',
            bank: [
              'Este',
              'escopo',
              'não',
              'inclui',
              'a',
              'revisão',
              'de',
              'exercícios',
              'anteriores',
              'sempre',
            ],
            correct: [
              'Este',
              'escopo',
              'não',
              'inclui',
              'a',
              'revisão',
              'de',
              'exercícios',
              'anteriores',
            ],
            explain:
              'Dizer o que fica fora é mais útil que listar o que entra: é ali que nasce a expectativa errada.',
          },
        ],
      },
      {
        id: 'l-at-5',
        titulo: 'Follow-up',
        resumo: 'Acompanhar sem perseguir.',
        xp: 20,
        exercises: [
          {
            id: 'e-at-9',
            type: 'choice',
            prompt: 'Um follow-up útil traz:',
            options: [
              {
                id: 'a',
                label: 'Uma informação nova e um próximo passo com data',
              },
              { id: 'b', label: 'Só "algum retorno?"' },
              { id: 'c', label: 'Um desconto' },
            ],
            correct: 'a',
            explain:
              'Follow-up é serviço, não cobrança. Trazer algo novo muda a conversa de posição e combina o próximo passo.',
          },
          {
            id: 'e-at-10',
            type: 'order',
            prompt: 'Ordene o registro no CRM depois da conversa.',
            items: [
              { id: '1', label: 'Registrar o que o cliente pediu' },
              { id: '2', label: 'Anotar o que ficou combinado' },
              { id: '3', label: 'Definir o próximo passo com data' },
              { id: '4', label: 'Vincular ao processo ou oportunidade' },
            ],
            correct: ['1', '2', '3', '4'],
            explain:
              'Registro sem próximo passo não vira ação. O CRM só funciona quando a data combinada está nele.',
          },
        ],
      },
      {
        id: 'l-at-6',
        titulo: 'Revisão de atendimento',
        resumo: 'O desafio final da trilha.',
        xp: 30,
        legendary: true,
        exercises: [
          {
            id: 'e-at-11',
            type: 'choice',
            prompt:
              'O cliente reclama de um número errado. O que vem primeiro?',
            options: [
              {
                id: 'a',
                label: 'Reconhecer, conferir a origem e dizer quando retorna',
              },
              { id: 'b', label: 'Explicar que o erro foi do cliente' },
              { id: 'c', label: 'Trocar o número sem conferir' },
            ],
            correct: 'a',
            explain:
              'Reconhecer sem julgar, conferir com data e métodos, e dar prazo. Corrigir sem entender garante que o erro volte.',
          },
          {
            id: 'e-at-12',
            type: 'build',
            prompt: 'Monte a resposta ao cliente.',
            source:
              'Vou conferir a origem do número e retorno hoje até as cinco.',
            bank: [
              'Vou',
              'conferir',
              'a',
              'origem',
              'do',
              'número',
              'e',
              'retorno',
              'hoje',
              'até',
              'as',
              'cinco',
            ],
            correct: [
              'Vou',
              'conferir',
              'a',
              'origem',
              'do',
              'número',
              'e',
              'retorno',
              'hoje',
              'até',
              'as',
              'cinco',
            ],
            explain:
              'A frase tem compromisso verificável: o que faz, e até quando volta. É o oposto de "vou verificar e te aviso".',
          },
        ],
      },
    ],
  },
]

export const stories: Story[] = [
  {
    id: 's-1',
    titulo: 'A nota que não fechava',
    trilhaId: 't-fundamentos',
    minutos: 3,
    paragrafos: [
      'Eram sete e meia da noite quando a analista abriu o balancete e viu que a soma dos débitos não batia com a dos créditos.',
      'Ela não ajustou nada. Pegou o razão do mês, separou os lançamentos manuais e encontrou um pagamento lançado duas vezes na mesma conta.',
      'Às oito, o ajuste estava feito e a explicação no registro dizia onde estava o erro, quem lançou e como foi corrigido.',
      'No dia seguinte, o cliente recebeu o número certo e, junto, a frase que importa: o que mudou e por quê.',
    ],
    pergunta: {
      prompt: 'Qual foi a decisão que evitou o problema?',
      options: [
        'Conferir a origem antes de ajustar o valor',
        'Arredondar a diferença',
        'Enviar o balanço no dia seguinte sem explicação',
      ],
      correct: 0,
      explain:
        'Conferir a origem antes de mexer no número é o que impede o mesmo erro de reaparecer no mês seguinte.',
    },
  },
  {
    id: 's-2',
    titulo: 'O split payment no caixa',
    trilhaId: 't-reforma',
    minutos: 3,
    paragrafos: [
      'O cliente ligou assustado: tinha vendido bem no mês e, ainda assim, o caixa estava curto.',
      'Junto com o relatório de vendas, a equipe mostrou a segregação do tributo na liquidação financeira.',
      'O valor não tinha desaparecido. Ele havia saído antes, no momento do pagamento, em vez de no vencimento da guia.',
      'Com o fluxo projetado na nova regra, o cliente conseguiu renegociar um prazo com fornecedor e voltou a respirar.',
    ],
    pergunta: {
      prompt: 'O que explicava o caixa curto?',
      options: [
        'A segregação do tributo no momento do pagamento',
        'Vendas abaixo do esperado',
        'Um erro de emissão de nota',
      ],
      correct: 0,
      explain:
        'Vender bem e ter caixa curto é possível quando o tributo é segregado antes. O problema era de leitura de fluxo, não de venda.',
    },
  },
  {
    id: 's-3',
    titulo: 'A pergunta que mudou a proposta',
    trilhaId: 't-atendimento',
    minutos: 2,
    paragrafos: [
      'O cliente pediu "um relatório completo". A analista quase enviou o modelo padrão de dez páginas.',
      'Antes, perguntou: qual decisão você vai tomar com esse relatório?',
      'A resposta era simples: decidir se continua atendendo um cliente que dava prejuízo.',
      'O relatório virou uma página com margem por cliente e o custo direto de cada um. E uma recomendação.',
    ],
    pergunta: {
      prompt: 'O que reduziu o relatório de dez páginas para uma?',
      options: [
        'Saber qual decisão o cliente ia tomar',
        'Falta de tempo',
        'Pedido do gestor',
      ],
      correct: 0,
      explain:
        'A decisão define o recorte. Sem ela, o relatório cresce para cobrir todas as hipóteses e não serve a nenhuma.',
    },
  },
]

export const wordPacks: WordPack[] = [
  {
    id: 'w-1',
    titulo: 'Termos contábeis',
    trilhaId: 't-fundamentos',
    pares: [
      { termo: 'Ativo', definicao: 'Bens e direitos da empresa' },
      { termo: 'Passivo', definicao: 'Obrigações com terceiros' },
      { termo: 'Patrimônio líquido', definicao: 'O que sobra para os sócios' },
      { termo: 'DRE', definicao: 'Demonstração do resultado do exercício' },
      { termo: 'Provisão', definicao: 'Obrigação provável e mensurável' },
      {
        termo: 'Conciliação',
        definicao: 'Explicar a diferença entre razão e extrato',
      },
    ],
  },
  {
    id: 'w-2',
    titulo: 'Termos da reforma',
    trilhaId: 't-reforma',
    pares: [
      { termo: 'CBS', definicao: 'Tributo federal sobre bens e serviços' },
      { termo: 'IBS', definicao: 'Tributo de estados e municípios' },
      { termo: 'Split payment', definicao: 'Tributo segregado na liquidação' },
      {
        termo: 'Imposto Seletivo',
        definicao: 'Incide sobre o que faz mal à saúde ou ao ambiente',
      },
      {
        termo: 'Não cumulatividade',
        definicao: 'Crédito sobre a etapa anterior',
      },
      { termo: 'Destino', definicao: 'Lugar onde o bem é consumido' },
    ],
  },
  {
    id: 'w-3',
    titulo: 'Termos de atendimento',
    trilhaId: 't-atendimento',
    pares: [
      { termo: 'Escopo', definicao: 'O que está e o que não está incluído' },
      {
        termo: 'Diagnóstico',
        definicao: 'Causa do problema, antes da proposta',
      },
      { termo: 'Follow-up', definicao: 'Acompanhamento com informação nova' },
      { termo: 'Próximo passo', definicao: 'Ação combinada com data' },
    ],
  },
]

export const roleplays: Roleplay[] = [
  {
    id: 'rp-1',
    titulo: 'Cliente com caixa curto',
    contexto:
      'Call de acompanhamento mensal. O cliente vendeu bem e não entende por que falta dinheiro.',
    personagem: 'Ricardo · dono de uma distribuidora',
    objetivo:
      'Descobrir a causa antes de propor qualquer coisa e combinar um próximo passo com data.',
    turnos: [
      {
        fala: 'Vendi mais este mês e o caixa está pior. O que vocês fizeram de errado?',
        opcoes: [
          {
            texto:
              'Antes de responder: o que mudou no recebimento ou no pagamento neste mês?',
            nota: 'otimo',
            feedback:
              'Pergunta aberta primeiro. Você separou o problema do julgamento.',
          },
          {
            texto: 'Não foi erro nosso, o senhor deve ter pagado algo a mais.',
            nota: 'fraco',
            feedback:
              'Defesa antes de diagnóstico fecha a conversa e não traz informação.',
          },
          {
            texto: 'Vou olhar o extrato e te retorno.',
            nota: 'ok',
            feedback:
              'Promete ação, mas sem prazo e sem hipótese. Melhor: o que vai olhar e até quando.',
          },
        ],
      },
      {
        fala: 'Mudei dois clientes grandes para boleto, antes era cartão em 30 dias.',
        opcoes: [
          {
            texto:
              'Isso muda o momento do dinheiro. Vou projetar o fluxo na regra nova e te mostro amanhã às 10h.',
            nota: 'otimo',
            feedback:
              'Fez a ligação entre a mudança e o caixa, e combinou prazo verificável.',
          },
          {
            texto: 'Então está explicado, é isso mesmo.',
            nota: 'ok',
            feedback:
              'Explicou, mas não quantificou nem combinou próximo passo.',
          },
          {
            texto: 'O senhor precisa vender mais.',
            nota: 'fraco',
            feedback: 'Diagnóstico errado: o problema é prazo, não volume.',
          },
        ],
      },
      {
        fala: 'E o imposto? Ouvi dizer que agora sai direto do pagamento.',
        opcoes: [
          {
            texto:
              'Sim, na segregação do pagamento. Vou te mostrar no fluxo o efeito no caixa livre de cada mês.',
            nota: 'otimo',
            feedback:
              'Respondeu o fato e amarrou no que o cliente sente: caixa livre.',
          },
          {
            texto: 'Isso é complicado, depois a gente vê.',
            nota: 'fraco',
            feedback:
              'Adiar o assunto deixa o cliente com a informação errada e sem plano.',
          },
          {
            texto: 'Sai sim, no vencimento da guia.',
            nota: 'fraco',
            feedback:
              'Erro de fato: na segregação o tributo sai na liquidação, não no vencimento.',
          },
        ],
      },
    ],
  },
  {
    id: 'rp-2',
    titulo: 'Pedido de relatório',
    contexto: 'O cliente pede um relatório por mensagem, sem dizer para quê.',
    personagem: 'Marina · sócia de uma clínica',
    objetivo:
      'Transformar o pedido em uma decisão concreta e um escopo de uma página.',
    turnos: [
      {
        fala: 'Me manda um relatório completo da clínica, por favor.',
        opcoes: [
          {
            texto: 'Claro. Qual decisão você vai tomar com ele?',
            nota: 'otimo',
            feedback: 'Uma pergunta e o escopo se define sozinho.',
          },
          {
            texto: 'Mando o modelo padrão de dez páginas.',
            nota: 'ok',
            feedback:
              'Entrega, mas provavelmente fora do recorte que ela precisa.',
          },
          {
            texto: 'Qual o prazo?',
            nota: 'ok',
            feedback: 'Prazo importa, mas não define conteúdo.',
          },
        ],
      },
      {
        fala: 'Quero saber se continuo atendendo convênio. Acho que dá prejuízo.',
        opcoes: [
          {
            texto:
              'Então o recorte é margem por convênio, com custo direto. Entrego em uma página até quinta.',
            nota: 'otimo',
            feedback:
              'Recorte, formato e prazo em uma frase. É proposta, não promessa.',
          },
          {
            texto: 'Faço um balanço completo então.',
            nota: 'fraco',
            feedback: 'Balanço não responde a pergunta dela.',
          },
          {
            texto: 'Acho que dá prejuízo mesmo, melhor sair.',
            nota: 'fraco',
            feedback: 'Conclusão sem dado. É o oposto de diagnóstico.',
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
