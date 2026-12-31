/* Sincronização entre o estado local e o backend.

   Regra de ouro: o motor local nunca espera o servidor. O redutor continua
   síncrono e instantâneo; esta camada só espelha.
   - ao entrar: baixa o estado do servidor e escolhe o mais avançado
   - ao jogar: envia com atraso curto (agrupa várias ações num envio só)
   - ao sair: para de enviar. */

import * as React from 'react'
import useAppStore, {
  estadoParaServidor,
  lerEstadoLocal,
  marcarOrigem,
  VERSAO_ESTADO,
  type AppState,
} from '@/stores/useAppStore'
import {
  backendConfigurado,
  buscarProgresso,
  buscarRanking,
  contaAtual,
  ouvirSessao,
  publicarRanking,
  salvarProgresso,
  type Conta,
} from '@/lib/backend'
import { weekStart } from '@/lib/dates'

export type StatusSync =
  | 'offline'
  | 'deslogado'
  | 'baixando'
  | 'enviando'
  | 'sincronizado'
  | 'erro'

export interface EstadoSync {
  status: StatusSync
  conta: Conta | null
  ultimoErro: string | null
  ultimoEnvio: number | null
  migrado: boolean
}

interface Controle {
  conta: Conta | null
  registroId: string | null
  status: StatusSync
  ultimoErro: string | null
  ultimoEnvio: number | null
  migrado: boolean
  timer: ReturnType<typeof setTimeout> | null
  enviando: boolean
  pendente: boolean
  assinaturaVista: string
}

const Contx = React.createContext<
  { sync: EstadoSync; marcarMigrado: () => void } | undefined
>(undefined)

const AVISO_MIGRADO = 'duolingo-smart-migracao-avisada'

export const xpDaSemana = (estado: AppState): number =>
  estado.historico
    .filter((h) => h.dia >= weekStart())
    .reduce((s, h) => s + h.xp, 0)

const assinatura = (estado: AppState): string =>
  [
    estado.xp,
    estado.gems,
    estado.ofensiva,
    estado.licoesConcluidas.length,
    estado.historico.length,
    Object.keys(estado.revisaoPendente).length,
    estado.diarias.resgatadas.length,
    estado.semanais.resgatadas.length,
    estado.missaoAmigo.resgatada ? 1 : 0,
    estado.pontosMes,
    estado.perfil.nome,
    estado.vozUri ?? '',
  ].join('|')

/** A cópia do servidor só vence se tiver mais progresso que a local. */
const escolher = (
  local: AppState,
  remoto: AppState | null,
): { estado: AppState; origem: 'local' | 'servidor' } => {
  if (!remoto) return { estado: local, origem: 'local' }
  const pontos = (e: AppState) =>
    e.xp + e.licoesConcluidas.length * 10 + e.historico.length * 5 + e.pontosMes
  return pontos(remoto) > pontos(local)
    ? { estado: remoto, origem: 'servidor' }
    : { estado: local, origem: 'local' }
}

export function SyncProvider({ children }: { children: React.ReactNode }) {
  const { state, dispatch } = useAppStore()
  const [sync, setSync] = React.useState<EstadoSync>({
    status: backendConfigurado ? 'deslogado' : 'offline',
    conta: contaAtual(),
    ultimoErro: null,
    ultimoEnvio: null,
    migrado: false,
  })

  const controle = React.useRef<Controle>({
    conta: contaAtual(),
    registroId: null,
    status: backendConfigurado ? 'deslogado' : 'offline',
    ultimoErro: null,
    ultimoEnvio: null,
    migrado: false,
    timer: null,
    enviando: false,
    pendente: false,
    assinaturaVista: assinatura(state),
  })

  const estadoAtual = React.useRef(state)
  estadoAtual.current = state

  const atualizarUI = React.useCallback(() => {
    setSync({
      status: controle.current.status,
      conta: controle.current.conta,
      ultimoErro: controle.current.ultimoErro,
      ultimoEnvio: controle.current.ultimoEnvio,
      migrado: controle.current.migrado,
    })
  }, [])

  const enviar = React.useCallback(async () => {
    const c = controle.current
    if (!c.conta || c.enviando || !backendConfigurado) return
    c.enviando = true
    c.status = 'enviando'
    atualizarUI()
    try {
      const atual = estadoAtual.current
      const registro = await salvarProgresso(
        estadoParaServidor(atual),
        { versao: VERSAO_ESTADO, xp: atual.xp, ofensiva: atual.ofensiva },
        c.registroId ?? undefined,
      )
      c.registroId = registro.id
      c.ultimoEnvio = Date.now()
      c.ultimoErro = null
      c.status = 'sincronizado'

      const semana = weekStart()
      const daSemana = xpDaSemana(atual)
      if (daSemana > 0) {
        try {
          await publicarRanking({
            semana,
            nome: atual.perfil.nome,
            inicial: atual.perfil.avatar,
            xpSemana: daSemana,
            xpTotal: atual.xp,
            ofensiva: atual.ofensiva,
          })
        } catch {
          /* ranking é acessório: não trava a sincronização do progresso */
        }
      }
    } catch (erro) {
      c.status = 'erro'
      c.ultimoErro =
        erro instanceof Error ? erro.message : 'Falha ao salvar no servidor.'
    } finally {
      c.enviando = false
      c.pendente = false
      atualizarUI()
    }
  }, [atualizarUI])

  const agendar = React.useCallback(() => {
    const c = controle.current
    if (!c.conta || !backendConfigurado) return
    c.pendente = true
    if (c.timer) clearTimeout(c.timer)
    c.timer = setTimeout(() => void enviar(), 1600)
  }, [enviar])

  // Entrada, troca de conta e saída.
  React.useEffect(() => {
    if (!backendConfigurado) return
    const parar = ouvirSessao((conta) => {
      const c = controle.current
      const trocou = (c.conta?.id ?? '') !== (conta?.id ?? '')
      c.conta = conta
      if (!conta) {
        c.registroId = null
        c.status = 'deslogado'
        c.ultimoErro = null
        atualizarUI()
        return
      }
      if (!trocou && c.registroId) return
      void (async () => {
        c.status = 'baixando'
        atualizarUI()
        try {
          const registro = await buscarProgresso()
          c.registroId = registro?.id ?? null
          const remoto = (registro?.estado as AppState | undefined) ?? null
          const local = lerEstadoLocal()
          const { estado: escolhido, origem } = escolher(local, remoto)
          if (origem === 'servidor') {
            dispatch({ type: 'IMPORTAR_ESTADO', payload: escolhido })
            marcarOrigem('servidor')
          } else {
            marcarOrigem('local')
            if (localStorage.getItem(AVISO_MIGRADO) !== 'ok') {
              c.migrado = true
              localStorage.setItem(AVISO_MIGRADO, 'ok')
            }
          }
          c.status = 'sincronizado'
          c.ultimoErro = null
          c.assinaturaVista = assinatura(estadoAtual.current)
          atualizarUI()
          if (origem === 'local') agendar()
        } catch (erro) {
          c.status = 'erro'
          c.ultimoErro =
            erro instanceof Error
              ? erro.message
              : 'Falha ao baixar o progresso.'
          atualizarUI()
        }
      })()
    })
    return () => {
      parar()
    }
  }, [agendar, atualizarUI, dispatch])

  // Espelha cada mudança do motor.
  React.useEffect(() => {
    const c = controle.current
    const nova = assinatura(state)
    if (nova === c.assinaturaVista) return
    c.assinaturaVista = nova
    if (!c.conta) return
    agendar()
  }, [state, agendar])

  // Ao fechar a aba, tenta mandar o que ficou pendente.
  React.useEffect(() => {
    const aoSair = () => {
      const c = controle.current
      if (!c.conta || !c.pendente) return
      void enviar()
    }
    const aoVoltar = () => {
      if (document.visibilityState === 'visible') agendar()
    }
    window.addEventListener('beforeunload', aoSair)
    document.addEventListener('visibilitychange', aoVoltar)
    return () => {
      window.removeEventListener('beforeunload', aoSair)
      document.removeEventListener('visibilitychange', aoVoltar)
    }
  }, [enviar, agendar])

  const marcarMigrado = React.useCallback(() => {
    controle.current.migrado = false
    atualizarUI()
  }, [atualizarUI])

  const valor = React.useMemo(
    () => ({ sync, marcarMigrado }),
    [sync, marcarMigrado],
  )
  return <Contx.Provider value={valor}>{children}</Contx.Provider>
}

export function useSync() {
  const ctx = React.useContext(Contx)
  if (!ctx) throw new Error('useSync precisa estar dentro de SyncProvider')
  return ctx
}

/** Lê o ranking da semana direto do servidor. */
export const lerRankingRemoto = async (semana: string) => {
  if (!backendConfigurado || !contaAtual()) return []
  try {
    return await buscarRanking(semana)
  } catch {
    return []
  }
}
