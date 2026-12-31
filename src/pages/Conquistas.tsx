import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Trophy } from 'lucide-react'
import { Cartao, Etiqueta } from '@/components/ui/Primitivos'
import useAppStore from '@/stores/useAppStore'
import { CONQUISTAS, conquistadasDe } from '@/data/conquistas'
import { cn } from '@/lib/utils'

/* Galeria de conquistas: as 14 medalhas do curso, com a condição visível
   nas bloqueadas e a recompensa em XP/gemas. */

export default function Conquistas() {
  const navigate = useNavigate()
  const { state } = useAppStore()
  const ganhas = conquistadasDe(state)
  const total = CONQUISTAS.length

  return (
    <div className="flex flex-col gap-5 pb-6">
      <header className="flex items-center gap-3">
        <button
          onClick={() => navigate('/perfil')}
          className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Voltar"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <p className="eyebrow">Conquistas</p>
          <h1 className="flex items-center gap-2 text-xl font-semibold">
            <Trophy className="h-5 w-5 text-brand-strong" aria-hidden="true" />
            Medalhas
          </h1>
        </div>
        <Etiqueta tom="neutro" className="ml-auto">
          {ganhas.size}/{total}
        </Etiqueta>
      </header>

      <p className="text-[13px] leading-relaxed text-muted-foreground">
        Desbloqueie medalhas estudando: XP e gemas chegam na hora em que a
        condição é cumprida.
      </p>

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CONQUISTAS.map((c) => {
          const ok = ganhas.has(c.id)
          return (
            <li key={c.id}>
              <Cartao
                className={cn(
                  'flex h-full flex-col gap-2 transition-colors',
                  ok && 'border-brand/50 bg-brand-soft/40',
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'grid h-12 w-12 shrink-0 place-items-center rounded-md text-2xl',
                      ok ? 'bg-brand/15' : 'bg-muted grayscale opacity-45',
                    )}
                  >
                    {c.glyph}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={cn(
                        'text-[14px] font-semibold',
                        ok ? 'text-brand-strong' : 'text-muted-foreground',
                      )}
                    >
                      {c.titulo}
                    </p>
                    <p className="mt-0.5 text-[12px] leading-snug">
                      {ok ? (
                        <span className="text-foreground">{c.descricao}</span>
                      ) : (
                        <span className="text-muted-foreground">
                          {c.condicao}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
                <div className="mt-auto flex flex-wrap gap-1.5">
                  {ok ? (
                    <Etiqueta tom="sucesso">Desbloqueada</Etiqueta>
                  ) : (
                    <Etiqueta tom="neutro">Bloqueada</Etiqueta>
                  )}
                  {c.recompensa.xp ? (
                    <Etiqueta tom="neutro">+{c.recompensa.xp} XP</Etiqueta>
                  ) : null}
                  {c.recompensa.diamantes ? (
                    <Etiqueta tom="neutro">
                      +{c.recompensa.diamantes} gemas
                    </Etiqueta>
                  ) : null}
                </div>
              </Cartao>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
