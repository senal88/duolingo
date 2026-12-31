import * as React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Check,
  Lock,
  Star,
  Play,
  ChevronRight,
  BookOpen,
  Quote,
  Gift,
  UserPlus,
} from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Barra, Cartao, Dialogo, Etiqueta } from '@/components/ui/Primitivos'
import { AvisoPlano } from '@/components/aula/Anuncio'
import { SecaoUltraMax } from '@/components/ultra/UltraMax'
import { CartaoNivel } from '@/components/nivel/CartaoNivel'
import { limiteDeBanda, unidadeLiberada } from '@/lib/nivelamento'
import { NIVEIS_CEFR } from '@/data/nivelamento'
import { temSessao } from '@/lib/backend'
import useAppStore, {
  proximaLicao,
  xpDoDia,
  missoesDiariasFeitas,
} from '@/stores/useAppStore'
import { stories, tracks, units, type Lesson } from '@/data/curriculum'
import { dailyQuests } from '@/data/mechanics'
import { cn } from '@/lib/utils'
import { tocarSom } from '@/lib/som'

type Estado = 'concluida' | 'atual' | 'bloqueada'

const corDaUnidade: Record<string, string> = {
  brand: 'border-brand/40 bg-brand-soft text-brand-strong',
  ink: 'border-border bg-muted text-foreground',
  sage: 'border-success/30 bg-success-soft text-success',
  slate: 'border-info/30 bg-info-soft text-info',
}

export default function Trilha() {
  const { state } = useAppStore()
  const navigate = useNavigate()
  const [guia, setGuia] = React.useState<string | null>(null)
  // Sessão lida uma vez por montagem: banner aparece só para visitante.
  const [logado] = React.useState(() => temSessao())

  const proximo = React.useMemo(() => proximaLicao(state), [state])
  const xpHoje = xpDoDia(state)
  const metaBatida = xpHoje >= state.metaDiaria
  const feitasHoje = missoesDiariasFeitas(state)
  const pendentes = dailyQuests.filter(
    (q) => !state.diarias.resgatadas.includes(q.id),
  ).length

  const statusDe = (lesson: Lesson): Estado => {
    if (state.licoesConcluidas.includes(lesson.id)) return 'concluida'
    if (proximo && proximo.lesson.id === lesson.id) return 'atual'
    return 'bloqueada'
  }

  return (
    <div className="flex flex-col gap-7 pb-6">
      <section className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Sua trilha</p>
            <h1 className="mt-1 text-2xl font-semibold leading-tight">
              {metaBatida ? 'Dia fechado. Bom trabalho.' : 'Um passo por vez.'}
            </h1>
          </div>
          <Etiqueta tom={metaBatida ? 'sucesso' : 'marca'}>
            {metaBatida
              ? 'Meta cumprida'
              : `${Math.max(0, state.metaDiaria - xpHoje)} XP para a meta`}
          </Etiqueta>
        </div>
        <Barra
          valor={xpHoje}
          max={state.metaDiaria}
          etiqueta="Progresso da meta diária"
        />
        <div className="flex items-center justify-between text-[12px] text-muted-foreground">
          <span>
            {xpHoje} de {state.metaDiaria} XP hoje
          </span>
          <Link
            to="/missoes"
            className="font-medium text-brand-strong hover:underline"
          >
            missões {feitasHoje}/{dailyQuests.length}
          </Link>
        </div>
      </section>

      <AvisoPlano />

      {/* Nivelamento: escolha inicial ("do zero" ou teste) e atalho para o teste */}
      <CartaoNivel />

      {/* Banner de cadastro (visitante sem sessão) */}
      {!logado ? (
        <Link
          to="/conta"
          className="surface flex items-center gap-3 border-brand/40 bg-brand-soft/60 p-4 transition-colors hover:bg-brand-soft"
        >
          <span
            className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-brand text-brand-foreground"
            aria-hidden="true"
          >
            <UserPlus className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] font-semibold text-brand-strong">
              Crie sua conta grátis
            </span>
            <span className="block text-[12px] text-foreground/75">
              Salve seu progresso, XP e conquistas em qualquer aparelho. Sem
              verificação de e-mail — leva segundos.
            </span>
          </span>
          <ChevronRight
            className="h-4 w-4 shrink-0 text-brand-strong"
            aria-hidden="true"
          />
        </Link>
      ) : null}

      {/* Ultra Max — trilha customizada, sempre ativa */}
      <SecaoUltraMax />

      {/* Continuar */}
      {proximo ? (
        <Cartao className="flex flex-col items-stretch gap-3 border-brand/30 bg-brand-soft/50 sm:flex-row sm:items-center sm:gap-4">
          <div className="min-w-0 flex-1">
            <p className="eyebrow text-brand-strong">Continue de onde parou</p>
            <p className="mt-1 text-[15px] font-semibold">
              {proximo.lesson.titulo}
            </p>
            <p className="text-[13px] text-muted-foreground">
              {proximo.unidade.titulo} · +{proximo.lesson.xp} XP
            </p>
          </div>
          <Botao
            variante="dourado"
            larguraTotal
            className="sm:w-auto"
            onClick={() => {
              tocarSom('ok')
              navigate(`/licao/${proximo.lesson.id}`)
            }}
          >
            <Play className="mr-1.5 h-4 w-4" />
            Começar
          </Botao>
        </Cartao>
      ) : (
        <Cartao className="border-success/30 bg-success-soft">
          <p className="text-sm font-semibold text-success">
            Trilhas concluídas
          </p>
          <p className="mt-1 text-sm text-foreground/80">
            Tudo feito. Use a revisão de erros e os desafios para manter o
            hábito.
          </p>
        </Cartao>
      )}

      {/* Missão do dia */}
      <Link
        to="/missoes"
        className="surface flex items-center gap-3 p-3.5 transition-colors hover:bg-muted/40"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-brand-soft text-brand-strong">
          <Gift className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold">
            {pendentes > 0
              ? `${pendentes} missão(ões) para abrir hoje`
              : 'Missões do dia concluídas'}
          </p>
          <p className="truncate text-[12px] text-muted-foreground">
            Baus da diária, missão com amigo e desafio do mês
          </p>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
      </Link>

      {/* Unidades */}
      {tracks.map((trilha) => {
        const unidadesDaTrilha = units.filter((u) => u.trilhaId === trilha.id)
        if (!unidadesDaTrilha.length) return null
        return (
          <section key={trilha.id} className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="text-lg text-brand-strong" aria-hidden="true">
                {trilha.glyph}
              </span>
              <div>
                <h2 className="text-[15px] font-semibold">{trilha.titulo}</h2>
                <p className="text-[12px] text-muted-foreground">
                  {trilha.descricao}
                </p>
              </div>
            </div>

            {unidadesDaTrilha.map((unidade) => {
              const unidadeIdx = units.indexOf(unidade)
              // Com nível aceito, unidades acima do degrau ficam trancadas (moeda não libera aula).
              const travada =
                state.nivelamento.aceito === true &&
                NIVEIS_CEFR.some((n) => n.unidadeId === unidade.id) &&
                !unidadeLiberada(unidade.id, limiteDeBanda(state.nivelamento))
              const feitas = unidade.lessons.filter((l) =>
                state.licoesConcluidas.includes(l.id),
              ).length
              return (
                <div key={unidade.id} className="flex flex-col gap-3">
                  <button
                    onClick={() => setGuia(unidade.id)}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 rounded-lg border p-3.5 text-left transition-colors hover:brightness-[0.98]',
                      corDaUnidade[unidade.accent],
                    )}
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-70">
                        Unidade {unidadeIdx + 1} · {feitas}/
                        {unidade.lessons.length}
                      </p>
                      <p className="mt-0.5 truncate text-[15px] font-semibold">
                        {unidade.titulo}
                      </p>
                      <p className="truncate text-[12px] opacity-75">
                        {unidade.descricao}
                      </p>
                    </div>
                    <ChevronRight
                      className="h-5 w-5 shrink-0 opacity-60"
                      aria-hidden="true"
                    />
                  </button>

                  <ol className="relative ml-3 flex flex-col gap-2 border-l border-dashed border-border pl-6">
                    {unidade.lessons.map((lesson) => {
                      const st = travada ? 'bloqueada' : statusDe(lesson)
                      return (
                        <li key={lesson.id} className="relative">
                          <span
                            className={cn(
                              'absolute -left-[33px] top-3 grid h-6 w-6 place-items-center rounded-full border-2',
                              st === 'concluida'
                                ? 'border-brand bg-brand text-brand-foreground'
                                : st === 'atual'
                                  ? 'animate-pulse border-brand bg-card text-brand-strong'
                                  : 'border-border bg-card text-muted-foreground',
                            )}
                            aria-hidden="true"
                          >
                            {st === 'concluida' ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : st === 'atual' ? (
                              <Star className="h-3 w-3 fill-current" />
                            ) : (
                              <Lock className="h-3 w-3" />
                            )}
                          </span>

                          <div
                            className={cn(
                              'flex items-center justify-between gap-3 rounded-lg border p-3 transition-colors',
                              st === 'bloqueada'
                                ? 'border-border bg-muted/40'
                                : 'border-border bg-card hover:bg-muted/40',
                            )}
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p
                                  className={cn(
                                    'truncate text-[14px] font-medium',
                                    st === 'bloqueada' &&
                                      'text-muted-foreground',
                                  )}
                                >
                                  {lesson.titulo}
                                </p>
                                {lesson.legendary ? (
                                  <Etiqueta tom="marca">Desafio</Etiqueta>
                                ) : null}
                              </div>
                              <p className="truncate text-[12px] text-muted-foreground">
                                {lesson.resumo}
                              </p>
                            </div>
                            {st === 'bloqueada' ? (
                              <span className="shrink-0 text-[11px] text-muted-foreground">
                                +{lesson.xp} XP
                              </span>
                            ) : (
                              <Botao
                                variante={st === 'atual' ? 'dourado' : 'quieto'}
                                tamanho="sm"
                                onClick={() =>
                                  navigate(
                                    st === 'atual'
                                      ? `/licao/${lesson.id}${lesson.legendary ? '?modo=desafio' : ''}`
                                      : `/licao/${lesson.id}`,
                                  )
                                }
                              >
                                {st === 'concluida' ? 'Revisar' : 'Começar'}
                              </Botao>
                            )}
                          </div>
                        </li>
                      )
                    })}
                  </ol>
                </div>
              )
            })}
          </section>
        )
      })}

      {/* Histórias */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-brand-strong" aria-hidden="true" />
          <h2 className="text-[15px] font-semibold">Histórias</h2>
        </div>
        <p className="text-[13px] text-muted-foreground">
          Casos curtos em inglês para ler no intervalo. Cada um termina com uma
          pergunta.
        </p>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {stories.map((s) => (
            <Link
              key={s.id}
              to={`/historia/${s.id}`}
              className="surface flex flex-col gap-2 p-3.5 transition-colors hover:bg-muted/50"
            >
              <div className="flex items-center justify-between">
                <Etiqueta tom="info">{s.minutos} min</Etiqueta>
                <Quote
                  className="h-3.5 w-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
              </div>
              <p className="text-[14px] font-medium">{s.titulo}</p>
              <p className="line-clamp-2 text-[12px] text-muted-foreground">
                {s.paragrafos[0]}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <Dialogo
        aberto={guia !== null}
        onFechar={() => setGuia(null)}
        titulo={units.find((u) => u.id === guia)?.titulo ?? ''}
        acoes={
          <Botao
            larguraTotal
            onClick={() => {
              const u = units.find((x) => x.id === guia)
              const l =
                u?.lessons.find(
                  (x) => !state.licoesConcluidas.includes(x.id),
                ) ?? u?.lessons[0]
              setGuia(null)
              if (l) navigate(`/licao/${l.id}`)
            }}
          >
            Ir para a lição
          </Botao>
        }
      >
        <p className="mb-3">{units.find((u) => u.id === guia)?.descricao}</p>
        <ul className="flex flex-col gap-2">
          {(units.find((u) => u.id === guia)?.lessons ?? []).map((l) => (
            <li key={l.id} className="flex items-center gap-2 text-[13px]">
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  state.licoesConcluidas.includes(l.id)
                    ? 'bg-success'
                    : 'bg-border',
                )}
              />
              <span
                className={
                  state.licoesConcluidas.includes(l.id) ? 'text-foreground' : ''
                }
              >
                {l.titulo}
              </span>
            </li>
          ))}
        </ul>
      </Dialogo>
    </div>
  )
}
