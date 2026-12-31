/* Estado do jogo: um único redutor, persistido em localStorage.
   Toda regra do produto (energia, ofensiva, missões, conquistas, loja, liga,
   revisão de erros, missão com amigo, desafio do mês) passa por aqui — a UI só lê. */

import * as React from 'react'
import {
  ENERGY_MAX,
  ENERGY_REFILL_MIN,
  STREAK_FREEZE_MAX,
  achievements,
  dailyQuests,
  friendQuest,
  monthlyChallenge,
  plans,
  shopItems,
  weeklyQuests,
  type QuestDef,
  type QuestKind,
} from '@/data/mechanics'
import { units, wordPacks, type Exercise, type Lesson } from '@/data/curriculum'
import { VOZ_LUIZ_AVATAR_LAB_URI, definirVozPreferida } from '@/lib/voz'
import { CONQUISTAS, conquistadasDe } from '@/data/conquistas'
import { addDays, dayKey, daysBetween, monthKey, weekStart } from '@/lib/dates'

export type Plan = 'free' | 'super'

export interface LeagueMember {
  id: string
  nome: string
  xp: number
  inicial: string
  base?: number
  ritmo?: number
  eu?: boolean
}

export interface HistoryEntry {
  dia: string
  tipo:
    | 'licao'
    | 'revisao'
    | 'desafio'
    | 'historia'
    | 'papel'
    | 'palavras'
    | 'loja'
    | 'meta'
  titulo: string
  xp: number
  acertos: number
  erros: number
  perfeita: boolean
}

export interface QuestProgress {
  ref: string
  progresso: Record<string, number>
  resgatadas: string[]
}

export interface Amigo {
  id: string
  nome: string
  inicial: string
  ofensiva: number
  dias: number
}

/** Trilha customizada "Ultra Max", gerada de um texto colado ou de um tema. */
export interface TrilhaCustom {
  id: string
  titulo: string
  descricao: string
  licoes: Lesson[]
}

export interface AppState {
  versao: number
  perfil: { nome: string; desde: string; avatar: string }
  plano: Plan
  som: boolean
  xp: number
  gems: number
  energia: number
  energiaUltimaRecarga: number
  errosNaLicao: number
  ofensiva: number
  melhorOfensiva: number
  ultimoDiaDeEstudo: string | null
  congelamentos: number
  diasComCongelamento: string[]
  metaDiaria: number
  diarias: QuestProgress
  semanais: QuestProgress
  pontosMes: number
  mesRef: string
  missaoAmigo: {
    ref: string
    xpEu: number
    xpAmigo: number
    resgatada: boolean
  }
  licoesConcluidas: string[]
  licoesPerfeitas: number
  desafiosConcluidos: string[]
  revisaoPendente: Record<string, number>
  revisoesFeitas: number
  palavrasDominadas: string[]
  historico: HistoryEntry[]
  liga: LeagueMember[]
  ligaSemana: string
  impulsoAte: number | null
  licoesDesdeAnuncio: number
  amigos: Amigo[]
  horasDeEstudo: number
  vozUri: string | null
  trilhasCustom: TrilhaCustom[]
  /** Design escolhido no cadastro/Ajustes: neutro (padrão), feminino ou masculino. */
  paleta: 'neutra' | 'feminina' | 'masculino' | undefined
  /** Nivelamento CEFR: escolha no onboarding, resultado do teste, aceite e precisão por tipo. */
  nivelamento: {
    escolha: 'zero' | 'teste' | null
    resultado: {
      banda: number
      cefr: string
      acertos: number
      total: number
      data: string
    } | null
    aceito: boolean | null
    precisao: Record<string, { acertos: number; total: number }>
  }
  conquistadas: string[]
  praticasComAmigo: number
  bausAbertos: number
  missoesConcluidasTotal: number
  zonasGanhas: number
}

type Action =
  | {
      type: 'COMPLETAR_LICAO'
      payload: {
        lesson: Lesson
        acertos: number
        erros: number
        tipo: 'licao' | 'revisao' | 'desafio'
        /** Resultado real da sessão (recibo): o redutor não recalcula. */
        perfeita: boolean
        xpReal: number
        /** Revisão: exercícios ACERTADOS nesta sessão (por ID, resolvem pendência). */
        exerciciosResolvidos?: string[]
        /** Revisão: exercícios ERRADOS de novo (por ID, permanecem na fila). */
        exerciciosErrados?: string[]
      }
    }
  | { type: 'PERDER_ENERGIA' }
  | { type: 'GANHAR_ENERGIA'; payload: number }
  | { type: 'GASTAR_GEMS'; payload: number }
  | { type: 'GANHAR_GEMS'; payload: number }
  | { type: 'COMPRAR'; payload: string }
  | { type: 'RESGATAR_MISSAO'; payload: { id: string; diaria: boolean } }
  | { type: 'RESGATAR_AMIGO' }
  | { type: 'CONCLUIR_HISTORIA'; payload: { id: string; acertos: number } }
  | {
      type: 'PRATICAR_PALAVRAS'
      payload: {
        id: string
        acertos: number
        erros: number
        /** Termos que o usuário ACERTOU de verdade (entram em palavrasDominadas). */
        acertados: string[]
      }
    }
  | { type: 'REPARAR_OFENSIVA' }
  | { type: 'RECARGA_ENERGIA' }
  | { type: 'DEFINIR_META'; payload: number }
  | { type: 'DEFINIR_NOME'; payload: string }
  | { type: 'ALTERAR_SOM'; payload: boolean }
  | { type: 'ALTERAR_PLANO'; payload: Plan }
  | { type: 'FECHAR_ANUNCIO' }
  | { type: 'DEFINIR_VOZ'; payload: string | null }
  | { type: 'DEFINIR_PALETA'; payload: 'neutra' | 'feminina' | 'masculino' }
  | { type: 'DEFINIR_ESCOLHA_NIVEL'; payload: 'zero' | 'teste' }
  | {
      type: 'CONCLUIR_NIVELAMENTO'
      payload: {
        resultado: {
          banda: number
          cefr: string
          acertos: number
          total: number
          data: string
        }
        precisao: { tipo: string; correto: boolean }[]
      }
    }
  | { type: 'ACEITAR_NIVELAMENTO' }
  | { type: 'RECUSAR_NIVELAMENTO' }
  | {
      type: 'REGISTRAR_PRECISAO'
      payload: { tipo: string; correto: boolean }[]
    }
  | { type: 'CRIAR_TRILHA_CUSTOM'; payload: TrilhaCustom }
  | { type: 'APAGAR_TRILHA_CUSTOM'; payload: string }
  | { type: 'REGISTRAR_CONQUISTA'; payload: string }
  | { type: 'CONTAR_PRATICA_AMIGO' }
  | { type: 'ABRIR_BAU' }
  | { type: 'SUBIU_DE_ZONA' }
  | { type: 'IMPORTAR_ESTADO'; payload: AppState }
  | { type: 'TICK' }
  | { type: 'RESET' }

export const VERSAO_ESTADO = 2

const NOMES_LIGA = [
  'Marina S.',
  'João P.',
  'Beatriz L.',
  'Rafael A.',
  'Helena C.',
  'Diego M.',
  'Clara N.',
  'Otávio R.',
  'Lívia B.',
]

const RITMOS = [1.45, 1.22, 1.08, 0.96, 0.85, 0.74, 0.62, 0.5, 0.38]

const criarLiga = (euXP: number): LeagueMember[] => {
  const base = Math.max(60, Math.round(euXP * 0.55))
  return [
    ...NOMES_LIGA.map((nome, i) => ({
      id: `p-${i}`,
      nome,
      xp: Math.round(base * RITMOS[i]),
      inicial: nome.charAt(0),
      base: Math.round(base * RITMOS[i]),
      ritmo: RITMOS[i],
    })),
    { id: 'eu', nome: 'Você', xp: euXP, inicial: 'V', eu: true },
  ].sort((a, b) => b.xp - a.xp)
}

const estadoInicial = (): AppState => {
  const hoje = dayKey()
  const semana = weekStart()
  return {
    versao: VERSAO_ESTADO,
    perfil: { nome: 'Você', desde: hoje, avatar: 'V' },
    plano: 'super',
    som: true,
    xp: 0,
    gems: 120,
    energia: ENERGY_MAX,
    energiaUltimaRecarga: Date.now(),
    errosNaLicao: 0,
    ofensiva: 0,
    melhorOfensiva: 0,
    ultimoDiaDeEstudo: null,
    congelamentos: 1,
    diasComCongelamento: [],
    metaDiaria: 20,
    diarias: { ref: hoje, progresso: {}, resgatadas: [] },
    semanais: { ref: semana, progresso: {}, resgatadas: [] },
    pontosMes: 0,
    mesRef: monthKey(),
    missaoAmigo: { ref: semana, xpEu: 0, xpAmigo: 0, resgatada: false },
    licoesConcluidas: [],
    licoesPerfeitas: 0,
    desafiosConcluidos: [],
    revisaoPendente: {},
    revisoesFeitas: 0,
    palavrasDominadas: [],
    historico: [],
    liga: criarLiga(0),
    ligaSemana: semana,
    impulsoAte: null,
    licoesDesdeAnuncio: 0,
    amigos: [
      { id: 'f-1', nome: 'Marina S.', inicial: 'M', ofensiva: 24, dias: 12 },
      { id: 'f-2', nome: 'João P.', inicial: 'J', ofensiva: 41, dias: 5 },
      { id: 'f-3', nome: 'Beatriz L.', inicial: 'B', ofensiva: 8, dias: 3 },
    ],
    horasDeEstudo: 0,
    vozUri: VOZ_LUIZ_AVATAR_LAB_URI,
    trilhasCustom: [],
    conquistadas: [],
    praticasComAmigo: 0,
    bausAbertos: 0,
    missoesConcluidasTotal: 0,
    zonasGanhas: 0,
    paleta: undefined,
    nivelamento: {
      escolha: null,
      resultado: null,
      aceito: null,
      precisao: {},
    },
  }
}

/* Soma acertos e total por tipo de exercício (base da precisão por habilidade). */
const acumularPrecisao = (
  atual: Record<string, { acertos: number; total: number }>,
  respostas: { tipo: string; correto: boolean }[],
): Record<string, { acertos: number; total: number }> => {
  const proximo = { ...atual }
  for (const r of respostas) {
    const d = proximo[r.tipo] ?? { acertos: 0, total: 0 }
    proximo[r.tipo] = {
      acertos: d.acertos + (r.correto ? 1 : 0),
      total: d.total + 1,
    }
  }
  return proximo
}

const STORAGE_KEY = 'duolingo-smart-estado-v1'
const BACKUP_KEY = 'duolingo-smart-backup'

export const carregarEstado = (): AppState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return estadoInicial()
    const salvo = JSON.parse(raw) as Partial<AppState>
    return {
      ...estadoInicial(),
      ...salvo,
      vozUri: salvo.vozUri || VOZ_LUIZ_AVATAR_LAB_URI,
      versao: VERSAO_ESTADO,
    }
  } catch {
    return estadoInicial()
  }
}

const salvarEstado = (estado: AppState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(estado))
    const ultimo = localStorage.getItem(BACKUP_KEY)
    if (!ultimo || JSON.parse(ultimo).dia !== dayKey()) {
      localStorage.setItem(
        BACKUP_KEY,
        JSON.stringify({ dia: dayKey(), estado }),
      )
    }
  } catch {
    /* armazenamento cheio ou bloqueado: o app segue em memória */
  }
}

export const exportarEstado = (estado: AppState): string =>
  JSON.stringify(estado, null, 2)

export const lerBackup = (): AppState | null => {
  try {
    const raw = localStorage.getItem(BACKUP_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed?.estado
      ? {
          ...estadoInicial(),
          ...parsed.estado,
          vozUri: parsed.estado.vozUri || VOZ_LUIZ_AVATAR_LAB_URI,
        }
      : null
  } catch {
    return null
  }
}

const somarProgresso = (
  atual: QuestProgress,
  ref: string,
  kind: QuestKind,
  delta: number,
): QuestProgress => {
  const base =
    atual.ref === ref ? atual : { ref, progresso: {}, resgatadas: [] }
  return {
    ...base,
    progresso: {
      ...base.progresso,
      [kind]: (base.progresso[kind] ?? 0) + delta,
    },
  }
}

const progredirMissoes = (
  estado: AppState,
  kinds: Partial<Record<QuestKind, number>>,
): Pick<AppState, 'diarias' | 'semanais'> => {
  const hoje = dayKey()
  const semana = weekStart()
  let diarias =
    estado.diarias.ref === hoje
      ? estado.diarias
      : { ref: hoje, progresso: {}, resgatadas: [] }
  let semanais =
    estado.semanais.ref === semana
      ? estado.semanais
      : { ref: semana, progresso: {}, resgatadas: [] }

  for (const [kind, valor] of Object.entries(kinds) as [QuestKind, number][]) {
    if (!valor) continue
    if (dailyQuests.some((q) => q.kind === kind)) {
      diarias = somarProgresso(diarias, hoje, kind, valor)
    }
    if (weeklyQuests.some((q) => q.kind === kind)) {
      semanais = somarProgresso(semanais, semana, kind, valor)
    }
  }
  return { diarias, semanais }
}

export const questProgresso = (
  quest: QuestDef,
  progresso: Record<string, number>,
) => Math.min(quest.alvo, progresso[quest.kind] ?? 0)

export const questConcluida = (
  quest: QuestDef,
  progresso: Record<string, number>,
) => questProgresso(quest, progresso) >= quest.alvo

export const missoesDiariasFeitas = (estado: AppState): number =>
  dailyQuests.filter((q) => questConcluida(q, estado.diarias.progresso)).length

const metricaValor = (estado: AppState, metrica: string): number => {
  switch (metrica) {
    case 'xp':
      return estado.xp
    case 'streak':
      return estado.ofensiva
    case 'perfeitas':
      return estado.licoesPerfeitas
    case 'legendary':
      return estado.desafiosConcluidos.length
    case 'palavras':
      return estado.palavrasDominadas.length
    case 'licoes':
      return estado.licoesConcluidas.length
    case 'revisao':
      return estado.revisoesFeitas
    case 'amigos':
      return estado.amigos.length
    default:
      return 0
  }
}

export const nivelConquista = (estado: AppState, id: string) => {
  const def = achievements.find((a) => a.id === id)
  if (!def) return { nivel: 0, max: 0, valor: 0 }
  const valor = metricaValor(estado, def.metrica)
  const nivel = def.niveis.filter((n) => valor >= n).length
  return { nivel, max: def.niveis.length, valor }
}

const registrarHistorico = (
  estado: AppState,
  entry: HistoryEntry,
): HistoryEntry[] => [entry, ...estado.historico].slice(0, 150)

const atualizarOfensiva = (estado: AppState): AppState => {
  const hoje = dayKey()
  if (estado.ultimoDiaDeEstudo === hoje) return estado
  const ontem = addDays(hoje, -1)
  if (estado.ultimoDiaDeEstudo === ontem) {
    return {
      ...estado,
      ofensiva: estado.ofensiva + 1,
      melhorOfensiva: Math.max(estado.melhorOfensiva, estado.ofensiva + 1),
      ultimoDiaDeEstudo: hoje,
    }
  }
  if (estado.ultimoDiaDeEstudo === null) {
    return {
      ...estado,
      ofensiva: 1,
      melhorOfensiva: Math.max(1, estado.melhorOfensiva),
      ultimoDiaDeEstudo: hoje,
    }
  }
  const buraco = daysBetween(estado.ultimoDiaDeEstudo, hoje)
  if (buraco === 2 && estado.congelamentos > 0) {
    return {
      ...estado,
      congelamentos: estado.congelamentos - 1,
      diasComCongelamento: [...estado.diasComCongelamento, ontem],
      ofensiva: estado.ofensiva + 1,
      melhorOfensiva: Math.max(estado.melhorOfensiva, estado.ofensiva + 1),
      ultimoDiaDeEstudo: hoje,
    }
  }
  return {
    ...estado,
    ofensiva: 1,
    melhorOfensiva: Math.max(estado.melhorOfensiva, 1),
    ultimoDiaDeEstudo: hoje,
  }
}

const recarregarEnergia = (estado: AppState): AppState => {
  if (estado.plano === 'super') return { ...estado, energia: ENERGY_MAX }
  if (estado.energia >= ENERGY_MAX) return estado
  const passouMin = (Date.now() - estado.energiaUltimaRecarga) / 60000
  const ganhos = Math.floor(passouMin / ENERGY_REFILL_MIN)
  if (ganhos <= 0) return estado
  const energia = Math.min(ENERGY_MAX, estado.energia + ganhos)
  return {
    ...estado,
    energia,
    energiaUltimaRecarga:
      energia >= ENERGY_MAX
        ? Date.now()
        : estado.energiaUltimaRecarga + ganhos * ENERGY_REFILL_MIN * 60000,
  }
}

const minutosParaProximaEnergia = (estado: AppState): number => {
  if (estado.plano === 'super' || estado.energia >= ENERGY_MAX) return 0
  const passouMin = (Date.now() - estado.energiaUltimaRecarga) / 60000
  return Math.ceil(ENERGY_REFILL_MIN - (passouMin % ENERGY_REFILL_MIN))
}

export const energiaInfo = (estado: AppState) => ({
  proximaEmMin: minutosParaProximaEnergia(estado),
  cheia: estado.energia >= ENERGY_MAX,
  ilimitada: estado.plano === 'super',
})

const fracaoDaSemana = (): number => {
  const agora = new Date()
  const dow = (agora.getDay() + 6) % 7
  const minutos = dow * 24 * 60 + agora.getHours() * 60 + agora.getMinutes()
  return Math.min(1, minutos / (7 * 24 * 60))
}

const atualizarLiga = (estado: AppState): LeagueMember[] => {
  const fracao = fracaoDaSemana()
  return estado.liga
    .map((m) => {
      if (m.eu) return { ...m, xp: estado.xp }
      const base = m.base ?? Math.round(m.xp * 0.35)
      const alvo = Math.round(base * 2.4)
      return {
        ...m,
        xp: Math.min(alvo, Math.round(base + (alvo - base) * fracao)),
      }
    })
    .sort((a, b) => b.xp - a.xp)
}

const reduzir = (estado: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'COMPLETAR_LICAO': {
      const { lesson, acertos, erros, tipo, perfeita, xpReal } = action.payload
      /* O XP vem da UI (recibo congelado, calculado UMA vez em Licao.tsx);
         a store não re-conta bônus nem aplica o impulso de novo. */
      const xpGanho = Math.max(0, Math.round(xpReal))

      /* Revisão NÃO é lição concluída: é treino dos erros reais por ID.
         A pendência daquele exercício só é resolvida por acerto independente
         na revisão; erro mantém o item na fila. */
      const registrarConclusao = tipo !== 'revisao'
      const ehRevisao = tipo === 'revisao'

      let proximo: AppState = {
        ...estado,
        xp: estado.xp + xpGanho,
        gems: estado.gems + (perfeita ? 5 : 2),
        licoesConcluidas: registrarConclusao
          ? [...estado.licoesConcluidas, lesson.id]
          : estado.licoesConcluidas,
        licoesPerfeitas: perfeita
          ? estado.licoesPerfeitas + 1
          : estado.licoesPerfeitas,
        desafiosConcluidos:
          tipo === 'desafio' && !estado.desafiosConcluidos.includes(lesson.id)
            ? [...estado.desafiosConcluidos, lesson.id]
            : estado.desafiosConcluidos,
        revisaoPendente: { ...estado.revisaoPendente },
        revisoesFeitas:
          tipo === 'revisao'
            ? estado.revisoesFeitas + acertos
            : estado.revisoesFeitas,
        horasDeEstudo:
          estado.horasDeEstudo +
          Math.max(1, Math.round(lesson.exercises.length * 0.7)),
        licoesDesdeAnuncio:
          estado.plano === 'free'
            ? estado.licoesDesdeAnuncio + 1
            : estado.licoesDesdeAnuncio,
      }

      if (ehRevisao) {
        /* Revisão dos erros reais por ID: a sessão não sabe aqui quem o usuário
           acertou — a tela envia `exerciciosResolvidos` (os que ela ACERTOU
           nesta sessão) e `exerciciosErrados` (os que ela ERROU de novo).
           Acerto independente resolve a pendência; erro mantém o item. */
        const resolvidos = new Set(action.payload.exerciciosResolvidos ?? [])
        const errados = new Set(action.payload.exerciciosErrados ?? [])
        const pendente = { ...proximo.revisaoPendente }
        for (const id of resolvidos) {
          if (!(id in pendente)) continue
          const restante = Math.max(0, (pendente[id] ?? 0) - 1)
          if (restante === 0) delete pendente[id]
          else pendente[id] = restante
        }
        for (const id of errados) {
          // Erro repetido mantém o item na fila (reforço, não punição extra).
          if (id in pendente) pendente[id] = Math.max(1, pendente[id] ?? 1)
        }
        proximo = { ...proximo, revisaoPendente: pendente }
      } else if (!perfeita && lesson.exercises.length > 0) {
        const quantos = Math.min(erros, lesson.exercises.length)
        for (let i = 0; i < quantos; i++) {
          const ex = lesson.exercises[i % lesson.exercises.length]
          proximo.revisaoPendente[ex.id] = Math.min(
            3,
            (proximo.revisaoPendente[ex.id] ?? 0) + 1,
          )
        }
      }

      proximo = atualizarOfensiva(proximo)
      proximo = {
        ...proximo,
        ...progredirMissoes(proximo, {
          xp: xpGanho,
          licoes: 1,
          perfeitas: perfeita ? 1 : 0,
          exercicios: acertos + erros,
          acertos,
          revisao: tipo === 'revisao' ? acertos : 0,
        }),
      }

      const semana = weekStart()
      const amigo =
        proximo.missaoAmigo.ref === semana
          ? proximo.missaoAmigo
          : { ref: semana, xpEu: 0, xpAmigo: 0, resgatada: false }
      proximo = {
        ...proximo,
        missaoAmigo: {
          ...amigo,
          xpEu: amigo.xpEu + xpGanho,
          xpAmigo: amigo.xpAmigo + Math.round(xpGanho * 0.6),
        },
      }

      const mes = monthKey()
      if (proximo.mesRef !== mes) {
        proximo = { ...proximo, mesRef: mes, pontosMes: 0 }
      }

      proximo = {
        ...proximo,
        historico: registrarHistorico(proximo, {
          dia: dayKey(),
          tipo,
          titulo: lesson.titulo,
          xp: xpGanho,
          acertos,
          erros,
          perfeita,
        }),
      }

      if (proximo.ligaSemana !== semana) {
        proximo = {
          ...proximo,
          liga: criarLiga(proximo.xp),
          ligaSemana: semana,
        }
      }
      return { ...proximo, liga: atualizarLiga(proximo) }
    }

    case 'PERDER_ENERGIA':
      if (estado.plano === 'super') return estado
      return { ...estado, energia: Math.max(0, estado.energia - 1) }

    case 'GANHAR_ENERGIA':
      return {
        ...estado,
        energia: Math.min(ENERGY_MAX, estado.energia + action.payload),
      }

    case 'GASTAR_GEMS':
      return estado.gems < action.payload
        ? estado
        : { ...estado, gems: estado.gems - action.payload }

    case 'GANHAR_GEMS':
      return { ...estado, gems: estado.gems + action.payload }

    case 'COMPRAR': {
      const item = shopItems.find((i) => i.id === action.payload)
      if (!item || estado.gems < item.preco) return estado
      let proximo: AppState = { ...estado, gems: estado.gems - item.preco }
      switch (item.id) {
        case 'recarga':
          proximo = {
            ...proximo,
            energia: ENERGY_MAX,
            energiaUltimaRecarga: Date.now(),
          }
          break
        case 'congelamento':
          proximo = {
            ...proximo,
            congelamentos: Math.min(
              STREAK_FREEZE_MAX,
              proximo.congelamentos + 1,
            ),
          }
          break
        case 'reparo':
          proximo = {
            ...proximo,
            ofensiva: Math.max(proximo.ofensiva, proximo.melhorOfensiva),
            ultimoDiaDeEstudo: dayKey(),
          }
          break
        case 'impulso':
          proximo = { ...proximo, impulsoAte: Date.now() + 15 * 60000 }
          break
        case 'coruja':
          proximo = { ...proximo, impulsoAte: Date.now() + 30 * 60000 }
          break
        case 'meta':
          proximo = { ...proximo, metaDiaria: 50 }
          break
      }
      return {
        ...proximo,
        historico: registrarHistorico(proximo, {
          dia: dayKey(),
          tipo: 'loja',
          titulo: item.titulo,
          xp: 0,
          acertos: 0,
          erros: 0,
          perfeita: false,
        }),
      }
    }

    case 'RESGATAR_MISSAO': {
      const { id, diaria } = action.payload
      const lista = diaria ? dailyQuests : weeklyQuests
      const alvo = lista.find((q) => q.id === id)
      if (!alvo) return estado
      const bloco = diaria ? estado.diarias : estado.semanais
      const ref = diaria ? dayKey() : weekStart()
      if (bloco.ref !== ref) return estado
      if (!questConcluida(alvo, bloco.progresso)) return estado
      if (bloco.resgatadas.includes(id)) return estado

      return {
        ...estado,
        gems: estado.gems + alvo.recompensa.gems,
        missoesConcluidasTotal: estado.missoesConcluidasTotal + 1,
        xp: estado.xp + (alvo.recompensa.xp ?? 0),
        pontosMes: Math.min(
          monthlyChallenge.alvo,
          estado.pontosMes + (diaria ? 1 : 5),
        ),
        diarias: diaria
          ? {
              ...estado.diarias,
              resgatadas: [...estado.diarias.resgatadas, id],
            }
          : estado.diarias,
        semanais: diaria
          ? estado.semanais
          : {
              ...estado.semanais,
              resgatadas: [...estado.semanais.resgatadas, id],
            },
      }
    }

    case 'RESGATAR_AMIGO': {
      const semana = weekStart()
      if (estado.missaoAmigo.ref !== semana || estado.missaoAmigo.resgatada)
        return estado
      if (
        estado.missaoAmigo.xpEu + estado.missaoAmigo.xpAmigo <
        friendQuest.alvo
      )
        return estado
      return {
        ...estado,
        gems: estado.gems + friendQuest.recompensa.gems,
        xp: estado.xp + friendQuest.recompensa.xp,
        impulsoAte:
          Date.now() + friendQuest.recompensa.minutosDeImpulso * 60000,
        pontosMes: Math.min(monthlyChallenge.alvo, estado.pontosMes + 5),
        missaoAmigo: { ...estado.missaoAmigo, resgatada: true },
      }
    }

    case 'CONCLUIR_HISTORIA': {
      const { acertos } = action.payload
      const xp = acertos > 0 ? 15 : 0
      const gems = acertos > 0 ? 5 : 0
      const proximo = {
        ...estado,
        xp: estado.xp + xp,
        gems: estado.gems + gems,
        ...progredirMissoes(estado, {
          xp,
          exercicios: 1,
          acertos,
        }),
      }
      return {
        ...proximo,
        historico: registrarHistorico(estado, {
          dia: dayKey(),
          tipo: 'historia',
          titulo: action.payload.id,
          xp,
          acertos,
          erros: acertos > 0 ? 0 : 1,
          perfeita: acertos > 0,
        }),
      }
    }

    case 'PRATICAR_PALAVRAS': {
      /* A tela envia os termos que o usuário ACERTOU de verdade (recibo);
         a store não deduz domínio pela posição (nada de slice(0, acertos)). */
      const dominadas = new Set(estado.palavrasDominadas)
      const pack = wordPacks.find((w) => w.id === action.payload.id)
      const { acertos, erros, acertados } = action.payload
      for (const termo of acertados) dominadas.add(termo)
      const xpGanho = acertos * 2
      const proximo = {
        ...estado,
        palavrasDominadas: [...dominadas],
        xp: estado.xp + xpGanho,
        ...progredirMissoes(estado, {
          exercicios: acertos + erros,
          xp: xpGanho,
          acertos,
        }),
      }
      return {
        ...proximo,
        historico: registrarHistorico(estado, {
          dia: dayKey(),
          tipo: 'palavras',
          titulo: pack?.titulo ?? 'Palavras',
          xp: xpGanho,
          acertos,
          erros,
          perfeita: false,
        }),
      }
    }

    case 'REPARAR_OFENSIVA':
      return {
        ...estado,
        ofensiva: Math.max(estado.ofensiva, estado.melhorOfensiva),
        ultimoDiaDeEstudo: dayKey(),
      }

    case 'RECARGA_ENERGIA':
      return {
        ...estado,
        energia: ENERGY_MAX,
        energiaUltimaRecarga: Date.now(),
      }

    case 'DEFINIR_META':
      return { ...estado, metaDiaria: action.payload }

    case 'DEFINIR_NOME': {
      const nome = action.payload.trim().slice(0, 40) || 'Você'
      return {
        ...estado,
        perfil: {
          ...estado.perfil,
          nome,
          avatar: nome.charAt(0).toUpperCase(),
        },
      }
    }

    case 'ALTERAR_SOM':
      return { ...estado, som: action.payload }

    case 'ALTERAR_PLANO':
      return {
        ...estado,
        plano: action.payload,
        energia: action.payload === 'super' ? ENERGY_MAX : estado.energia,
        licoesDesdeAnuncio: 0,
      }

    case 'FECHAR_ANUNCIO':
      return { ...estado, licoesDesdeAnuncio: 0 }

    case 'DEFINIR_VOZ':
      return { ...estado, vozUri: action.payload }

    case 'DEFINIR_PALETA':
      return { ...estado, paleta: action.payload }

    case 'CRIAR_TRILHA_CUSTOM':
      /* Sem descarte silencioso da 21ª: a gestão (remover com confirmação)
         é feita na tela; aqui a trilha nova sempre entra. */
      return {
        ...estado,
        trilhasCustom: [action.payload, ...estado.trilhasCustom],
      }

    case 'APAGAR_TRILHA_CUSTOM':
      return {
        ...estado,
        trilhasCustom: estado.trilhasCustom.filter(
          (t) => t.id !== action.payload,
        ),
      }

    case 'REGISTRAR_CONQUISTA': {
      const id = action.payload
      if (estado.conquistadas.includes(id)) return estado
      const def = CONQUISTAS.find((c) => c.id === id)
      return {
        ...estado,
        conquistadas: [...estado.conquistadas, id],
        xp: estado.xp + (def?.recompensa.xp ?? 0),
        gems: estado.gems + (def?.recompensa.diamantes ?? 0),
      }
    }

    case 'CONTAR_PRATICA_AMIGO':
      return { ...estado, praticasComAmigo: estado.praticasComAmigo + 1 }

    case 'ABRIR_BAU':
      return {
        ...estado,
        bausAbertos: estado.bausAbertos + 1,
        gems: estado.gems + 15,
      }

    case 'SUBIU_DE_ZONA':
      return { ...estado, zonasGanhas: estado.zonasGanhas + 1 }

    case 'DEFINIR_ESCOLHA_NIVEL':
      return {
        ...estado,
        nivelamento: { ...estado.nivelamento, escolha: action.payload },
      }

    case 'CONCLUIR_NIVELAMENTO':
      return {
        ...estado,
        nivelamento: {
          ...estado.nivelamento,
          escolha: 'teste',
          resultado: action.payload.resultado,
          aceito: null,
          precisao: acumularPrecisao(
            estado.nivelamento.precisao,
            action.payload.precisao,
          ),
        },
      }

    case 'ACEITAR_NIVELAMENTO':
      /* Aceitar o nível NÃO marca aulas como concluídas nem dá XP/domínio
         por conteúdo pulado: só registra o ponto de partida aceito. */
      return {
        ...estado,
        nivelamento: { ...estado.nivelamento, aceito: true },
      }

    case 'RECUSAR_NIVELAMENTO':
      return {
        ...estado,
        nivelamento: { ...estado.nivelamento, aceito: false },
      }

    case 'REGISTRAR_PRECISAO':
      return {
        ...estado,
        nivelamento: {
          ...estado.nivelamento,
          precisao: acumularPrecisao(
            estado.nivelamento.precisao,
            action.payload,
          ),
        },
      }

    case 'IMPORTAR_ESTADO':
      return {
        ...estadoInicial(),
        ...action.payload,
        // Registros antigos não têm o bloco inteiro: completa com os padrões.
        nivelamento: {
          ...estadoInicial().nivelamento,
          ...(action.payload.nivelamento ?? {}),
        },
        vozUri: action.payload.vozUri || VOZ_LUIZ_AVATAR_LAB_URI,
        versao: VERSAO_ESTADO,
      }

    case 'TICK':
      return { ...recarregarEnergia(estado), liga: atualizarLiga(estado) }

    case 'RESET':
      return estadoInicial()

    default:
      return estado
  }
}

const Ctx = React.createContext<
  { state: AppState; dispatch: React.Dispatch<Action> } | undefined
>(undefined)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = React.useReducer(reduzir, undefined, carregarEstado)

  React.useEffect(() => {
    const t = setInterval(() => dispatch({ type: 'TICK' }), 30000)
    return () => clearInterval(t)
  }, [])

  React.useEffect(() => {
    salvarEstado(state)
  }, [state])

  /* Desbloqueio automático de conquistas: compara as condições com as já
     registradas e credencia XP/gemas via REGISTRAR_CONQUISTA. */
  React.useEffect(() => {
    const ganhas = conquistadasDe(state)
    for (const id of ganhas) {
      if (!state.conquistadas.includes(id)) {
        dispatch({ type: 'REGISTRAR_CONQUISTA', payload: id })
      }
    }
  }, [state])

  /* A voz escolhida em Ajustes vale para todo o app (voz.ts guarda o valor). */
  React.useEffect(() => {
    definirVozPreferida(state.vozUri)
  }, [state.vozUri])

  const valor = React.useMemo(() => ({ state, dispatch }), [state])
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

export default function useAppStore() {
  const ctx = React.useContext(Ctx)
  if (!ctx) throw new Error('useAppStore precisa estar dentro de AppProvider')
  return ctx
}

/* Derivados usados por várias telas. */
export const xpDoDia = (estado: AppState): number =>
  estado.historico
    .filter((h) => h.dia === dayKey())
    .reduce((s, h) => s + h.xp, 0)

export const licoesDaSemana = (estado: AppState): number =>
  estado.historico.filter((h) => h.dia >= weekStart()).length

export const unidadePorLicao = (lessonId: string) =>
  units.find((u) => u.lessons.some((l) => l.id === lessonId))

export const proximaLicao = (
  estado: AppState,
): { lesson: Lesson; unidade: (typeof units)[number] } | null => {
  for (const unidade of units) {
    for (const lesson of unidade.lessons) {
      if (!estado.licoesConcluidas.includes(lesson.id))
        return { lesson, unidade }
    }
  }
  return null
}

export const limiteErros = (estado: AppState): number | null =>
  plans[estado.plano].errosPorLicao

export const exerciciosParaRevisao = (): Exercise[] =>
  units.flatMap((u) => u.lessons.flatMap((l) => l.exercises))

export const resumoMensal = (estado: AppState) => {
  const mes = monthKey()
  const doMes = estado.historico.filter((h) => h.dia.startsWith(mes))
  return {
    xp: doMes.reduce((s, h) => s + h.xp, 0),
    licoes: doMes.filter(
      (h) => h.tipo === 'licao' || h.tipo === 'revisao' || h.tipo === 'desafio',
    ).length,
    dias: new Set(doMes.map((h) => h.dia)).size,
    perfeitas: doMes.filter((h) => h.perfeita).length,
  }
}

export const erroNaFila = (estado: AppState): number =>
  Object.values(estado.revisaoPendente).reduce((s, n) => s + n, 0)

export const missaoAmigoInfo = (estado: AppState) => {
  const semana = weekStart()
  const atual =
    estado.missaoAmigo.ref === semana
      ? estado.missaoAmigo
      : { ref: semana, xpEu: 0, xpAmigo: 0, resgatada: false }
  const total = atual.xpEu + atual.xpAmigo
  return {
    ...atual,
    total,
    alvo: friendQuest.alvo,
    completa: total >= friendQuest.alvo,
    fracao: Math.min(1, total / friendQuest.alvo),
  }
}

/* ---- ponte com o backend ---- */

/** Lê o estado salvo neste navegador sem passar pelo React. */
export const lerEstadoLocal = (): AppState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return estadoInicial()
    return {
      ...estadoInicial(),
      ...(JSON.parse(raw) as Partial<AppState>),
      versao: VERSAO_ESTADO,
    }
  } catch {
    return estadoInicial()
  }
}

/** O que vai para a coluna `estado` no servidor. */
export const estadoParaServidor = (estado: AppState): AppState => ({
  ...estado,
  versao: VERSAO_ESTADO,
})

/** Marca de onde veio a última cópia aplicada, para a interface avisar. */
export const marcarOrigem = (origem: 'local' | 'servidor') => {
  try {
    localStorage.setItem('duolingo-smart-origem', origem)
  } catch {
    /* sem armazenamento: o aviso é só cosmético */
  }
}

export const lerOrigem = (): 'local' | 'servidor' | null => {
  try {
    const valor = localStorage.getItem('duolingo-smart-origem')
    return valor === 'local' || valor === 'servidor' ? valor : null
  } catch {
    return null
  }
}
