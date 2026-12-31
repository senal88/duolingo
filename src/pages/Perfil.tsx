import * as React from 'react'
import {
  Trophy,
  CalendarDays,
  Award,
  Users,
  Settings,
  Medal,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Barra, Cartao, Etiqueta, Numero } from '@/components/ui/Primitivos'
import { Botao } from '@/components/ui/Botao'
import useAppStore, {
  nivelConquista,
  resumoMensal,
  missaoAmigoInfo,
  erroNaFila,
} from '@/stores/useAppStore'
import { achievements, monthlyChallenge } from '@/data/mechanics'
import { lastNDays, weekdayShort } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { CartaoConta } from '@/components/conta/CartaoConta'

export default function Perfil() {
  const { state } = useAppStore()
  const navigate = useNavigate()
  const [aba, setAba] = React.useState<'conquistas' | 'historico'>('conquistas')
  const resumo = resumoMensal(state)
  const semana = lastNDays(7)
  const diasEstudados = new Set(state.historico.map((h) => h.dia))
  const amigo = missaoAmigoInfo(state)
  const pontos = Math.min(monthlyChallenge.alvo, state.pontosMes)
  const erros = erroNaFila(state)

  const posicao = state.liga.findIndex((m) => m.eu) + 1

  return (
    <div className="flex flex-col gap-6 pb-6">
      <header className="flex items-center gap-4">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-brand text-2xl font-semibold text-brand-foreground">
          {state.perfil.avatar}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-semibold">
            {state.perfil.nome}
          </h1>
          <p className="text-[13px] text-muted-foreground">
            Plano {state.plano === 'super' ? 'completo' : 'grátis'} ·{' '}
            {state.licoesConcluidas.length} lições
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <Etiqueta tom="marca">ofensiva {state.ofensiva}</Etiqueta>
            <Etiqueta tom="neutro">recorde {state.melhorOfensiva}</Etiqueta>
            <Etiqueta tom="info">{posicao}º na liga</Etiqueta>
          </div>
        </div>
        <Link
          to="/ajustes"
          aria-label="Ajustes"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Settings className="h-4 w-4" />
        </Link>
      </header>

      <CartaoConta />

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Cartao className="min-w-0 p-3">
          <Numero valor={state.xp} rotulo="XP total" tom="brand" />
        </Cartao>
        <Cartao className="min-w-0 p-3">
          <Numero valor={state.licoesPerfeitas} rotulo="perfeitas" tom="sage" />
        </Cartao>
        <Cartao className="min-w-0 p-3">
          <Numero valor={state.desafiosConcluidos.length} rotulo="desafios" />
        </Cartao>
        <Cartao className="min-w-0 p-3">
          <Numero valor={erros} rotulo="na revisão" />
        </Cartao>
      </div>

      <Link to="/missoes" className="block">
        <Cartao className="border-brand/30 bg-brand-soft/40 transition-colors hover:bg-brand-soft/70">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="flex items-center gap-1.5 text-[13px] font-semibold text-brand-strong">
                <Award className="h-3.5 w-3.5" /> {monthlyChallenge.titulo}
              </p>
              <p className="mt-1 text-[12px] leading-snug text-foreground/80">
                {monthlyChallenge.alvo} pontos no mês rendem o{' '}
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
        </Cartao>
      </Link>

      <Link to="/praticar/amigo" className="block">
        <Cartao className="transition-colors hover:bg-muted/40">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[13px] font-semibold">
                <Users className="h-3.5 w-3.5 text-info" /> Missão com amigo
              </p>
              <p className="mt-1 truncate text-[12px] text-muted-foreground">
                {amigo.total} de {amigo.alvo} XP com{' '}
                {state.amigos[0]?.nome ?? 'seu amigo'}
              </p>
            </div>
            <Etiqueta tom={amigo.completa ? 'sucesso' : 'info'}>
              {amigo.resgatada
                ? 'recebido'
                : amigo.completa
                  ? 'pronto'
                  : 'em andamento'}
            </Etiqueta>
          </div>
          <Barra
            valor={amigo.total}
            max={amigo.alvo}
            className="mt-2.5"
            altura="h-1.5"
          />
        </Cartao>
      </Link>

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

      <div className="flex flex-col gap-3">
        <div
          role="tablist"
          className="flex gap-1 rounded-lg border border-border bg-muted/50 p-1"
        >
          {(
            [
              ['conquistas', 'Conquistas'],
              ['historico', 'Histórico'],
            ] as const
          ).map(([id, rotulo]) => (
            <button
              key={id}
              role="tab"
              aria-selected={aba === id}
              onClick={() => setAba(id)}
              className={cn(
                'flex-1 rounded-md px-3 py-3 text-[12px] font-semibold transition-colors',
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
        ) : state.historico.length === 0 ? (
          <p className="surface p-4 text-[13px] text-muted-foreground">
            Nada registrado ainda. Conclua a primeira lição para o histórico
            começar.
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-lg border border-border">
            {state.historico.slice(0, 30).map((h, i) => (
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
                  {h.perfeita ? '★' : '·'}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium">{h.titulo}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {rotuloTipo(h.tipo)} · {h.acertos} certos · {h.erros} erros
                    · {h.dia}
                  </p>
                </div>
                <span className="num shrink-0 text-[12px] font-semibold text-brand-strong">
                  +{h.xp}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Link to="/conquistas">
          <Botao larguraTotal variante="quieto" className="justify-between">
            <span className="inline-flex items-center gap-2">
              <Medal className="h-4 w-4" /> Minhas conquistas
            </span>
            <span className="text-[11px] text-muted-foreground">abrir</span>
          </Botao>
        </Link>
        <Link to="/missoes">
          <Botao larguraTotal variante="quieto" className="justify-between">
            <span className="inline-flex items-center gap-2">
              <Trophy className="h-4 w-4" /> Missões e baús
            </span>
            <span className="text-[11px] text-muted-foreground">abrir</span>
          </Botao>
        </Link>
        <Botao
          larguraTotal
          variante="quieto"
          onClick={() => navigate('/ajustes')}
        >
          <Settings className="mr-1.5 h-4 w-4" /> Ajustes e backup
        </Botao>
      </div>
    </div>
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
