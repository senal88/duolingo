import * as React from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, X } from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Cartao, Etiqueta } from '@/components/ui/Primitivos'
import useAppStore from '@/stores/useAppStore'
import { stories } from '@/data/curriculum'
import { cn } from '@/lib/utils'
import { tocarSom } from '@/lib/som'

export default function Historia() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { dispatch } = useAppStore()
  const historia = stories.find((s) => s.id === id)
  const [fase, setFase] = React.useState<'leitura' | 'pergunta' | 'fim'>(
    'leitura',
  )
  const [escolha, setEscolha] = React.useState<number | null>(null)

  if (!historia) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-6">
        <p>História não encontrada.</p>
        <Botao onClick={() => navigate('/')}>Voltar</Botao>
      </div>
    )
  }

  const acertou = escolha === historia.pergunta.correct

  const concluir = () => {
    dispatch({ type: 'CONCLUIR_HISTORIA', payload: { id: historia.id } })
    tocarSom('conclusao')
    setFase('fim')
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-[640px] flex-col px-4 py-5">
      <header className="mb-6 flex items-center gap-3">
        <button
          onClick={() => navigate('/')}
          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Voltar"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <p className="text-[15px] font-semibold">{historia.titulo}</p>
          <p className="text-[12px] text-muted-foreground">
            {historia.minutos} min de leitura · +15 XP
          </p>
        </div>
      </header>

      {fase === 'leitura' ? (
        <>
          <article className="flex flex-1 flex-col gap-4">
            {historia.paragrafos.map((p, i) => (
              <p
                key={i}
                className="animate-rise text-[16px] leading-[1.75] text-foreground/90"
                style={{ animationDelay: `${i * 90}ms` }}
              >
                {p}
              </p>
            ))}
          </article>
          <div className="sticky bottom-4 mt-8">
            <Botao
              larguraTotal
              tamanho="lg"
              onClick={() => setFase('pergunta')}
            >
              Ir para a pergunta
            </Botao>
          </div>
        </>
      ) : null}

      {fase === 'pergunta' ? (
        <div className="flex flex-1 flex-col gap-5">
          <Etiqueta tom="marca">Fechamento</Etiqueta>
          <h2 className="text-xl font-semibold leading-snug">
            {historia.pergunta.prompt}
          </h2>
          <div className="flex flex-col gap-2.5" role="radiogroup">
            {historia.pergunta.options.map((op, i) => {
              const marcada = escolha === i
              const certa = i === historia.pergunta.correct
              const mostrar = escolha !== null
              return (
                <button
                  key={op}
                  role="radio"
                  aria-checked={marcada}
                  disabled={escolha !== null}
                  onClick={() => setEscolha(i)}
                  className={cn(
                    'flex items-center gap-3 rounded-lg border-2 p-3.5 text-left text-[14px] transition-colors',
                    mostrar && certa
                      ? 'border-success bg-success-soft'
                      : mostrar && marcada && !certa
                        ? 'border-destructive bg-destructive-soft'
                        : marcada
                          ? 'border-brand bg-brand-soft'
                          : 'border-border bg-card hover:bg-muted',
                  )}
                >
                  {mostrar && certa ? (
                    <Check className="h-4 w-4 shrink-0 text-success" />
                  ) : mostrar && marcada ? (
                    <X className="h-4 w-4 shrink-0 text-destructive" />
                  ) : (
                    <span className="h-4 w-4 shrink-0 rounded-full border border-input" />
                  )}
                  {op}
                </button>
              )
            })}
          </div>

          {escolha !== null ? (
            <Cartao className="animate-rise border-brand/30 bg-brand-soft/50">
              <p className="text-[13px] font-semibold text-brand-strong">
                {acertou ? 'Exato.' : 'Quase — o ponto principal é outro.'}
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-foreground/80">
                {historia.pergunta.explain}
              </p>
            </Cartao>
          ) : null}

          <div className="sticky bottom-4 mt-auto">
            <Botao
              larguraTotal
              tamanho="lg"
              disabled={escolha === null}
              onClick={concluir}
            >
              Concluir história
            </Botao>
          </div>
        </div>
      ) : null}

      {fase === 'fim' ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
          <span className="animate-pop grid h-16 w-16 place-items-center rounded-full bg-brand-soft text-2xl">
            ✓
          </span>
          <div>
            <p className="text-lg font-semibold">História concluída</p>
            <p className="mt-1 text-[13px] text-muted-foreground">
              +15 XP e 5 gemas
            </p>
          </div>
          <div className="flex w-full flex-col gap-2">
            <Botao larguraTotal onClick={() => navigate('/')}>
              Voltar à trilha
            </Botao>
            <Botao
              variante="quieto"
              larguraTotal
              onClick={() => navigate('/praticar')}
            >
              Praticar mais
            </Botao>
          </div>
        </div>
      ) : null}
    </div>
  )
}
