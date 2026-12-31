/* Estado do jogo: um único redutor, persistido em localStorage.
   Toda regra de negócio do app (energia, ofensiva, missões, conquistas, loja,
   liga, revisão de erros) passa por aqui — a UI só lê e despacha. */

import * as React from 'react'
import {
  ENERGY_MAX,
  ENERGY_REFILL_MIN,
  STREAK_FREEZE_MAX,
  XP_LEGENDARY_BONUS,
  XP_PER_LESSON_BONUS_PERFECT,
  achievements,
  dailyQuests,
  plans,
  shopItems,
  weeklyQuests,
  type QuestDef,
  type QuestKind,
} from '@/data/mechanics'
import { units, wordPacks, type Exercise, type Lesson } from '@/data/curriculum'
import { addDays, dayKey, daysBetween, monthKey, weekStart } from '@/lib/dates'

export type Plan = 'free' | 'super'

export interface LeagueMember {
  id: string
  nome: string
  xp: number
  inicial: string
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
  /** dia ou semana de referência */
  ref: string
  progresso: Record<string, number>
  resgatadas: string[]
}

export interface AppState {
  perfil: { nome: string; desde: string; avatar: string }
  plano: Plan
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
  amigos: {
    id: string
    nome: string
    inicial: string
    ofensiva: number
    dias: number
  }[]
  horasDeEstudo: number
}

type Action =
  | {
      type: 'COMPLETAR_LICAO'
      payload: {
        lesson: Lesson
        acertos: number
        erros: number
        tipo: 'licao' | 'revisao' | 'desafio'
      }
    }
  | { type: 'PERDER_ENERGIA' }
  | { type: 'GANHAR_ENERGIA'; payload: number }
  | { type: 'GASTAR_GEMS'; payload: number }
  | { type: 'GANHAR_GEMS'; payload: number }
  | { type: 'COMPRAR'; payload: string }
  | { type: 'RESGATAR_MISSAO'; payload: { id: string; diaria: boolean } }
  | { type: 'CONCLUIR_HISTORIA'; payload: { id: string } }
  | { type: 'PRATICAR_PALAVRAS'; payload: { id: string; acertos: number } }
  | { type: 'REPARAR_OFENSIVA' }
  | { type: 'RECARGA_ENERGIA' }
  | { type: 'DEFINIR_META'; payload: number }
  | { type: 'ALTERAR_PLANO'; payload: Plan }
  | { type: 'TICK' }
  | { type: 'RESET' }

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

const criarLiga = (euXP: number): LeagueMember[] => {
  const base = Math.max(80, Math.round(euXP * 0.7))
  const pontos = [1.55, 1.32, 1.14, 1.02, 0.9, 0.78, 0.64, 0.5, 0.36].map((f) =>
    Math.round(base * f + ((f * 37) % 23)),
  )
  return [
    ...NOMES_LIGA.map((nome, i) => ({
      id: `p-${i}`,
      nome,
      xp: pontos[i],
      inicial: nome.charAt(0),
    })),
    { id: 'eu', nome: 'Você', xp: euXP, inicial: 'V', eu: true },
  ].sort((a, b) => b.xp - a.xp)
}

const estadoInicial = (): AppState => {
  const hoje = dayKey()
  const semana = weekStart()
  return {
    perfil: { nome: 'Você', desde: hoje, avatar: 'V' },
    plano: 'super',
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
    amigos: [
      { id: 'f-1', nome: 'Marina S.', inicial: 'M', ofensiva: 24, dias: 12 },
      { id: 'f-2', nome: 'João P.', inicial: 'J', ofensiva: 41, dias: 5 },
      { id: 'f-3', nome: 'Beatriz L.', inicial: 'B', ofensiva: 8, dias: 3 },
    ],
    horasDeEstudo: 0,
  }
}

const STORAGE_KEY = 'tess-aprender-estado-v1'

export const carregarEstado = (): AppState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return estadoInicial()
    const salvo = JSON.parse(raw) as AppState
    return { ...estadoInicial(), ...salvo }
  } catch {
    return estadoInicial()
  }
}

const salvarEstado = (estado: AppState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(estado))
  } catch {
    /* armazenamento cheio ou bloqueado: o app segue em memória */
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
  let diarias = estado.diarias
  let semanais = estado.semanais
  const diariasComReset =
    estado.diarias.ref === hoje
      ? estado.diarias
      : { ref: hoje, progresso: {}, resgatadas: [] }
  const semanaisComReset =
    estado.semanais.ref === semana
      ? estado.semanais
      : { ref: semana, progresso: {}, resgatadas: [] }
  diarias = diariasComReset
  semanais = semanaisComReset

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
): HistoryEntry[] => [entry, ...estado.historico].slice(0, 120)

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
  // Perdeu dias. Congelamento cobre um dia esquecido.
  const buraco = daysBetween(estado.ultimoDiaDeEstudo, hoje)
  const perdeuUmDia = buraco === 2
  if (perdeuUmDia && estado.congelamentos > 0) {
    return {
      ...estado,
      congelamentos: estado.congelamentos - 1,
      diasComCongelamento: [...estado.diasComCongelamento, addDays(hoje, -1)],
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
  if (estado.energia >= ENERGY_MAX) {
    return { ...estado, energiaUltimaRecarga: Date.now() }
  }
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
  const resto = ENERGY_REFILL_MIN - (passouMin % ENERGY_REFILL_MIN)
  return Math.ceil(resto)
}

export const energiaInfo = (estado: AppState) => ({
  proximaEmMin: minutosParaProximaEnergia(estado),
  cheia: estado.energia >= ENERGY_MAX,
  ilimitada: estado.plano === 'super',
})

const reduzir = (estado: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'COMPLETAR_LICAO': {
      const { lesson, acertos, erros, tipo } = action.payload
      const perfeita = erros === 0
      const base = lesson.xp
      const bonusPerfeita = perfeita ? XP_PER_LESSON_BONUS_PERFECT : 0
      const bonusDesafio = tipo === 'desafio' ? XP_LEGENDARY_BONUS : 0
      const impulsoAtivo =
        estado.impulsoAte !== null && estado.impulsoAte > Date.now()
      const xpGanho = Math.round(
        (base + bonusPerfeita + bonusDesafio) * (impulsoAtivo ? 2 : 1),
      )

      let proximo: AppState = {
        ...estado,
        xp: estado.xp + xpGanho,
        gems: estado.gems + (perfeita ? 5 : 2),
        licoesConcluidas: estado.licoesConcluidas.includes(lesson.id)
          ? estado.licoesConcluidas
          : [...estado.licoesConcluidas, lesson.id],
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
      }

      // Erros entram na fila de revisão; acertos na revisão limpam a fila.
      if (tipo === 'revisao') {
        for (const ex of lesson.exercises) {
          const atual = proximo.revisaoPendente[ex.id] ?? 0
          const restante = Math.max(0, atual - 1)
          if (restante === 0) delete proximo.revisaoPendente[ex.id]
          else proximo.revisaoPendente[ex.id] = restante
        }
      } else if (!perfeita) {
        const faltou = Math.min(erros, lesson.exercises.length)
        for (let i = 0; i < faltou; i++) {
          const ex = lesson.exercises[i % lesson.exercises.length]
          proximo.revisaoPendente[ex.id] = Math.min(
            3,
            (proximo.revisaoPendente[ex.id] ?? 0) + 1,
          )
        }
      }

      proximo = atualizarOfensiva(proximo)
      const missoes = progredirMissoes(proximo, {
        xp: xpGanho,
        licoes: 1,
        perfeitas: perfeita ? 1 : 0,
        exercicios: acertos + erros,
        acertos,
        revisao: tipo === 'revisao' ? acertos : 0,
        minutos: 0,
      })
      proximo = { ...proximo, ...missoes }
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
      if (proximo.ligaSemana !== weekStart()) {
        proximo = {
          ...proximo,
          liga: criarLiga(proximo.xp),
          ligaSemana: weekStart(),
        }
      } else {
        proximo = {
          ...proximo,
          liga: proximo.liga
            .map((m) => (m.eu ? { ...m, xp: proximo.xp } : m))
            .sort((a, b) => b.xp - a.xp),
        }
      }
      return proximo
    }

    case 'PERDER_ENERGIA': {
      if (estado.plano === 'super') return estado
      return { ...estado, energia: Math.max(0, estado.energia - 1) }
    }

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
      if (!item) return estado
      if (estado.gems < item.preco) return estado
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
        xp: estado.xp + (alvo.recompensa.xp ?? 0),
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

    case 'CONCLUIR_HISTORIA':
      return {
        ...estado,
        xp: estado.xp + 15,
        gems: estado.gems + 5,
        historico: registrarHistorico(estado, {
          dia: dayKey(),
          tipo: 'historia',
          titulo: action.payload.id,
          xp: 15,
          acertos: 1,
          erros: 0,
          perfeita: true,
        }),
      }

    case 'PRATICAR_PALAVRAS': {
      const dominadas = new Set(estado.palavrasDominadas)
      const pack = wordPacks.find((w) => w.id === action.payload.id)
      const acertos = action.payload.acertos
      if (pack) {
        pack.pares.slice(0, acertos).forEach((p) => dominadas.add(p.termo))
      }
      const xpGanho = acertos * 2
      const missoes = progredirMissoes(
        { ...estado, palavrasDominadas: [...dominadas] },
        { exercicios: acertos, xp: xpGanho, acertos },
      )
      return {
        ...estado,
        palavrasDominadas: [...dominadas],
        xp: estado.xp + xpGanho,
        ...missoes,
        historico: registrarHistorico(estado, {
          dia: dayKey(),
          tipo: 'palavras',
          titulo: pack?.titulo ?? 'Palavras',
          xp: xpGanho,
          acertos,
          erros: 0,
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

    case 'ALTERAR_PLANO':
      return {
        ...estado,
        plano: action.payload,
        energia: action.payload === 'super' ? ENERGY_MAX : estado.energia,
      }

    case 'TICK':
      return recarregarEnergia(estado)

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

  // Recarrega energia enquanto o app está aberto.
  React.useEffect(() => {
    const t = setInterval(() => dispatch({ type: 'TICK' }), 30000)
    return () => clearInterval(t)
  }, [])

  React.useEffect(() => {
    salvarEstado(state)
  }, [state])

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
    .reduce((soma, h) => soma + h.xp, 0)

export const licoesDaSemana = (estado: AppState): number =>
  estado.historico.filter((h) => h.dia >= weekStart()).length

export const totalExercicios = (estado: AppState): number => {
  const feitos = estado.historico.reduce((s, h) => s + h.acertos + h.erros, 0)
  const cobertura = new Set(estado.licoesConcluidas).size
  return feitos + cobertura * 0
}

export const unidadePorLicao = (lessonId: string) => {
  const unidade = units.find((u) => u.lessons.some((l) => l.id === lessonId))
  return unidade
}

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

export const exerciciosParaRevisao = (): Exercise[] => {
  const todos = units.flatMap((u) => u.lessons.flatMap((l) => l.exercises))
  return todos
}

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
