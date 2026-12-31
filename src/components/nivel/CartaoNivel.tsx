import { Link, useNavigate } from 'react-router-dom'
import { ChevronRight, GraduationCap } from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Etiqueta } from '@/components/ui/Primitivos'
import useAppStore from '@/stores/useAppStore'

/* Entrada do nivelamento na Trilha. Sem progresso e sem escolha feita, mostra
   a oferta inicial ("Descobrir meu nível" recomendado ou "Começar do zero");
   depois, vira um atalho para o teste com o selo CEFR atual. */
export function CartaoNivel() {
  const { state, dispatch } = useAppStore()
  const navigate = useNavigate()
  const { escolha, resultado, aceito } = state.nivelamento
  const semProgresso = escolha === null && state.licoesConcluidas.length === 0

  if (semProgresso) {
    return (
      <section
        aria-labelledby="oferta-nivel"
        className="surface flex flex-col gap-4 p-4"
      >
        <div>
          <h2 id="oferta-nivel" className="text-[15px] font-semibold">
            Por onde você quer começar?
          </h2>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Um teste rápido de até 10 perguntas mostra seu nível e libera as
            unidades que você já domina. Ou comece a trilha do zero.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <div>
            <Etiqueta tom="marca">Recomendado</Etiqueta>
          </div>
          <Botao
            larguraTotal
            tamanho="lg"
            variante="dourado"
            onClick={() => navigate('/nivelamento')}
          >
            Descobrir meu nível
          </Botao>
          <Botao
            larguraTotal
            variante="quieto"
            onClick={() =>
              dispatch({ type: 'DEFINIR_ESCOLHA_NIVEL', payload: 'zero' })
            }
          >
            Começar do zero
          </Botao>
        </div>
      </section>
    )
  }

  const nivelAceito = resultado && aceito ? resultado.cefr : null

  return (
    <Link
      to="/nivelamento"
      className="surface flex items-center gap-3 p-3.5 transition-colors hover:bg-muted/40"
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-brand-soft text-brand-strong">
        <GraduationCap className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-semibold">
          {nivelAceito ? `Seu nível: ${nivelAceito}` : 'Descobrir meu nível'}
        </span>
        <span className="block text-[12px] text-muted-foreground">
          {nivelAceito
            ? 'Refazer o teste de nivelamento'
            : 'Teste rápido de até 10 perguntas'}
        </span>
      </span>
      <ChevronRight
        className="h-4 w-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
    </Link>
  )
}
