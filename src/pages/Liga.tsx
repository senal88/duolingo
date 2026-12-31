import * as React from 'react'
import {
  Shield,
  TrendingUp,
  TrendingDown,
  Info,
  Trophy,
  RefreshCw,
  UserPlus,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Cartao, Etiqueta } from '@/components/ui/Primitivos'
import { Botao } from '@/components/ui/Botao'
import useAppStore from '@/stores/useAppStore'
import { useSync, lerRankingRemoto, xpDaSemana } from '@/lib/sync'
import { backendConfigurado, type RegistroRanking } from '@/lib/backend'
import { LIGAS } from '@/data/mechanics'
import { cn } from '@/lib/utils'
import { weekStart } from '@/lib/dates'

/* Liga: com conta e servidor, o ranking é o real da semana (todas as contas).
   Sem conta, o app usa os rivais de demonstração locais. */

export default function Liga() {
  const { state } = useAppStore()
  const { sync } = useSync()
  const [remoto, setRemoto] = React.useState<RegistroRanking[] | null>(null)
  const [carregando, setCarregando] = React.useState(false)
  const [falhou, setFalhou] = React.useState(false)

  const semana = weekStart()
  const comServidor = backendConfigurado && Boolean(sync.conta)

  const carregar = React.useCallback(async () => {
    if (!comServidor) return
    setCarregando(true)
    setFalhou(false)
    const lista = await lerRankingRemoto(semana)
    setRemoto(lista)
    if (lista.length === 0) setFalhou(true)
    setCarregando(false)
  }, [comServidor, semana])

  React.useEffect(() => {
    void carregar()
  }, [carregar, sync.ultimoEnvio])

  // Ranking real: só quem tem XP na semana aparece; o resto é o próprio jogador.
  const linhas = React.useMemo(() => {
    if (!comServidor) {
      return state.liga
        .slice()
        .sort((a, b) => b.xp - a.xp)
        .map((m) => ({
          id: m.id,
          nome: m.nome,
          inicial: m.inicial,
          xp: m.xp,
          eu: Boolean(m.eu),
        }))
    }
    const lista = (remoto ?? []).map((r) => ({
      id: r.id,
      nome: r.nome || 'Jogador',
      inicial: (r.inicial || r.nome || '?').charAt(0).toUpperCase(),
      xp: r.xp_semana,
      eu: r.user_id === sync.conta?.id,
    }))
    const euJaAparece = lista.some((l) => l.eu)
    if (!euJaAparece) {
      lista.push({
        id: 'eu',
        nome: state.perfil.nome,
        inicial: state.perfil.avatar || 'V',
        xp: xpDaSemana(state),
        eu: true,
      })
    }
    return lista.sort((a, b) => b.xp - a.xp)
  }, [comServidor, remoto, state, sync.conta])

  const minhaPosicao = linhas.findIndex((m) => m.eu) + 1
  const zonaPromocao = 3
  const zonaRebaixamento = Math.max(linhas.length - 2, zonaPromocao + 1)
  const lider = linhas[0]?.xp ?? 1
  const poucosParticipantes = comServidor && linhas.length < 4

  return (
    <div className="flex flex-col gap-6 pb-6">
      <header className="flex flex-col items-center gap-2 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-soft text-brand-strong">
          <Shield className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-semibold">Liga {LIGAS[0]}</h1>
        <p className="max-w-sm text-[13px] text-muted-foreground">
          {comServidor
            ? 'Ranking real: todas as contas com XP nesta semana, atualizado quando o seu progresso é salvo.'
            : 'As 3 primeiras posições sobem de liga na virada da semana. As duas últimas descem.'}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <Etiqueta tom={comServidor ? 'sucesso' : 'neutro'}>
            {comServidor ? 'dados do servidor' : 'demonstração local'}
          </Etiqueta>
          {comServidor ? (
            <button
              onClick={() => void carregar()}
              className="inline-flex h-11 items-center gap-1 rounded-md border border-border px-3 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <RefreshCw
                className={cn('h-3.5 w-3.5', carregando && 'animate-spin')}
              />
              atualizar
            </button>
          ) : null}
        </div>
      </header>

      {comServidor && falhou && !carregando ? (
        <Cartao className="border-warning/40 bg-warning-soft">
          <p className="text-[13px] font-semibold">
            Ainda não há ninguém no ranking desta semana
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-foreground/80">
            O ranking só mostra contas com XP na semana corrente. Complete uma
            lição para aparecer — e convide alguém para a liga ficar
            interessante.
          </p>
          <Link to="/conta">
            <Botao tamanho="sm" variante="dourado" className="mt-2">
              <UserPlus className="mr-1.5 h-3.5 w-3.5" />
              Ver minha conta
            </Botao>
          </Link>
        </Cartao>
      ) : null}

      <Cartao className="p-0">
        <ul className="divide-y divide-border">
          {linhas.map((m, i) => {
            const promove = i < zonaPromocao
            const cai = linhas.length > 5 && i >= zonaRebaixamento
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
            Você está em <strong>{minhaPosicao}º lugar</strong>.
            {minhaPosicao > 1 ? (
              <>
                {' '}
                A liderança está a{' '}
                <strong>{Math.max(0, lider - xpDaSemana(state))} XP</strong> à
                frente.
              </>
            ) : (
              ' Você lidera a semana.'
            )}
          </p>
        </div>
      </Cartao>

      <Cartao>
        <p className="flex items-center gap-1.5 text-[13px] font-semibold">
          <Trophy className="h-3.5 w-3.5 text-brand-strong" /> Como o ranking é
          montado
        </p>
        <ul className="mt-2 flex flex-col gap-1.5 text-[12px] leading-relaxed text-muted-foreground">
          <li>
            · Conta sincronizada entra no ranking assim que soma XP na semana
          </li>
          <li>· Lição comum: 20 a 25 XP</li>
          <li>· Lição perfeita: +5 XP</li>
          <li>· Desafio concluído: +20 XP</li>
          <li>· Impulso ativo: dobra o ganho</li>
        </ul>
        {!comServidor ? (
          <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
            Sem conta, estes rivais são de demonstração: a liga real precisa de
            outras pessoas no servidor.
          </p>
        ) : poucosParticipantes ? (
          <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
            Ainda há poucas contas na semana. O ranking cresce conforme mais
            gente entra e estuda.
          </p>
        ) : null}
      </Cartao>
    </div>
  )
}
