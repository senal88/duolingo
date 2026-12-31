import * as React from 'react'
import { cn } from '@/lib/utils'

/* ---------- Barra de progresso ---------- */

export function Barra({
  valor,
  max = 100,
  tom = 'brand',
  altura = 'h-3',
  etiqueta,
  className,
}: {
  valor: number
  max?: number
  tom?: 'brand' | 'ink' | 'sage'
  altura?: string
  etiqueta?: string
  className?: string
}) {
  const pct = Math.max(0, Math.min(100, (valor / Math.max(1, max)) * 100))
  const cor =
    tom === 'brand'
      ? 'bg-brand'
      : tom === 'sage'
        ? 'bg-success'
        : 'bg-foreground'
  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-full bg-muted',
        altura,
        className,
      )}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={etiqueta}
    >
      <div
        className={cn(
          'h-full rounded-full transition-[width] duration-500 ease-out',
          cor,
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}

/* ---------- Cartão ---------- */

export function Cartao({
  children,
  className,
  as: Tag = 'div',
}: {
  children: React.ReactNode
  className?: string
  as?: React.ElementType
}) {
  return (
    <Tag
      className={cn(
        'surface p-4 shadow-[0_1px_2px_rgba(17,17,17,0.04)]',
        className,
      )}
    >
      {children}
    </Tag>
  )
}

/* ---------- Etiqueta ---------- */

export function Etiqueta({
  children,
  tom = 'neutro',
  className,
}: {
  children: React.ReactNode
  tom?: 'neutro' | 'marca' | 'sucesso' | 'info' | 'alerta'
  className?: string
}) {
  const tons: Record<string, string> = {
    neutro: 'bg-muted text-muted-foreground',
    marca: 'bg-brand-soft text-brand-strong',
    sucesso: 'bg-success-soft text-success',
    info: 'bg-info-soft text-info',
    alerta: 'bg-destructive-soft text-destructive',
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold',
        tons[tom],
        className,
      )}
    >
      {children}
    </span>
  )
}

/* ---------- Numeral grande de indicador ---------- */

export function Numero({
  valor,
  rotulo,
  sufixo,
  tom = 'ink',
}: {
  valor: React.ReactNode
  rotulo: string
  sufixo?: string
  tom?: 'ink' | 'brand' | 'sage'
}) {
  const cor =
    tom === 'brand'
      ? 'text-brand-strong'
      : tom === 'sage'
        ? 'text-success'
        : 'text-foreground'
  return (
    <div className="flex flex-col gap-0.5">
      <span className={cn('num text-3xl font-semibold leading-none', cor)}>
        {valor}
        {sufixo ? (
          <span className="ml-1 text-base font-medium">{sufixo}</span>
        ) : null}
      </span>
      <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
        {rotulo}
      </span>
    </div>
  )
}

/* ---------- Folha de diálogo simples ---------- */

export function Dialogo({
  aberto,
  onFechar,
  titulo,
  children,
  acoes,
}: {
  aberto: boolean
  onFechar: () => void
  titulo: string
  children: React.ReactNode
  acoes?: React.ReactNode
}) {
  React.useEffect(() => {
    if (!aberto) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFechar()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [aberto, onFechar])

  if (!aberto) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-6">
      <button
        aria-label="Fechar"
        className="absolute inset-0 h-full w-full cursor-default"
        onClick={onFechar}
        tabIndex={-1}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className="animate-rise relative w-full max-w-md rounded-t-2xl border border-border bg-card p-5 shadow-xl sm:rounded-lg"
      >
        <div className="mb-3 flex items-start justify-between gap-4">
          <h2 className="text-lg font-semibold">{titulo}</h2>
          <button
            onClick={onFechar}
            className="-mr-1.5 grid h-11 w-11 place-items-center rounded-full text-xl leading-none text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Fechar"
          >
            ×
          </button>
        </div>
        <div className="text-sm text-muted-foreground">{children}</div>
        {acoes ? <div className="mt-5 flex gap-2">{acoes}</div> : null}
      </div>
    </div>
  )
}
