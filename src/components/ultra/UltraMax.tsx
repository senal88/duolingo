/* Gerador da trilha customizada "Ultra Max": transforma um trecho de conversa
   colado pelo usuário ou um tema livre em lições de inglês (para falantes de
   português) nos 7 tipos de exercício que o app já tem. Tudo no cliente,
   sem IA externa — decisão do projeto. */

import type { Exercise, Lesson } from '@/data/curriculum'
import { temasProntos, type TemaDef, vocabDeTemaLivre } from '@/data/temas'
import { useAppStore, type TrilhaCustom } from '@/stores/useAppStore'
import { cn } from '@/lib/utils'
import { Botao } from '@/components/ui/Botao'
import { Cartao, Dialogo, Etiqueta } from '@/components/ui/Primitivos'
import * as React from 'react'
import { useNavigate } from 'react-router-dom'

/* ---------- extração de conteúdo ---------- */

const STOPWORDS_EN = new Set([
  'the',
  'a',
  'an',
  'and',
  'or',
  'but',
  'if',
  'of',
  'to',
  'in',
  'on',
  'at',
  'for',
  'with',
  'is',
  'are',
  'was',
  'were',
  'be',
  'been',
  'am',
  'do',
  'does',
  'did',
  'have',
  'has',
  'had',
  'i',
  'you',
  'he',
  'she',
  'it',
  'we',
  'they',
  'me',
  'him',
  'her',
  'us',
  'them',
  'my',
  'your',
  'his',
  'its',
  'our',
  'their',
  'this',
  'that',
  'these',
  'those',
  'not',
  'no',
  'yes',
  'so',
  'as',
  'by',
  'from',
  'up',
  'about',
  'into',
  'over',
  'after',
  'will',
  'would',
  'can',
  'could',
  'should',
  'just',
  'very',
  'really',
  'get',
  'got',
  'go',
  'going',
  'went',
])

const STOPWORDS_PT = new Set([
  'de',
  'da',
  'do',
  'das',
  'dos',
  'que',
  'e',
  'o',
  'a',
  'os',
  'as',
  'um',
  'uma',
  'uns',
  'umas',
  'para',
  'por',
  'com',
  'não',
  'na',
  'no',
  'nas',
  'nos',
  'em',
  'eu',
  'você',
  'vc',
  'ele',
  'ela',
  'nós',
  'eles',
  'elas',
  'meu',
  'minha',
  'seu',
  'sua',
  'isso',
  'esse',
  'essa',
  'é',
  'sou',
  'foi',
  'vai',
  'muito',
  'mas',
  'ou',
  'se',
  'mais',
  'já',
  'aqui',
  'também',
  'tb',
])

export interface ParVocab {
  en: string
  pt: string
}

const normalizar = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-zà-ú\s'-]/gi, '')
    .trim()

/** Dicionário embutido EN→PT usado para traduzir palavras dos trechos. */
const dicionario: Record<string, string> = {
  hello: 'olá',
  hi: 'oi',
  hey: 'ei',
  thanks: 'obrigado',
  thank: 'obrigado',
  please: 'por favor',
  sorry: 'desculpa',
  good: 'bom',
  great: 'ótimo',
  nice: 'legal',
  bad: 'ruim',
  ok: 'ok',
  yes: 'sim',
  sure: 'claro',
  right: 'certo',
  work: 'trabalho',
  working: 'trabalhando',
  job: 'emprego',
  meeting: 'reunião',
  call: 'chamada',
  email: 'e-mail',
  message: 'mensagem',
  time: 'hora/tempo',
  today: 'hoje',
  tomorrow: 'amanhã',
  yesterday: 'ontem',
  now: 'agora',
  week: 'semana',
  month: 'mês',
  year: 'ano',
  day: 'dia',
  night: 'noite',
  morning: 'manhã',
  home: 'casa',
  house: 'casa',
  family: 'família',
  mother: 'mãe',
  mom: 'mãe',
  father: 'pai',
  dad: 'pai',
  brother: 'irmão',
  sister: 'irmã',
  son: 'filho',
  daughter: 'filha',
  wife: 'esposa',
  husband: 'marido',
  friend: 'amigo(a)',
  friends: 'amigos',
  love: 'amor',
  money: 'dinheiro',
  price: 'preço',
  pay: 'pagar',
  buy: 'comprar',
  sell: 'vender',
  food: 'comida',
  eat: 'comer',
  drink: 'beber',
  coffee: 'café',
  water: 'água',
  beer: 'cerveja',
  lunch: 'almoço',
  dinner: 'jantar',
  breakfast: 'café da manhã',
  restaurant: 'restaurante',
  menu: 'menu',
  bill: 'conta',
  card: 'cartão',
  cash: 'dinheiro vivo',
  store: 'loja',
  shop: 'loja',
  school: 'escola',
  study: 'estudar',
  teacher: 'professor(a)',
  student: 'aluno(a)',
  english: 'inglês',
  book: 'livro',
  question: 'pergunta',
  answer: 'resposta',
  help: 'ajuda',
  problem: 'problema',
  easy: 'fácil',
  hard: 'difícil',
  fast: 'rápido',
  slow: 'lento',
  big: 'grande',
  small: 'pequeno',
  new: 'novo',
  old: 'velho',
  car: 'carro',
  bus: 'ônibus',
  taxi: 'táxi',
  airport: 'aeroporto',
  flight: 'voo',
  hotel: 'hotel',
  trip: 'viagem',
  travel: 'viajar',
  vacation: 'férias',
  beach: 'praia',
  city: 'cidade',
  street: 'rua',
  doctor: 'médico(a)',
  hospital: 'hospital',
  pain: 'dor',
  sick: 'doente',
  medicine: 'remédio',
  phone: 'telefone',
  computer: 'computador',
  screen: 'tela',
  password: 'senha',
  link: 'link',
  file: 'arquivo',
  video: 'vídeo',
  photo: 'foto',
  game: 'jogo',
  sport: 'esporte',
  team: 'time',
  match: 'partida',
  music: 'música',
  song: 'música',
  movie: 'filme',
  dog: 'cachorro',
  cat: 'gato',
  child: 'criança',
  kids: 'crianças',
  baby: 'bebê',
  birthday: 'aniversário',
  party: 'festa',
  weekend: 'fim de semana',
  rain: 'chuva',
  weather: 'tempo/clima',
  hot: 'quente',
  cold: 'frio',
  beautiful: 'bonito',
  happy: 'feliz',
  sad: 'triste',
  tired: 'cansado',
  busy: 'ocupado',
  free: 'livre',
  wait: 'esperar',
  late: 'atrasado',
  early: 'cedo',
  finish: 'terminar',
  start: 'começar',
  send: 'enviar',
  receive: 'receber',
  need: 'precisar',
  want: 'querer',
  like: 'gostar',
  know: 'saber',
  think: 'achar/pensar',
  say: 'dizer',
  tell: 'contar',
  ask: 'perguntar',
  see: 'ver',
  look: 'olhar',
  come: 'vir',
  leave: 'sair',
  stay: 'ficar',
  live: 'morar/viver',
  make: 'fazer',
  take: 'levar',
  give: 'dar',
  find: 'encontrar',
  hope: 'esperar',
  better: 'melhor',
  more: 'mais',
  less: 'menos',
  much: 'muito',
  many: 'muitos',
  little: 'pouco',
  always: 'sempre',
  never: 'nunca',
  maybe: 'talvez',
  because: 'porque',
  when: 'quando',
  where: 'onde',
  what: 'que/o quê',
  who: 'quem',
  how: 'como',
  why: 'por que',
  which: 'qual',
  interview: 'entrevista',
  schedule: 'agenda',
  client: 'cliente',
  boss: 'chefe',
  project: 'projeto',
  report: 'relatório',
  contract: 'contrato',
  deadline: 'prazo',
  salary: 'salário',
  office: 'escritório',
  resume: 'currículo',
  skills: 'habilidades',
  experience: 'experiência',
  luggage: 'bagagem',
  passport: 'passaporte',
  ticket: 'passagem',
  booking: 'reserva',
  room: 'quarto',
  breakfast_included: 'café da manhã incluso',
  checkout: 'check-out',
  homework: 'lição de casa',
  grades: 'notas',
  play: 'jogar',
  win: 'ganhar',
  lose: 'perder',
  score: 'placar',
  goal: 'gol',
  workout: 'treino',
  gym: 'academia',
}

/** Palavras EN candidatas em um texto livre (frequência > 1 primeiro). */
const extrairPalavrasEn = (texto: string, limite = 14): string[] => {
  const contagem = new Map<string, number>()
  for (const bruta of texto.split(/\s+/)) {
    const p = normalizar(bruta.replace(/[^A-Za-zÀ-ú'-]/g, ''))
    if (p.length < 3 || p.length > 18) continue
    if (STOPWORDS_EN.has(p)) continue
    if (!/^[a-z][a-z'-]*$/.test(p)) continue
    contagem.set(p, (contagem.get(p) ?? 0) + 1)
  }
  return [...contagem.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limite)
    .map(([p]) => p)
}

/** Monta pares EN→PT a partir de um texto colado, usando o dicionário. */
export const vocabDoTexto = (texto: string, limite = 12): ParVocab[] => {
  const palavras = extrairPalavrasEn(texto, limite * 2)
  const vistos = new Set<string>()
  const pares: ParVocab[] = []
  for (const en of palavras) {
    const pt = dicionario[en]
    if (!pt || vistos.has(en)) continue
    vistos.add(en)
    pares.push({ en, pt })
    if (pares.length >= limite) break
  }
  return pares
}

/** Frases em inglês completas de um texto colado. */
export const frasesDoTexto = (texto: string, limite = 6): ParVocab[] => {
  const brutas = texto
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) =>
      s
        .trim()
        .replace(/^[^A-Za-zÀ-ú"“']+/, '')
        .trim(),
    )
    .filter((s) => {
      const palavras = s.split(/\s+/).filter(Boolean).length
      if (palavras < 2 || palavras > 14) return false
      if (!/^[A-Za-z]/.test(s)) return false
      const primeira = normalizar(s.split(/\s+/)[0] ?? '')
      return !STOPWORDS_PT.has(primeira)
    })
  const pares: ParVocab[] = []
  const vistas = new Set<string>()
  for (const en of brutas) {
    if (pares.length >= limite) break
    const chave = normalizar(en)
    if (vistas.has(chave)) continue
    vistas.add(chave)
    pares.push({ en: en.replace(/[”"]$/, ''), pt: traduzAproximada(en) })
  }
  return pares
}

const capitalizar = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Tradução aproximada palavra a palavra com o dicionário embutido. */
const traduzAproximada = (frase: string): string => {
  const partes = frase
    .replace(/([.!?])$/, ' $1')
    .split(/\s+/)
    .map((p) => {
      const n = normalizar(p)
      const pt = dicionario[n]
      if (!pt) return p
      return /^[A-Z]/.test(p) ? capitalizar(pt) : pt
    })
  return partes.join(' ').trim()
}

/* ---------- geração de exercícios ---------- */

let seqId = 0
const uid = (prefixo: string) =>
  `${prefixo}-u${Date.now().toString(36)}-${seqId++}`

const embaralhar = <T,>(arr: T[]): T[] => {
  const copia = [...arr]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia
}

const distractoresDe = (
  pares: ParVocab[],
  certa: string,
  campo: 'en' | 'pt',
  n = 3,
): ParVocab[] => embaralhar(pares.filter((p) => p[campo] !== certa)).slice(0, n)

const genEscolha = (pool: ParVocab[]): Exercise | null => {
  if (pool.length < 4) return null
  const alvo = pool[Math.floor(Math.random() * pool.length)]
  const erradas = distractoresDe(pool, alvo.pt, 'pt', 3)
  if (erradas.length < 3) return null
  const opts = embaralhar([
    { id: 'a', label: alvo.pt },
    { id: 'b', label: erradas[0].pt },
    { id: 'c', label: erradas[1].pt },
    { id: 'd', label: erradas[2].pt },
  ])
  return {
    id: uid('choice'),
    type: 'choice',
    prompt: `How do you say “${alvo.en}”?`,
    options: opts,
    correct: opts.find((o) => o.label === alvo.pt)!.id,
    explain: `“${alvo.en}” significa “${alvo.pt}”.`,
  }
}

const genOuvir = (pool: ParVocab[]): Exercise | null => {
  if (pool.length < 3) return null
  const alvo = pool[Math.floor(Math.random() * pool.length)]
  const erradas = distractoresDe(pool, alvo.en, 'en', 2)
  if (erradas.length < 2) return null
  const opts = embaralhar([
    { id: 'a', label: alvo.en },
    { id: 'b', label: erradas[0].en },
    { id: 'c', label: erradas[1].en },
  ])
  return {
    id: uid('listen'),
    type: 'listen',
    prompt: 'Ouça e escolha o que você ouviu',
    audio: alvo.en,
    options: opts,
    correct: opts.find((o) => o.label === alvo.en)!.id,
    explain: `A frase era “${alvo.en}” — ${alvo.pt}.`,
  }
}

const genCompletar = (pool: ParVocab[]): Exercise | null => {
  if (pool.length < 1) return null
  const alvo = pool[Math.floor(Math.random() * pool.length)]
  const frase = alvo.en
  const palavras = frase.split(/\s+/).filter(Boolean)
  if (palavras.length < 3) return null
  const idx = palavras.findIndex(
    (p) => p.replace(/[^A-Za-z'-]/g, '').length >= 3,
  )
  if (idx < 0) return null
  const certa = palavras[idx].replace(/[^A-Za-z'-]/g, '')
  const lacuna = [...palavras]
  lacuna[idx] = '{{}}'
  const erradas = distractoresDe(pool, certa, 'en', 2)
    .map((p) => p.en.split(/\s+/)[0])
    .filter((w) => w.toLowerCase() !== certa.toLowerCase())
  return {
    id: uid('fill'),
    type: 'fill',
    prompt: 'Complete a frase',
    sentence: lacuna.join(' '),
    bank: embaralhar([certa, ...erradas]).slice(0, 3),
    correct: certa,
    explain: `A frase completa: “${frase}” — ${alvo.pt}.`,
  }
}

const genConstruir = (pool: ParVocab[]): Exercise | null => {
  if (pool.length < 1) return null
  const alvo = pool[Math.floor(Math.random() * pool.length)]
  const palavras = alvo.en.split(/\s+/).filter(Boolean)
  if (palavras.length < 3) return null
  // bank = palavras certas + 1 distrator, embaralhado
  const distrator = distractoresDe(pool, alvo.en, 'en', 1)[0]?.en.split(
    /\s+/,
  )[0]
  const bank = embaralhar(
    distrator && !palavras.includes(distrator)
      ? [...palavras, distrator]
      : palavras,
  )
  return {
    id: uid('build'),
    type: 'build',
    prompt: alvo.pt,
    source: alvo.en,
    bank,
    correct: palavras,
    explain: `Em inglês: “${alvo.en}”.`,
  }
}

const genOrdenar = (pool: ParVocab[]): Exercise | null => {
  if (pool.length < 1) return null
  const alvo = pool[Math.floor(Math.random() * pool.length)]
  const palavras = alvo.en.split(/\s+/).filter(Boolean)
  if (palavras.length < 3) return null
  const passos = alvo.pt
    .split(/\s+/)
    .filter(Boolean)
    .map((p, i) => ({ id: `s${i}`, label: p }))
  if (passos.length < 3) return null
  return {
    id: uid('order'),
    type: 'order',
    prompt: `Coloque a tradução em ordem: “${alvo.en}”`,
    items: embaralhar(passos),
    correct: passos.map((p) => p.id),
    explain: `“${alvo.en}” significa “${alvo.pt}”.`,
  }
}

const genAssociar = (pool: ParVocab[]): Exercise | null => {
  if (pool.length < 4) return null
  const alvo = pool[Math.floor(Math.random() * pool.length)]
  const erradas = distractoresDe(pool, alvo.en, 'en', 3)
  if (erradas.length < 3) return null
  const GLYPHS = ['📘', '💬', '🧠', '⭐', '🎧']
  const opts = embaralhar([
    { id: 'a', label: alvo.en, glyph: GLYPHS[0] },
    { id: 'b', label: erradas[0].en, glyph: GLYPHS[1] },
    { id: 'c', label: erradas[1].en, glyph: GLYPHS[2] },
    { id: 'd', label: erradas[2].en, glyph: GLYPHS[3] },
  ])
  return {
    id: uid('image'),
    type: 'image',
    prompt: `Qual significa “${alvo.pt}”?`,
    options: opts,
    correct: opts.find((o) => o.label === alvo.en)!.id,
    explain: `“${alvo.pt}” = “${alvo.en}”.`,
  }
}

const genFalar = (pool: ParVocab[]): Exercise | null => {
  if (pool.length < 1) return null
  const alvo = pool[Math.floor(Math.random() * pool.length)]
  if (alvo.en.split(/\s+/).length < 2) return null
  return {
    id: uid('speak'),
    type: 'speak',
    prompt: 'Leia em voz alta (ouça o modelo primeiro)',
    target: alvo.en,
    checklist: [
      'Ouvi o modelo',
      'Falei a frase em voz alta',
      'Comparei minha pronúncia com o modelo',
    ],
    explain: `“${alvo.en}” — ${alvo.pt}.`,
  }
}

/* ---------- lição ---------- */

export const gerarExercicios = (
  pares: ParVocab[],
  porLicao = 8,
): Exercise[] => {
  const gens = [
    genEscolha,
    genOuvir,
    genConstruir,
    genCompletar,
    genOrdenar,
    genAssociar,
    genFalar,
  ]
  const exercicios: Exercise[] = []
  const usados = new Set<string>()
  let guard = 0
  let k = 0
  while (exercicios.length < porLicao && guard < 80) {
    guard++
    const gen = gens[k % gens.length]
    k++
    const ex = gen(pares)
    if (!ex) continue
    if (usados.has(ex.id)) continue
    usados.add(ex.id)
    exercicios.push(ex)
  }
  return exercicios
}

export interface PlanoTrilha {
  titulo: string
  descricao: string
  licoes: Lesson[]
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'trilha'

export const gerarTrilha = (
  pares: ParVocab[],
  titulo: string,
  descricao: string,
  quantasLicoes = 3,
): PlanoTrilha => {
  const licoes: Lesson[] = []
  const pool = [...pares]
  const baseId = slug(titulo)
  for (let i = 0; i < quantasLicoes; i++) {
    if (!pool.length) break
    const fatia: ParVocab[] = []
    for (let j = 0; j < 6 && pool.length; j++) fatia.push(pool.shift()!)
    const exercicios = gerarExercicios(fatia.length >= 2 ? fatia : pares)
    if (exercicios.length < 3) continue
    licoes.push({
      id: `um-${baseId}-${i + 1}-${Date.now().toString(36)}`,
      titulo: `Aula ${i + 1} · ${titulo}`,
      resumo: descricao,
      xp: 12 + i * 4,
      exercises: exercicios,
    })
  }
  return { titulo, descricao, licoes }
}

/** Trilha a partir de texto colado pelo usuário. */
export const trilhaDeTexto = (texto: string, titulo: string): PlanoTrilha => {
  const pares = [...vocabDoTexto(texto), ...frasesDoTexto(texto, 6)]
  const paresUnicos = pares.filter(
    (p, i, arr) =>
      arr.findIndex((x) => x.en.toLowerCase() === p.en.toLowerCase()) === i,
  )
  return gerarTrilha(
    paresUnicos,
    titulo.trim() || 'Do meu chat',
    'Gerada do seu trecho colado',
    3,
  )
}

/** Trilha a partir de um tema pronto ou livre. */
export const trilhaDeTema = (tema: TemaDef, titulo?: string): PlanoTrilha =>
  gerarTrilha(
    [...tema.frases, ...tema.vocab],
    titulo || tema.titulo,
    `Tema: ${tema.titulo}`,
    3,
  )

/** Tema livre: usa o nome do tema como contexto e busca palavras relacionadas
    no dicionário embutido; sem match suficiente, cai para frases genéricas. */
export const vocabDeTemaLivre = (nome: string): TemaDef => {
  const palavras = nome
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean)
  const vocab = Object.entries(dicionario)
    .filter(([en]) => palavras.some((p) => en.includes(p) || p.includes(en)))
    .slice(0, 8)
    .map(([en, pt]) => ({ en, pt }))
  return {
    id: `livre-${normalizarId(nome)}`,
    titulo: nome,
    glyph: '✨',
    vocab,
    // Frases conversacionais genéricas que funcionam com qualquer tema.
    frases: [
      {
        en: 'I want to talk about it.',
        pt: `Eu quero falar sobre ${nome.toLowerCase()}.`,
      },
      { en: 'Tell me more about it.', pt: 'Me conte mais sobre isso.' },
      { en: 'That sounds great to me.', pt: 'Isso parece ótimo para mim.' },
      { en: 'What do you think about it?', pt: 'O que você acha disso?' },
    ],
  }
}

/* ---------- interface da seção Ultra Max (usada pela Trilha) ---------- */

const normalizarId = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'tema'

export function SecaoUltraMax() {
  const { state, dispatch } = useAppStore()
  const navigate = useNavigate()
  const [aberto, setAberto] = React.useState(false)
  const [aba, setAba] = React.useState<'colar' | 'tema'>('colar')
  const [texto, setTexto] = React.useState('')
  const [titulo, setTitulo] = React.useState('')
  const [temaEscolhido, setTemaEscolhido] = React.useState<string>('')
  const [temaLivre, setTemaLivre] = React.useState('')
  const [erro, setErro] = React.useState<string | null>(null)

  const trilhas = state.trilhasCustom

  const criar = (plano: PlanoTrilha) => {
    if (!plano.licoes.length) {
      setErro(
        'Não consegui gerar lições desse conteúdo. Tente um trecho maior ou outro tema.',
      )
      return
    }
    const trilha: TrilhaCustom = {
      id: `tc-${normalizarId(plano.titulo)}-${Date.now().toString(36)}`,
      titulo: plano.titulo,
      descricao: plano.descricao,
      licoes: plano.licoes,
    }
    dispatch({ type: 'CRIAR_TRILHA_CUSTOM', payload: trilha })
    setAberto(false)
    setTexto('')
    setTitulo('')
    setTemaEscolhido('')
    setTemaLivre('')
    setErro(null)
    navigate('/trilha')
  }

  const criarDeTexto = () => {
    setErro(null)
    if (texto.trim().split(/\s+/).filter(Boolean).length < 5) {
      setErro('Cole um trecho com pelo menos 5 palavras.')
      return
    }
    criar(trilhaDeTexto(texto, titulo))
  }

  const criarDeTema = () => {
    setErro(null)
    if (temaLivre.trim()) {
      const livre = vocabDeTemaLivre(temaLivre.trim())
      criar(trilhaDeTema(livre, temaLivre.trim()))
      return
    }
    const pronto = temasProntos.find((t) => t.id === temaEscolhido)
    if (!pronto) {
      setErro('Escolha um tema da lista ou escreva o seu.')
      return
    }
    criar(trilhaDeTema(pronto))
  }

  return (
    <section className="flex flex-col gap-4" aria-labelledby="um-titulo-secao">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="eyebrow">Ultra Max</p>
          <h2 id="um-titulo-secao" className="text-[15px] font-semibold">
            Trilha com o SEU conteúdo
          </h2>
          <p className="text-[12px] text-muted-foreground">
            Cole uma conversa real ou escolha um tema. Sempre disponível, em
            qualquer plano.
          </p>
        </div>
        <Botao variante="dourado" tamanho="sm" onClick={() => setAberto(true)}>
          Criar
        </Botao>
      </div>

      {trilhas.length ? (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {trilhas.map((t) => {
            const feitas = t.licoes.filter((l) =>
              state.licoesConcluidas.includes(l.id),
            ).length
            return (
              <Cartao key={t.id} className="flex flex-col gap-2 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <Etiqueta tom="marca">Ultra Max</Etiqueta>
                  <span className="text-[12px] text-muted-foreground">
                    {feitas}/{t.licoes.length} aulas
                  </span>
                </div>
                <p className="text-[14px] font-medium">{t.titulo}</p>
                <p className="line-clamp-1 text-[12px] text-muted-foreground">
                  {t.descricao}
                </p>
                <ol className="flex flex-col gap-1.5">
                  {t.licoes.map((l) => {
                    const feita = state.licoesConcluidas.includes(l.id)
                    return (
                      <li key={l.id}>
                        <button
                          onClick={() => navigate(`/licao/${l.id}`)}
                          className={cn(
                            'flex w-full items-center justify-between gap-2 rounded-md border p-2 text-left text-[13px] transition-colors hover:bg-muted/40',
                            feita
                              ? 'border-success/30 bg-success-soft'
                              : 'border-border',
                          )}
                        >
                          <span className="truncate">{l.titulo}</span>
                          <span className="shrink-0 text-[11px] text-muted-foreground">
                            {feita
                              ? '✓ feita'
                              : `${l.exercises.length} exercícios`}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ol>
              </Cartao>
            )
          })}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-border p-4 text-[13px] text-muted-foreground">
          Nenhuma trilha ainda. Cole um trecho de conversa (WhatsApp, e-mail,
          chat) ou escolha um tema — trabalho, viagens, comida, o que você
          quiser — e o app monta lições com esse conteúdo.
        </p>
      )}

      <Dialogo
        aberto={aberto}
        onFechar={() => setAberto(false)}
        titulo="Criar trilha Ultra Max"
      >
        <div className="mb-4 flex gap-2">
          <button
            onClick={() => setAba('colar')}
            aria-pressed={aba === 'colar'}
            className={cn(
              'rounded-md border px-3 py-1.5 text-[13px] font-medium transition-colors',
              aba === 'colar'
                ? 'border-brand bg-brand-soft text-brand-strong'
                : 'border-border',
            )}
          >
            Colar conversa
          </button>
          <button
            onClick={() => setAba('tema')}
            aria-pressed={aba === 'tema'}
            className={cn(
              'rounded-md border px-3 py-1.5 text-[13px] font-medium transition-colors',
              aba === 'tema'
                ? 'border-brand bg-brand-soft text-brand-strong'
                : 'border-border',
            )}
          >
            Escolher tema
          </button>
        </div>

        {aba === 'colar' ? (
          <div className="flex flex-col gap-3">
            <label htmlFor="um-texto" className="text-[13px] font-medium">
              Trecho da conversa (em inglês)
            </label>
            <textarea
              id="um-texto"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              rows={6}
              placeholder="Cole aqui mensagens reais em inglês…"
              className="w-full rounded-lg border border-border bg-card p-3 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            />
            <label htmlFor="um-titulo" className="text-[13px] font-medium">
              Nome da trilha (opcional)
            </label>
            <input
              id="um-titulo"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ex.: Conversa com o cliente"
              className="w-full rounded-lg border border-border bg-card p-2.5 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            />
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-[13px] font-medium">Temas prontos</p>
            <div className="flex flex-wrap gap-2">
              {temasProntos.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTemaEscolhido(t.id)}
                  aria-pressed={temaEscolhido === t.id}
                  className={cn(
                    'rounded-md border px-2.5 py-1.5 text-[13px] transition-colors',
                    temaEscolhido === t.id
                      ? 'border-brand bg-brand-soft text-brand-strong'
                      : 'border-border hover:bg-muted/40',
                  )}
                >
                  {t.glyph} {t.titulo}
                </button>
              ))}
            </div>
            <label htmlFor="um-livre" className="text-[13px] font-medium">
              Ou escreva seu tema
            </label>
            <input
              id="um-livre"
              value={temaLivre}
              onChange={(e) => setTemaLivre(e.target.value)}
              placeholder="Ex.: futebol com os amigos"
              className="w-full rounded-lg border border-border bg-card p-2.5 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            />
          </div>
        )}

        {erro ? (
          <p className="mt-3 rounded-md border border-warning/30 bg-warning-soft p-2.5 text-[13px]">
            {erro}
          </p>
        ) : null}

        <div className="mt-4 flex gap-2">
          <Botao
            larguraTotal
            onClick={aba === 'colar' ? criarDeTexto : criarDeTema}
          >
            Gerar lições
          </Botao>
          <Botao variante="quieto" onClick={() => setAberto(false)}>
            Cancelar
          </Botao>
        </div>
      </Dialogo>
    </section>
  )
}

export const trilhasCustomDe = (estado: {
  trilhasCustom: TrilhaCustom[]
}): TrilhaCustom[] => estado.trilhasCustom
