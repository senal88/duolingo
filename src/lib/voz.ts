/* Vozes do navegador (Web Speech API) — decisão do projeto: NÃO usar
   ElevenLabs nem outra API paga. A voz escolhida em Ajustes é usada em todos
   os pontos do app que falam (perguntas, respostas, frases, modelos). */

export interface VozDisponivel {
  /** voiceURI — identificador estável da voz */
  uri: string
  nome: string
  lang: string
  /** en-US / en-GB primeiro, depois o resto */
  prioridade: number
}

/** Lista as vozes do navegador, priorizando inglês (en-US/en-GB). */
export const listarVozes = (): VozDisponivel[] => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return []
  const vozes = window.speechSynthesis.getVoices()
  return vozes
    .map((v) => {
      const lang = v.lang.replace('_', '-').toLowerCase()
      const prioridade =
        lang === 'en-us'
          ? 0
          : lang === 'en-gb'
            ? 1
            : lang.startsWith('en')
              ? 2
              : 3
      return { uri: v.voiceURI, nome: v.name, lang: v.lang, prioridade }
    })
    .sort((a, b) => a.prioridade - b.prioridade || a.nome.localeCompare(b.nome))
}

/** As vozes chegam de forma assíncrona em alguns navegadores. */
export const aoCarregarVozes = (cb: () => void): (() => void) => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window))
    return () => {}
  const synth = window.speechSynthesis
  synth.addEventListener('voiceschanged', cb)
  // alguns navegadores já têm as vozes no primeiro getVoices()
  if (synth.getVoices().length) cb()
  return () => synth.removeEventListener('voiceschanged', cb)
}

/** Resolve a voz escolhida (ou a melhor voz de inglês disponível). */
export const resolverVoz = (
  uriEscolhida?: string | null,
): SpeechSynthesisVoice | null => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window))
    return null
  const vozes = window.speechSynthesis.getVoices()
  if (!vozes.length) return null
  if (uriEscolhida) {
    const exata = vozes.find((v) => v.voiceURI === uriEscolhida)
    if (exata) return exata
  }
  const pontuar = (v: SpeechSynthesisVoice) => {
    const lang = v.lang.replace('_', '-').toLowerCase()
    if (lang === 'en-us') return 0
    if (lang === 'en-gb') return 1
    if (lang.startsWith('en')) return 2
    return 3
  }
  return [...vozes].sort((a, b) => pontuar(a) - pontuar(b))[0] ?? null
}

/** Guarda a voz preferida (definida em Ajustes) para uso global no app. */
let vozPreferida: string | null = null

export const definirVozPreferida = (uri: string | null): void => {
  vozPreferida = uri
}

export const vozPreferidaAtual = (): string | null => vozPreferida

/** Fala um texto com a voz configurada (padrão: melhor voz de inglês). */
export const falarComVoz = (
  texto: string,
  uriEscolhida?: string | null,
): void => {
  const alvo = uriEscolhida ?? vozPreferida
  try {
    if (!('speechSynthesis' in window) || !texto) return
    window.speechSynthesis.cancel()
    const fala = new SpeechSynthesisUtterance(texto)
    const voz = resolverVoz(alvo)
    if (voz) {
      fala.voice = voz
      fala.lang = voz.lang
    }
    fala.rate = 0.9
    window.speechSynthesis.speak(fala)
  } catch {
    /* sem síntese de voz: o texto continua visível */
  }
}
