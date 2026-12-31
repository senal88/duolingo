/* Cliente do backend (Skip Cloud / PocketBase) pela API REST, sem SDK.
   O app funciona sem conta; com conta, o progresso vive no servidor. */

const BASE = (import.meta.env.VITE_POCKETBASE_URL ?? '').replace(/\/$/, '')

export const backendConfigurado = Boolean(BASE)

const CHAVE_TOKEN = 'duolingo-smart-token'
const CHAVE_CONTA = 'duolingo-smart-conta'

export interface Conta {
  id: string
  email: string
  nome: string
}

export interface BaseRecord {
  id: string
  created?: string
  updated?: string
}

export interface RegistroProgresso extends BaseRecord {
  user_id: string
  estado: unknown
  versao: number
  xp: number
  ofensiva: number
  origem: string
}

export interface RegistroRanking extends BaseRecord {
  user_id: string
  nome: string
  inicial: string
  semana: string
  xp_semana: number
  xp_total: number
  ofensiva: number
  codigo: string
}

export interface RegistroAmizade extends BaseRecord {
  de: string
  para: string
  status: 'pendente' | 'aceita' | 'recusada'
  expand?: {
    de?: { id: string; name?: string }
    para?: { id: string; name?: string }
  }
}

export interface ListaResposta<T> {
  page: number
  perPage: number
  totalItems: number
  totalPages: number
  items: T[]
}

/* ---- sessão ---- */

const lerJson = <T>(chave: string): T | null => {
  try {
    const raw = localStorage.getItem(chave)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

let token: string | null = lerJson<string>(CHAVE_TOKEN)
let conta: Conta | null = lerJson<Conta>(CHAVE_CONTA)
const ouvintes = new Set<(conta: Conta | null) => void>()

const avisar = () => ouvintes.forEach((cb) => cb(conta))

const guardarSessao = (novoToken: string | null, novaConta: Conta | null) => {
  token = novoToken
  conta = novaConta
  try {
    if (novoToken) localStorage.setItem(CHAVE_TOKEN, JSON.stringify(novoToken))
    else localStorage.removeItem(CHAVE_TOKEN)
    if (novaConta) localStorage.setItem(CHAVE_CONTA, JSON.stringify(novaConta))
    else localStorage.removeItem(CHAVE_CONTA)
  } catch {
    /* armazenamento bloqueado: sessão só em memória */
  }
  avisar()
}

export const contaAtual = (): Conta | null => conta
export const temSessao = (): boolean => Boolean(token && conta)

export const ouvirSessao = (callback: (conta: Conta | null) => void) => {
  ouvintes.add(callback)
  callback(conta)
  return () => ouvintes.delete(callback)
}

export const sair = () => guardarSessao(null, null)

/* ---- transporte ---- */

export class ErroApi extends Error {
  status: number
  constructor(mensagem: string, status: number) {
    super(mensagem)
    this.status = status
  }
}

type Corpo = Record<string, unknown> | undefined

const requisitar = async <T>(
  caminho: string,
  opcoes: { metodo?: string; corpo?: Corpo; semAuth?: boolean } = {},
): Promise<T> => {
  if (!BASE) {
    throw new ErroApi('Backend não configurado neste ambiente.', 0)
  }
  const { metodo = 'GET', corpo, semAuth } = opcoes
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (!semAuth && token) headers.Authorization = token

  let resposta: Response
  try {
    resposta = await fetch(`${BASE}${caminho}`, {
      method: metodo,
      headers,
      body: corpo ? JSON.stringify(corpo) : undefined,
    })
  } catch {
    throw new ErroApi(
      'Sem conexão com o servidor. Confira a rede e tente de novo.',
      0,
    )
  }

  if (resposta.status === 204) return undefined as T

  let dados: unknown = null
  try {
    dados = await resposta.json()
  } catch {
    dados = null
  }

  if (!resposta.ok) {
    if (resposta.status === 401 && !semAuth) guardarSessao(null, null)
    throw new ErroApi(mensagemDeErro(dados, resposta.status), resposta.status)
  }
  return dados as T
}

export const mensagemDeErro = (erro: unknown, status?: number): string => {
  if (erro instanceof ErroApi) return erro.message
  const dados = erro as {
    message?: string
    data?: Record<string, unknown>
  } | null
  if (dados?.data && typeof dados.data === 'object') {
    const primeiro = Object.values(dados.data)[0]
    if (typeof primeiro === 'string') return primeiro
    if (primeiro && typeof primeiro === 'object') {
      const msg = (primeiro as { message?: string }).message
      if (msg) return msg
    }
  }
  if (dados?.message) return dados.message
  if (status === 400) return 'Confira os dados e tente de novo.'
  if (status === 401) return 'E-mail ou senha incorretos.'
  if (status === 403) return 'Sem permissão para esta ação.'
  if (status === 404) return 'Não encontrado.'
  if (status === 0) return 'Sem conexão com o servidor.'
  return 'Não foi possível concluir a ação.'
}

/* ---- conta ---- */

interface RespostaAuth {
  token: string
  record: { id: string; email: string; name?: string }
}

const paraConta = (record: {
  id: string
  email: string
  name?: string
}): Conta => ({
  id: record.id,
  email: record.email,
  nome: (record.name ?? '').trim() || record.email.split('@')[0] || 'Você',
})

export const entrar = async (email: string, senha: string): Promise<Conta> => {
  const dados = await requisitar<RespostaAuth>(
    '/api/collections/users/auth-with-password',
    {
      metodo: 'POST',
      semAuth: true,
      corpo: { identity: email.trim(), password: senha },
    },
  )
  const nova = paraConta(dados.record)
  guardarSessao(dados.token, nova)
  return nova
}

/** Pede ao backend o e-mail com o link de redefinição de senha.
    Responde igual para e-mail existente ou não (o backend faz o mesmo). */
export const pedirRedefinicao = async (email: string): Promise<void> => {
  await requisitar('/api/collections/users/request-password-reset', {
    metodo: 'POST',
    semAuth: true,
    corpo: { email: email.trim() },
  })
}

/** Define a nova senha a partir do token que veio no link do e-mail. */
export const redefinirSenha = async (
  token: string,
  senha: string,
): Promise<void> => {
  await requisitar('/api/collections/users/confirm-password-reset', {
    metodo: 'POST',
    semAuth: true,
    corpo: {
      token,
      password: senha,
      passwordConfirm: senha,
    },
  })
}

export const criarConta = async (
  nome: string,
  email: string,
  senha: string,
): Promise<Conta> => {
  await requisitar('/api/collections/users/records', {
    metodo: 'POST',
    semAuth: true,
    corpo: {
      name: nome.trim(),
      email: email.trim(),
      password: senha,
      passwordConfirm: senha,
    },
  })
  return entrar(email, senha)
}

/** Troca o nome na conta e propaga para o ranking da semana. */
export const renomearConta = async (nome: string): Promise<void> => {
  if (!conta) return
  await requisitar(`/api/collections/users/records/${conta.id}`, {
    metodo: 'PATCH',
    corpo: { name: nome.trim() },
  })
  guardarSessao(token, { ...conta, nome: nome.trim() })
}

/* ---- progresso ---- */

const escapar = (valor: string) =>
  valor.replace(/\\/g, '\\\\').replace(/"/g, '\\"')

export const buscarProgresso = async (): Promise<RegistroProgresso | null> => {
  if (!conta) return null
  const dados = await requisitar<ListaResposta<RegistroProgresso>>(
    `/api/collections/progresso/records?perPage=1&filter=${encodeURIComponent(
      `user_id="${escapar(conta.id)}"`,
    )}`,
  )
  return dados.items[0] ?? null
}

export const salvarProgresso = async (
  estado: unknown,
  resumo: { versao: number; xp: number; ofensiva: number },
  registroId?: string,
): Promise<RegistroProgresso> => {
  if (!conta) throw new ErroApi('Sem sessão.', 401)
  const corpo = {
    user_id: conta.id,
    estado,
    versao: resumo.versao,
    xp: resumo.xp,
    ofensiva: resumo.ofensiva,
    origem: 'app',
  }
  if (registroId) {
    return requisitar<RegistroProgresso>(
      `/api/collections/progresso/records/${registroId}`,
      {
        metodo: 'PATCH',
        corpo,
      },
    )
  }
  return requisitar<RegistroProgresso>('/api/collections/progresso/records', {
    metodo: 'POST',
    corpo,
  })
}

/* ---- ranking ---- */

export const buscarRanking = async (
  semana: string,
): Promise<RegistroRanking[]> => {
  const dados = await requisitar<ListaResposta<RegistroRanking>>(
    `/api/collections/ranking/records?perPage=50&sort=${encodeURIComponent(
      '-xp_semana',
    )}&filter=${encodeURIComponent(`semana="${escapar(semana)}"`)}`,
  )
  return dados.items
}

export const publicarRanking = async (dados: {
  semana: string
  nome: string
  inicial: string
  xpSemana: number
  xpTotal: number
  ofensiva: number
}): Promise<RegistroRanking> => {
  if (!conta) throw new ErroApi('Sem sessão.', 401)
  const corpo = {
    user_id: conta.id,
    nome: dados.nome,
    inicial: dados.inicial,
    semana: dados.semana,
    xp_semana: dados.xpSemana,
    xp_total: dados.xpTotal,
    ofensiva: dados.ofensiva,
    codigo: gerarCodigo(),
  }
  const existente = await requisitar<ListaResposta<RegistroRanking>>(
    `/api/collections/ranking/records?perPage=1&filter=${encodeURIComponent(
      `user_id="${escapar(conta.id)}" && semana="${escapar(dados.semana)}"`,
    )}`,
  )
  const atual = existente.items[0]
  if (atual) {
    return requisitar<RegistroRanking>(
      `/api/collections/ranking/records/${atual.id}`,
      {
        metodo: 'PATCH',
        corpo: { ...corpo, codigo: atual.codigo || corpo.codigo },
      },
    )
  }
  return requisitar<RegistroRanking>('/api/collections/ranking/records', {
    metodo: 'POST',
    corpo,
  })
}

/* ---- amigos ---- */

export const buscarMeuCodigo = async (
  semana: string,
): Promise<string | null> => {
  if (!conta) return null
  const dados = await requisitar<ListaResposta<RegistroRanking>>(
    `/api/collections/ranking/records?perPage=1&filter=${encodeURIComponent(
      `user_id="${escapar(conta.id)}" && semana="${escapar(semana)}"`,
    )}`,
  )
  return dados.items[0]?.codigo || null
}

export const buscarPorCodigo = async (
  codigo: string,
): Promise<RegistroRanking | null> => {
  const limpo = codigo.trim().toUpperCase()
  if (!limpo) return null
  const dados = await requisitar<ListaResposta<RegistroRanking>>(
    `/api/collections/ranking/records?perPage=1&sort=${encodeURIComponent(
      '-xp_total',
    )}&filter=${encodeURIComponent(`codigo="${escapar(limpo)}"`)}`,
  )
  return dados.items[0] ?? null
}

export const listarAmizades = async (): Promise<RegistroAmizade[]> => {
  if (!conta) return []
  const dados = await requisitar<ListaResposta<RegistroAmizade>>(
    `/api/collections/amizades/records?perPage=100&sort=${encodeURIComponent(
      '-created',
    )}&expand=${encodeURIComponent('de,para')}&filter=${encodeURIComponent(
      `de="${escapar(conta.id)}" || para="${escapar(conta.id)}"`,
    )}`,
  )
  return dados.items
}

export const convidar = async (paraId: string): Promise<void> => {
  if (!conta) throw new ErroApi('Sem sessão.', 401)
  if (paraId === conta.id)
    throw new ErroApi('Você não pode convidar você mesmo.', 400)
  await requisitar('/api/collections/amizades/records', {
    metodo: 'POST',
    corpo: { de: conta.id, para: paraId, status: 'pendente' },
  })
}

export const responderConvite = async (
  amizadeId: string,
  aceitar: boolean,
): Promise<void> => {
  await requisitar(`/api/collections/amizades/records/${amizadeId}`, {
    metodo: 'PATCH',
    corpo: { status: aceitar ? 'aceita' : 'recusada' },
  })
}

/** Código curto e estável para o convite (não expõe o id da conta). */
export const gerarCodigo = (tamanho = 6): string => {
  const alfabeto = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let saida = ''
  for (let i = 0; i < tamanho; i++) {
    saida += alfabeto[Math.floor(Math.random() * alfabeto.length)]
  }
  return saida
}
