import { Shield, TrendingUp, TrendingDown, Info, Trophy } from 'lucide-react'
import { Cartao, Etiqueta } from '@/components/ui/Primitivos'
import useAppStore from '@/stores/useAppStore'
import { LIGAS } from '@/data/mechanics'
import { cn } from '@/lib/utils'
import { weekStart } from '@/lib/dates'

export default function Liga() {
  const { state } = useAppStore()
  const ranking = [...state.liga].sort((a, b) => b.xp - a.xp)
  const minhaPosicao = ranking.findIndex((m) => m.eu) + 1
  const zonaPromocao = 3
  const zonaRebaixamento = ranking.length - 2
  const semanaAtual = state.ligaSemana === weekStart()
  const lider = ranking[0]?.xp ?? 1

  return (
    <div className="flex flex-col gap-6 pb-6">
      <header className="flex flex-col items-center gap-2 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-soft text-brand-strong">
          <Shield className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-semibold">Liga {LIGAS[0]}</h1>
        <p className="max-w-sm text-[13px] text-muted-foreground">
          As {zonaPromocao} primeiras posições sobem de liga na virada da
          semana. As duas últimas descem.
        </p>
        <Etiqueta tom={semanaAtual ? 'marca' : 'neutro'}>
          {semanaAtual ? 'Semana em andamento' : 'Ranking reiniciado'}
        </Etiqueta>
      </header>

      <Cartao className="p-0">
        <ul className="divide-y divide-border">
          {ranking.map((m, i) => {
            const promove = i < zonaPromocao
            const cai = i >= zonaRebaixamento
            return (
              <li
                key={m.id}
                className={cn(
                  'flex items-center gap-3 px-4 py-3',
                  m.eu && 'bg-brand-soft/60',
                )}
              >
                <span
                  className={cn(
                    'num w-6 shrink-0 text-center text-sm font-semibold',
                    promove
                      ? 'text-success'
                      : cai
                        ? 'text-destructive'
                        : 'text-muted-foreground',
                  )}
                >
                  {i + 1}
                </span>
                <span
                  className={cn(
                    'grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-semibold',
                    m.eu
                      ? 'bg-brand text-brand-foreground'
                      : 'bg-muted text-muted-foreground',
                  )}
                  aria-hidden="true"
                >
                  {m.inicial}
                </span>
                <span
                  className={cn(
                    'flex-1 truncate text-[14px]',
                    m.eu && 'font-semibold',
                  )}
                >
                  {m.nome}
                </span>
                {promove ? (
                  <TrendingUp
                    className="h-3.5 w-3.5 text-success"
                    aria-label="zona de promoção"
                  />
                ) : cai ? (
                  <TrendingDown
                    className="h-3.5 w-3.5 text-destructive"
                    aria-label="zona de rebaixamento"
                  />
                ) : null}
                <span className="num w-16 shrink-0 text-right text-[13px] font-medium">
                  {m.xp} XP
                </span>
              </li>
            )
          })}
        </ul>
      </Cartao>

      <Cartao className="border-info/30 bg-info-soft">
        <div className="flex items-start gap-2.5">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-info"
            aria-hidden="true"
          />
          <p className="text-[13px] leading-relaxed text-foreground/80">
            Você está em <strong>{minhaPosicao}º lugar</strong>. A liderança
            está a <strong>{Math.max(0, lider - state.xp)} XP</strong> à frente.
            Cada lição, revisão e desafio conta.
          </p>
        </div>
      </Cartao>

      <Cartao>
        <p className="flex items-center gap-1.5 text-[13px] font-semibold">
          <Trophy className="h-3.5 w-3.5 text-brand-strong" /> Como a posição
          muda
        </p>
        <ul className="mt-2 flex flex-col gap-1.5 text-[12px] leading-relaxed text-muted-foreground">
          <li>· Lição comum: 20 a 25 XP</li>
          <li>· Lição perfeita: +5 XP</li>
          <li>· Desafio concluído: +20 XP</li>
          <li>· Impulso ativo: dobra o ganho</li>
        </ul>
      </Cartao>
    </div>
  )
}
