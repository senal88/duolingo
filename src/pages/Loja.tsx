import { Check, Crown, Sparkles } from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Cartao, Dialogo, Etiqueta } from '@/components/ui/Primitivos'
import useAppStore from '@/stores/useAppStore'
import { ENERGY_MAX, plans, shopItems } from '@/data/mechanics'
import { cn } from '@/lib/utils'
import * as React from 'react'
import { toast } from 'sonner'

const comparativo = [
  {
    recurso: 'Energia',
    free: `${ENERGY_MAX} por vez, recarrega com o tempo`,
    super: 'Ilimitada',
  },
  { recurso: 'Anúncios entre lições', free: 'Sim', super: 'Não' },
  { recurso: 'Erros por lição', free: 'Limite de 5', super: 'Sem limite' },
  {
    recurso: 'Revisão de desafio',
    free: 'Uma tentativa por dia',
    super: 'Ilimitada',
  },
  { recurso: 'Reparo de ofensiva', free: 'Não incluído', super: 'Um por mês' },
  { recurso: 'Prática livre', free: 'Incluída', super: 'Incluída' },
  { recurso: 'Histórias e glossário', free: 'Incluídos', super: 'Incluídos' },
]

export default function Loja() {
  const { state, dispatch } = useAppStore()
  const [confirmar, setConfirmar] = React.useState<string | null>(null)
  const item = shopItems.find((i) => i.id === confirmar)

  const comprar = (id: string, preco: number, titulo: string) => {
    if (state.gems < preco) {
      toast.error('Gemas insuficientes', {
        description: 'Ganhe gemas fazendo missões e lições.',
      })
      return
    }
    dispatch({ type: 'COMPRAR', payload: id })
    toast.success(`${titulo} ativado`)
    setConfirmar(null)
  }

  return (
    <div className="flex flex-col gap-7 pb-6">
      <header className="flex items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Loja</p>
          <h1 className="mt-1 text-2xl font-semibold leading-tight">
            Poderes e plano
          </h1>
        </div>
        <Etiqueta tom="info">{state.gems} gemas</Etiqueta>
      </header>

      <section className="flex flex-col gap-2.5">
        <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Poderes
        </h2>
        {shopItems.map((i) => {
          const podePagar = state.gems >= i.preco
          return (
            <div key={i.id} className="surface flex items-center gap-3 p-3.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-brand-soft text-lg text-brand-strong">
                {i.glyph}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold">{i.titulo}</p>
                <p className="text-[12px] leading-snug text-muted-foreground">
                  {i.descricao}
                </p>
              </div>
              <Botao
                tamanho="sm"
                variante={podePagar ? 'dourado' : 'quieto'}
                disabled={!podePagar}
                onClick={() => setConfirmar(i.id)}
                className="shrink-0"
              >
                {i.preco} gemas
              </Botao>
            </div>
          )
        })}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Crown className="h-4 w-4 text-brand-strong" aria-hidden="true" />
          <h2 className="text-[15px] font-semibold">Seu plano</h2>
          <Etiqueta tom={state.plano === 'super' ? 'marca' : 'neutro'}>
            {state.plano === 'super' ? 'Assinante' : 'Grátis'}
          </Etiqueta>
        </div>

        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-border bg-muted/60">
                <th className="p-2.5 text-left font-semibold">Recurso</th>
                <th className="p-2.5 text-left font-semibold">Grátis</th>
                <th className="p-2.5 text-left font-semibold text-brand-strong">
                  Super
                </th>
              </tr>
            </thead>
            <tbody>
              {comparativo.map((linha) => (
                <tr
                  key={linha.recurso}
                  className="border-b border-border last:border-0"
                >
                  <td className="p-2.5 align-top font-medium">
                    {linha.recurso}
                  </td>
                  <td className="p-2.5 align-top text-muted-foreground">
                    {linha.free}
                  </td>
                  <td className="p-2.5 align-top">
                    <span className="inline-flex items-start gap-1">
                      <Check
                        className="mt-0.5 h-3 w-3 shrink-0 text-success"
                        aria-hidden="true"
                      />
                      {linha.super}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-[12px] leading-relaxed text-muted-foreground">
          O plano muda o conforto, não o conteúdo: as mesmas lições, as mesmas
          histórias e as mesmas explicações ficam disponíveis para todos. Fonte
          do comparativo: página de planos do Duolingo e carta ao acionista de
          03/11/2026, que move a prática de conversa para o Super e encerra o
          tier Max.
        </p>

        <Botao
          larguraTotal
          variante={state.plano === 'super' ? 'quieto' : 'dourado'}
          onClick={() => {
            dispatch({
              type: 'ALTERAR_PLANO',
              payload: state.plano === 'super' ? 'free' : 'super',
            })
            toast.success(
              state.plano === 'super'
                ? 'Voltou para o plano grátis'
                : 'Plano Super ativado nesta demonstração',
            )
          }}
        >
          <Sparkles className="mr-1.5 h-4 w-4" />
          {state.plano === 'super'
            ? 'Voltar ao plano grátis'
            : 'Experimentar o Super'}
        </Botao>
        <p className="text-center text-[11px] text-muted-foreground">
          Alternância imediata, sem cobrança: é uma demonstração de produto.
        </p>
      </section>

      <Dialogo
        aberto={confirmar !== null}
        onFechar={() => setConfirmar(null)}
        titulo={item?.titulo ?? ''}
        acoes={
          <>
            <Botao
              larguraTotal
              disabled={!item || state.gems < (item?.preco ?? 0)}
              onClick={() => item && comprar(item.id, item.preco, item.titulo)}
            >
              Confirmar por {item?.preco} gemas
            </Botao>
            <Botao variante="quieto" onClick={() => setConfirmar(null)}>
              Cancelar
            </Botao>
          </>
        }
      >
        <p>{item?.descricao}</p>
        <p className="mt-2">
          Saldo atual: <strong>{state.gems} gemas</strong>. Depois da compra:{' '}
          <strong>{state.gems - (item?.preco ?? 0)}</strong>.
        </p>
      </Dialogo>
    </div>
  )
}
