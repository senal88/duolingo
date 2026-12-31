import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Users, Check, Flame } from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Barra, Cartao, Etiqueta } from '@/components/ui/Primitivos'
import useAppStore, { missaoAmigoInfo } from '@/stores/useAppStore'
import { friendQuest } from '@/data/mechanics'
import { lastNDays, weekdayShort } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { tocarSom } from '@/lib/som'

/* Missão com amigo e ofensiva compartilhada: os dois lados somam,
   o prêmio é dividido, e a sequência de cada um aparece por dia. */

export default function PraticarAmigo() {
  const navigate = useNavigate()
  const { state, dispatch } = useAppStore()
  const missao = missaoAmigoInfo(state)
  const semana = lastNDays(7)

  const meusDias = new Set(state.historico.map((h) => h.dia))

  const resgatar = () => {
    dispatch({ type: 'RESGATAR_AMIGO' })
    tocarSom('conclusao')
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
        <div>
          <p className="eyebrow">Com amigo</p>
          <h1 className="text-xl font-semibold">
            Missão e ofensiva compartilhada
          </h1>
        </div>
      </header>

      <Cartao>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[14px] font-semibold">
              <Users className="h-4 w-4 text-info" /> {friendQuest.titulo}
            </p>
            <p className="mt-1 text-[12px] leading-snug text-muted-foreground">
              {friendQuest.descricao}
            </p>
          </div>
          <Etiqueta tom={missao.completa ? 'sucesso' : 'info'}>
            {missao.completa ? 'concluída' : `${friendQuest.dias} dias`}
          </Etiqueta>
        </div>

        <div className="mt-4 flex items-end gap-3">
          <div className="flex-1">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Você</span>
              <span className="num">{missao.xpEu} XP</span>
            </div>
            <Barra
              valor={missao.xpEu}
              max={friendQuest.alvo}
              altura="h-1.5"
              className="mt-1"
            />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>{state.amigos[0]?.nome ?? 'Amigo'}</span>
              <span className="num">{missao.xpAmigo} XP</span>
            </div>
            <Barra
              valor={missao.xpAmigo}
              max={friendQuest.alvo}
              altura="h-1.5"
              className="mt-1"
              tom="sage"
            />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-md bg-muted/60 p-3">
          <div>
            <p className="text-[12px] font-semibold">
              {missao.total} de {friendQuest.alvo} XP somados
            </p>
            <p className="text-[11px] text-muted-foreground">
              Prêmio: {friendQuest.recompensa.gems} gemas +{' '}
              {friendQuest.recompensa.minutosDeImpulso} min de impulso
            </p>
          </div>
          {missao.resgatada ? (
            <Etiqueta tom="sucesso">recebido</Etiqueta>
          ) : missao.completa ? (
            <Botao tamanho="sm" variante="dourado" onClick={resgatar}>
              Resgatar
            </Botao>
          ) : (
            <span className="text-[11px] text-muted-foreground">
              faltam {friendQuest.alvo - missao.total} XP
            </span>
          )}
        </div>
      </Cartao>

      <Cartao>
        <p className="flex items-center gap-1.5 text-[14px] font-semibold">
          <Flame className="h-4 w-4 text-brand-strong" /> Ofensiva compartilhada
        </p>
        <p className="mt-1 text-[12px] leading-snug text-muted-foreground">
          A sua sequência e a de cada amigo, dia por dia. Se um falha, o outro é
          avisado.
        </p>

        <ul className="mt-3 flex flex-col gap-3">
          {state.amigos.map((a, i) => {
            const diasAmigo = new Set(
              semana.filter((_, idx) => {
                // o amigo segue um padrão estável por pessoa, para não parecer aleatório
                if (i === 0) return true
                if (i === 1) return idx % 4 !== 2
                return idx % 3 !== 1
              }),
            )
            const mantidos = semana.filter((d) => diasAmigo.has(d)).length
            return (
              <li key={a.id} className="flex items-center gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-muted text-[11px] font-semibold">
                  {a.inicial}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <p className="truncate text-[12px] font-medium">{a.nome}</p>
                    <span className="num shrink-0 text-[11px] text-brand-strong">
                      {a.ofensiva + (meusDias.size > 0 ? 1 : 0)} dias
                    </span>
                  </div>
                  <div className="mt-1 flex gap-1">
                    {semana.map((d) => (
                      <span
                        key={d}
                        className={cn(
                          'grid h-5 flex-1 place-items-center rounded text-[9px]',
                          diasAmigo.has(d)
                            ? meusDias.has(d)
                              ? 'bg-brand text-brand-foreground'
                              : 'bg-brand/30 text-foreground'
                            : 'bg-muted text-muted-foreground',
                        )}
                        title={`${weekdayShort(d)} · ${diasAmigo.has(d) ? 'fez' : 'faltou'}`}
                      >
                        {weekdayShort(d)}
                      </span>
                    ))}
                  </div>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {mantidos} de 7 dias nesta semana
                  </p>
                </div>
                {mantidos === 7 ? (
                  <Check className="h-4 w-4 text-success" />
                ) : null}
              </li>
            )
          })}
        </ul>

        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
          Aqui os amigos são de demonstração: o app não tem backend, então não
          há convite real ainda. A regra e o cálculo são os do produto.
        </p>
      </Cartao>
    </div>
  )
}
