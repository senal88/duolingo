import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, X } from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Barra, Etiqueta } from '@/components/ui/Primitivos'
import useAppStore from '@/stores/useAppStore'
import { wordPacks } from '@/data/curriculum'
import { cn } from '@/lib/utils'
import { tocarSom } from '@/lib/som'

export default function PraticarPalavras() {
  const navigate = useNavigate()
  const { state, dispatch } = useAppStore()
  const [packId, setPackId] = React.useState<string | null>(null)
  const pack = wordPacks.find((p) => p.id === packId)

  const [indice, setIndice] = React.useState(0)
  const [sel, setSel] = React.useState<string | null>(null)
  const [acertos, setAcertos] = React.useState(0)
  const [fim, setFim] = React.useState(false)

  const opcoes = React.useMemo(() => {
    if (!pack) return []
    const ordem = pack.pares.map((p) => p.definicao)
    for (let i = ordem.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[ordem[i], ordem[j]] = [ordem[j], ordem[i]]
    }
    return ordem
  }, [pack])

  if (!pack) {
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
          <div>
            <p className="eyebrow">Palavras</p>
            <h1 className="text-xl font-semibold">Escolha um glossário</h1>
          </div>
        </header>
        <div className="flex flex-col gap-2.5">
          {wordPacks.map((p) => {
            const dominadas = p.pares.filter((x) =>
              state.palavrasDominadas.includes(x.termo),
            ).length
            return (
              <button
                key={p.id}
                onClick={() => {
                  setPackId(p.id)
                  setIndice(0)
                  setSel(null)
                  setAcertos(0)
                  setFim(false)
                }}
                className="surface flex items-center justify-between gap-3 p-3.5 text-left transition-colors hover:bg-muted/50"
              >
                <div>
                  <p className="text-[14px] font-semibold">{p.titulo}</p>
                  <p className="text-[12px] text-muted-foreground">
                    {p.pares.length} termos · {dominadas} dominados
                  </p>
                </div>
                <Barra
                  valor={dominadas}
                  max={p.pares.length}
                  altura="h-1.5"
                  className="w-20"
                />
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  if (fim) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-5 py-16 text-center">
        <span className="animate-pop grid h-16 w-16 place-items-center rounded-full bg-brand-soft">
          <Check className="h-7 w-7 text-brand-strong" />
        </span>
        <div>
          <p className="text-lg font-semibold">Glossário praticado</p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {acertos} de {pack.pares.length} certos · +{acertos * 2} XP
          </p>
        </div>
        <div className="flex w-full flex-col gap-2">
          <Botao larguraTotal onClick={() => navigate('/praticar')}>
            Voltar à prática
          </Botao>
          <Botao
            variante="quieto"
            larguraTotal
            onClick={() => {
              setIndice(0)
              setSel(null)
              setAcertos(0)
              setFim(false)
            }}
          >
            Praticar de novo
          </Botao>
        </div>
      </div>
    )
  }

  const par = pack.pares[indice]
  const respondido = sel !== null
  const acertou = sel === par.definicao

  const confirmar = () => {
    if (!sel) return
    tocarSom(acertou ? 'ok' : 'erro')
    if (acertou) setAcertos((a) => a + 1)
  }

  const proximo = () => {
    if (indice + 1 >= pack.pares.length) {
      const total = acertos + (acertou ? 0 : 0)
      dispatch({
        type: 'PRATICAR_PALAVRAS',
        payload: { id: pack.id, acertos },
      })
      tocarSom('conclusao')
      setFim(true)
      return
    }
    setIndice((i) => i + 1)
    setSel(null)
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
          <p className="text-[13px] font-semibold">{pack.titulo}</p>
          <Barra
            valor={indice}
            max={pack.pares.length}
            altura="h-1.5"
            className="mt-1"
            etiqueta="Progresso do glossário"
          />
        </div>
        <Etiqueta tom="neutro">
          {indice + 1}/{pack.pares.length}
        </Etiqueta>
      </header>

      <div className="text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          O que significa
        </p>
        <h2 className="mt-1 text-2xl font-semibold">{par.termo}</h2>
      </div>

      <div className="flex flex-col gap-2" role="radiogroup">
        {opcoes.map((op) => {
          const escolhida = sel === op
          const certa = op === par.definicao
          return (
            <button
              key={op}
              role="radio"
              aria-checked={escolhida}
              disabled={respondido}
              onClick={() => setSel(op)}
              className={cn(
                'flex items-center gap-2.5 rounded-lg border-2 p-3 text-left text-[14px] transition-colors',
                respondido && certa
                  ? 'border-success bg-success-soft'
                  : respondido && escolhida
                    ? 'border-destructive bg-destructive-soft'
                    : escolhida
                      ? 'border-brand bg-brand-soft'
                      : 'border-border bg-card hover:bg-muted',
              )}
            >
              {respondido && certa ? (
                <Check className="h-4 w-4 shrink-0 text-success" />
              ) : respondido && escolhida ? (
                <X className="h-4 w-4 shrink-0 text-destructive" />
              ) : null}
              {op}
            </button>
          )
        })}
      </div>

      {!respondido ? (
        <Botao larguraTotal tamanho="lg" disabled={!sel} onClick={confirmar}>
          Confirmar
        </Botao>
      ) : (
        <Botao larguraTotal tamanho="lg" onClick={proximo}>
          {indice + 1 >= pack.pares.length ? 'Concluir' : 'Próximo termo'}
        </Botao>
      )}
    </div>
  )
}
