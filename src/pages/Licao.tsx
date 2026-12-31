import * as React from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { X, Flame, Zap, Receipt } from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Barra, Dialogo, Etiqueta, Numero } from '@/components/ui/Primitivos'
import { Exercicio, Retorno } from '@/components/aula/Exercicio'
import { Anuncio, useAnuncio } from '@/components/aula/Anuncio'
import useAppStore, { energiaInfo, limiteErros } from '@/stores/useAppStore'
import { type Exercise, type Lesson } from '@/data/curriculum'
import { resolverLicao, unidadeDeLicao } from '@/lib/licoes'
import type { TrilhaCustom } from '@/stores/useAppStore'
import {
  ENERGY_MAX,
  XP_LEGENDARY_BONUS,
  XP_PER_LESSON_BONUS_PERFECT,
} from '@/data/mechanics'
import { reiniciarApresentacao } from '@/lib/apresentacao'
import { tocarSom } from '@/lib/som'

type Modo = 'licao' | 'revisao' | 'desafio'

/* XP da lição: calculado UMA vez, no concluir, a partir do resultado real
   (acertos/erros da sessão) — nunca re-contado pelo render. */
function premiar(lesson: Lesson, acertos: number, erros: number, modo: Modo) {
  const perfeita = erros === 0
  const base =
    lesson.xp +
    (perfeita ? XP_PER_LESSON_BONUS_PERFECT : 0) +
    (modo === 'desafio' ? XP_LEGENDARY_BONUS : 0)
  return { perfeita, base } // o x2 do impulso é aplicado no redutor
}

export default function Licao() {
  const { id } = useParams<{ id: string }>()
  const [params] = useSearchParams()
  const modo = (params.get('modo') as Modo) ?? 'licao'
  const navigate = useNavigate()
  const { state, dispatch } = useAppStore()
  const anuncio = useAnuncio()

  /* Fila da sessão congelada: definida UMA vez por montagem. A revisão entra
     só com os exercícios que já estão pendentes (por ID) — nunca re-sorteia
     quando o redutor marca erro. */
  const lesson = React.useMemo(() => {
    const base = resolverLicao(id ?? '', state.trilhasCustom)
    if (!base) return undefined
    if (modo === 'revisao') {
      const pendentes = Object.keys(state.revisaoPendente)
      const filtrados = base.exercises.filter((e) => pendentes.includes(e.id))
      if (filtrados.length) {
        return {
          ...base,
          id: `revisao-${base.id}`,
          titulo: 'Revisão de erros',
          resumo: 'Os exercícios que você errou voltam aqui.',
          xp: 15,
          exercises: filtrados,
        }
      }
    }
    return base
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, modo])

  const [indice, setIndice] = React.useState(0)
  const [acertos, setAcertos] = React.useState(0)
  const [erros, setErros] = React.useState(0)
  /* Quem o usuário ACERTOU e ERROU nesta sessão, por ID de exercício —
     o redutor da revisão usa isso para resolver/manter a pendência. */
  const [certos, setCertos] = React.useState<string[]>([])
  const [errados, setErrados] = React.useState<string[]>([])
  const [retorno, setRetorno] = React.useState<{
    correto: boolean
    explicacao: string
  } | null>(null)
  const [fim, setFim] = React.useState(false)
  const [semEnergia, setSemEnergia] = React.useState(false)
  const [limiteAtingido, setLimiteAtingido] = React.useState(false)
  const [recibo, setRecibo] = React.useState<{
    xp: number
    acertos: number
    erros: number
    perfeita: boolean
  } | null>(null)
  const [concluida, setConcluida] = React.useState(false)

  const energia = energiaInfo(state)
  const limite = limiteErros(state)

  if (!lesson) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-5 text-center">
        <p className="text-lg font-semibold">Lição não encontrada</p>
        <Botao onClick={() => navigate('/')}>Voltar à trilha</Botao>
      </div>
    )
  }

  const exercicios = lesson.exercises
  const atual = exercicios[Math.min(indice, exercicios.length - 1)]
  const progresso = ((indice + (retorno ? 1 : 0)) / exercicios.length) * 100

  const responder = (correto: boolean, _resposta: string) => {
    if (correto) {
      setAcertos((a) => a + 1)
      setCertos((c) => (c.includes(atual.id) ? c : [...c, atual.id]))
      tocarSom('ok')
    } else {
      setErros((e) => e + 1)
      setErrados((e2) => (e2.includes(atual.id) ? e2 : [...e2, atual.id]))
      dispatch({ type: 'PERDER_ENERGIA' })
      tocarSom('erro')
    }
    setRetorno({ correto, explicacao: atual.explain })
  }

  const continuar = () => {
    const foiCorreto = retorno?.correto ?? false
    setRetorno(null)

    const ultimo = indice + 1 >= exercicios.length
    if (ultimo) {
      // Registra o resultado UMA vez — o recibo congela o que foi premiado.
      if (!concluida) {
        const { base, perfeita } = premiar(lesson, acertos, erros, modo)
        const impulso =
          state.impulsoAte !== null && state.impulsoAte > Date.now()
        const xpFinal = impulso ? base * 2 : base
        dispatch({
          type: 'COMPLETAR_LICAO',
          payload: {
            lesson,
            acertos,
            erros,
            tipo: modo,
            perfeita,
            xpReal: xpFinal,
            ...(modo === 'revisao'
              ? {
                  exerciciosResolvidos: certos.filter((c) =>
                    exercicios.some((e) => e.id === c),
                  ),
                  exerciciosErrados: errados.filter((c) =>
                    exercicios.some((e) => e.id === c),
                  ),
                }
              : {}),
          },
        })
        setConcluida(true)
        setRecibo({ xp: xpFinal, acertos, erros, perfeita })
      }
      tocarSom('conclusao')
      setFim(true)
      return
    }

    // Plano grátis: energia e limite de erros barram a continuação.
    if (!foiCorreto && limite !== null && erros >= limite) {
      setLimiteAtingido(true)
      return
    }
    if (!foiCorreto && !energia.ilimitada && state.energia <= 0) {
      setSemEnergia(true)
      return
    }

    setIndice((i) => i + 1)
  }

  const encerrar = () => {
    reiniciarApresentacao()
    navigate('/')
  }

  if (fim && recibo) {
    const r = recibo
    const impulso = state.impulsoAte !== null && state.impulsoAte > Date.now()
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-8 px-5 py-10">
        <div className="animate-pop text-center">
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-brand-soft text-4xl text-brand-strong">
            {r.perfeita ? '★' : '✓'}
          </span>
          <h1 className="mt-5 text-2xl font-semibold">
            {r.perfeita ? 'Lição perfeita' : 'Lição concluída'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {r.perfeita
              ? 'Nenhum erro. Cada explicação ficou registrada no seu histórico.'
              : `${exercicios.length} exercícios · ${r.acertos} certos e ${r.erros} para revisar.`}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="surface p-3 text-center">
            <Numero valor={`+${r.xp}`} rotulo="XP" tom="brand" />
          </div>
          <div className="surface p-3 text-center">
            <Numero valor={r.acertos} rotulo="acertos" tom="sage" />
          </div>
          <div className="surface p-3 text-center">
            <Numero valor={r.erros} rotulo="a revisar" />
          </div>
        </div>

        <p className="flex items-center justify-center gap-1.5 text-[12px] text-muted-foreground">
          <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
          Premiação registrada uma única vez neste recibo.
        </p>

        {r.erros > 0 ? (
          <p className="rounded-lg border border-warning/30 bg-warning-soft p-3 text-sm leading-relaxed text-foreground/80">
            {r.erros}{' '}
            {r.erros === 1 ? 'exercício entrou' : 'exercícios entraram'} na fila
            de revisão e volta{r.erros === 1 ? '' : 'm'} em{' '}
            <strong>Praticar → Erros</strong> até você acertar.
          </p>
        ) : null}

        <div className="flex flex-col gap-2">
          <Botao larguraTotal tamanho="lg" onClick={encerrar}>
            Voltar à trilha
          </Botao>
          <Botao
            variante="quieto"
            larguraTotal
            onClick={() => {
              reiniciarApresentacao()
              setIndice(0)
              setAcertos(0)
              setErros(0)
              setFim(false)
              setRetorno(null)
              setConcluida(false)
              setRecibo(null)
            }}
          >
            Repetir a lição
          </Botao>
        </div>

        {anuncio.deveMostrar ? (
          <Anuncio
            aberto
            onFechar={anuncio.fechar}
            onAssinar={anuncio.assinar}
          />
        ) : null}
      </div>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 px-3 py-3 backdrop-blur sm:px-4">
        <div className="mx-auto flex max-w-[680px] items-center gap-3">
          <button
            onClick={encerrar}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Sair da lição"
          >
            <X className="h-5 w-5" />
          </button>
          <Barra valor={progresso} etiqueta="Progresso da lição" />
          <div
            className="flex items-center gap-1 text-destructive"
            title="Energia"
          >
            <Zap className="h-4 w-4" aria-hidden="true" />
            <span className="num text-sm font-semibold">
              {energia.ilimitada ? '∞' : `${state.energia}/${ENERGY_MAX}`}
            </span>
          </div>
          <div
            className="flex items-center gap-1 text-brand-strong"
            title="Ofensiva"
          >
            <Flame className="h-4 w-4" aria-hidden="true" />
            <span className="num text-sm font-semibold">{state.ofensiva}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[680px] flex-1 px-3 pb-40 pt-6 sm:px-4">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Etiqueta tom="neutro">
            {unidadeDeLicao(lesson.id, state.trilhasCustom)?.titulo ??
              lesson.titulo}
          </Etiqueta>
          {modo === 'desafio' ? (
            <Etiqueta tom="marca">Desafio · +{XP_LEGENDARY_BONUS} XP</Etiqueta>
          ) : null}
          {modo === 'revisao' ? <Etiqueta tom="info">Revisão</Etiqueta> : null}
          {limite !== null ? (
            <Etiqueta tom="alerta">
              Plano grátis · {Math.max(0, limite - erros)} de {limite} erros
              restantes
            </Etiqueta>
          ) : null}
        </div>

        {atual ? (
          <Exercicio
            key={atual.id}
            ex={atual}
            indice={indice}
            total={exercicios.length}
            travado={!!retorno}
            onResponder={responder}
          />
        ) : null}
      </main>

      {retorno ? (
        <Retorno
          correto={retorno.correto}
          explicacao={retorno.explicacao}
          respostaCerta={respostaCerta(atual)}
          onContinuar={continuar}
          ultimo={indice + 1 >= exercicios.length}
          temEnergia={energia.ilimitada || state.energia > 0}
        />
      ) : null}

      <Dialogo
        aberto={semEnergia}
        onFechar={() => setSemEnergia(false)}
        titulo="Sua energia acabou"
        acoes={
          <>
            <Botao
              larguraTotal
              onClick={() => {
                if (state.gems >= 350) {
                  dispatch({ type: 'COMPRAR', payload: 'recarga' })
                  setSemEnergia(false)
                  setIndice((i) => i + 1)
                }
              }}
              disabled={state.gems < 350}
            >
              Recarregar por 350 gemas
            </Botao>
            <Botao variante="quieto" onClick={encerrar}>
              Sair
            </Botao>
          </>
        }
      >
        No plano grátis cada erro consome energia e ela volta com o tempo —{' '}
        {energia.proximaEmMin} min para o próximo ponto. Você tem {state.gems}{' '}
        gemas.
      </Dialogo>

      <Dialogo
        aberto={limiteAtingido}
        onFechar={() => setLimiteAtingido(false)}
        titulo="Você atingiu o limite de erros"
        acoes={
          <>
            <Botao
              larguraTotal
              onClick={() => {
                dispatch({ type: 'ALTERAR_PLANO', payload: 'super' })
                setLimiteAtingido(false)
                setIndice((i) => i + 1)
              }}
            >
              Continuar sem limite
            </Botao>
            <Botao variante="quieto" onClick={encerrar}>
              Sair e revisar depois
            </Botao>
          </>
        }
      >
        O plano grátis permite {limite} erros por lição. Assinantes não têm esse
        limite — e os exercícios errados já estão guardados para revisão.
      </Dialogo>
    </div>
  )
}

function respostaCerta(ex: Exercise): string | undefined {
  if (ex.type === 'choice' || ex.type === 'image' || ex.type === 'listen') {
    return ex.options.find((o) => o.id === ex.correct)?.label
  }
  if (ex.type === 'fill') return ex.correct
  if (ex.type === 'build') return ex.correct.join(' ')
  if (ex.type === 'order')
    return ex.correct
      .map((id) => ex.items.find((i) => i.id === id)?.label)
      .filter(Boolean)
      .join(' → ')
  return undefined
}
