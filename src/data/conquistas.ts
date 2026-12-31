/* Sistema de conquistas/medalhas: condições sobre dados que o motor de estado
   já tem (XP, lições, ofensiva, energia, amigo, liga). Recompensas: XP e baú
   (diamantes), creditados na hora do desbloqueio via REGISTRAR_CONQUISTA. */

import type { AppState } from '@/stores/useAppStore'

export interface ConquistaDef {
  id: string
  titulo: string
  descricao: string
  /** condição escrita, mostrada nas bloqueadas */
  condicao: string
  glyph: string
  recompensa: { xp?: number; diamantes?: number }
  verificar: (s: AppState) => boolean
}

export const CONQUISTAS: ConquistaDef[] = [
  {
    id: 'primeira-licao',
    titulo: 'Primeiro passo',
    descricao: 'Você concluiu sua primeira lição!',
    condicao: 'Conclua 1 lição',
    glyph: '🌱',
    recompensa: { xp: 10 },
    verificar: (s) => s.licoesConcluidas.length >= 1,
  },
  {
    id: 'dez-licoes',
    titulo: 'Dedicação',
    descricao: '10 lições concluídas. Continue assim!',
    condicao: 'Conclua 10 lições',
    glyph: '📚',
    recompensa: { xp: 25, diamantes: 10 },
    verificar: (s) => s.licoesConcluidas.length >= 10,
  },
  {
    id: 'vinte-cinco-licoes',
    titulo: 'Maratonista',
    descricao: '25 lições concluídas!',
    condicao: 'Conclua 25 lições',
    glyph: '🏃',
    recompensa: { xp: 50, diamantes: 20 },
    verificar: (s) => s.licoesConcluidas.length >= 25,
  },
  {
    id: 'ofensiva-3',
    titulo: 'Pegando fogo',
    descricao: '3 dias seguidos de estudo.',
    condicao: 'Estude 3 dias seguidos',
    glyph: '🔥',
    recompensa: { xp: 15, diamantes: 5 },
    verificar: (s) => s.ofensiva >= 3,
  },
  {
    id: 'ofensiva-7',
    titulo: 'Semana completa',
    descricao: '7 dias seguidos de estudo!',
    condicao: 'Estude 7 dias seguidos',
    glyph: '⚡',
    recompensa: { xp: 40, diamantes: 15 },
    verificar: (s) => s.ofensiva >= 7,
  },
  {
    id: 'xp-100',
    titulo: 'Centenário',
    descricao: '100 XP acumulados.',
    condicao: 'Acumule 100 XP',
    glyph: '⭐',
    recompensa: { diamantes: 10 },
    verificar: (s) => s.xpTotal >= 100,
  },
  {
    id: 'xp-500',
    titulo: 'Estrela',
    descricao: '500 XP acumulados!',
    condicao: 'Acumule 500 XP',
    glyph: '🌟',
    recompensa: { diamantes: 25 },
    verificar: (s) => s.xpTotal >= 500,
  },
  {
    id: 'xp-1000',
    titulo: 'Lenda',
    descricao: '1000 XP acumulados!',
    condicao: 'Acumule 1000 XP',
    glyph: '🏆',
    recompensa: { diamantes: 50 },
    verificar: (s) => s.xpTotal >= 1000,
  },
  {
    id: 'trilha-custom',
    titulo: 'Diretor de conteúdo',
    descricao: 'Você criou sua primeira trilha Ultra Max.',
    condicao: 'Crie uma trilha Ultra Max',
    glyph: '✨',
    recompensa: { xp: 15 },
    verificar: (s) => (s.trilhasCustom?.length ?? 0) >= 1,
  },
  {
    id: 'aula-ultra',
    titulo: 'Aula sob medida',
    descricao: 'Primeira lição da sua trilha Ultra Max concluída.',
    condicao: 'Conclua uma lição de uma trilha Ultra Max',
    glyph: '🎯',
    recompensa: { xp: 20, diamantes: 5 },
    verificar: (s) =>
      (s.trilhasCustom ?? []).some((t) =>
        t.licoes.some((l) => s.licoesConcluidas.includes(l.id)),
      ),
  },
  {
    id: 'pratica-amigo',
    titulo: 'Melhores amigos',
    descricao: 'Você praticou com um amigo.',
    condicao: 'Complete uma sessão de prática com amigo',
    glyph: '🤝',
    recompensa: { xp: 20, diamantes: 10 },
    verificar: (s) => (s.praticasComAmigo ?? 0) >= 1,
  },
  {
    id: 'liga-subiu',
    titulo: 'Subiu de divisão',
    descricao: 'Você subiu de divisão na liga.',
    condicao: 'Suba de divisão na liga',
    glyph: '📈',
    recompensa: { xp: 30, diamantes: 15 },
    verificar: (s) => (s.zonasGanhas ?? 0) >= 1,
  },
  {
    id: 'missao-7',
    titulo: 'Missão cumprida',
    descricao: '7 missões concluídas.',
    condicao: 'Conclua 7 missões (diárias ou semanais)',
    glyph: '📋',
    recompensa: { xp: 25, diamantes: 10 },
    verificar: (s) => (s.missoesConcluidasTotal ?? 0) >= 7,
  },
  {
    id: 'baus-5',
    titulo: 'Colecionador',
    descricao: '5 baús abertos.',
    condicao: 'Abra 5 baús',
    glyph: '💎',
    recompensa: { xp: 20 },
    verificar: (s) => (s.bausAbertos ?? 0) >= 5,
  },
]

/** Estado derivado que as conquistas consultam (campos com fallback). */
export const conquistadasDe = (s: AppState): Set<string> => {
  const set = new Set<string>()
  for (const c of CONQUISTAS) {
    let ok = false
    try {
      ok = c.verificar(s)
    } catch {
      ok = false
    }
    if (ok) set.add(c.id)
  }
  return set
}
