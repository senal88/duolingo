import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Trophy, Gift, Check, Sparkles } from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Barra, Cartao, Etiqueta } from '@/components/ui/Primitivos'
import useAppStore, {
  missaoAmigoInfo,
  questConcluida,
  questProgresso,
} from '@/stores/useAppStore'
import {
  dailyQuests,
  friendQuest,
  monthlyChallenge,
  weeklyQuests,
} from '@/data/mechanics'
import { cn } from '@/lib/utils'
import { tocarSom } from '@/lib/som'

/* Missões: baús das diárias, semanais, missão com amigo e desafio do mês.
   O baú é a recompensa visual da missão cumprida — bronze, prata ou ouro. */

const CORES_BAU = {
  bronze: 'from-[#B4703F] to-[#8A5227]',
  prata: 'from-[#B9BDC2] to-[#8A8F95]',
  ouro: 'from-[#D4A52F] to-[#8A6812]',
} as const

function Bau({
  tipo,
  aberto,
}: {
  tipo: 'bronze' | 'prata' | 'ouro'
  aberto: boolean
}) {
  return (
    <span
      className={cn(
        'grid h-9 w-9 shrink-0 place-items-center rounded-md bg-gradient-to-br text-white transition-transform',
        CORES_BAU[tipo],
        aberto ? 'animate-pop' : 'opacity-90',
      )}
      aria-hidden="true"
    >
      {aberto ? <Sparkles className="h-4 w-4" /> : <Gift className="h-4 w-4" />}
    </span>
  )
}

export default function Missoes() {
  const navigate = useNavigate()
  const { state, dispatch } = useAppStore()
  const amigo = missaoAmigoInfo(state)

  const resgatarDiaria = (id: string) => {
    dispatch({ type: 'RESGATAR_MISSAO', payload: { id, diaria: true } })
    tocarSom('conclusao')
  }
  const resgatarSemanal = (id: string) => {
    dispatch({ type: 'RESGATAR_MISSAO', payload: { id, diaria: false } })
    tocarSom('conclusao')
  }

  const pontos = Math.min(monthlyChallenge.alvo, state.pontosMes)

  return (
    <div className="flex flex-col gap-5 pb-6">
      <header className="flex items-center gap-3">
        <button
          onClick={() => navigate('/')}
          className="-ml-2 grid h-11 w-11 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Voltar"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <p className="eyebrow">Missões</p>
          <h1 className="text-xl font-semibold">O que dá XP hoje</h1>
        </div>
      </header>

      {/* Desafio do mês */}
      <Cartao className="border-brand/30 bg-brand-soft/40">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-[13px] font-semibold text-brand-strong">
              <Trophy className="h-3.5 w-3.5" /> {monthlyChallenge.titulo}
            </p>
            <p className="mt-1 text-[12px] leading-snug text-foreground/80">
              {monthlyChallenge.alvo} pontos de missão no mês rendem o{' '}
              {monthlyChallenge.selo.toLowerCase()}.
            </p>
          </div>
          <span className="num shrink-0 text-[13px] font-semibold">
            {pontos}/{monthlyChallenge.alvo}
          </span>
        </div>
        <Barra
          valor={pontos}
          max={monthlyChallenge.alvo}
          className="mt-2.5"
          altura="h-1.5"
        />
        {pontos >= monthlyChallenge.alvo ? (
          <p className="mt-2 flex items-center gap-1.5 text-[12px] font-medium text-success">
            <Check className="h-3.5 w-3.5" /> Selo do mês conquistado
          </p>
        ) : (
          <p className="mt-2 text-[11px] text-muted-foreground">
            Missão diária vale 1 ponto · semanal vale 5 · missão com amigo vale
            5
          </p>
        )}
      </Cartao>

      {/* Diárias */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            Diárias
          </h2>
          <span className="text-[11px] text-muted-foreground">
            {
              dailyQuests.filter((q) =>
                questConcluida(q, state.diarias.progresso),
              ).length
            }{' '}
            de {dailyQuests.length}
          </span>
        </div>
        {dailyQuests.map((q) => {
          const feito = questProgresso(q, state.diarias.progresso)
          const completa = feito >= q.alvo
          const resgatada = state.diarias.resgatadas.includes(q.id)
          return (
            <div key={q.id} className="surface flex items-center gap-3 p-3">
              <Bau tipo={q.recompensa.bau ?? 'bronze'} aberto={resgatada} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium">{q.titulo}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <Barra
                    valor={feito}
                    max={q.alvo}
                    altura="h-1.5"
                    etiqueta={q.titulo}
                  />
                  <span className="num shrink-0 text-[11px] text-muted-foreground">
                    {feito}/{q.alvo}
                  </span>
                </div>
              </div>
              {resgatada ? (
                <Etiqueta tom="sucesso">baú aberto</Etiqueta>
              ) : completa ? (
                <Botao
                  tamanho="sm"
                  variante="dourado"
                  onClick={() => resgatarDiaria(q.id)}
                  className="h-11 shrink-0 px-4"
                >
                  Abrir baú
                </Botao>
              ) : (
                <span className="shrink-0 text-[11px] text-muted-foreground">
                  {q.recompensa.gems} gemas
                </span>
              )}
            </div>
          )
        })}
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          As três diárias renovam à meia-noite. Cada baú aberto também vale 1
          ponto no desafio do mês.
        </p>
      </section>

      {/* Semanais */}
      <section className="flex flex-col gap-2">
        <h2 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          Da semana
        </h2>
        {weeklyQuests.map((q) => {
          const feito = questProgresso(q, state.semanais.progresso)
          const completa = feito >= q.alvo
          const resgatada = state.semanais.resgatadas.includes(q.id)
          return (
            <div key={q.id} className="surface flex items-center gap-3 p-3">
              <Bau tipo={q.recompensa.bau ?? 'prata'} aberto={resgatada} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium">{q.titulo}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <Barra
                    valor={feito}
                    max={q.alvo}
                    altura="h-1.5"
                    etiqueta={q.titulo}
                  />
                  <span className="num shrink-0 text-[11px] text-muted-foreground">
                    {feito}/{q.alvo}
                  </span>
                </div>
              </div>
              {resgatada ? (
                <Etiqueta tom="sucesso">recebido</Etiqueta>
              ) : completa ? (
                <Botao
                  tamanho="sm"
                  variante="dourado"
                  onClick={() => resgatarSemanal(q.id)}
                  className="h-11 shrink-0 px-4"
                >
                  Resgatar
                </Botao>
              ) : (
                <span className="shrink-0 text-[11px] text-muted-foreground">
                  {q.recompensa.gems} gemas
                </span>
              )}
            </div>
          )
        })}
      </section>

      {/* Missão com amigo */}
      <section className="flex flex-col gap-2">
        <h2 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          Com amigo
        </h2>
        <Cartao>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[13px] font-semibold">{friendQuest.titulo}</p>
              <p className="mt-1 text-[12px] leading-snug text-muted-foreground">
                {amigo.total} de {friendQuest.alvo} XP somados com{' '}
                {state.amigos[0]?.nome ?? 'seu amigo'}.
              </p>
            </div>
            <Etiqueta tom={amigo.completa ? 'sucesso' : 'info'}>
              {amigo.resgatada
                ? 'recebido'
                : amigo.completa
                  ? 'pronto'
                  : `${friendQuest.dias} dias`}
            </Etiqueta>
          </div>
          <Barra
            valor={amigo.total}
            max={friendQuest.alvo}
            className="mt-2.5"
            altura="h-1.5"
          />
          <div className="mt-2.5 flex items-center justify-between">
            <p className="text-[11px] text-muted-foreground">
              Prêmio {friendQuest.recompensa.gems} gemas +{' '}
              {friendQuest.recompensa.minutosDeImpulso} min
            </p>
            {amigo.completa && !amigo.resgatada ? (
              <Botao
                tamanho="sm"
                variante="dourado"
                onClick={() => {
                  dispatch({ type: 'RESGATAR_AMIGO' })
                  tocarSom('conclusao')
                }}
                className="h-11 shrink-0 px-4"
              >
                Resgatar
              </Botao>
            ) : (
              <button
                onClick={() => navigate('/praticar/amigo')}
                className="inline-flex min-h-[44px] items-center text-[11px] font-medium text-brand-strong hover:underline"
              >
                Ver detalhes
              </button>
            )}
          </div>
        </Cartao>
      </section>
    </div>
  )
}
