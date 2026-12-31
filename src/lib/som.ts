/* Feedback sonoro curto, sintetizado no navegador (sem arquivo de áudio). */

type Som = 'ok' | 'erro' | 'conclusao' | 'toque'

let ctx: AudioContext | null = null
let habilitado = true

/** A preferência fica no estado do app; o módulo só obedece. */
export const definirSomHabilitado = (valor: boolean) => {
  habilitado = valor
}

const contexto = (): AudioContext | null => {
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext
      if (!AC) return null
      ctx = new AC()
    }
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

const nota = (freq: number, inicio: number, dur: number, ganho = 0.06) => {
  const c = contexto()
  if (!c) return
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = 'sine'
  osc.frequency.value = freq
  g.gain.setValueAtTime(0, c.currentTime + inicio)
  g.gain.linearRampToValueAtTime(ganho, c.currentTime + inicio + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + inicio + dur)
  osc.connect(g)
  g.connect(c.destination)
  osc.start(c.currentTime + inicio)
  osc.stop(c.currentTime + inicio + dur + 0.02)
}

export function tocarSom(som: Som) {
  if (typeof window === 'undefined' || !habilitado) return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  switch (som) {
    case 'ok':
      nota(523.25, 0, 0.12)
      nota(783.99, 0.09, 0.16)
      break
    case 'erro':
      nota(220, 0, 0.18, 0.05)
      nota(174.61, 0.1, 0.22, 0.05)
      break
    case 'conclusao':
      nota(523.25, 0, 0.12)
      nota(659.25, 0.1, 0.12)
      nota(783.99, 0.2, 0.18)
      break
    case 'toque':
      nota(660, 0, 0.06, 0.03)
      break
  }
}
