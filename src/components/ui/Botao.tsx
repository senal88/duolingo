import * as React from 'react'
import { cn } from '@/lib/utils'

type Variante = 'tinta' | 'dourado' | 'quieto' | 'perigo'
type Tamanho = 'sm' | 'md' | 'lg'

const variantes: Record<Variante, string> = {
  tinta: 'btn-3d',
  dourado: 'btn-3d btn-3d-gold',
  quieto: 'btn-3d btn-3d-quiet',
  perigo:
    'inline-flex items-center justify-center rounded-lg border-b-[3px] bg-destructive font-semibold text-destructive-foreground transition-transform active:translate-y-[2px] active:border-b-0 disabled:opacity-50',
}

const tamanhos: Record<Tamanho, string> = {
  sm: 'h-9 px-3 text-[12px]',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-7 text-[15px]',
}

export interface BotaoProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante
  tamanho?: Tamanho
  larguraTotal?: boolean
}

/** Botão com peso tátil (o "afundar" do jogo), nas cores da marca. */
export const Botao = React.forwardRef<HTMLButtonElement, BotaoProps>(
  (
    { className, variante = 'tinta', tamanho = 'md', larguraTotal, ...props },
    ref,
  ) => (
    <button
      ref={ref}
      className={cn(
        variantes[variante],
        tamanhos[tamanho],
        larguraTotal && 'w-full',
        className,
      )}
      {...props}
    />
  ),
)
Botao.displayName = 'Botao'
