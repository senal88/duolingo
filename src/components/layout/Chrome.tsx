import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import {
  Home,
  Compass,
  Shield,
  Store,
  User,
  Moon,
  Sun,
  Flame,
  Gem,
  Zap,
} from 'lucide-react'
import { BrandLockup, BrandBadge } from '@/components/brand/Brand'
import useAppStore, {
  energiaInfo,
  xpDoDia,
  erroNaFila,
} from '@/stores/useAppStore'
import { alternarTema, lerTema, type Tema } from '@/lib/theme'
import * as React from 'react'
import { ENERGY_MAX } from '@/data/mechanics'

const nav = [
  { rotulo: 'Aprender', icone: Home, caminho: '/' },
  { rotulo: 'Praticar', icone: Compass, caminho: '/praticar' },
  { rotulo: 'Liga', icone: Shield, caminho: '/liga' },
  { rotulo: 'Loja', icone: Store, caminho: '/loja' },
  { rotulo: 'Perfil', icone: User, caminho: '/perfil' },
]

function Medidor({
  icone: Icone,
  valor,
  rotulo,
  tom,
  dica,
}: {
  icone: React.ElementType
  valor: React.ReactNode
  rotulo: string
  tom: 'chama' | 'gema' | 'energia'
  dica?: string
}) {
  const cores = {
    chama: 'text-brand-strong',
    gema: 'text-info',
    energia: 'text-destructive',
  }[tom]
  return (
    <div
      className="flex items-center gap-1.5 rounded-md px-2 py-1 transition-colors hover:bg-muted"
      title={dica ?? rotulo}
    >
      <Icone className={cn('h-4 w-4', cores)} aria-hidden="true" />
      <span className={cn('num text-sm font-semibold', cores)}>{valor}</span>
      <span className="sr-only">{rotulo}</span>
    </div>
  )
}

export function Sidebar() {
  const { state } = useAppStore()
  const { pathname } = useLocation()
  const [tema, setTema] = React.useState<Tema>(() => lerTema())
  const energia = energiaInfo(state)
  const xp = xpDoDia(state)
  const erros = erroNaFila(state)
  const ativo = (caminho: string) =>
    caminho === '/' ? pathname === '/' : pathname.startsWith(caminho)

  return (
    <aside className="fixed left-0 top-0 z-30 hidden h-screen w-[248px] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex">
      <div className="px-5 pb-4 pt-6">
        <BrandLockup />
      </div>

      <nav
        className="flex-1 overflow-y-auto px-3"
        aria-label="Navegação principal"
      >
        <ul className="flex flex-col gap-1">
          {nav.map((item) => {
            const on = ativo(item.caminho)
            return (
              <li key={item.caminho}>
                <Link
                  to={item.caminho}
                  aria-current={on ? 'page' : undefined}
                  className={cn(
                    'group flex items-center gap-3 rounded-md px-3 py-2.5 text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors',
                    on
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
                  )}
                >
                  <item.icone
                    className={cn(
                      'h-5 w-5 shrink-0',
                      on
                        ? 'text-sidebar-primary'
                        : 'text-sidebar-foreground/55',
                    )}
                    aria-hidden="true"
                  />
                  {item.rotulo}
                  {item.caminho === '/praticar' && erros > 0 ? (
                    <span className="ml-auto grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[9px] font-bold text-destructive-foreground">
                      {erros}
                    </span>
                  ) : null}
                  {on ? (
                    <span
                      className="ml-auto h-1.5 w-1.5 rounded-full bg-sidebar-primary"
                      aria-hidden="true"
                    />
                  ) : null}
                </Link>
              </li>
            )
          })}
        </ul>

        <Link
          to="/missoes"
          className={cn(
            'mt-3 flex items-center justify-between rounded-lg border border-white/10 bg-white/5 p-3 transition-colors hover:bg-white/10',
            ativo('/missoes') && 'ring-1 ring-sidebar-primary/60',
          )}
        >
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-sidebar-foreground/55">
            Meta de hoje
          </span>
          <span className="num text-[11px] text-sidebar-foreground/80">
            {Math.min(xp, state.metaDiaria)}/{state.metaDiaria}
          </span>
        </Link>

        <div className="mt-3 rounded-lg border border-white/10 bg-white/5 p-3">
          <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-sidebar-primary transition-[width] duration-500"
              style={{
                width: `${Math.min(100, (xp / state.metaDiaria) * 100)}%`,
              }}
            />
          </div>
          <p className="mt-2 text-[11px] leading-snug text-sidebar-foreground/50">
            {xp >= state.metaDiaria
              ? 'Meta cumprida. O que vier agora é ganho.'
              : `Faltam ${state.metaDiaria - xp} XP para fechar o dia.`}
          </p>
        </div>
      </nav>

      <div className="border-t border-white/10 px-5 py-4">
        <div className="mb-3 flex flex-wrap items-center gap-1">
          <Medidor
            icone={Flame}
            valor={state.ofensiva}
            rotulo="ofensiva em dias"
            tom="chama"
            dica="Dias seguidos de estudo"
          />
          <Medidor
            icone={Gem}
            valor={state.gems}
            rotulo="gemas"
            tom="gema"
            dica="Gemas para a loja"
          />
          <Medidor
            icone={Zap}
            valor={energia.ilimitada ? '∞' : `${state.energia}/${ENERGY_MAX}`}
            rotulo="energia"
            tom="energia"
            dica={
              energia.ilimitada
                ? 'Energia ilimitada no seu plano'
                : `Próxima energia em ${energia.proximaEmMin} min`
            }
          />
        </div>
        <button
          onClick={() => setTema(alternarTema(tema))}
          className="mb-3 flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-[12px] text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
          aria-label={
            tema === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'
          }
        >
          {tema === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
          {tema === 'dark' ? 'Tema claro' : 'Tema escuro'}
        </button>
        <BrandBadge className="text-sidebar-foreground/45 hover:text-sidebar-foreground" />
      </div>
    </aside>
  )
}

export function BottomNav() {
  const { pathname } = useLocation()
  const { state } = useAppStore()
  const erros = erroNaFila(state)
  const ativo = (caminho: string) =>
    caminho === '/' ? pathname === '/' : pathname.startsWith(caminho)
  return (
    <nav
      className="pb-safe fixed bottom-0 left-0 z-40 w-full border-t border-border bg-card/95 backdrop-blur lg:hidden"
      aria-label="Navegação principal"
    >
      <ul className="flex items-stretch justify-around px-1">
        {nav.map((item) => {
          const on = ativo(item.caminho)
          return (
            <li key={item.caminho} className="flex-1">
              <Link
                to={item.caminho}
                aria-current={on ? 'page' : undefined}
                className={cn(
                  'relative flex h-16 flex-col items-center justify-center gap-1 text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors',
                  on ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                <item.icone
                  className={cn(
                    'h-5 w-5',
                    on ? 'text-brand-strong' : 'text-muted-foreground',
                  )}
                  aria-hidden="true"
                />
                {item.rotulo}
                {item.caminho === '/praticar' && erros > 0 ? (
                  <span className="absolute right-3 top-2 grid h-3.5 min-w-3.5 place-items-center rounded-full bg-destructive px-1 text-[8px] font-bold text-destructive-foreground">
                    {erros}
                  </span>
                ) : null}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function TopBar() {
  const { state } = useAppStore()
  const energia = energiaInfo(state)
  return (
    <header className="sticky top-0 z-20 -mx-3 mb-4 flex items-center justify-between gap-2 border-b border-border bg-background/95 px-3 py-2.5 backdrop-blur sm:-mx-4 sm:px-4 lg:hidden">
      <BrandLockup size="sm" />
      <div className="flex items-center gap-0.5">
        <Medidor
          icone={Flame}
          valor={state.ofensiva}
          rotulo="ofensiva"
          tom="chama"
        />
        <Medidor icone={Gem} valor={state.gems} rotulo="gemas" tom="gema" />
        <Medidor
          icone={Zap}
          valor={energia.ilimitada ? '∞' : state.energia}
          rotulo="energia"
          tom="energia"
        />
      </div>
    </header>
  )
}
