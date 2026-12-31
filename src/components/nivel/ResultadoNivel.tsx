import { Botao } from '@/components/ui/Botao'
import { Cartao } from '@/components/ui/Primitivos'
import { units } from '@/data/curriculum'
import { NIVEIS_CEFR } from '@/data/nivelamento'
import type { ResultadoNivelamento } from '@/lib/nivelamento'

interface ResultadoNivelProps {
  resultado: ResultadoNivelamento
  onAceitar: () => void
  onRecusar: () => void
}

/* Resultado do nivelamento: selo CEFR, descritores reais e ponto de partida
   que o usuário pode aceitar (libera as unidades abaixo do nível) ou recusar
   (começa do zero). */
export function ResultadoNivel({
  resultado,
  onAceitar,
  onRecusar,
}: ResultadoNivelProps) {
  const nivel = NIVEIS_CEFR[resultado.banda] ?? NIVEIS_CEFR[0]
  const unidadeInicial = units.find((u) => u.id === nivel.unidadeId)
  const unidadesAnteriores = resultado.banda

  return (
    <section aria-labelledby="titulo-resultado" className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="eyebrow">Seu nível estimado</p>
        <span
          role="img"
          aria-label={`Nível ${nivel.cefr}, ${nivel.nome}`}
          className="grid h-28 w-28 place-items-center rounded-full border-4 border-brand bg-brand-soft"
        >
          <span className="num text-2xl font-semibold text-brand-strong">
            {nivel.cefr}
          </span>
        </span>
        <h1 id="titulo-resultado" className="text-2xl font-semibold">
          {nivel.nome}
        </h1>
        <p className="text-sm text-muted-foreground">
          Você acertou {resultado.acertos} de {resultado.total} perguntas.
        </p>
      </div>

      <Cartao>
        <h2 className="text-[15px] font-semibold">
          Neste nível você consegue:
        </h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[14px]">
          {nivel.descritores.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </Cartao>

      <Cartao className="flex flex-col gap-4">
        <div>
          <h2 className="text-[15px] font-semibold">
            Ponto de partida sugerido
          </h2>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {unidadesAnteriores === 0
              ? `Você começa pela unidade "${unidadeInicial?.titulo ?? nivel.nome}".`
              : `As ${unidadesAnteriores} unidade(s) anteriores ficam liberadas e marcadas como dominadas. A trilha começa em "${unidadeInicial?.titulo ?? nivel.nome}" e as unidades seguintes continuam trancadas.`}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Botao
            larguraTotal
            tamanho="lg"
            variante="dourado"
            onClick={onAceitar}
          >
            Aceitar ponto de partida
          </Botao>
          <Botao larguraTotal variante="quieto" onClick={onRecusar}>
            Recusar e começar do zero
          </Botao>
        </div>
      </Cartao>
    </section>
  )
}
