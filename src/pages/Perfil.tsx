import * as React from 'react'
import {
  Flame,
  Zap,
  Star,
  Trophy,
  Target,
  CalendarDays,
  Users,
  Award,
} from 'lucide-react'
import { Barra, Cartao, Etiqueta, Numero } from '@/components/ui/Primitivos'
import { Botao } from '@/components/ui/Botao'
import useAppStore, { nivelConquista, resumoMensal } from '@/stores/useAppStore'
import {
  achievements,
  dailyQuests,
  friendQuest,
  monthlyChallenge,
  plans,
  weeklyQuests,
} from '@/data/mechanics'
import { lastNDays, weekdayShort } from '@/lib/dates'
import { cn } from '@/lib/utils'

export default function Perfil() {
  const { state, dispatch } = useAppStore()
  const [aba, setAba] = React.useState<'conquistas' | 'missoes' | 'historico'>(
    'conquistas',
  )
  const resumo = resumoMensal(state)
  const semana = lastNDays(7)
  const limite = plans[state.plano]
  const diasEstudados = new Set(state.historico.map((h) => h.dia))

  const pontosMes =
    state.diarias.resgatadas.length + state.semanais.resgatadas.length * 5
  const mesesCompletos = state.desafiosConcluidos.length

  return (
    <div className="flex flex-col gap-6 pb-6">
      <header className="flex items-center gap-4">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-brand text-2xl font-semibold text-brand-foreground">
          {state.perfil.avatar}
        </span>
        <div className="min-w-0">
          <h1 className="text-xl font-semibold">{state.perfil.nome}</h1>
          <p className="text-[13px] text-muted-foreground">
            Plano {state.plano === 'super' ? 'completo' : 'grátis'} ·{' '}
            {state.licoesConcluidas.length} lições concluídas
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <Etiqueta tom="marca">
              <Flame className="h-3 w-3" /> {state.ofensiva} dias
            </Etiqueta>
            <Etiqueta tom="neutro">recorde {state.melhorOfensiva}</Etiqueta>
            {mesesCompletos > 0 ? (
              <Etiqueta tom="sucesso">
                <Award className="h-3 w-3" /> {mesesCompletos} selo(s)
              </Etiqueta>
            ) : null}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Cartao className="p-3">
          <Numero valor={state.xp} rotulo="XP total" tom="brand" />
        </Cartao>
        <Cartao className="p-3">
          <Numero valor={state.licoesPerfeitas} rotulo="perfeitas" tom="sage" />
        </Cartao>
        <Cartao className="p-3">
          <Numero valor={state.desafiosConcluidos.length} rotulo="desafios" />
        </Cartao>
        <Cartao className="p-3">
          <Numero valor={state.palavrasDominadas.length} rotulo="palavras" />
        </Cartao>
      </div>

      {/* Desafio do mês */}
      <Cartao className="border-brand/30 bg-brand-soft/40">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-[13px] font-semibold text-brand-strong">
              <Award className="h-3.5 w-3.5" /> {monthlyChallenge.titulo}
            </p>
            <p className="mt-1 text-[12px] leading-snug text-foreground/80">
              {monthlyChallenge.alvo} pontos de missão no mês rendem o selo no
              perfil.
            </p>
          </div>
          <span className="num shrink-0 text-[13px] font-semibold">
            {Math.min(pontosMes, monthlyChallenge.alvo)}/{monthlyChallenge.alvo}
          </span>
        </div>
        <Barra
          valor={pontosMes}
          max={monthlyChallenge.alvo}
          className="mt-2.5"
          altura="h-1.5"
          etiqueta="Progresso do desafio mensal"
        />
      </Cartao>

      {/* Missão com amigo */}
      <Cartao>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[13px] font-semibold">
              <Users className="h-3.5 w-3.5 text-info" /> {friendQuest.titulo}
            </p>
            <p className="mt-1 text-[12px] leading-snug text-muted-foreground">
              {friendQuest.descricao}
            </p>
          </div>
          <Etiqueta tom="info">{friendQuest.dias} dias</Etiqueta>
        </div>
        <div className="mt-3 flex flex-col gap-2">
          {state.amigos.slice(0, 2).map((a, i) => {
            const progresso = Math.min(
              friendQuest.alvo,
              Math.round(
                (state.xp / (friendQuest.alvo * 2)) * friendQuest.alvo,
              ) + (i === 0 ? 6 : 0),
            )
            return (
              <div key={a.id} className="flex items-center gap-2.5">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-muted text-[11px] font-semibold text-muted-foreground">
                  {a.inicial}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="truncate">{a.nome}</span>
                    <span className="num shrink-0 text-muted-foreground">
                      {progresso}/{friendQuest.alvo}
                    </span>
                  </div>
                  <Barra
                    valor={progresso}
                    max={friendQuest.alvo}
                    altura="h-1"
                    className="mt-1"
                  />
                </div>
              </div>
            )
          })}
        </div>
        <p className="mt-2.5 text-[11px] text-muted-foreground">
          Prêmio: {friendQuest.recompensa.gems} gemas +{' '}
          {friendQuest.recompensa.minutosDeImpulso} min de impulso, dividido
          entre os dois.
        </p>
      </Cartao>

      {/* Semana */}
      <Cartao>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarDays
              className="h-4 w-4 text-brand-strong"
              aria-hidden="true"
            />
            <p className="text-[14px] font-semibold">Últimos 7 dias</p>
          </div>
          <span className="text-[12px] text-muted-foreground">
            {semana.filter((d) => diasEstudados.has(d)).length} de 7
          </span>
        </div>
        <ul className="flex justify-between">
          {semana.map((d) => {
            const ativo = diasEstudados.has(d)
            const hoje = d === semana[semana.length - 1]
            return (
              <li key={d} className="flex flex-col items-center gap-1.5">
                <span className="text-[10px] font-medium uppercase text-muted-foreground">
                  {weekdayShort(d)}
                </span>
                <span
                  className={cn(
                    'grid h-8 w-8 place-items-center rounded-full text-[11px] font-semibold',
                    ativo
                      ? 'bg-brand text-brand-foreground'
                      : hoje
                        ? 'border-2 border-dashed border-brand text-brand-strong'
                        : 'bg-muted text-muted-foreground',
                  )}
                >
                  {ativo ? '✓' : ''}
                </span>
              </li>
            )
          })}
        </ul>
        {state.congelamentos > 0 ? (
          <p className="mt-3 text-[12px] text-muted-foreground">
            {state.congelamentos} congelamento(s) de ofensiva para um dia
            esquecido.
          </p>
        ) : null}
      </Cartao>

      <Cartao className="bg-muted/40">
        <p className="text-[13px] font-semibold">Este mês</p>
        <div className="mt-2 grid grid-cols-4 gap-2 text-center">
          {[
            ['XP', resumo.xp],
            ['lições', resumo.licoes],
            ['dias', resumo.dias],
            ['perfeitas', resumo.perfeitas],
          ].map(([rotulo, valor]) => (
            <div key={String(rotulo)}>
              <p className="num text-lg font-semibold">{valor}</p>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                {rotulo}
              </p>
            </div>
          ))}
        </div>
      </Cartao>

      {/* Abas */}
      <div className="flex flex-col gap-3">
        <div
          role="tablist"
          className="flex gap-1 rounded-lg border border-border bg-muted/50 p-1"
        >
          {(
            [
              ['conquistas', 'Conquistas'],
              ['missoes', 'Missões'],
              ['historico', 'Histórico'],
            ] as const
          ).map(([id, rotulo]) => (
            <button
              key={id}
              role="tab"
              aria-selected={aba === id}
              onClick={() => setAba(id)}
              className={cn(
                'flex-1 rounded-md px-3 py-1.5 text-[12px] font-semibold transition-colors',
                aba === id
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {rotulo}
            </button>
          ))}
        </div>

        {aba === 'conquistas' ? (
          <ul className="flex flex-col gap-2">
            {achievements.map((a) => {
              const { nivel, max, valor } = nivelConquista(state, a.id)
              const alvo = a.niveis[Math.min(nivel, a.niveis.length - 1)]
              return (
                <li
                  key={a.id}
                  className="surface flex items-center gap-3 p-3.5"
                >
                  <span
                    className={cn(
                      'grid h-11 w-11 shrink-0 place-items-center rounded-full text-lg',
                      nivel > 0
                        ? 'bg-brand-soft text-brand-strong'
                        : 'bg-muted text-muted-foreground',
                    )}
                    aria-hidden="true"
                  >
                    {a.glyph}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-[14px] font-semibold">{a.titulo}</p>
                      <span className="num text-[11px] text-muted-foreground">
                        {nivel}/{max}
                      </span>
                    </div>
                    <p className="text-[12px] text-muted-foreground">
                      {a.descricao}
                    </p>
                    <Barra
                      valor={Math.min(valor, alvo)}
                      max={alvo}
                      altura="h-1.5"
                      className="mt-2"
                      tom={nivel > 0 ? 'brand' : 'ink'}
                      etiqueta={`Progresso de ${a.titulo}`}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        ) : null}

        {aba === 'missoes' ? (
          <div className="flex flex-col gap-4">
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                <Target className="h-3.5 w-3.5" /> Diárias
              </p>
              <ul className="flex flex-col gap-2">
                {dailyQuests.map((q) => (
                  <MissaoLinha
                    key={q.id}
                    quest={q}
                    progresso={state.diarias.progresso}
                    resgatadas={state.diarias.resgatadas}
                    diaria
                  />
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                <Trophy className="h-3.5 w-3.5" /> Semanais
              </p>
              <ul className="flex flex-col gap-2">
                {weeklyQuests.map((q) => (
                  <MissaoLinha
                    key={q.id}
                    quest={q}
                    progresso={state.semanais.progresso}
                    resgatadas={state.semanais.resgatadas}
                  />
                ))}
              </ul>
            </div>
            <p className="text-[12px] leading-relaxed text-muted-foreground">
              Cada missão cumprida vale 1 ponto no desafio do mês. A missão
              semanal com amigo vale 5.
            </p>
          </div>
        ) : null}

        {aba === 'historico' ? (
          state.historico.length === 0 ? (
            <p className="surface p-4 text-[13px] text-muted-foreground">
              Nada registrado ainda. Conclua a primeira lição para o histórico
              começar.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-lg border border-border">
              {state.historico.slice(0, 25).map((h, i) => (
                <li
                  key={`${h.dia}-${i}`}
                  className="flex items-center gap-3 bg-card px-3.5 py-2.5"
                >
                  <span
                    className={cn(
                      'grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px]',
                      h.perfeita
                        ? 'bg-success-soft text-success'
                        : 'bg-muted text-muted-foreground',
                    )}
                  >
                    {h.perfeita ? (
                      <Star className="h-3.5 w-3.5" />
                    ) : (
                      <Zap className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium">
                      {h.titulo}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {rotuloTipo(h.tipo)} · {h.acertos} certos · {h.erros}{' '}
                      erros
                    </p>
                  </div>
                  <span className="num shrink-0 text-[12px] font-semibold text-brand-strong">
                    +{h.xp} XP
                  </span>
                </li>
              ))}
            </ul>
          )
        ) : null}
      </div>

      <Cartao className="border-dashed">
        <p className="text-[13px] font-semibold">Seu plano hoje</p>
        <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
          {limite.energiaIlimitada
            ? 'Energia ilimitada, sem anúncio, erros sem limite e prática completa liberada.'
            : 'Energia limitada a 5 pontos, anúncio simulado entre lições, 5 erros por lição e 1 tentativa por desafio.'}
        </p>
      </Cartao>
    </div>
  )
}

function MissaoLinha({
  quest,
  progresso,
  resgatadas,
  diaria,
}: {
  quest: {
    id: string
    kind: string
    titulo: string
    alvo: number
    recompensa: { gems: number; xp?: number }
  }
  progresso: Record<string, number>
  resgatadas: string[]
  diaria?: boolean
}) {
  const { dispatch } = useAppStore()
  const feito = Math.min(quest.alvo, progresso[quest.kind] ?? 0)
  const completa = feito >= quest.alvo
  const resgatada = resgatadas.includes(quest.id)
  return (
    <li className="surface flex items-center gap-3 p-3">
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium">{quest.titulo}</p>
        <div className="mt-1.5 flex items-center gap-2">
          <Barra
            valor={feito}
            max={quest.alvo}
            altura="h-1.5"
            etiqueta={quest.titulo}
          />
          <span className="num shrink-0 text-[11px] text-muted-foreground">
            {feito}/{quest.alvo}
          </span>
        </div>
      </div>
      {resgatada ? (
        <Etiqueta tom="sucesso">recebido</Etiqueta>
      ) : completa ? (
        <Botao
          tamanho="sm"
          variante="dourado"
          onClick={() =>
            dispatch({
              type: 'RESGATAR_MISSAO',
              payload: { id: quest.id, diaria: !!diaria },
            })
          }
        >
          {quest.recompensa.gems} gemas
        </Botao>
      ) : (
        <span className="shrink-0 text-[11px] text-muted-foreground">
          {quest.recompensa.gems} gemas
        </span>
      )}
    </li>
  )
}

function rotuloTipo(tipo: string): string {
  return (
    {
      licao: 'Lição',
      revisao: 'Revisão',
      desafio: 'Desafio',
      historia: 'História',
      papel: 'Conversa',
      palavras: 'Palavras',
      loja: 'Loja',
      meta: 'Meta',
    }[tipo] ?? tipo
  )
}
