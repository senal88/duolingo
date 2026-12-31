/* Escada CEFR do nivelamento. Cada nível aponta para a unidade do curso
   que o representa: o teste sorteia exercícios dela e, ao aceitar o nível,
   as unidades até ele ficam liberadas na trilha. */

export interface NivelCefr {
  cefr: string
  nome: string
  unidadeId: string
  descritores: string[]
}

export const NIVEIS_CEFR: NivelCefr[] = [
  {
    cefr: 'A1.1',
    nome: 'Primeiros passos',
    unidadeId: 'u-apresentar',
    descritores: [
      'Se apresentar e dizer seu nome, idade e onde mora',
      'Entender números, cores e palavras do dia a dia',
      'Usar frases curtas e básicas no presente',
    ],
  },
  {
    cefr: 'A1.2',
    nome: 'Rotina',
    unidadeId: 'u-rotina',
    descritores: [
      'Falar da sua rotina diária e de horários',
      'Descrever hábitos com "every day" e "usually"',
      'Fazer perguntas simples sobre o cotidiano',
    ],
  },
  {
    cefr: 'A2.0',
    nome: 'Compras e serviços',
    unidadeId: 'u-compras',
    descritores: [
      'Pedir comida, comprar roupas e perguntar preços',
      'Lidar com situações de loja e restaurante',
      'Contar fatos recentes no passado simples',
    ],
  },
  {
    cefr: 'B1.0',
    nome: 'Viagens',
    unidadeId: 'u-viagem',
    descritores: [
      'Lidar com aeroporto, hotel e transporte',
      'Pedir direções e falar de planos',
      'Trocar informações práticas sobre viagens',
    ],
  },
  {
    cefr: 'B1.2',
    nome: 'Trabalho e reuniões',
    unidadeId: 'u-reuniao',
    descritores: [
      'Participar de reuniões e dar opiniões',
      'Explicar problemas e propor soluções',
      'Contar histórias e planos com mais detalhes',
    ],
  },
  {
    cefr: 'B2.0',
    nome: 'Comunicação profissional',
    unidadeId: 'u-email',
    descritores: [
      'Escrever e-mails formais e claros',
      'Argumentar e negociar com mais naturalidade',
      'Entender conversas e textos em ritmo natural',
    ],
  },
]
