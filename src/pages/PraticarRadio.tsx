import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Play, Pause, Radio } from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Cartao, Etiqueta } from '@/components/ui/Primitivos'
import useAppStore from '@/stores/useAppStore'
import { units } from '@/data/curriculum'
import { falarIngles } from './PraticarOuvir'
import { ehVozAvatarLuiz, pararFala } from '@/lib/voz'
import { cn } from '@/lib/utils'

/* Rádio: sequência de frases em inglês, sem interação, para ouvir enquanto
   faz outra coisa. Cada faixa mostra a frase em texto junto do áudio. */

type Faixa = { frase: string; traducao: string; unidade: string }

const faixas: Faixa[] = [
  {
    frase: 'Hi, my name is Ana and I am from Brazil.',
    traducao: 'Oi, meu nome é Ana e eu sou do Brasil.',
    unidade: 'Se apresentar',
  },
  {
    frase: 'Nice to meet you. Where are you from?',
    traducao: 'Prazer em conhecer. De onde você é?',
    unidade: 'Se apresentar',
  },
  {
    frase: 'I am twenty-five years old.',
    traducao: 'Eu tenho vinte e cinco anos.',
    unidade: 'Se apresentar',
  },
  {
    frase: 'She works every day and drinks coffee in the morning.',
    traducao: 'Ela trabalha todos os dias e toma café de manhã.',
    unidade: 'Rotina e presente',
  },
  {
    frase: 'Do you like coffee? What time do you start work?',
    traducao: 'Você gosta de café? A que horas começa o trabalho?',
    unidade: 'Rotina e presente',
  },
  {
    frase: 'How much is this? Can I pay by card?',
    traducao: 'Quanto custa isto? Posso pagar com cartão?',
    unidade: 'Compras e preços',
  },
  {
    frase: 'I would like a coffee, please.',
    traducao: 'Eu gostaria de um café, por favor.',
    unidade: 'Compras e preços',
  },
  {
    frase: 'Where is the station? Go straight and turn left.',
    traducao: 'Onde fica a estação? Siga em frente e vire à esquerda.',
    unidade: 'Compras e preços',
  },
  {
    frase: 'My flight has been delayed by two hours.',
    traducao: 'Meu voo atrasou duas horas.',
    unidade: 'Viagem',
  },
  {
    frase: 'I have a reservation for two nights.',
    traducao: 'Tenho uma reserva para duas noites.',
    unidade: 'Viagem',
  },
  {
    frase: 'Can everyone see my screen before we begin?',
    traducao: 'Todos conseguem ver minha tela antes de começarmos?',
    unidade: 'Reuniões',
  },
  {
    frase: 'I see your point, but I would suggest another approach.',
    traducao: 'Entendo seu ponto, mas sugeriria outra abordagem.',
    unidade: 'Reuniões',
  },
  {
    frase: 'I will send the summary by Friday.',
    traducao: 'Vou enviar o resumo até sexta.',
    unidade: 'E-mail e escrita',
  },
  {
    frase: 'Please let me know if you have any questions.',
    traducao: 'Me avise se tiver alguma dúvida.',
    unidade: 'E-mail e escrita',
  },
]

export default function PraticarRadio() {
  const navigate = useNavigate()
  const { state, dispatch } = useAppStore()
  const [tocando, setTocando] = React.useState(false)
  const [atual, setAtual] = React.useState(0)
  const [ouvidas, setOuvidas] = React.useState(0)

  React.useEffect(() => {
    if (!tocando) {
      pararFala()
      return
    }
    const faixa = faixas[atual]
    if (!faixa) {
      setTocando(false)
      return
    }
    falarIngles(faixa.frase, 0.9)
    setOuvidas((o) => Math.max(o, atual + 1))
    const espera = Math.max(3600, faixa.frase.length * 85)
    const t = setTimeout(() => {
      if (atual + 1 >= faixas.length) {
        setTocando(false)
        setAtual(0)
        return
      }
      setAtual((a) => a + 1)
    }, espera)
    return () => {
      clearTimeout(t)
      pararFala()
    }
  }, [tocando, atual])

  const encerrar = () => {
    pararFala()
    if (ouvidas >= 3) {
      dispatch({
        type: 'COMPLETAR_LICAO',
        payload: {
          lesson: {
            id: 'radio-livre',
            titulo: 'Rádio',
            resumo: 'Escuta passiva',
            xp: Math.min(20, ouvidas * 2),
            exercises: [],
          },
          acertos: ouvidas,
          erros: 0,
          tipo: 'revisao',
        },
      })
    }
    setTocando(false)
    navigate('/praticar')
  }

  return (
    <div className="flex flex-col gap-5 pb-6">
      <header className="flex items-center gap-3">
        <button
          onClick={encerrar}
          className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Voltar"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <p className="eyebrow">Rádio</p>
          <h1 className="text-xl font-semibold">Escuta passiva</h1>
        </div>
        <Etiqueta tom="info">{ouvidas} frases</Etiqueta>
      </header>

      <Cartao className="flex flex-col items-center gap-4 py-8">
        <span
          className={cn(
            'grid h-24 w-24 place-items-center rounded-full border-2 transition-colors',
            tocando
              ? 'animate-pulse border-brand bg-brand-soft text-brand-strong'
              : 'border-border bg-muted text-muted-foreground',
          )}
        >
          <Radio className="h-10 w-10" />
        </span>

        <div className="min-h-[86px] text-center">
          {tocando ? (
            <>
              <p className="text-[16px] font-medium leading-relaxed">
                {faixas[atual]?.frase}
              </p>
              <p className="mt-1 text-[13px] text-muted-foreground">
                {faixas[atual]?.traducao}
              </p>
            </>
          ) : (
            <p className="text-[13px] text-muted-foreground">
              {ouvidas > 0
                ? `${ouvidas} frases ouvidas. Toque em tocar para continuar.`
                : 'Frases do curso em sequência, sem precisar responder nada.'}
            </p>
          )}
        </div>

        <Botao
          variante={tocando ? 'quieto' : 'dourado'}
          tamanho="lg"
          onClick={() => setTocando((t) => !t)}
          className="inline-flex items-center gap-2"
        >
          {tocando ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          {tocando ? 'Pausar' : ouvidas > 0 ? 'Continuar' : 'Tocar'}
        </Botao>

        <p className="text-[11px] text-muted-foreground">
          Faixa {Math.min(atual + 1, faixas.length)} de {faixas.length} ·{' '}
          {faixas[atual]?.unidade}
        </p>
      </Cartao>

      <div className="flex flex-col gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Faixas
        </p>
        <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-lg border border-border">
          {faixas.slice(0, 8).map((f, i) => (
            <li key={i}>
              <button
                onClick={() => {
                  setAtual(i)
                  setTocando(true)
                }}
                className={cn(
                  'flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-muted/60',
                  i === atual && tocando && 'bg-brand-soft/60',
                )}
              >
                <span className="num w-5 shrink-0 text-[11px] text-muted-foreground">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px]">{f.frase}</span>
                  <span className="block truncate text-[11px] text-muted-foreground">
                    {f.traducao}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        {units.length} unidades no curso.{' '}
        {ehVozAvatarLuiz(state.vozUri)
          ? 'Voz ativa: Luiz Sena (Avatar Lab), configurável em Ajustes.'
          : 'A voz é a do navegador, em inglês — no celular, o sotaque pode variar conforme o sistema.'}
      </p>
    </div>
  )
}
