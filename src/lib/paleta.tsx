/* Paletas de design: neutra (Tess creme/dourado, padrão), feminina e
   masculina — as duas alternativas com contraste reforçado.
   A escolha vive no estado do app (state.paleta), então sincroniza junto
   com o progresso nas coleções users/progresso do backend, sem migration. */

import * as React from 'react'
import useAppStore from '@/stores/useAppStore'
import { cn } from '@/lib/utils'

export type Paleta = 'neutra' | 'feminina' | 'masculina'

export const PALETAS: {
  id: Paleta
  nome: string
  descricao: string
  amostras: [string, string, string]
}[] = [
  {
    id: 'neutra',
    nome: 'Neutro',
    descricao: 'Tema padrão do app',
    amostras: ['#FBFAF6', '#D4A52F', '#111111'],
  },
  {
    id: 'feminina',
    nome: 'Feminino',
    descricao: 'Vinho sobre rosado, contraste alto',
    amostras: ['#FBEFF3', '#7C1F43', '#2B0A16'],
  },
  {
    id: 'masculino',
    nome: 'Masculino',
    descricao: 'Azul-marinho sobre gelo, contraste alto',
    amostras: ['#EFF4FA', '#1B3A6B', '#0B1526'],
  },
]

const CLASSE: Record<Paleta, string> = {
  neutra: 'tema-neutro',
  feminina: 'tema-feminino',
  masculino: 'tema-masculino',
}

export const lerPaleta = (): Paleta => {
  try {
    const salvo = localStorage.getItem('duolingo-smart-paleta')
    if (salvo === 'feminina' || salvo === 'masculina' || salvo === 'neutra')
      return salvo
  } catch {
    /* sem armazenamento: fica na neutra */
  }
  return 'neutra'
}

/** Aplica a classe da paleta no <html> e guarda a escolha. */
export const aplicarPaleta = (paleta: Paleta) => {
  const raiz = document.documentElement
  raiz.classList.remove('tema-feminino', 'tema-masculino', 'tema-neutro')
  raiz.classList.add(CLASSE[paleta])
  try {
    localStorage.setItem('duolingo-smart-paleta', paleta)
  } catch {
    /* ignora */
  }
}

/** Contexto para as telas lerem/trocarem a paleta sem repetir efeito. */
const Ctx = React.createContext<
  { paleta: Paleta; definir: (p: Paleta) => void } | undefined
>(undefined)

export function ProvedorPaleta({ children }: { children: React.ReactNode }) {
  const { state, dispatch } = useAppStore()
  const [paleta, setPaleta] = React.useState<Paleta>(() => {
    const doEstado = state.paleta
    if (doEstado === 'feminina' || doEstado === 'masculino') return doEstado
    return lerPaleta()
  })

  // A escolha feita na store (cadastro/Ajustes) vence e espelha para o DOM.
  React.useEffect(() => {
    const doEstado = state.paleta
    if (doEstado === 'feminina' || doEstado === 'masculino') {
      setPaleta(doEstado)
      aplicarPaleta(doEstado)
      return
    }
    // Neutra: também limpa a classe, sem apagar a escolha local.
    aplicarPaleta('neutra')
    setPaleta('neutra')
  }, [state.paleta])

  const definir = React.useCallback(
    (p: Paleta) => {
      setPaleta(p)
      aplicarPaleta(p)
      dispatch({ type: 'DEFINIR_PALETA', payload: p })
    },
    [dispatch],
  )

  const valor = React.useMemo(() => ({ paleta, definir }), [paleta, definir])
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

export function usePaleta() {
  const ctx = React.useContext(Ctx)
  if (!ctx) throw new Error('usePaleta precisa estar dentro de ProvedorPaleta')
  return ctx
}

/** Seletor reutilizável (cadastro e Ajustes): três cartões grandes de toque.
    `valor`/`onChange` permitem controlar a escolha localmente (cadastro);
    sem eles, o seletor troca a paleta global direto (Ajustes). */
export function SeletorPaleta({
  className,
  valor,
  onChange,
}: {
  className?: string
  valor?: Paleta
  onChange?: (p: Paleta) => void
}) {
  const global = usePaleta()
  const atual = valor ?? global.paleta
  const trocar = onChange ?? global.definir
  return (
    <div className={cn('grid grid-cols-3 gap-2', className)}>
      {PALETAS.map((p) => {
        const ativa = atual === p.id
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => trocar(p.id)}
            aria-pressed={ativa}
            className={cn(
              'flex min-h-[88px] flex-col items-center gap-2 rounded-lg border-2 px-2 py-3 text-center transition-colors',
              ativa
                ? 'border-foreground bg-card shadow-sm'
                : 'border-border bg-card hover:bg-muted',
            )}
          >
            <span className="flex overflow-hidden rounded-full border border-border">
              {p.amostras.map((cor) => (
                <span
                  key={cor}
                  className="h-6 w-6"
                  style={{ backgroundColor: cor }}
                  aria-hidden="true"
                />
              ))}
            </span>
            <span className="text-[12px] font-semibold leading-tight">
              {p.nome}
            </span>
            <span className="text-[10px] leading-tight text-muted-foreground">
              {p.descricao}
            </span>
          </button>
        )
      })}
    </div>
  )
}
