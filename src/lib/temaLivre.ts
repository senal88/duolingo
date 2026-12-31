/* Motor de tema livre do Ultra Max: cruza o texto digitado pelo usuário com
   domínios semânticos curados, extrai vocabulário EN→PT e compõe frases
   conversacionais novas com esse vocabulário. Tudo no cliente, sem IA. */

import {
  dominios,
  padroesFrase,
  vocabGenerico,
  type DominioTema,
} from '@/data/temasLivres'
import type { ParVocab } from '@/components/ultra/UltraMax'
import type { TemaDef } from '@/data/temas'

/* ---------- normalização ---------- */

const semAcento = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

const STOPWORDS_PT = new Set([
  'de',
  'da',
  'do',
  'das',
  'dos',
  'e',
  'o',
  'a',
  'os',
  'as',
  'um',
  'uma',
  'para',
  'por',
  'com',
  'na',
  'no',
  'em',
  'meu',
  'minha',
  'meus',
  'minhas',
  'sobre',
  'the',
  'of',
  'and',
])

/* ---------- seleção de domínios ---------- */

/** Pontua cada domínio pelas palavras do tema que casam com suas chaves. */
export const pontuarDominios = (
  tema: string,
): { dominio: DominioTema; pontos: number }[] => {
  const normalizado = semAcento(tema)
  const palavras = normalizado
    .split(/[^\wçãáâàéêíóôõúü]+/)
    .filter((p) => p.length > 1 && !STOPWORDS_PT.has(p))
  return dominios
    .map((dominio) => {
      let pontos = 0
      for (const chave of [...dominio.chaves, ...(dominio.chavesEn ?? [])]) {
        const chaveN = semAcento(chave)
        if (palavras.includes(chaveN)) {
          pontos += chaveN.includes(' ') ? 3 : 2
        } else if (chaveN.length >= 5 && normalizado.includes(chaveN)) {
          // casa "bolos" com a chave "bolo" etc. (prefixo de 5+ letras)
          pontos += 1
        } else if (
          palavras.some(
            (p) => chaveN.length >= 6 && p.startsWith(chaveN.slice(0, 5)),
          )
        ) {
          pontos += 1
        }
      }
      return { dominio, pontos }
    })
    .filter((r) => r.pontos > 0)
    .sort((a, b) => b.pontos - a.pontos)
}

/* ---------- composição de frases com padrões ---------- */

const tipaVocab = (v: { en: string; pt: string }): 'verbo' | 'substantivo' =>
  /^to\s/.test(v.en) ? 'verbo' : 'substantivo'

const verboBase = (en: string) => en.replace(/^to\s+/, '')
const verboPortugues = (pt: string) => pt

/** Compõe frases novas aplicando padrões ao vocabulário do domínio. */
export const frasesDoDominio = (
  vocab: { en: string; pt: string }[],
  maximo = 8,
): ParVocab[] => {
  const verbos = vocab.filter((v) => tipaVocab(v) === 'verbo')
  const substantivos = vocab.filter((v) => tipaVocab(v) === 'substantivo')
  const frases: ParVocab[] = []
  const vistas = new Set<string>()

  // embaralho determinístico leve: itera padrões com rotação
  for (let i = 0; i < padroesFrase.length && frases.length < maximo; i++) {
    const padrao = padroesFrase[i]
    const pool = padrao.tipo === 'verbo' ? verbos : substantivos
    if (!pool.length) continue
    const v = pool[i % pool.length]
    const en = padrao.en.replace(
      '{v}',
      padrao.tipo === 'verbo' ? verboBase(v.en) : v.en,
    )
    const pt = padrao.pt.replace(
      '{v}',
      padrao.tipo === 'verbo' ? verboPortugues(v.pt) : v.pt,
    )
    if (vistas.has(en)) continue
    vistas.add(en)
    frases.push({ en, pt })
  }
  return frases
}

/* ---------- entrada principal ---------- */

const LIMITE_MATCHES_VOCAB = 12

/** Constrói um TemaDef a partir de um tema digitado livremente.
    1) acha domínios que casam com as palavras do tema;
    2) junta vocabulário dos domínios + termos do tema reconhecidos no
       dicionário embutido do UltraMax + vocabulário genérico;
    3) adiciona frases prontas do domínio e frases compostas com padrões;
    4) se nada casar, devolve tema mínimo (fallback genérico raro). */
export const temaDeNomeLivre = (nome: string): TemaDef => {
  const nomeLimpo = nome.trim()
  const matches = pontuarDominios(nomeLimpo)
  const vocab: ParVocab[] = []
  const vistas = new Set<string>()
  const push = (p: ParVocab) => {
    const chave = p.en.toLowerCase()
    if (vistas.has(chave)) return
    vistas.add(chave)
    vocab.push(p)
  }

  const frases: ParVocab[] = []
  const vistasFrase = new Set<string>()
  const pushFrase = (p: ParVocab) => {
    const chave = p.en.toLowerCase()
    if (vistasFrase.has(chave)) return
    vistasFrase.add(chave)
    frases.push(p)
  }

  // 1) domínios casados (até 2, priorizando o mais forte)
  const escolhidos = matches.slice(0, 2)
  for (const { dominio } of escolhidos) {
    for (const v of dominio.vocab) push(v)
    for (const f of dominio.frases) pushFrase(f)
  }

  // 2) termos do próprio tema que o dicionário do UltraMax reconhece
  //    (ex.: tema digitado em inglês: "soccer with friends")
  const palavrasTema = nomeLimpo
    .toLowerCase()
    .split(/[^\wçãáâàéêíóôõúü']+/)
    .filter((p) => p.length >= 3 && !STOPWORDS_PT.has(p))
  for (const palavra of palavrasTema) {
    const pt = dicionarioLookup(palavra)
    if (pt) push({ en: palavra, pt })
  }

  // 3) complemento com vocabulário genérico até um bom tamanho de pool
  for (const v of vocabGenerico) {
    if (vocab.length >= LIMITE_MATCHES_VOCAB + 6) break
    push(v)
  }

  // 4) frases compostas com padrões (variedade extra)
  if (escolhidos.length) {
    const vocabDominio = escolhidos.flatMap(({ dominio }) => dominio.vocab)
    for (const f of frasesDoDominio(vocabDominio, 6)) pushFrase(f)
  }

  // 5) fallback raro: nada casou → frases genéricas + vocabulário básico
  if (!vocab.length) {
    for (const v of vocabGenerico.slice(0, 8)) push(v)
  }
  if (!frases.length) {
    pushFrase({
      en: 'I want to talk about it.',
      pt: `Eu quero falar sobre ${nomeLimpo.toLowerCase()}.`,
    })
    pushFrase({ en: 'Tell me more about it.', pt: 'Me conte mais sobre isso.' })
    pushFrase({
      en: 'That sounds great to me.',
      pt: 'Isso parece ótimo para mim.',
    })
    pushFrase({
      en: 'What do you think about it?',
      pt: 'O que você acha disso?',
    })
  }

  const dominioPrincipal = escolhidos[0]?.dominio
  return {
    id: `livre-${dominioPrincipal ? dominioPrincipal.id : normalizarId(nomeLimpo)}`,
    titulo: nomeLimpo,
    glyph: dominioPrincipal?.glyph ?? '✨',
    vocab: vocab.slice(0, 18),
    frases: frases.slice(0, 12),
  }
}

/* ---------- ponte com o dicionário do UltraMax ---------- */

import { dicionario } from '@/components/ultra/UltraMax'

const dicionarioLookup = (palavra: string): string | undefined => {
  const p = semAcento(palavra)
  if (p in dicionario) return dicionario[p]
  // flexões simples: plural / -ing / -ed
  const candidatas = [
    p,
    p.replace(/s$/, ''),
    p.replace(/ing$/, ''),
    p.replace(/ed$/, ''),
    p.replace(/ing$/, 'e'),
  ]
  for (const c of candidatas) {
    if (c.length >= 3 && c in dicionario) return dicionario[c]
  }
  return undefined
}

const normalizarId = (s: string) =>
  semAcento(s)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'tema'
