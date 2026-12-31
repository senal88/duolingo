import * as React from 'react'
import { cn } from '@/lib/utils'
import { Etiqueta } from '@/components/ui/Primitivos'
import type { Exercise } from '@/data/curriculum'
import { Volume2, Check, X, ArrowRight } from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { falarComVoz, pararFala } from '@/lib/voz'
import {
  opcoesEmbaralhadas,
  bancoEmbaralhado,
  tokensEmbaralhados,
  itensEmbaralhados,
} from '@/lib/apresentacao'

export type Resultado = { correto: boolean; resposta: string }

/** Fala com a voz preferida definida em Ajustes (padrão: melhor voz de inglês). */
function falar(texto: string) {
  falarComVoz(texto)
}

/* ---------- Tipos de exercício ---------- */

function Escolha({
  ex,
  travado,
  onResponder,
}: {
  ex: Extract<Exercise, { type: 'choice' | 'image' | 'listen' }>
  travado: boolean
  onResponder: (correto: boolean, resposta: string) => void
}) {
  const [sel, setSel] = React.useState<string | null>(null)
  // Ordem de apresentação da tentativa (permutação estável por ID de exercício);
  // a correção continua pelo ID, nunca pela posição.
  const opcoes = React.useMemo(
    () => opcoesEmbaralhadas(ex.id, ex.options),
    [ex],
  )
  const confirmar = () => {
    if (!sel) return
    const rotulo = ex.options.find((o) => o.id === sel)?.label ?? ''
    onResponder(sel === ex.correct, rotulo)
  }

  return (
    <div className="flex flex-col gap-4">
      {ex.type === 'listen' && (
        <button
          onClick={() => falar(ex.audio)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-border bg-card px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
        >
          <Volume2 className="h-4 w-4 text-brand-strong" />
          Ouvir de novo
        </button>
      )}

      <div
        className={cn(
          'grid gap-2.5',
          ex.type === 'image' ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1',
        )}
        role="radiogroup"
        aria-label={ex.prompt}
      >
        {opcoes.map((op: { id: string; label: string; glyph?: string }) => {
          const on = sel === op.id
          return (
            <button
              key={op.id}
              role="radio"
              aria-checked={on}
              disabled={travado}
              onClick={() => setSel(op.id)}
              className={cn(
                'group flex items-center gap-3 rounded-lg border-2 p-3 text-left transition-all',
                on
                  ? 'border-brand bg-brand-soft'
                  : 'border-border bg-card hover:border-foreground/25 hover:bg-muted',
              )}
            >
              {'glyph' in op && op.glyph ? (
                <span
                  className={cn(
                    'grid h-16 w-16 shrink-0 place-items-center rounded-md text-2xl',
                    on
                      ? 'bg-brand/15 text-brand-strong'
                      : 'bg-muted text-muted-foreground',
                  )}
                  aria-hidden="true"
                >
                  {op.glyph}
                </span>
              ) : null}
              <span
                className={cn(
                  'text-[15px] font-medium',
                  on ? 'text-brand-strong' : 'text-foreground',
                )}
              >
                {op.label}
              </span>
              {on ? (
                <Check className="ml-auto h-4 w-4 text-brand-strong" />
              ) : null}
            </button>
          )
        })}
      </div>

      <Botao
        onClick={confirmar}
        disabled={!sel || travado}
        larguraTotal
        tamanho="lg"
      >
        Verificar
      </Botao>
    </div>
  )
}

function Completar({
  ex,
  travado,
  onResponder,
}: {
  ex: Extract<Exercise, { type: 'fill' }>
  travado: boolean
  onResponder: (correto: boolean, resposta: string) => void
}) {
  const [sel, setSel] = React.useState<string | null>(null)
  // Banco embaralhado por tentativa: a certa não nasce sempre na 1ª posição.
  const banco = React.useMemo(() => bancoEmbaralhado(ex.id, ex.bank), [ex])
  const [antes, depois] = ex.sentence.split('{{}}')
  return (
    <div className="flex flex-col gap-6">
      <p className="text-lg leading-relaxed text-foreground">
        {antes}
        <span
          className={cn(
            'mx-1 inline-block min-w-[120px] rounded-md border-b-2 px-2 py-0.5 text-center font-semibold',
            sel
              ? 'border-brand text-brand-strong'
              : 'border-dashed border-input text-muted-foreground',
          )}
        >
          {sel ?? '...'}
        </span>
        {depois}
      </p>

      <div className="flex flex-wrap gap-2">
        {banco.map((t) => (
          <button
            key={t}
            disabled={travado}
            onClick={() => setSel(t)}
            className={cn(
              'rounded-lg border-2 px-4 py-2.5 text-sm font-medium transition-all',
              sel === t
                ? 'border-brand bg-brand-soft text-brand-strong'
                : 'border-border bg-card hover:bg-muted',
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <Botao
        onClick={() => sel && onResponder(sel === ex.correct, sel)}
        disabled={!sel || travado}
        larguraTotal
        tamanho="lg"
      >
        Verificar
      </Botao>
    </div>
  )
}

function Montar({
  ex,
  travado,
  onResponder,
}: {
  ex: Extract<Exercise, { type: 'build' }>
  travado: boolean
  onResponder: (correto: boolean, resposta: string) => void
}) {
  // Tokens apresentados em ordem embaralhada; a comparação é por conteúdo.
  const banco = React.useMemo(() => tokensEmbaralhados(ex.id, ex.bank), [ex])
  const [usadas, setUsadas] = React.useState<number[]>([])
  const escolhidas = usadas.map((i) => banco[i])

  const alternar = (i: number) => {
    if (travado) return
    setUsadas((u) => (u.includes(i) ? u.filter((x) => x !== i) : [...u, i]))
  }

  const verificar = () => {
    const igual =
      escolhidas.length === ex.correct.length &&
      escolhidas.every((w, i) => w === ex.correct[i])
    onResponder(igual, escolhidas.join(' '))
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="min-h-[68px] rounded-lg border-b-2 border-border bg-muted/50 p-3">
        <div className="flex flex-wrap gap-2">
          {usadas.length === 0 ? (
            <span className="text-sm text-muted-foreground">
              Toque nas palavras para montar a frase.
            </span>
          ) : (
            usadas.map((i) => (
              <button
                key={i}
                disabled={travado}
                onClick={() => alternar(i)}
                className="rounded-md border border-brand/40 bg-card px-2.5 py-1.5 text-sm font-medium text-brand-strong"
              >
                {banco[i]}
              </button>
            ))
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {banco.map((palavra, i) => {
          const usada = usadas.includes(i)
          return (
            <button
              key={`${palavra}-${i}`}
              disabled={usada || travado}
              onClick={() => alternar(i)}
              className={cn(
                'rounded-lg border-2 px-4 py-2.5 text-sm font-medium transition-all',
                usada
                  ? 'border-dashed border-border bg-muted text-transparent'
                  : 'border-border bg-card hover:bg-muted',
              )}
            >
              {palavra}
            </button>
          )
        })}
      </div>

      <Botao
        onClick={verificar}
        disabled={usadas.length === 0 || travado}
        larguraTotal
        tamanho="lg"
      >
        Verificar
      </Botao>
    </div>
  )
}

function Ordenar({
  ex,
  travado,
  onResponder,
}: {
  ex: Extract<Exercise, { type: 'order' }>
  travado: boolean
  onResponder: (correto: boolean, resposta: string) => void
}) {
  // Apresentação nunca abre com a solução montada (itensEmbaralhados garante).
  const exibidos = React.useMemo(
    () => itensEmbaralhados(ex.id, ex.items, ex.correct),
    [ex],
  )
  const [ordem, setOrdem] = React.useState<string[]>(exibidos.map((i) => i.id))

  const mover = (id: string, dir: -1 | 1) => {
    if (travado) return
    setOrdem((atual) => {
      const i = atual.indexOf(id)
      const j = i + dir
      if (i < 0 || j < 0 || j >= atual.length) return atual
      const copia = [...atual]
      ;[copia[i], copia[j]] = [copia[j], copia[i]]
      return copia
    })
  }

  const verificar = () => {
    const igual =
      ordem.length === ex.correct.length &&
      ordem.every((id, i) => id === ex.correct[i])
    const texto = ordem
      .map((id) => exibidos.find((it) => it.id === id)?.label ?? '')
      .join(' → ')
    onResponder(igual, texto)
  }

  return (
    <div className="flex flex-col gap-6">
      <ol className="flex flex-col gap-2">
        {ordem.map((id, idx) => {
          const item = ex.items.find((i) => i.id === id)
          return (
            <li
              key={id}
              className="flex items-center gap-3 rounded-lg border border-border bg-card p-3"
            >
              <span className="num grid h-7 w-7 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                {idx + 1}
              </span>
              <span className="flex-1 text-sm font-medium">{item?.label}</span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => mover(id, -1)}
                  disabled={idx === 0 || travado}
                  aria-label={`Mover "${item?.label}" para cima`}
                  className="grid h-9 w-9 place-items-center rounded-md border border-border text-sm text-muted-foreground transition-colors hover:bg-muted active:bg-muted disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  onClick={() => mover(id, 1)}
                  disabled={idx === ordem.length - 1 || travado}
                  aria-label={`Mover "${item?.label}" para baixo`}
                  className="grid h-9 w-9 place-items-center rounded-md border border-border text-sm text-muted-foreground transition-colors hover:bg-muted active:bg-muted disabled:opacity-30"
                >
                  ↓
                </button>
              </div>
            </li>
          )
        })}
      </ol>

      <Botao onClick={verificar} disabled={travado} larguraTotal tamanho="lg">
        Verificar
      </Botao>
    </div>
  )
}

function Falar({
  ex,
  travado,
  onResponder,
}: {
  ex: Extract<Exercise, { type: 'speak' }>
  travado: boolean
  onResponder: (correto: boolean, resposta: string) => void
}) {
  const [marcados, setMarcados] = React.useState<number[]>([])
  return (
    <div className="flex flex-col gap-5">
      <blockquote className="rounded-lg border-l-4 border-brand bg-brand-soft/60 p-4 text-lg font-medium leading-relaxed">
        {ex.target}
      </blockquote>

      <button
        onClick={() => falar(ex.target)}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-border bg-card px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
      >
        <Volume2 className="h-4 w-4 text-brand-strong" />
        Ouvir o modelo
      </button>

      <div className="rounded-lg border border-border bg-card p-4">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Marque o que você fez
        </p>
        <ul className="flex flex-col gap-2">
          {ex.checklist.map((item, i) => {
            const on = marcados.includes(i)
            return (
              <li key={item}>
                <button
                  onClick={() =>
                    setMarcados((m) =>
                      on ? m.filter((x) => x !== i) : [...m, i],
                    )
                  }
                  disabled={travado}
                  aria-pressed={on}
                  className="flex min-h-[44px] w-full items-center gap-3 py-1 text-left text-sm"
                >
                  <span
                    className={cn(
                      'grid h-5 w-5 shrink-0 place-items-center rounded border-2',
                      on
                        ? 'border-brand bg-brand text-brand-foreground'
                        : 'border-input',
                    )}
                  >
                    {on ? <Check className="h-3 w-3" /> : null}
                  </span>
                  <span
                    className={on ? 'text-foreground' : 'text-muted-foreground'}
                  >
                    {item}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <Botao
        onClick={() =>
          onResponder(marcados.length === ex.checklist.length, ex.target)
        }
        disabled={travado}
        larguraTotal
        tamanho="lg"
      >
        {marcados.length === ex.checklist.length ? 'Concluir' : 'Falar de novo'}
      </Botao>
    </div>
  )
}

/* ---------- Cartão de exercício com retorno ---------- */

export function Exercicio({
  ex,
  indice,
  total,
  travado,
  onResponder,
}: {
  ex: Exercise
  indice: number
  total: number
  travado: boolean
  onResponder: (correto: boolean, resposta: string) => void
}) {
  React.useEffect(() => {
    return () => pararFala()
  }, [ex.id])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <Etiqueta tom="neutro">
          Exercício {indice + 1} de {total}
        </Etiqueta>
        <Etiqueta tom="marca">{rotuloTipo(ex.type)}</Etiqueta>
      </div>

      <h2 className="text-xl font-semibold leading-snug">{ex.prompt}</h2>

      {ex.type === 'choice' || ex.type === 'image' || ex.type === 'listen' ? (
        <Escolha
          key={ex.id}
          ex={ex}
          travado={travado}
          onResponder={onResponder}
        />
      ) : null}
      {ex.type === 'fill' ? (
        <Completar
          key={ex.id}
          ex={ex}
          travado={travado}
          onResponder={onResponder}
        />
      ) : null}
      {ex.type === 'build' ? (
        <Montar
          key={ex.id}
          ex={ex}
          travado={travado}
          onResponder={onResponder}
        />
      ) : null}
      {ex.type === 'order' ? (
        <Ordenar
          key={ex.id}
          ex={ex}
          travado={travado}
          onResponder={onResponder}
        />
      ) : null}
      {ex.type === 'speak' ? (
        <Falar
          key={ex.id}
          ex={ex}
          travado={travado}
          onResponder={onResponder}
        />
      ) : null}
    </div>
  )
}

function rotuloTipo(tipo: Exercise['type']): string {
  return {
    choice: 'Escolha',
    image: 'Associação',
    build: 'Montar frase',
    fill: 'Completar',
    listen: 'Ouvir',
    speak: 'Falar',
    order: 'Sequência',
  }[tipo]
}

/* ---------- Retorno de acerto/erro ---------- */

export function Retorno({
  correto,
  explicacao,
  respostaCerta,
  onContinuar,
  ultimo,
  temEnergia,
}: {
  correto: boolean
  explicacao: string
  respostaCerta?: string
  onContinuar: () => void
  ultimo: boolean
  temEnergia: boolean
}) {
  return (
    <div
      className={cn(
        'animate-rise fixed inset-x-0 bottom-0 z-40 border-t px-4 py-4',
        correto
          ? 'border-success/30 bg-success-soft'
          : 'border-destructive/30 bg-destructive-soft',
      )}
      role="status"
      aria-live="polite"
    >
      <div className="mx-auto flex max-w-[680px] flex-col gap-3">
        <div className="flex items-start gap-3">
          <span
            className={cn(
              'mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-white',
              correto ? 'bg-success' : 'bg-destructive',
            )}
          >
            {correto ? (
              <Check className="h-4 w-4" />
            ) : (
              <X className="h-4 w-4" />
            )}
          </span>
          <div className="flex-1">
            <p
              className={cn(
                'text-sm font-semibold',
                correto ? 'text-success' : 'text-destructive',
              )}
            >
              {correto ? 'Correto' : 'Ainda não'}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-foreground/80">
              {explicacao}
            </p>
            {!correto && respostaCerta ? (
              <p className="mt-1.5 text-sm font-medium text-foreground">
                Resposta esperada: {respostaCerta}
              </p>
            ) : null}
          </div>
        </div>
        <Botao
          variante={correto ? 'tinta' : 'perigo'}
          larguraTotal
          tamanho="md"
          onClick={onContinuar}
          disabled={!temEnergia && !correto}
          className="inline-flex items-center justify-center gap-2"
        >
          {ultimo ? 'Concluir' : 'Continuar'}
          <ArrowRight className="h-4 w-4" />
        </Botao>
      </div>
    </div>
  )
}
