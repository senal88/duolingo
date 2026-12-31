import * as React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Botao } from '@/components/ui/Botao'
import { Barra } from '@/components/ui/Primitivos'
import { Exercicio, Retorno } from '@/components/aula/Exercicio'
import { ResultadoNivel } from '@/components/nivel/ResultadoNivel'
import useAppStore from '@/stores/useAppStore'
import { units, type Exercise } from '@/data/curriculum'
import { NIVEIS_CEFR } from '@/data/nivelamento'
import {
  ERROS_SEGUIDOS_FIM,
  MAX_QUESTOES,
  calcularResultado,
  estadoInicialTeste,
  exercicioDaBanda,
  registrarResposta,
  respostaCertaDe,
  testeTerminou,
  type EstadoTeste,
  type ResultadoNivelamento,
} from '@/lib/nivelamento'

type Fase = 'intro' | 'teste' | 'resultado'

interface RetornoTeste {
  correto: boolean
  explicacao: string
  respostaCerta?: string
}

/* Teste de nivelamento adaptativo: sobe de degrau ao acertar, desce ao errar,
   encerra em até 10 perguntas ou após 7 erros seguidos. */
export default function Nivelamento() {
  const navigate = useNavigate()
  const { state, dispatch } = useAppStore()
  const [fase, setFase] = React.useState<Fase>('intro')
  const [teste, setTeste] = React.useState<EstadoTeste>(estadoInicialTeste)
  const [atual, setAtual] = React.useState<Exercise | null>(null)
  const [retorno, setRetorno] = React.useState<RetornoTeste | null>(null)
  const [resultado, setResultado] = React.useState<ResultadoNivelamento | null>(
    null,
  )

  const resultadoAtual = resultado ?? state.nivelamento.resultado

  const finalizar = (final: EstadoTeste) => {
    const res = calcularResultado(final)
    dispatch({
      type: 'CONCLUIR_NIVELAMENTO',
      payload: {
        resultado: res,
        precisao: final.respostas.map((r) => ({
          tipo: r.tipo,
          correto: r.correto,
        })),
      },
    })
    setResultado(res)
    setAtual(null)
    setRetorno(null)
    setFase('resultado')
  }

  const comecar = () => {
    const primeiro = exercicioDaBanda(0, [])
    if (!primeiro) return
    setTeste(estadoInicialTeste())
    setAtual(primeiro)
    setRetorno(null)
    setFase('teste')
  }

  const responder = (correto: boolean) => {
    if (!atual) return
    setTeste(registrarResposta(teste, atual, correto))
    setRetorno({
      correto,
      explicacao: atual.explain,
      respostaCerta: respostaCertaDe(atual),
    })
  }

  const continuar = () => {
    setRetorno(null)
    const proximo = testeTerminou(teste)
      ? null
      : exercicioDaBanda(teste.banda, teste.usados)
    if (!proximo) {
      finalizar(teste)
      return
    }
    setAtual(proximo)
  }

  const aceitar = () => {
    if (!resultadoAtual) return
    const abaixo = NIVEIS_CEFR.slice(0, resultadoAtual.banda).map(
      (n) => n.unidadeId,
    )
    const licoesDominadas = units
      .filter((u) => abaixo.includes(u.id))
      .flatMap((u) => u.lessons.map((l) => l.id))
    dispatch({ type: 'ACEITAR_NIVELAMENTO', payload: { licoesDominadas } })
    navigate('/')
  }

  const recusar = () => {
    dispatch({ type: 'RECUSAR_NIVELAMENTO' })
    navigate('/')
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[680px] flex-col gap-6 px-4 pb-10 pt-6">
      <header className="flex items-center justify-between gap-3">
        <Link
          to="/"
          className="text-[13px] font-medium text-brand-strong hover:underline"
        >
          Voltar à trilha
        </Link>
        {fase === 'teste' ? (
          <span className="num text-sm text-muted-foreground">
            {teste.respostas.length}/{MAX_QUESTOES}
          </span>
        ) : null}
      </header>

      {fase === 'intro' ? (
        <section className="flex flex-col gap-5">
          <div>
            <p className="eyebrow">Nivelamento</p>
            <h1 className="mt-1 text-2xl font-semibold leading-tight">
              Descubra seu ponto de partida
            </h1>
          </div>
          <p className="text-[14px] leading-relaxed text-foreground/80">
            São até {MAX_QUESTOES} perguntas. Elas ficam mais difíceis quando
            você acerta e mais fáceis quando erra. O teste termina antes se você
            errar {ERROS_SEGUIDOS_FIM} seguidas.
          </p>
          <Botao larguraTotal tamanho="lg" variante="dourado" onClick={comecar}>
            Começar o teste
          </Botao>
          {state.nivelamento.resultado ? (
            <Botao
              larguraTotal
              variante="quieto"
              onClick={() => setFase('resultado')}
            >
              Ver meu último resultado
            </Botao>
          ) : null}
        </section>
      ) : null}

      {fase === 'teste' && atual ? (
        <main className="flex flex-col gap-4">
          <Barra
            valor={(teste.respostas.length / MAX_QUESTOES) * 100}
            etiqueta="Progresso do nivelamento"
          />
          <Exercicio
            key={atual.id}
            ex={atual}
            indice={teste.respostas.length}
            total={MAX_QUESTOES}
            travado={!!retorno}
            onResponder={responder}
          />
        </main>
      ) : null}

      {fase === 'resultado' && resultadoAtual ? (
        <ResultadoNivel
          resultado={resultadoAtual}
          onAceitar={aceitar}
          onRecusar={recusar}
        />
      ) : null}

      {fase === 'resultado' && !resultadoAtual ? (
        <p className="text-sm text-muted-foreground">
          Você ainda não fez o teste.
        </p>
      ) : null}

      {retorno ? (
        <Retorno
          correto={retorno.correto}
          explicacao={retorno.explicacao}
          respostaCerta={retorno.respostaCerta}
          onContinuar={continuar}
          ultimo={testeTerminou(teste)}
          temEnergia
        />
      ) : null}
    </div>
  )
}
