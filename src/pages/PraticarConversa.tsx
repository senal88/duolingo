import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, MessageSquare, Check } from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Cartao, Etiqueta } from '@/components/ui/Primitivos'
import useAppStore from '@/stores/useAppStore'
import { roleplays } from '@/data/curriculum'
import { cn } from '@/lib/utils'
import { tocarSom } from '@/lib/som'
import { opcoesEmbaralhadas, reiniciarApresentacao } from '@/lib/apresentacao'

const corNota = {
  otimo: 'border-success bg-success-soft',
  ok: 'border-warning/50 bg-warning-soft',
  fraco: 'border-destructive bg-destructive-soft',
} as const

export default function PraticarConversa() {
  const navigate = useNavigate()
  const { state, dispatch } = useAppStore()
  const [id, setId] = React.useState<string | null>(null)
  const [turno, setTurno] = React.useState(0)
  const [escolhas, setEscolhas] = React.useState<number[]>([])
  const roteiro = roleplays.find((r) => r.id === id)

  /* P0A-A — apresentação embaralhada: a ordem das opções na tela é uma
     permutação estável por tentativa (chave = roleplay + turno); a correção
     continua pelo ÍNDICE canônico armazenado em escolhas, e o texto exibido
     é o da opção canônica — preserva flexões e pontuação. */
  const opcoesApresentadas = React.useMemo(() => {
    const t = roteiro?.turnos[turno]
    if (!t) return []
    const itens = t.opcoes.map((op, i) => ({
      id: String(i),
      label: op.texto,
      op,
      i,
    }))
    return opcoesEmbaralhadas(`${roteiro?.id ?? ''}#${turno}`, itens)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roteiro, turno])

  /* Trocar de item zera a seleção e a permutação da tentativa. */
  React.useEffect(() => {
    setEscolhas([])
    setTurno(0)
    reiniciarApresentacao(`rp-${id ?? ''}`)
  }, [id])

  if (!roteiro) {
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
            <p className="eyebrow">Conversa</p>
            <h1 className="text-xl font-semibold">Situações para treinar</h1>
          </div>
        </header>
        <p className="text-[13px] text-muted-foreground">
          Uma conversa guiada: você escolhe a resposta e recebe o retorno na
          hora. Nada é enviado a ninguém — o objetivo é treinar o que dizer.
        </p>
        <div className="flex flex-col gap-2.5">
          {roleplays.map((r) => (
            <button
              key={r.id}
              onClick={() => {
                setId(r.id)
                setTurno(0)
                setEscolhas([])
              }}
              className="surface flex items-start gap-3 p-3.5 text-left transition-colors hover:bg-muted/50"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-brand-soft text-brand-strong">
                <MessageSquare className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-semibold">{r.titulo}</p>
                <p className="text-[12px] leading-snug text-muted-foreground">
                  {r.contexto}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {r.turnos.length} turnos · {r.personagem}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (turno >= roteiro.turnos.length) {
    const notas = escolhas.map((e, i) => roteiro.turnos[i].opcoes[e].nota)
    const otimas = notas.filter((n) => n === 'otimo').length
    const xp = otimas * 10
    const concluir = () => {
      dispatch({
        type: 'COMPLETAR_LICAO',
        payload: {
          lesson: {
            id: `rp-${roteiro.id}`,
            titulo: roteiro.titulo,
            resumo: roteiro.objetivo,
            xp,
            exercises: [],
          },
          acertos: otimas,
          erros: notas.filter((n) => n === 'fraco').length,
          tipo: 'revisao',
          perfeita: otimas === roteiro.turnos.length,
          xpReal: xp,
        },
      })
      tocarSom('conclusao')
      setId(null)
      navigate('/praticar')
    }

    return (
      <div className="flex flex-col gap-5 pb-6">
        <header className="flex items-center gap-3">
          <button
            onClick={() => setId(null)}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Voltar"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <p className="eyebrow">Retorno da conversa</p>
            <h1 className="text-xl font-semibold">{roteiro.titulo}</h1>
          </div>
        </header>

        <Cartao className="border-brand/30 bg-brand-soft/40">
          <p className="text-[13px] font-semibold text-brand-strong">
            {otimas} de {roteiro.turnos.length} respostas no melhor caminho
          </p>
          <p className="mt-1 text-[12px] text-foreground/80">
            Objetivo desta conversa: {roteiro.objetivo}
          </p>
        </Cartao>

        <ol className="flex flex-col gap-2.5">
          {roteiro.turnos.map((t, i) => {
            const op = t.opcoes[escolhas[i]]
            return (
              <li
                key={i}
                className={cn('rounded-lg border-2 p-3', corNota[op.nota])}
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  Turno {i + 1}
                </p>
                <p className="mt-1 text-[13px] italic text-foreground/70">
                  “{t.fala}”
                </p>
                <p className="mt-2 text-[13px] font-medium">Você: {op.texto}</p>
                <p className="mt-1 text-[12px] text-foreground/80">
                  {op.feedback}
                </p>
              </li>
            )
          })}
        </ol>

        <Botao larguraTotal tamanho="lg" onClick={concluir}>
          Concluir · +{xp} XP
        </Botao>
      </div>
    )
  }

  const atual = roteiro.turnos[turno]

  return (
    <div className="flex flex-col gap-5 pb-6">
      <header className="flex items-center gap-3">
        <button
          onClick={() => setId(null)}
          className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Sair da conversa"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold">{roteiro.titulo}</p>
          <p className="truncate text-[11px] text-muted-foreground">
            {roteiro.personagem}
          </p>
        </div>
        <Etiqueta tom="info">
          {turno + 1}/{roteiro.turnos.length}
        </Etiqueta>
      </header>

      <Cartao className="border-none bg-muted/50">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Contexto
        </p>
        <p className="mt-1 text-[12px] leading-relaxed text-foreground/80">
          {roteiro.contexto}
        </p>
      </Cartao>

      <div className="flex gap-2.5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-foreground text-xs font-semibold text-background">
          {roteiro.personagem.charAt(0)}
        </span>
        <p className="rounded-lg rounded-tl-none border border-border bg-card p-3 text-[14px] leading-relaxed">
          {atual.fala}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Sua resposta
        </p>
        {opcoesApresentadas.map(({ op, i }) => (
          <button
            key={op.texto}
            onClick={() => {
              const novo = [...escolhas]
              novo[turno] = i
              setEscolhas(novo)
              setTurno((t) => t + 1)
              tocarSom(
                op.nota === 'otimo'
                  ? 'ok'
                  : op.nota === 'fraco'
                    ? 'erro'
                    : 'toque',
              )
            }}
            className={cn(
              'rounded-lg border-2 border-border bg-card p-3 text-left text-[13px] leading-relaxed transition-colors',
              'hover:border-brand hover:bg-brand-soft/40',
            )}
          >
            {op.texto}
          </button>
        ))}
      </div>

      {state.historico.length === 0 ? (
        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Check className="h-3 w-3" /> Cada escolha recebe retorno imediato no
          fim da conversa.
        </p>
      ) : null}
    </div>
  )
}
