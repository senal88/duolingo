/* P0A-A — Embaralhamento de apresentação: separa conteúdo canônico de
   apresentação. Uma permutação por tentativa, chaveada pelo ID do exercício,
   persistida na memória da sessão até concluir/reiniciar — errar e voltar a
   renderizar NÃO muda a ordem. IDs das opções/tokens são estáveis (o app
   corrige por ID, nunca por índice). */

export interface OpcaoRotulada {
  id: string
  label: string
  glyph?: string
}

const permutacoes = new Map<string, number[]>()

export const embaralhar = <T>(arr: T[]): T[] => {
  const copia = [...arr]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia
}

/** Permutação estável da tentativa atual para a chave dada. */
export function permutacaoDe(chave: string, n: number): number[] {
  if (n <= 1) return [...Array(Math.max(0, n)).keys()]
  const existente = permutacoes.get(chave)
  if (existente && existente.length === n) return existente
  const p = embaralhar([...Array(n).keys()])
  permutacoes.set(chave, p)
  return p
}

/** Zera a permutação de um item (ao mudar de item) ou de toda a sessão. */
export function reiniciarApresentacao(chave?: string) {
  if (chave) permutacoes.delete(chave)
  else permutacoes.clear()
}

/** Opções de escolha/listen/image na ordem de apresentação da tentativa. */
export function opcoesEmbaralhadas<C extends OpcaoRotulada>(
  chave: string,
  opcoes: C[],
): C[] {
  const perm = permutacaoDe(chave, opcoes.length)
  return perm.map((i) => opcoes[i])
}

/** Banco de lacuna/construção embaralhado (a certa não nasce sempre na 1ª). */
export function bancoEmbaralhado(chave: string, banco: string[]): string[] {
  const perm = permutacaoDe(chave, banco.length)
  return perm.map((i) => banco[i])
}

/** Itens de "order": NUNCA abrem com a solução montada. Se a permutação
    sair na ordem correta (ou vazia), aplica uma rotação que garante diferença. */
export function itensEmbaralhados(
  chave: string,
  itens: OpcaoRotulada[],
  correta: string[],
): OpcaoRotulada[] {
  if (itens.length <= 1) return itens
  let perm = permutacaoDe(chave, itens.length)
  const naOrdem = perm
    .map((i) => itens[i].id)
    .every((id, pos) => id === correta[pos])
  if (naOrdem) {
    perm = perm.slice(1).concat(perm[0])
    permutacoes.set(chave, perm)
  }
  return perm.map((i) => itens[i])
}

/** Permutação estável aplicada a tokens soltos (build) — por índice, a
    comparação continua sendo por conteúdo/ID, não por posição. */
export function tokensEmbaralhados(chave: string, tokens: string[]): string[] {
  const perm = permutacaoDe(chave, tokens.length)
  return perm.map((i) => tokens[i])
}
