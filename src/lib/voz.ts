/* Voz gravada no projeto Avatar Lab (Luiz Sena) + fallback para vozes nativas
   do navegador (Web Speech API) — decisão do projeto: NÃO usar ElevenLabs nem
   outra API paga. A voz escolhida em Ajustes vale para todos os pontos do app
   que falam (perguntas, respostas, frases, modelos, rádio e chamada). */

import {
  VOZ_LUIZ_AMOSTRA_ORIGINAL_URL,
  VOZ_LUIZ_AVATAR_LAB_URI,
  VOZ_LUIZ_META,
  VOZ_NAVEGADOR_AUTO_URI,
  ehVozAvatarLuiz,
  resolverAudioLuiz,
} from '@/lib/vozAvatarLuiz'

export {
  VOZ_LUIZ_AMOSTRA_ORIGINAL_URL,
  VOZ_LUIZ_AVATAR_LAB_URI,
  VOZ_LUIZ_META,
  VOZ_NAVEGADOR_AUTO_URI,
  ehVozAvatarLuiz,
  resolverAudioLuiz,
}

export interface VozDisponivel {
  /** voiceURI — identificador estável da voz */
  uri: string
  nome: string
  lang: string
  /** en-US / en-GB primeiro, depois o resto */
  prioridade: number
}

export interface OpcoesFala {
  rate?: number
  onErro?: () => void
}

/** Lista as vozes nativas do navegador, priorizando inglês (en-US/en-GB). */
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

/** Indica se o ambiente pode reproduzir áudio gravado ou síntese de voz. */
export const suportaVozNoApp = (): boolean =>
  typeof window !== 'undefined' &&
  (typeof Audio !== 'undefined' || 'speechSynthesis' in window)

/** Resolve a voz nativa escolhida (ou a melhor voz de inglês disponível). */
export const resolverVoz = (
  uriEscolhida?: string | null,
): SpeechSynthesisVoice | null => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window))
    return null
  const vozes = window.speechSynthesis.getVoices()
  if (!vozes.length) return null
  if (
    uriEscolhida &&
    uriEscolhida !== VOZ_LUIZ_AVATAR_LAB_URI &&
    uriEscolhida !== VOZ_NAVEGADOR_AUTO_URI
  ) {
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

/** Guarda a voz preferida (definida em Ajustes) para uso global no app.
    Padrão: voz gravada do Luiz Sena (Avatar Lab). */
let vozPreferida: string | null = VOZ_LUIZ_AVATAR_LAB_URI

export const definirVozPreferida = (uri: string | null): void => {
  vozPreferida = uri || VOZ_LUIZ_AVATAR_LAB_URI
}

export const vozPreferidaAtual = (): string | null => vozPreferida

/** Referência ao áudio em reprodução para interromper sem sobreposição. */
let audioAtivo: HTMLAudioElement | null = null

/** Interrompe imediatamente qualquer áudio gravado ou fala do navegador. */
export const pararFala = (): void => {
  if (audioAtivo) {
    try {
      audioAtivo.onended = null
      audioAtivo.onerror = null
      audioAtivo.pause()
      audioAtivo.currentTime = 0
    } catch {
      /* ignora erro ao interromper reprodução */
    }
    audioAtivo = null
  }
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
  } catch {
    /* sem síntese de voz */
  }
}

const falarPeloNavegador = (
  texto: string,
  uri?: string | null,
  rate = 0.9,
): void => {
  try {
    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      !texto
    ) {
      return
    }
    window.speechSynthesis.cancel()
    const fala = new SpeechSynthesisUtterance(texto)
    const voz = resolverVoz(uri)
    if (voz) {
      fala.voice = voz
      fala.lang = voz.lang
    } else {
      fala.lang = 'en-US'
    }
    fala.rate = rate
    window.speechSynthesis.speak(fala)
  } catch {
    /* sem síntese de voz: o texto continua visível */
  }
}

/** O mesmo MP3 existe no app e no armazenamento do Avatar Lab.
    Uma falha pode disparar onerror e rejeitar play() para a mesma tentativa. */
const tocarClipeLuiz = (
  url: string,
  taxa: number,
  aoFalhar: () => void,
): void => {
  const arquivo = url.slice(url.lastIndexOf('/') + 1)
  const local = '/audio/luiz/' + arquivo
  const fontes = url === local ? [local] : [local, url]

  const tentar = (indice: number): void => {
    if (indice >= fontes.length || typeof Audio === 'undefined') {
      aoFalhar()
      return
    }
    let audio: HTMLAudioElement
    try {
      audio = new Audio(fontes[indice])
    } catch {
      tentar(indice + 1)
      return
    }
    audioAtivo = audio
    const falhou = () => {
      // Ignora erro duplicado, reprodução cancelada ou trocada por outra.
      if (audioAtivo !== audio) return
      audioAtivo = null
      audio.onerror = null
      audio.onended = null
      audio.pause()
      tentar(indice + 1)
    }
    audio.onended = () => {
      if (audioAtivo === audio) audioAtivo = null
    }
    audio.onerror = falhou
    try {
      audio.playbackRate = taxa
      void audio.play().catch(falhou)
    } catch {
      falhou()
    }
  }
  tentar(0)
}

/** Reproduz a amostra original PT-BR sem substituí-la por síntese. */
export const tocarAmostraOriginalLuiz = (onErro?: () => void): void => {
  pararFala()
  tocarClipeLuiz(VOZ_LUIZ_AMOSTRA_ORIGINAL_URL, 1, () => onErro?.())
}

export const falarComVoz = (
  texto: string,
  uriEscolhida?: string | null,
  opcoes?: OpcoesFala,
): void => {
  if (!texto || typeof window === 'undefined') return
  const alvo = uriEscolhida === undefined ? vozPreferida : uriEscolhida
  const taxa = opcoes?.rate ?? 0.94
  pararFala()

  if (!ehVozAvatarLuiz(alvo)) {
    falarPeloNavegador(texto, alvo, taxa)
    return
  }

  const url = resolverAudioLuiz(texto)
  const usarNavegador = () =>
    falarPeloNavegador(texto, VOZ_NAVEGADOR_AUTO_URI, taxa)
  if (!url || typeof url !== 'string') {
    usarNavegador()
    return
  }
  tocarClipeLuiz(url, Math.min(1.15, Math.max(0.85, taxa + 0.04)), () => {
    opcoes?.onErro?.()
    usarNavegador()
  })
}
