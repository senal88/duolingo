/* Tema claro/escuro do produto. A cor mora nos tokens (tess_theme.css);
   aqui só se decide qual conjunto está ativo. */

export type Tema = 'light' | 'dark'

const CHAVE = 'tess-aprender-tema'

export const lerTema = (): Tema => {
  try {
    const salvo = localStorage.getItem(CHAVE)
    if (salvo === 'light' || salvo === 'dark') return salvo
  } catch {
    /* sem armazenamento: segue a preferência do sistema */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

export const aplicarTema = (tema: Tema) => {
  const raiz = document.documentElement
  raiz.classList.toggle('dark', tema === 'dark')
  raiz.style.colorScheme = tema
  try {
    localStorage.setItem(CHAVE, tema)
  } catch {
    /* ignora */
  }
}

export const alternarTema = (tema: Tema): Tema => {
  const novo: Tema = tema === 'dark' ? 'light' : 'dark'
  aplicarTema(novo)
  return novo
}
