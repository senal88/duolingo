import { Link } from 'react-router-dom'
import { BRAND } from '@/brand'
import { cn } from '@/lib/utils'

/** Marca do produto: wordmark tipográfico. A cor e a tipografia seguem o padrão TESS. */
export function BrandLockup({
  size = 'md',
  asLink = true,
  className,
}: {
  size?: 'sm' | 'md' | 'lg'
  asLink?: boolean
  className?: string
}) {
  const dims = {
    sm: { texto: 'text-[13px]', glyph: 'text-[15px]' },
    md: { texto: 'text-[15px]', glyph: 'text-[18px]' },
    lg: { texto: 'text-[22px]', glyph: 'text-[26px]' },
  }[size]

  const conteudo = (
    <span className={cn('inline-flex items-baseline gap-1.5', className)}>
      <span
        className={cn('leading-none text-brand', dims.glyph)}
        aria-hidden="true"
        style={{ fontFamily: 'Georgia, serif' }}
      >
        ◈
      </span>
      <span
        className={cn(
          'font-semibold leading-none tracking-[-0.01em] text-foreground',
          dims.texto,
        )}
      >
        {BRAND.nome}
      </span>
    </span>
  )

  if (!asLink) return conteudo
  return (
    <Link
      to="/"
      data-brand="header"
      aria-label={`${BRAND.nome} — início`}
      className="inline-flex items-center rounded-md outline-none transition-opacity hover:opacity-80"
    >
      {conteudo}
    </Link>
  )
}

/** Rodapé do produto. */
export function BrandBadge({ className }: { className?: string }) {
  return (
    <span
      data-brand="badge"
      className={cn(
        'inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground',
        className,
      )}
    >
      <span className="text-brand" aria-hidden="true">
        ◈
      </span>
      <span>{BRAND.nome}</span>
    </span>
  )
}
