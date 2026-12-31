import { units, type Exercise } from '@/data/curriculum'
import { NIVEIS_CEFR } from '@/data/nivelamento'

/* Lógica pura do teste de nivelamento: escada de dificuldade, crédito
   parcial e cálculo do nível. Não depende do store. */

export const MAX_QUESTOES = 10
export const ERROS_SEGUIDOS_FIM = 7
const MIN_RESPOSTAS_ESTAVEL = 6
const JANELA_ESTAVEL = 4
const LIMIAR_APROVACAO = 0.6

/* Tipos mais fáceis (escolha, imagem) valem menos para subir o nível. */
const PESO_TIPO: Record<string, number> = {
  choice: 0.7,
  image: 0.7,
  listen: 0.9,
  fill: 1,
  build: 1.1,
  order: 1.2,
}

/* Erro em artigo ou determinante pune pouco; erro em palavra de conteúdo pune tudo. */
const ARTIGOS = new Set([
  'a',
  'an',
  'the',
  'o',
  'os',
  'as',
  'um',
  'uma',
  'my',
  'your',
  'his',
  'her',
  'its',
  'our',
  'their',
  'some',
  'any',
  'this',
  'that',
  'these',
  'those',
])

export interface RespostaNivel {
  banda: number
  tipo: string
  correto: boolean
  credito: number
  peso: number
}

export interface EstadoTeste {
  banda: number
  respostas: RespostaNivel[]
  errosSeguidos: number
  usados: string[]
}

export interface ResultadoNivelamento {
  banda: number
  cefr: string
  acertos: number
  total: number
  data: string
}

export const estadoInicialTeste = (): EstadoTeste => ({
  banda: 0,
  respostas: [],
  errosSeguidos: 0,
  usados: [],
})

/** Resposta certa de um exercício, em texto (usada no retorno e na gravidade). */
export const respostaCertaDe = (ex: Exercise): string | undefined => {
  if (ex.type === 'choice' || ex.type === 'image' || ex.type === 'listen') {
    return ex.options.find((o) => o.id === ex.correct)?.label
  }
  if (ex.type === 'fill') return ex.correct
  if (ex.type === 'build') return ex.correct.join(' ')
  if (ex.type === 'order')
    return ex.correct
      .map((id) => ex.items.find((i) => i.id === id)?.label)
      .filter(Boolean)
      .join(' → ')
  return undefined
}

/** 1 = erro de conteúdo (pune tudo); 0.4 = erro de artigo (pune pouco). */
export const gravidadeErro = (correta?: string): number => {
  const palavras = (correta ?? '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
  return palavras.length === 1 && ARTIGOS.has(palavras[0]) ? 0.4 : 1
}

/** Crédito parcial: acerto vale 1; erro de artigo vale 0.6; erro de conteúdo vale 0. */
export const creditoDaResposta = (
  correto: boolean,
  correta?: string,
): number => (correto ? 1 : 1 - gravidadeErro(correta))

/** Escada: acertou sobe um nível, errou desce (limitado aos extremos). */
export const proximaBanda = (banda: number, correto: boolean): number =>
  Math.min(NIVEIS_CEFR.length - 1, Math.max(0, correto ? banda + 1 : banda - 1))

export const registrarResposta = (
  estado: EstadoTeste,
  ex: Exercise,
  correto: boolean,
): EstadoTeste => {
  const resposta: RespostaNivel = {
    banda: estado.banda,
    tipo: ex.type,
    correto,
    credito: creditoDaResposta(correto, respostaCertaDe(ex)),
    peso: PESO_TIPO[ex.type] ?? 1,
  }
  return {
    banda: proximaBanda(estado.banda, correto),
    respostas: [...estado.respostas, resposta],
    errosSeguidos: correto ? 0 : estado.errosSeguidos + 1,
    usados: [...estado.usados, ex.id],
  }
}

/** Sorteia um exercício ainda não usado da unidade da banda (ou da mais próxima). */
export const exercicioDaBanda = (
  banda: number,
  usados: string[],
): Exercise | null => {
  const ordem = NIVEIS_CEFR.map((_, i) => i).sort(
    (a, b) => Math.abs(a - banda) - Math.abs(b - banda),
  )
  for (const b of ordem) {
    const unidade = units.find((u) => u.id === NIVEIS_CEFR[b].unidadeId)
    const pool = (unidade?.lessons ?? [])
      .flatMap((l) => l.exercises)
      .filter((e) => !usados.includes(e.id))
    if (pool.length) return pool[Math.floor(Math.random() * pool.length)]
  }
  return null
}

export const testeTerminou = (estado: EstadoTeste): boolean => {
  const n = estado.respostas.length
  if (n >= MAX_QUESTOES) return true
  if (estado.errosSeguidos >= ERROS_SEGUIDOS_FIM) return true
  if (n >= MIN_RESPOSTAS_ESTAVEL) {
    const bandas = estado.respostas.slice(-JANELA_ESTAVEL).map((r) => r.banda)
    // Estimativa estável: as últimas respostas ficaram no mesmo degrau (±1).
    if (Math.max(...bandas) - Math.min(...bandas) <= 1) return true
  }
  return false
}

/** Nível = banda mais alta em que o crédito ponderado chegou a 60%. */
export const calcularResultado = (
  estado: EstadoTeste,
  agora: Date = new Date(),
): ResultadoNivelamento => {
  const porBanda = new Map<number, { credito: number; peso: number }>()
  for (const r of estado.respostas) {
    const d = porBanda.get(r.banda) ?? { credito: 0, peso: 0 }
    porBanda.set(r.banda, {
      credito: d.credito + r.credito * r.peso,
      peso: d.peso + r.peso,
    })
  }
  let banda = 0
  for (const [b, d] of porBanda) {
    if (d.peso > 0 && d.credito / d.peso >= LIMIAR_APROVACAO && b > banda)
      banda = b
  }
  return {
    banda,
    cefr: NIVEIS_CEFR[banda].cefr,
    acertos: estado.respostas.filter((r) => r.correto).length,
    total: estado.respostas.length,
    data: agora.toISOString(),
  }
}

/** Última banda liberada na trilha (-1 = nenhuma; só vale com o nível aceito). */
export const limiteDeBanda = (nivelamento: {
  resultado: ResultadoNivelamento | null
  aceito: boolean | null
}): number =>
  nivelamento.aceito && nivelamento.resultado ? nivelamento.resultado.banda : -1

export const unidadeLiberada = (unidadeId: string, limite: number): boolean => {
  const banda = NIVEIS_CEFR.findIndex((n) => n.unidadeId === unidadeId)
  return banda >= 0 && banda <= limite
}
