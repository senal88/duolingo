import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Volume2, Check, X } from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Barra, Etiqueta } from '@/components/ui/Primitivos'
import useAppStore from '@/stores/useAppStore'
import { cn } from '@/lib/utils'
import { tocarSom } from '@/lib/som'
import { resolverVoz, vozPreferidaAtual } from '@/lib/voz'

/* Treino de escuta: o navegador lê a frase em inglês, você escolhe qual ouviu.
   Sem serviço externo e sem guardar áudio. */

const frases: string[] = [
  'My name is Ana and I am from Brazil.',
  'She works every day and drinks coffee in the morning.',
  'How much is this? Can I pay by card?',
  'I would like a coffee, please.',
  'Where is the station, and how far is it?',
  'My flight has been delayed by two hours.',
  'Could I have a quieter room, if possible?',
  'Can everyone see my screen before we begin?',
  'I see your point, but I would suggest another approach.',
  'I will send the summary by Friday.',
]

export function falarIngles(texto: string, taxa = 0.92) {
  try {
    if (!('speechSynthesis' in window) || !texto) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(texto)
    const voz = resolverVoz(vozPreferidaAtual())
    if (voz) {
      u.voice = voz
      u.lang = voz.lang
    } else {
      u.lang = 'en-US'
    }
    u.rate = taxa
    window.speechSynthesis.speak(u)
  } catch {
    /* sem voz disponível */
  }
}

export default function PraticarOuvir() {
  const navigate = useNavigate()
  const { dispatch } = useAppStore()
  const [rodada, setRodada] = React.useState(0)
  const [acertos, setAcertos] = React.useState(0)
  const [escolha, setEscolha] = React.useState<string | null>(null)
  const [fim, setFim] = React.useState(false)
  const [suportado] = React.useState(() => 'speechSynthesis' in window)

  const total = 6

  const rodadaAtual = React.useMemo(() => {
    const alvo = frases[rodada % frases.length]
    const outras = frases.filter((f) => f !== alvo).slice(0, 3)
    const ops = [alvo, ...outras]
    for (let i = ops.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[ops[i], ops[j]] = [ops[j], ops[i]]
    }
    return { alvo, ops }
  }, [rodada])

  React.useEffect(() => {
    if (fim || !suportado) return
    const t = setTimeout(() => falarIngles(rodadaAtual.alvo), 320)
    return () => clearTimeout(t)
  }, [rodada, fim, suportado, rodadaAtual.alvo])

  if (fim) {
    const xp = acertos * 3
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-5 py-16 text-center">
        <span className="animate-pop grid h-16 w-16 place-items-center rounded-full bg-brand-soft">
          <Check className="h-7 w-7 text-brand-strong" />
        </span>
        <div>
          <p className="text-lg font-semibold">Escuta concluída</p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {acertos} de {total} certos · +{xp} XP
          </p>
        </div>
        <Botao
          larguraTotal
          onClick={() => {
            dispatch({
              type: 'COMPLETAR_LICAO',
              payload: {
                lesson: {
                  id: 'ouvir-livre',
                  titulo: 'Treino de escuta',
                  resumo: 'Reconhecer a frase ouvida',
                  xp,
                  exercises: [],
                },
                acertos,
                erros: total - acertos,
                tipo: 'revisao',
              },
            })
            navigate('/praticar')
          }}
        >
          Voltar à prática
        </Botao>
      </div>
    )
  }

  const respondido = escolha !== null

  const responder = (op: string) => {
    if (respondido) return
    setEscolha(op)
    const certo = op === rodadaAtual.alvo
    if (certo) {
      setAcertos((a) => a + 1)
      tocarSom('ok')
    } else {
      tocarSom('erro')
    }
    setTimeout(() => {
      if (rodada + 1 >= total) {
        tocarSom('conclusao')
        setFim(true)
        return
      }
      setRodada((r) => r + 1)
      setEscolha(null)
    }, 900)
  }

  return (
    <div className="flex flex-col gap-5 pb-6">
      <header className="flex items-center gap-3">
        <button
          onClick={() => navigate('/praticar')}
          className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Voltar"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <p className="text-[13px] font-semibold">Ouvir</p>
          <Barra
            valor={rodada}
            max={total}
            altura="h-1.5"
            className="mt-1"
            etiqueta="Progresso"
          />
        </div>
        <Etiqueta tom="neutro">
          {rodada + 1}/{total}
        </Etiqueta>
      </header>

      {!suportado ? (
        <div className="surface p-4 text-[13px] text-muted-foreground">
          Este navegador não oferece síntese de voz. O treino de escuta fica
          indisponível aqui, mas as demais práticas continuam funcionando.
        </div>
      ) : (
        <>
          <div className="flex flex-col items-center gap-3 py-6">
            <button
              onClick={() => falarIngles(rodadaAtual.alvo)}
              className="grid h-20 w-20 place-items-center rounded-full border-2 border-brand bg-brand-soft text-brand-strong transition-transform active:scale-95"
              aria-label="Ouvir a frase"
            >
              <Volume2 className="h-8 w-8" />
            </button>
            <p className="text-[12px] text-muted-foreground">
              Toque para ouvir de novo
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Qual frase você ouviu?
            </p>
            {rodadaAtual.ops.map((op) => {
              const marcada = escolha === op
              const certa = op === rodadaAtual.alvo
              return (
                <button
                  key={op}
                  disabled={respondido}
                  onClick={() => responder(op)}
                  className={cn(
                    'flex items-center gap-2.5 rounded-lg border-2 p-3 text-left text-[13px] leading-relaxed transition-colors',
                    respondido && certa
                      ? 'border-success bg-success-soft'
                      : respondido && marcada
                        ? 'border-destructive bg-destructive-soft'
                        : 'border-border bg-card hover:bg-muted',
                  )}
                >
                  {respondido && certa ? (
                    <Check className="h-4 w-4 shrink-0 text-success" />
                  ) : respondido && marcada ? (
                    <X className="h-4 w-4 shrink-0 text-destructive" />
                  ) : null}
                  {op}
                </button>
              )
            })}
          </div>
        </>
      )}

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        As frases vêm do conteúdo das trilhas. A voz é a do próprio navegador,
        em inglês.
      </p>
    </div>
  )
}
