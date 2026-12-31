/* Banco de temas livres para a trilha Ultra Max: vocabulário EN↔PT e frases
   modelo por tema. É a matéria-prima do gerador de lições customizadas. */

export interface TemaDef {
  id: string
  titulo: string
  glyph: string
  vocab: { en: string; pt: string }[]
  frases: { en: string; pt: string }[]
}

export const temasProntos: TemaDef[] = [
  {
    id: 'trabalho',
    titulo: 'Trabalho',
    glyph: '💼',
    vocab: [
      { en: 'meeting', pt: 'reunião' },
      { en: 'deadline', pt: 'prazo' },
      { en: 'schedule', pt: 'agenda' },
      { en: 'coworker', pt: 'colega de trabalho' },
      { en: 'report', pt: 'relatório' },
      { en: 'manager', pt: 'gerente' },
      { en: 'email', pt: 'e-mail' },
      { en: 'project', pt: 'projeto' },
      { en: 'task', pt: 'tarefa' },
    ],
    frases: [
      { en: 'I have a meeting at two.', pt: 'Eu tenho uma reunião às duas.' },
      { en: 'The deadline is on Friday.', pt: 'O prazo é na sexta-feira.' },
      { en: 'Can we reschedule the call?', pt: 'Podemos remarcar a chamada?' },
      {
        en: 'I sent you the report by email.',
        pt: 'Enviei o relatório por e-mail.',
      },
    ],
  },
  {
    id: 'viagens',
    titulo: 'Viagens',
    glyph: '✈️',
    vocab: [
      { en: 'flight', pt: 'voo' },
      { en: 'luggage', pt: 'bagagem' },
      { en: 'passport', pt: 'passaporte' },
      { en: 'booking', pt: 'reserva' },
      { en: 'gate', pt: 'portão de embarque' },
      { en: 'customs', pt: 'alfândega' },
      { en: 'map', pt: 'mapa' },
      { en: 'ticket', pt: 'passagem' },
      { en: 'hotel', pt: 'hotel' },
      { en: 'beach', pt: 'praia' },
    ],
    frases: [
      { en: 'Where is the boarding gate?', pt: 'Onde é o portão de embarque?' },
      {
        en: 'I have a reservation for two nights.',
        pt: 'Tenho uma reserva para duas noites.',
      },
      { en: 'My flight was delayed.', pt: 'Meu voo atrasou.' },
      { en: 'How do I get to the hotel?', pt: 'Como chego ao hotel?' },
    ],
  },
  {
    id: 'familia',
    titulo: 'Família',
    glyph: '🏠',
    vocab: [
      { en: 'mother', pt: 'mãe' },
      { en: 'father', pt: 'pai' },
      { en: 'sister', pt: 'irmã' },
      { en: 'brother', pt: 'irmão' },
      { en: 'daughter', pt: 'filha' },
      { en: 'son', pt: 'filho' },
      { en: 'grandmother', pt: 'avó' },
      { en: 'cousin', pt: 'primo/prima' },
      { en: 'uncle', pt: 'tio' },
      { en: 'wife', pt: 'esposa' },
    ],
    frases: [
      {
        en: 'My sister lives near my mother.',
        pt: 'Minha irmã mora perto da minha mãe.',
      },
      {
        en: 'We have dinner together on Sundays.',
        pt: 'Jantamos juntos aos domingos.',
      },
      { en: 'My son is six years old.', pt: 'Meu filho tem seis anos.' },
      {
        en: 'I call my grandmother every week.',
        pt: 'Ligo para minha avó toda semana.',
      },
    ],
  },
  {
    id: 'tecnologia',
    titulo: 'Tecnologia',
    glyph: '💻',
    vocab: [
      { en: 'screen', pt: 'tela' },
      { en: 'password', pt: 'senha' },
      { en: 'download', pt: 'baixar' },
      { en: 'update', pt: 'atualização' },
      { en: 'device', pt: 'aparelho' },
      { en: 'battery', pt: 'bateria' },
      { en: 'file', pt: 'arquivo' },
      { en: 'backup', pt: 'cópia de segurança' },
      { en: 'settings', pt: 'configurações' },
      { en: 'link', pt: 'link' },
    ],
    frases: [
      {
        en: 'Can everyone see my screen?',
        pt: 'Todos conseguem ver minha tela?',
      },
      { en: 'I forgot my password again.', pt: 'Esqueci minha senha de novo.' },
      { en: 'The update is downloading.', pt: 'A atualização está baixando.' },
      { en: 'Please send me the link.', pt: 'Por favor, me mande o link.' },
    ],
  },
  {
    id: 'entrevista',
    titulo: 'Entrevista de emprego',
    glyph: '🎯',
    vocab: [
      { en: 'resume', pt: 'currículo' },
      { en: 'experience', pt: 'experiência' },
      { en: 'skills', pt: 'habilidades' },
      { en: 'salary', pt: 'salário' },
      { en: 'hiring', pt: 'contratação' },
      { en: 'interview', pt: 'entrevista' },
      { en: 'strengths', pt: 'pontos fortes' },
      { en: 'position', pt: 'cargo' },
      { en: 'candidate', pt: 'candidato' },
      { en: 'goals', pt: 'objetivos' },
    ],
    frases: [
      {
        en: 'I am here for the job interview.',
        pt: 'Estou aqui para a entrevista de emprego.',
      },
      {
        en: 'My main strength is problem solving.',
        pt: 'Meu principal ponto forte é resolver problemas.',
      },
      {
        en: 'I have five years of experience.',
        pt: 'Tenho cinco anos de experiência.',
      },
      {
        en: 'When do you need an answer?',
        pt: 'Quando vocês precisam de uma resposta?',
      },
    ],
  },
  {
    id: 'comida',
    titulo: 'Comida',
    glyph: '🍽️',
    vocab: [
      { en: 'breakfast', pt: 'café da manhã' },
      { en: 'lunch', pt: 'almoço' },
      { en: 'dinner', pt: 'jantar' },
      { en: 'menu', pt: 'menu' },
      { en: 'bill', pt: 'conta' },
      { en: 'spicy', pt: 'picante' },
      { en: 'dessert', pt: 'sobremesa' },
      { en: 'waiter', pt: 'garçom' },
      { en: 'order', pt: 'pedido' },
      { en: 'recipe', pt: 'receita' },
    ],
    frases: [
      {
        en: 'Could I see the menu, please?',
        pt: 'Podia me ver o menu, por favor?',
      },
      {
        en: 'I would like the grilled chicken.',
        pt: 'Eu gostaria do frango grelhado.',
      },
      { en: 'The check, please.', pt: 'A conta, por favor.' },
      {
        en: 'This dish is not spicy, right?',
        pt: 'Este prato não é picante, certo?',
      },
    ],
  },
  {
    id: 'esportes',
    titulo: 'Esportes',
    glyph: '⚽',
    vocab: [
      { en: 'team', pt: 'time' },
      { en: 'game', pt: 'jogo/partida' },
      { en: 'score', pt: 'placar' },
      { en: 'coach', pt: 'técnico' },
      { en: 'player', pt: 'jogador' },
      { en: 'training', pt: 'treino' },
      { en: 'match', pt: 'partida' },
      { en: 'goal', pt: 'gol' },
      { en: 'race', pt: 'corrida' },
      { en: 'workout', pt: 'treino físico' },
    ],
    frases: [
      { en: 'Did you watch the game yesterday?', pt: 'Você viu o jogo ontem?' },
      {
        en: 'Our team won by two goals.',
        pt: 'Nosso time ganhou por dois gols.',
      },
      {
        en: 'I go to the gym three times a week.',
        pt: 'Vou à academia três vezes por semana.',
      },
      { en: 'Training starts at seven.', pt: 'O treino começa às sete.' },
    ],
  },
]
