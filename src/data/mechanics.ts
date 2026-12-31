/* Catálogo de mecânicas do Duolingo Smart: missões, conquistas, loja, ligas,
   desafio mensal, missão com amigo e limites de plano. Os números ficam todos aqui. */

export type QuestKind =
  | 'xp'
  | 'licoes'
  | 'perfeitas'
  | 'minutos'
  | 'exercicios'
  | 'acertos'
  | 'revisao'

export interface QuestDef {
  id: string
  kind: QuestKind
  titulo: string
  alvo: number
  unidade: string
  recompensa: { gems: number; xp?: number; bau?: 'bronze' | 'prata' | 'ouro' }
}

/** Três missões por dia, renovadas à meia-noite. Cada uma dá 1 ponto no desafio mensal. */
export const dailyQuests: QuestDef[] = [
  {
    id: 'q-xp',
    kind: 'xp',
    titulo: 'Ganhe 30 XP',
    alvo: 30,
    unidade: 'XP',
    recompensa: { gems: 10, bau: 'bronze' },
  },
  {
    id: 'q-licoes',
    kind: 'licoes',
    titulo: 'Conclua 2 lições',
    alvo: 2,
    unidade: 'lições',
    recompensa: { gems: 10, bau: 'bronze' },
  },
  {
    id: 'q-perfeitas',
    kind: 'perfeitas',
    titulo: 'Faça 1 lição sem errar',
    alvo: 1,
    unidade: 'lição',
    recompensa: { gems: 15, xp: 10, bau: 'prata' },
  },
]

/** Missões da semana. A de amigo é pareada e roda por 5 dias. */
export const weeklyQuests: QuestDef[] = [
  {
    id: 'w-exercicios',
    kind: 'exercicios',
    titulo: 'Responda 40 exercícios na semana',
    alvo: 40,
    unidade: 'exercícios',
    recompensa: { gems: 60, xp: 50, bau: 'ouro' },
  },
  {
    id: 'w-revisao',
    kind: 'revisao',
    titulo: 'Revise 10 erros na semana',
    alvo: 10,
    unidade: 'revisões',
    recompensa: { gems: 40, xp: 30 },
  },
]

/** Missão com amigo: pareada na terça, 5 dias para concluir em conjunto. */
export const friendQuest = {
  id: 'fq-semana',
  titulo: 'Missão com amigo',
  descricao: 'Vocês dois somam XP na mesma missão. O prêmio é dividido.',
  alvo: 150,
  recompensa: { gems: 100, xp: 30, minutosDeImpulso: 30 },
  dias: 5,
}

/** Desafio mensal: 30 pontos de missão no mês rendem o selo no perfil. */
export const monthlyChallenge = {
  titulo: 'Desafio do mês',
  alvo: 30,
  recompensa: { gems: 200, xp: 100 },
  selo: 'Selo do mês',
}

export interface AchievementDef {
  id: string
  titulo: string
  descricao: string
  /** valores de cada nível; o último é o teto */
  niveis: number[]
  metrica:
    | 'xp'
    | 'streak'
    | 'perfeitas'
    | 'legendary'
    | 'palavras'
    | 'licoes'
    | 'revisao'
    | 'amigos'
  glyph: string
}

export const achievements: AchievementDef[] = [
  {
    id: 'a-chama',
    titulo: 'Chama acesa',
    descricao: 'Mantenha a ofensiva por dias seguidos',
    niveis: [3, 7, 14, 30, 60],
    metrica: 'streak',
    glyph: '◆',
  },
  {
    id: 'a-sabio',
    titulo: 'Sábio',
    descricao: 'Acumule XP na trilha',
    niveis: [100, 500, 1000, 2500, 5000],
    metrica: 'xp',
    glyph: '◈',
  },
  {
    id: 'a-precisao',
    titulo: 'Precisão',
    descricao: 'Conclua lições sem errar',
    niveis: [1, 5, 15, 30, 60],
    metrica: 'perfeitas',
    glyph: '◇',
  },
  {
    id: 'a-lendario',
    titulo: 'Lendário',
    descricao: 'Passe nas revisões de desafio',
    niveis: [1, 3, 6, 10],
    metrica: 'legendary',
    glyph: '★',
  },
  {
    id: 'a-vocabulario',
    titulo: 'Vocabulário',
    descricao: 'Domine palavras do glossário',
    niveis: [5, 15, 30, 60],
    metrica: 'palavras',
    glyph: '◦',
  },
  {
    id: 'a-constancia',
    titulo: 'Constância',
    descricao: 'Conclua lições no total',
    niveis: [5, 20, 50, 100],
    metrica: 'licoes',
    glyph: '▣',
  },
  {
    id: 'a-revisor',
    titulo: 'Revisor',
    descricao: 'Limpe erros na revisão',
    niveis: [5, 20, 50],
    metrica: 'revisao',
    glyph: '▤',
  },
  {
    id: 'a-equipe',
    titulo: 'Em equipe',
    descricao: 'Mantenha ofensivas com amigos',
    niveis: [1, 3, 5],
    metrica: 'amigos',
    glyph: '▦',
  },
]

export interface ShopItem {
  id: string
  titulo: string
  descricao: string
  preco: number
  glyph: string
  /** só faz sentido no plano grátis */
  noSuper?: boolean
}

export const shopItems: ShopItem[] = [
  {
    id: 'recarga',
    titulo: 'Recarga de energia',
    descricao:
      'Volta a energia ao máximo agora. No Super, energia já é ilimitada.',
    preco: 350,
    glyph: '⚡',
  },
  {
    id: 'congelamento',
    titulo: 'Congelamento de ofensiva',
    descricao: 'Protege a ofensiva por um dia esquecido. Até 2 por vez.',
    preco: 200,
    glyph: '❄',
  },
  {
    id: 'reparo',
    titulo: 'Reparo de ofensiva',
    descricao: 'Devolve a ofensiva perdida. Um por mês.',
    preco: 500,
    glyph: '↺',
  },
  {
    id: 'impulso',
    titulo: 'Impulso de XP',
    descricao: 'Dobra o XP ganho por 15 minutos.',
    preco: 400,
    glyph: '↑',
  },
  {
    id: 'coruja',
    titulo: 'Coruja noturna',
    descricao: 'Dobra o XP por 15 min depois das 22h.',
    preco: 250,
    glyph: '☾',
  },
  {
    id: 'meta',
    titulo: 'Meta diária ampliada',
    descricao: 'Sobe a meta diária de 20 para 50 XP.',
    preco: 300,
    glyph: '◎',
  },
]

/** Limites por plano. Fonte: página de planos do Duolingo (31/12/2026). */
export interface PlanLimits {
  energiaIlimitada: boolean
  errosPorLicao: number | null
  revisaoDesafioIlimitada: boolean
  reparoDeOfensiva: 'mensal' | 'nenhum'
  anuncios: boolean
  praticaCompleta: boolean
}

export const plans: Record<'free' | 'super', PlanLimits> = {
  free: {
    energiaIlimitada: false,
    errosPorLicao: 5,
    revisaoDesafioIlimitada: false,
    reparoDeOfensiva: 'nenhum',
    anuncios: true,
    praticaCompleta: false,
  },
  super: {
    energiaIlimitada: true,
    errosPorLicao: null,
    revisaoDesafioIlimitada: true,
    reparoDeOfensiva: 'mensal',
    anuncios: false,
    praticaCompleta: true,
  },
}

export const ENERGY_MAX = 5
export const ENERGY_REFILL_MIN = 20 // minutos por ponto de energia
export const XP_PER_LESSON_BONUS_PERFECT = 5
export const XP_LEGENDARY_BONUS = 20
export const STREAK_FREEZE_MAX = 2
export const LIGAS = [
  'Bronze',
  'Prata',
  'Ouro',
  'Safira',
  'Rubi',
  'Esmeralda',
  'Ametista',
  'Diamante',
]
