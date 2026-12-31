import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Users,
  Check,
  Flame,
  UserPlus,
  Copy,
  LogIn,
  X,
  Clock,
  RefreshCw,
} from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Barra, Cartao, Etiqueta } from '@/components/ui/Primitivos'
import useAppStore, { missaoAmigoInfo } from '@/stores/useAppStore'
import { useSync } from '@/lib/sync'
import {
  backendConfigurado,
  buscarMeuCodigo,
  buscarPorCodigo,
  convidar,
  listarAmizades,
  responderConvite,
  type RegistroAmizade,
  type RegistroRanking,
} from '@/lib/backend'
import { friendQuest } from '@/data/mechanics'
import { lastNDays, weekdayShort, weekStart } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { tocarSom } from '@/lib/som'
import { toast } from 'sonner'

/* Missão com amigo e ofensiva compartilhada.
   Com conta, a amizade é real: convite por código, aceite e XP dos dois lados.
   Sem conta, o app explica o que falta em vez de simular amigo. */

export default function PraticarAmigo() {
  const navigate = useNavigate()
  const { state, dispatch } = useAppStore()
  const { sync } = useSync()
  const missao = missaoAmigoInfo(state)
  const semana = lastNDays(7)
  const meusDias = new Set(state.historico.map((h) => h.dia))

  const comServidor = backendConfigurado && Boolean(sync.conta)
  const [meuCodigo, setMeuCodigo] = React.useState<string | null>(null)
  const [codigo, setCodigo] = React.useState('')
  const [amizades, setAmizades] = React.useState<RegistroAmizade[]>([])
  const [encontrado, setEncontrado] = React.useState<RegistroRanking | null>(
    null,
  )
  const [erro, setErro] = React.useState<string | null>(null)
  const [ocupado, setOcupado] = React.useState(false)

  const recarregar = React.useCallback(async () => {
    if (!comServidor) return
    try {
      const [lista, meu] = await Promise.all([
        listarAmizades(),
        buscarMeuCodigo(weekStart()),
      ])
      setAmizades(lista)
      setMeuCodigo(meu)
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Falha ao carregar as amizades.')
    }
  }, [comServidor])

  React.useEffect(() => {
    void recarregar()
  }, [recarregar, sync.ultimoEnvio])

  const aceitas = amizades.filter((a) => a.status === 'aceita')
  const recebidas = amizades.filter(
    (a) => a.status === 'pendente' && a.para === sync.conta?.id,
  )
  const enviadas = amizades.filter(
    (a) => a.status === 'pendente' && a.de === sync.conta?.id,
  )

  const buscar = async () => {
    setErro(null)
    setEncontrado(null)
    setOcupado(true)
    try {
      const achado = await buscarPorCodigo(codigo)
      if (!achado)
        throw new Error('Nenhuma conta com esse código. Confira as letras.')
      if (achado.user_id === sync.conta?.id)
        throw new Error('Esse código é o seu.')
      setEncontrado(achado)
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Falha ao buscar o código.')
    } finally {
      setOcupado(false)
    }
  }

  const convidarAgora = async (paraId: string) => {
    setOcupado(true)
    setErro(null)
    try {
      await convidar(paraId)
      setEncontrado(null)
      setCodigo('')
      await recarregar()
      toast.success('Convite enviado. A pessoa precisa aceitar.')
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Falha ao convidar.')
    } finally {
      setOcupado(false)
    }
  }

  const responder = async (id: string, aceitar: boolean) => {
    setOcupado(true)
    try {
      await responderConvite(id, aceitar)
      await recarregar()
      if (aceitar) {
        tocarSom('conclusao')
        toast.success(
          'Amizade aceita — a missão da semana já vale para os dois.',
        )
      }
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Falha ao responder o convite.')
    } finally {
      setOcupado(false)
    }
  }

  const copiar = async (texto: string) => {
    try {
      await navigator.clipboard.writeText(texto)
      toast.success('Código copiado')
    } catch {
      toast.error('Não consegui copiar. Selecione e copie manualmente.')
    }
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

      {!comServidor ? (
        <Cartao className="border-warning/40 bg-warning-soft">
          <p className="text-[13px] font-semibold">
            Amigo real precisa de conta
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-foreground/80">
            A missão com amigo depende de outra pessoa existindo no servidor.
            Entre na sua conta para convidar alguém de verdade — a partir daí o
            XP dos dois lados conta junto.
          </p>
          <Botao
            tamanho="sm"
            variante="dourado"
            className="mt-2"
            onClick={() => navigate('/conta')}
          >
            <LogIn className="mr-1.5 h-3.5 w-3.5" />
            Entrar ou criar conta
          </Botao>
        </Cartao>
      ) : null}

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
              <span>{aceitas.length > 0 ? 'Amigos' : 'Amigo'}</span>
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
            <Botao
              tamanho="sm"
              variante="dourado"
              onClick={() => {
                dispatch({ type: 'RESGATAR_AMIGO' })
                tocarSom('conclusao')
              }}
            >
              Resgatar
            </Botao>
          ) : (
            <span className="text-[11px] text-muted-foreground">
              faltam {friendQuest.alvo - missao.total} XP
            </span>
          )}
        </div>
      </Cartao>

      {/* Convite */}
      {comServidor ? (
        <Cartao>
          <p className="flex items-center gap-1.5 text-[13px] font-semibold">
            <UserPlus className="h-3.5 w-3.5" /> Convidar por código
          </p>
          <p className="mt-1 text-[12px] leading-snug text-muted-foreground">
            Passe o seu código para a pessoa, ou digite o dela aqui. O convite
            só vale depois que ela aceita.
          </p>

          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1 rounded-md border border-border bg-muted/50 px-3 py-2">
              <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                Seu código
              </p>
              <p className="num mt-0.5 text-[16px] font-semibold tracking-[0.2em]">
                {meuCodigo ?? '——'}
              </p>
            </div>
            <Botao
              tamanho="sm"
              variante="quieto"
              disabled={!meuCodigo}
              onClick={() => meuCodigo && void copiar(meuCodigo)}
            >
              <Copy className="mr-1.5 h-3.5 w-3.5" />
              Copiar
            </Botao>
          </div>
          {!meuCodigo ? (
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              Seu código nasce quando você soma XP na semana pela primeira vez.
            </p>
          ) : null}

          <div className="mt-3 flex gap-2">
            <input
              value={codigo}
              onChange={(e) =>
                setCodigo(e.target.value.toUpperCase().slice(0, 8))
              }
              placeholder="Código do amigo"
              className="min-w-0 flex-1 rounded-md border border-input bg-card px-3 py-2 text-sm uppercase tracking-[0.15em] outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Botao
              tamanho="sm"
              disabled={ocupado || codigo.trim().length < 4}
              onClick={buscar}
            >
              Buscar
            </Botao>
          </div>

          {encontrado ? (
            <div className="mt-3 flex items-center justify-between gap-2 rounded-md border border-brand/30 bg-brand-soft/60 p-3">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold">
                  {encontrado.nome}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {encontrado.ofensiva} dias de ofensiva · {encontrado.xp_total}{' '}
                  XP
                </p>
              </div>
              <Botao
                tamanho="sm"
                variante="dourado"
                disabled={ocupado}
                onClick={() => void convidarAgora(encontrado.user_id)}
              >
                Convidar
              </Botao>
            </div>
          ) : null}

          {erro ? (
            <p className="mt-2 text-[12px] text-destructive">{erro}</p>
          ) : null}
        </Cartao>
      ) : null}

      {/* Convites */}
      {comServidor && (recebidas.length > 0 || enviadas.length > 0) ? (
        <Cartao>
          <p className="flex items-center justify-between text-[13px] font-semibold">
            <span>Convites</span>
            <button
              onClick={() => void recarregar()}
              className="text-[11px] font-normal text-muted-foreground hover:text-foreground"
            >
              <RefreshCw className="mr-1 inline h-3 w-3" />
              atualizar
            </button>
          </p>
          <ul className="mt-2 flex flex-col gap-2">
            {recebidas.map((a) => (
              <li
                key={a.id}
                className="flex items-center gap-2 rounded-md border border-border p-2.5"
              >
                <Clock className="h-3.5 w-3.5 shrink-0 text-info" />
                <span className="min-w-0 flex-1 truncate text-[12px]">
                  Convite de <strong>{a.expand?.de?.name || 'alguém'}</strong>
                </span>
                <button
                  onClick={() => void responder(a.id, true)}
                  disabled={ocupado}
                  className="grid h-7 w-7 place-items-center rounded-md bg-success-soft text-success hover:brightness-95"
                  aria-label="Aceitar convite"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => void responder(a.id, false)}
                  disabled={ocupado}
                  className="grid h-7 w-7 place-items-center rounded-md bg-muted text-muted-foreground hover:brightness-95"
                  aria-label="Recusar convite"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
            {enviadas.map((a) => (
              <li
                key={a.id}
                className="flex items-center gap-2 rounded-md border border-dashed border-border p-2.5"
              >
                <Clock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate text-[12px] text-muted-foreground">
                  Aguardando{' '}
                  <strong>{a.expand?.para?.name || 'a outra pessoa'}</strong>{' '}
                  aceitar
                </span>
              </li>
            ))}
          </ul>
        </Cartao>
      ) : null}

      {/* Ofensiva compartilhada */}
      <Cartao>
        <p className="flex items-center gap-1.5 text-[14px] font-semibold">
          <Flame className="h-4 w-4 text-brand-strong" /> Ofensiva compartilhada
        </p>
        <p className="mt-1 text-[12px] leading-snug text-muted-foreground">
          Sua sequência, dia por dia. Quem estuda junto cumpre mais dias.
        </p>

        <div className="mt-3 flex gap-1">
          {semana.map((d) => {
            const feito = meusDias.has(d)
            const hoje = d === semana[semana.length - 1]
            return (
              <span
                key={d}
                className={cn(
                  'grid h-9 flex-1 place-items-center rounded text-[10px] font-medium',
                  feito
                    ? 'bg-brand text-brand-foreground'
                    : hoje
                      ? 'border border-dashed border-brand text-brand-strong'
                      : 'bg-muted text-muted-foreground',
                )}
                title={d}
              >
                {weekdayShort(d)}
              </span>
            )
          })}
        </div>

        {aceitas.length > 0 ? (
          <ul className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
            {aceitas.map((a) => {
              const outro =
                a.de === sync.conta?.id ? a.expand?.para : a.expand?.de
              return (
                <li key={a.id} className="flex items-center gap-2.5">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-muted text-[11px] font-semibold">
                    {(outro?.name || '?').charAt(0).toUpperCase()}
                  </span>
                  <p className="min-w-0 flex-1 truncate text-[12px]">
                    {outro?.name || 'Amigo'}
                  </p>
                  <Etiqueta tom="sucesso">amigo</Etiqueta>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            {comServidor
              ? 'Nenhuma amizade aceita ainda. Convide alguém pelo código acima.'
              : 'Entre na sua conta para convidar amigos reais.'}
          </p>
        )}
      </Cartao>
    </div>
  )
}
