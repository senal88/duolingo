/* Catálogo de mecânicas: missões diárias, missões semanais, conquistas, metas,
   itens da loja e limites de plano. Os números ficam aqui, num só lugar. */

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
  recompensa: { gems: number; xp?: number }
}

export const dailyQuests: QuestDef[] = [
  {
    id: 'q-xp',
    kind: 'xp',
    titulo: 'Ganhe 30 XP',
    alvo: 30,
    unidade: 'XP',
    recompensa: { gems: 10 },
  },
  {
    id: 'q-licoes',
    kind: 'licoes',
    titulo: 'Conclua 2 lições',
    alvo: 2,
    unidade: 'lições',
    recompensa: { gems: 10 },
  },
  {
    id: 'q-perfeitas',
    kind: 'perfeitas',
    titulo: 'Faça 1 lição sem errar',
    alvo: 1,
    unidade: 'lição',
    recompensa: { gems: 15, xp: 10 },
  },
]

export const weeklyQuests: QuestDef[] = [
  {
    id: 'w-exercicios',
    kind: 'exercicios',
    titulo: 'Responda 40 exercícios na semana',
    alvo: 40,
    unidade: 'exercícios',
    recompensa: { gems: 60, xp: 50 },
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
    descricao: 'Domine termos do glossário',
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
    descricao: 'Mantenha ofensivas com colegas',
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
  moeda: 'gems' | 'plano'
  glyph: string
  /** só para assinantes */
  superOnly?: boolean
}

export const shopItems: ShopItem[] = [
  {
    id: 'recarga',
    titulo: 'Recarga de energia',
    descricao: 'Volta a energia ao máximo agora.',
    preco: 350,
    moeda: 'gems',
    glyph: '⚡',
  },
  {
    id: 'congelamento',
    titulo: 'Congelamento de ofensiva',
    descricao: 'Protege a ofensiva por um dia esquecido.',
    preco: 200,
    moeda: 'gems',
    glyph: '❄',
  },
  {
    id: 'reparo',
    titulo: 'Reparo de ofensiva',
    descricao: 'Devolve a ofensiva perdida. Um por mês.',
    preco: 500,
    moeda: 'gems',
    glyph: '↺',
  },
  {
    id: 'impulso',
    titulo: 'Impulso de XP (15 min)',
    descricao: 'Dobra o XP ganho nas próximas lições.',
    preco: 400,
    moeda: 'gems',
    glyph: '↑',
  },
  {
    id: 'meta',
    titulo: 'Meta diária ampliada',
    descricao: 'Libera a meta de 50 XP por dia.',
    preco: 300,
    moeda: 'gems',
    glyph: '◎',
  },
]

/** Limites por plano. Fonte: página de planos do Duolingo e carta ao acionista de 03/11/2026. */
export interface PlanLimits {
  energiaIlimitada: boolean
  errosPorLicao: number | null
  revisaoDesafioIlimitada: boolean
  reparoDeOfensiva: 'mensal' | 'nenhum'
  anuncios: boolean
  papelDeFundo: boolean
}

export const plans: Record<'free' | 'super', PlanLimits> = {
  free: {
    energiaIlimitada: false,
    errosPorLicao: 5,
    revisaoDesafioIlimitada: false,
    reparoDeOfensiva: 'nenhum',
    anuncios: true,
    papelDeFundo: false,
  },
  super: {
    energiaIlimitada: true,
    errosPorLicao: null,
    revisaoDesafioIlimitada: true,
    reparoDeOfensiva: 'mensal',
    anuncios: false,
    papelDeFundo: true,
  },
}

export const ENERGY_MAX = 5
export const ENERGY_REFILL_MIN = 20 // minutos por ponto de energia
export const XP_PER_LESSON_BONUS_PERFECT = 5
export const XP_LEGENDARY_BONUS = 20
export const STREAK_FREEZE_MAX = 2
