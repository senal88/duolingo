import { Link } from 'react-router-dom'
import { BRAND } from '@/brand'
import { cn } from '@/lib/utils'

/** Marca do app: folha oficial + wordmark TESS. Canto superior esquerdo, link para a home. */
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
    sm: { folha: 18, texto: 'text-[13px]', gap: 'gap-1.5' },
    md: { folha: 24, texto: 'text-[15px]', gap: 'gap-2' },
    lg: { folha: 34, texto: 'text-[22px]', gap: 'gap-2.5' },
  }[size]

  const conteudo = (
    <span className={cn('inline-flex items-center', dims.gap, className)}>
      <img
        src={BRAND.folha}
        alt=""
        aria-hidden="true"
        width={dims.folha}
        height={dims.folha}
        className="object-contain"
      />
      <span
        className={cn(
          'font-semibold uppercase leading-none tracking-[0.28em] text-foreground',
          dims.texto,
        )}
      >
        TESS
      </span>
      <span className="sr-only">{BRAND.assinatura}</span>
    </span>
  )

  if (!asLink) return conteudo
  return (
    <Link
      to="/"
      data-brand="header"
      aria-label="TESS — início"
      className="inline-flex items-center rounded-md outline-none transition-opacity hover:opacity-80"
    >
      {conteudo}
    </Link>
  )
}

/** Selo do rodapé: link para o site oficial da marca. */
export function BrandBadge({ className }: { className?: string }) {
  return (
    <a
      data-brand="badge"
      href={BRAND.site}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="TESS — site oficial"
      className={cn(
        'inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground',
        className,
      )}
    >
      <img
        src={BRAND.folha}
        alt=""
        aria-hidden="true"
        width={12}
        height={12}
        className="opacity-70"
      />
      <span>tessdigital.com.br</span>
    </a>
  )
}
