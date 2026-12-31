import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Cartao } from '@/components/ui/Primitivos'
import useAppStore from '@/stores/useAppStore'

/* Anúncio simulado entre lições, só no plano grátis.
   É a mecânica real do benchmark: o plano pago remove o intervalo. */

const ANUNCIOS = [
  {
    titulo: 'Curso de espanhol chegando',
    texto:
      'Quem estuda duas línguas mantém a ofensiva por mais tempo. O espanhol entra na trilha na próxima temporada.',
  },
  {
    titulo: 'Praticar 10 minutos vale mais que 1 hora no domingo',
    texto:
      'A ofensiva existe por isso: o hábito diário rende mais que a maratona. Faça uma lição curta hoje.',
  },
  {
    titulo: 'Liga da semana',
    texto:
      'Os três primeiros sobem de liga. Um desafio concluído costuma ser o que decide a posição.',
  },
]

export function Anuncio({
  aberto,
  onFechar,
  onAssinar,
}: {
  aberto: boolean
  onFechar: () => void
  onAssinar?: () => void
}) {
  const navigate = useNavigate()
  const [restante, setRestante] = React.useState(5)
  const [sorteado] = React.useState(() =>
    Math.floor(Math.random() * ANUNCIOS.length),
  )

  React.useEffect(() => {
    if (!aberto) {
      setRestante(5)
      return
    }
    const t = setInterval(() => {
      setRestante((r) => (r <= 1 ? 0 : r - 1))
    }, 1000)
    return () => clearInterval(t)
  }, [aberto])

  if (!aberto) return null
  const anuncio = ANUNCIOS[sorteado]

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Intervalo comercial"
        className="animate-rise w-full max-w-md rounded-t-2xl border border-border bg-card p-5 shadow-2xl sm:rounded-lg"
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Intervalo · plano grátis
        </p>
        <h2 className="mt-2 text-lg font-semibold leading-snug">
          {anuncio.titulo}
        </h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
          {anuncio.texto}
        </p>

        <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-brand transition-[width] duration-1000 ease-linear"
            style={{ width: `${((5 - restante) / 5) * 100}%` }}
          />
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <Botao
            larguraTotal
            disabled={restante > 0}
            onClick={onFechar}
            className="inline-flex items-center justify-center gap-2"
          >
            {restante > 0 ? `Continuar em ${restante}s` : 'Continuar'}
            <ArrowRight className="h-4 w-4" />
          </Botao>
          <button
            onClick={() => {
              onAssinar?.()
              onFechar()
            }}
            className="inline-flex items-center justify-center gap-1.5 text-[12px] font-medium text-brand-strong hover:underline"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Remover intervalos com o plano completo
          </button>
          <button
            onClick={() => {
              onFechar()
              navigate('/loja')
            }}
            className="text-[11px] text-muted-foreground hover:text-foreground"
          >
            Ver o que muda no plano
          </button>
        </div>
      </div>
    </div>
  )
}

/** Decide se o anúncio aparece depois de uma lição concluída. */
export function useAnuncio() {
  const { state, dispatch } = useAppStore()
  const deveMostrar =
    state.plano === 'free' &&
    state.licoesDesdeAnuncio > 0 &&
    state.licoesDesdeAnuncio % 2 === 0

  const fechar = () => dispatch({ type: 'FECHAR_ANUNCIO' })
  const assinar = () => dispatch({ type: 'ALTERAR_PLANO', payload: 'super' })

  return { deveMostrar, fechar, assinar }
}

export function AvisoPlano() {
  const { state, dispatch } = useAppStore()
  if (state.plano !== 'free') return null
  return (
    <Cartao className="border-warning/40 bg-warning-soft">
      <p className="text-[13px] font-semibold">Você está no plano grátis</p>
      <p className="mt-1 text-[12px] leading-relaxed text-foreground/80">
        Energia limitada, anúncio a cada duas lições e 5 erros por lição. O
        conteúdo é o mesmo para todos.
      </p>
      <Botao
        tamanho="sm"
        variante="dourado"
        className="mt-2.5"
        onClick={() => dispatch({ type: 'ALTERAR_PLANO', payload: 'super' })}
      >
        Ativar o plano completo
      </Botao>
    </Cartao>
  )
}
