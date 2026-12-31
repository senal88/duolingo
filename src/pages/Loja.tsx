import {
  Check,
  Sparkles,
  Video,
  Infinity as Infinito,
  ShieldCheck,
} from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Cartao, Dialogo, Etiqueta } from '@/components/ui/Primitivos'
import useAppStore from '@/stores/useAppStore'
import { ENERGY_MAX, shopItems } from '@/data/mechanics'
import * as React from 'react'
import { toast } from 'sonner'

const comparativo = [
  {
    recurso: 'Energia',
    free: `${ENERGY_MAX} por vez, recarrega com o tempo`,
    pago: 'Ilimitada',
  },
  {
    recurso: 'Anúncios entre lições',
    free: 'A cada 2–3 lições',
    pago: 'Nenhum',
  },
  { recurso: 'Erros por lição', free: 'Limite de 5', pago: 'Sem limite' },
  {
    recurso: 'Revisão de desafio',
    free: '1 tentativa por dia',
    pago: 'Ilimitada',
  },
  { recurso: 'Reparo de ofensiva', free: 'Não incluído', pago: '1 por mês' },
  {
    recurso: 'Prática completa',
    free: 'Erros e palavras',
    pago: 'Tudo: falar, ouvir, rádio, chamada',
  },
  { recurso: 'Chamada de conversa', free: '1 por semana', pago: 'Ilimitada' },
  { recurso: 'Histórias e glossário', free: 'Incluídos', pago: 'Incluídos' },
]

export default function Loja() {
  const { state, dispatch } = useAppStore()
  const [confirmar, setConfirmar] = React.useState<string | null>(null)
  const item = shopItems.find((i) => i.id === confirmar)

  const comprar = (id: string, titulo: string) => {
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
            <div
              key={i.id}
              className="surface flex flex-wrap items-center gap-3 p-3.5 sm:flex-nowrap"
            >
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
          <Sparkles className="h-4 w-4 text-brand-strong" aria-hidden="true" />
          <h2 className="text-[15px] font-semibold">Seu plano</h2>
          <Etiqueta tom={state.plano === 'super' ? 'marca' : 'neutro'}>
            {state.plano === 'super' ? 'Plano pago ativo' : 'Grátis'}
          </Etiqueta>
        </div>

        <Cartao className="border-brand/30 bg-brand-soft/40">
          <p className="text-[15px] font-semibold">Plano completo</p>
          <p className="mt-1 text-[13px] leading-relaxed text-foreground/80">
            O plano mais completo reúne energia ilimitada, nenhum anúncio, erros
            sem limite, tentativas ilimitadas nos desafios e todos os modos de
            prática — inclusive a chamada de conversa.
          </p>
          <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {[
              'Energia ilimitada',
              'Sem anúncios',
              'Erros sem limite por lição',
              'Desafios sem limite de tentativa',
              'Prática completa liberada',
              'Reparo de ofensiva mensal',
            ].map((t) => (
              <li key={t} className="flex items-center gap-1.5 text-[12px]">
                <Check
                  className="h-3.5 w-3.5 shrink-0 text-success"
                  aria-hidden="true"
                />
                {t}
              </li>
            ))}
          </ul>
        </Cartao>

        {/* No mobile a tabela de 3 colunas estoura a largura: vira cartões. */}
        <ul className="flex flex-col gap-2 sm:hidden">
          {comparativo.map((linha) => (
            <li
              key={linha.recurso}
              className="rounded-lg border border-border bg-card p-3"
            >
              <p className="text-[13px] font-semibold">{linha.recurso}</p>
              <div className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-[12px] leading-snug">
                <span className="font-medium text-muted-foreground">
                  Grátis
                </span>
                <span className="text-muted-foreground">{linha.free}</span>
                <span className="font-medium text-brand-strong">Completo</span>
                <span>{linha.pago}</span>
              </div>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-hidden rounded-lg border border-border sm:block">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-border bg-muted/60">
                <th className="p-2.5 text-left font-semibold">Recurso</th>
                <th className="p-2.5 text-left font-semibold">Grátis</th>
                <th className="p-2.5 text-left font-semibold text-brand-strong">
                  Completo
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
                  <td className="p-2.5 align-top">{linha.pago}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-[12px] leading-relaxed text-muted-foreground">
          O plano muda o conforto, não o conteúdo: as mesmas lições, histórias e
          explicações ficam para todos. Nenhum exercício é escondido atrás de
          assinatura.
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
                : 'Plano completo ativado nesta demonstração',
            )
          }}
        >
          <Sparkles className="mr-1.5 h-4 w-4" />
          {state.plano === 'super'
            ? 'Voltar ao plano grátis'
            : 'Experimentar o plano completo'}
        </Botao>
        <p className="text-center text-[11px] text-muted-foreground">
          Alternância imediata, sem cobrança: demonstração de produto.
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
              onClick={() => item && comprar(item.id, item.titulo)}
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
