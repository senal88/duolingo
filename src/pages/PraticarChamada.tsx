import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Video, Mic, MicOff, PhoneOff } from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Cartao, Etiqueta } from '@/components/ui/Primitivos'
import useAppStore from '@/stores/useAppStore'
import { falarIngles } from './PraticarOuvir'
import { ehVozAvatarLuiz, pararFala } from '@/lib/voz'
import { cn } from '@/lib/utils'
import { tocarSom } from '@/lib/som'
import { opcoesEmbaralhadas, reiniciarApresentacao } from '@/lib/apresentacao'

/* Chamada de conversa: turnos curtos em inglês, resposta por escolha.
   Não grava áudio e não envia nada — a voz é a do próprio navegador. */

type Fala = {
  lily: string
  lilyTraducao: string
  opcoes: {
    texto: string
    traducao: string
    nota: 'otimo' | 'ok' | 'fraco'
    retorno: string
  }[]
}

const roteiro: Fala[] = [
  {
    lily: "Hi! I'm Lily. How are you today?",
    lilyTraducao: 'Oi! Eu sou a Lily. Como você está hoje?',
    opcoes: [
      {
        texto: "I'm good, thanks. A little tired.",
        traducao: 'Estou bem, obrigado. Um pouco cansado.',
        nota: 'otimo',
        retorno:
          'Responder e acrescentar um detalhe é o que mantém a conversa viva.',
      },
      {
        texto: 'Yes.',
        traducao: 'Sim.',
        nota: 'fraco',
        retorno: 'A pergunta pede como você está, não confirmação.',
      },
      {
        texto: 'I am fine.',
        traducao: 'Estou bem.',
        nota: 'ok',
        retorno: 'Correto, mas curto: a conversa morre aqui.',
      },
    ],
  },
  {
    lily: 'What are you doing this weekend?',
    lilyTraducao: 'O que você vai fazer neste fim de semana?',
    opcoes: [
      {
        texto: "I'm going to visit my family on Saturday.",
        traducao: 'Vou visitar minha família no sábado.',
        nota: 'otimo',
        retorno: '"Going to" para plano já decidido. Correto e natural.',
      },
      {
        texto: 'I go my family.',
        traducao: 'Eu vou minha família.',
        nota: 'fraco',
        retorno:
          'Falta o "visit" e a preposição. "I am going to visit my family".',
      },
      {
        texto: 'Nothing much.',
        traducao: 'Nada demais.',
        nota: 'ok',
        retorno: 'Válido, mas encerra o assunto.',
      },
    ],
  },
  {
    lily: 'Do you like living in Brazil?',
    lilyTraducao: 'Você gosta de morar no Brasil?',
    opcoes: [
      {
        texto: 'Yes, I do. The weather is great, but traffic is terrible.',
        traducao: 'Sim. O clima é ótimo, mas o trânsito é terrível.',
        nota: 'otimo',
        retorno:
          'Resposta curta + motivo é exatamente o padrão que nativos usam.',
      },
      {
        texto: 'Yes, I like.',
        traducao: 'Sim, eu gosto.',
        nota: 'ok',
        retorno: 'Faltou o objeto: "I like it".',
      },
      {
        texto: 'Very good.',
        traducao: 'Muito bom.',
        nota: 'fraco',
        retorno: 'Não responde a pergunta sobre gostar.',
      },
    ],
  },
  {
    lily: 'One last one — why are you learning English?',
    lilyTraducao: 'Última — por que você está aprendendo inglês?',
    opcoes: [
      {
        texto: 'Because I want to work with international clients.',
        traducao: 'Porque quero trabalhar com clientes internacionais.',
        nota: 'otimo',
        retorno:
          '"Because" abre a razão. E "I want to work" está na forma certa.',
      },
      {
        texto: 'For work.',
        traducao: 'Por trabalho.',
        nota: 'ok',
        retorno: 'Entendem, mas sem frase completa não há prática.',
      },
      {
        texto: 'I learn English because.',
        traducao: 'Eu aprendo inglês porque.',
        nota: 'fraco',
        retorno:
          'A frase ficou pela metade: falta a razão depois de "because".',
      },
    ],
  },
]

export default function PraticarChamada() {
  const navigate = useNavigate()
  const { state, dispatch } = useAppStore()
  const [turno, setTurno] = React.useState(0)
  const [fila, setFila] = React.useState(0)
  const [fim, setFim] = React.useState(false)
  const [mudo, setMudo] = React.useState(false)
  const [respostas, setRespostas] = React.useState<number[]>([])
  const [escutando, setEscutando] = React.useState(false)

  const atual = roteiro[turno]

  /* P0A-A — apresentação embaralhada: a ordem das opções na tela é uma
     permutação estável por tentativa (chave = turno + "fila" de repetição);
     a correção segue pelo índice canônico (respostas guarda o índice) e a
     nota real vem de atual.opcoes[i].nota. */
  const opcoesApresentadas = React.useMemo(() => {
    if (!atual) return []
    const itens = atual.opcoes.map((op, i) => ({
      id: String(i),
      label: op.texto,
      op,
      i,
    }))
    return opcoesEmbaralhadas(`chamada#${turno}#${fila}`, itens)
  }, [atual, turno, fila])

  React.useEffect(() => {
    if (fim || !atual || mudo) {
      pararFala()
      return
    }
    setEscutando(false)
    const t = setTimeout(() => {
      falarIngles(atual.lily, 0.95)
      setEscutando(true)
    }, 400)
    return () => {
      clearTimeout(t)
      pararFala()
    }
  }, [turno, fim, mudo, atual, fila])

  if (fim) {
    /* Nota real: conta pelo `nota` da opção ESCOLHIDA no turno (não `r === 0`) —
       funciona igual com as opções embaralhadas. */
    const notas = respostas.map((r, i) => roteiro[i]?.opcoes[r].nota)
    const otimas = notas.filter((n) => n === 'otimo').length
    const xp = otimas === roteiro.length ? 30 : Math.round(otimas * 7.5)
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-5 py-14">
        <span className="animate-pop grid h-20 w-20 place-items-center rounded-full bg-brand-soft text-2xl text-brand-strong">
          <Video className="h-8 w-8" />
        </span>
        <div className="text-center">
          <p className="text-lg font-semibold">Chamada encerrada</p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {roteiro.length} turnos · {otimas} respostas no melhor caminho · +
            {xp} XP
          </p>
        </div>

        <ul className="w-full flex flex-col gap-2">
          {roteiro.map((f, i) => {
            const op = f.opcoes[respostas[i] ?? 0]
            if (!op) return null
            return (
              <li
                key={i}
                className={cn(
                  'rounded-lg border-2 p-3',
                  op.nota === 'otimo'
                    ? 'border-success bg-success-soft'
                    : op.nota === 'ok'
                      ? 'border-warning/50 bg-warning-soft'
                      : 'border-destructive bg-destructive-soft',
                )}
              >
                <p className="text-[12px] italic text-foreground/70">
                  “{f.lily}”
                </p>
                <p className="mt-1 text-[13px] font-medium">{op.texto}</p>
                <p className="mt-0.5 text-[12px] text-foreground/80">
                  {op.retorno}
                </p>
              </li>
            )
          })}
        </ul>

        <div className="flex w-full flex-col gap-2">
          <Botao
            larguraTotal
            onClick={() => {
              dispatch({
                type: 'COMPLETAR_LICAO',
                payload: {
                  lesson: {
                    id: 'chamada-lily',
                    titulo: 'Chamada com a Lily',
                    resumo: 'Conversa guiada',
                    xp,
                    exercises: [],
                  },
                  acertos: otimas,
                  erros: roteiro.length - otimas,
                  tipo: 'revisao',
                  perfeita: otimas === roteiro.length,
                  xpReal: xp,
                },
              })
              navigate('/praticar')
            }}
          >
            Concluir · +{xp} XP
          </Botao>
          <Botao
            variante="quieto"
            larguraTotal
            onClick={() => {
              setTurno(0)
              setRespostas([])
              setFim(false)
              reiniciarApresentacao('chamada-lily')
            }}
          >
            Chamar de novo
          </Botao>
        </div>
      </div>
    )
  }

  const responder = (i: number) => {
    const novo = [...respostas]
    novo[turno] = i
    setRespostas(novo)
    tocarSom(atual.opcoes[i].nota === 'otimo' ? 'ok' : 'toque')
    if (turno + 1 >= roteiro.length) {
      tocarSom('conclusao')
      setFim(true)
      return
    }
    setTurno((t) => t + 1)
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[560px] flex-col px-4 py-5">
      <header className="mb-5 flex items-center gap-3">
        <button
          onClick={() => navigate('/praticar')}
          className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Sair da chamada"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold">Lily</p>
          <p className="text-[11px] text-muted-foreground">
            {escutando ? 'falando…' : 'aguardando você'}
          </p>
        </div>
        <Etiqueta tom="info">
          {turno + 1}/{roteiro.length}
        </Etiqueta>
        <div className="flex gap-1.5">
          <button
            onClick={() => setMudo((m) => !m)}
            className={cn(
              'grid h-9 w-9 place-items-center rounded-full border transition-colors',
              mudo
                ? 'border-destructive bg-destructive-soft text-destructive'
                : 'border-border bg-card text-muted-foreground hover:bg-muted',
            )}
            aria-label={mudo ? 'Reativar áudio' : 'Silenciar áudio'}
          >
            {mudo ? (
              <MicOff className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </button>
          <button
            onClick={() => navigate('/praticar')}
            className="grid h-9 w-9 place-items-center rounded-full bg-destructive text-destructive-foreground"
            aria-label="Encerrar chamada"
          >
            <PhoneOff className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="mb-6 flex flex-col items-center gap-3">
        <span className="grid h-24 w-24 place-items-center rounded-full bg-foreground text-3xl font-semibold text-background">
          L
        </span>
        <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          Duolingo Smart · demonstração
        </p>
      </div>

      <Cartao className="mb-5">
        <p className="text-[15px] font-medium leading-relaxed">{atual.lily}</p>
        <p className="mt-1 text-[13px] text-muted-foreground">
          {atual.lilyTraducao}
        </p>
        <button
          onClick={() => {
            setFila((f) => f + 1)
          }}
          className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-brand-strong hover:underline"
        >
          <Video className="h-3.5 w-3.5" /> Repetir a fala
        </button>
      </Cartao>

      <div className="flex flex-1 flex-col gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Sua resposta
        </p>
        {opcoesApresentadas.map(({ op, i }) => (
          <button
            key={op.texto}
            onClick={() => responder(i)}
            className="rounded-lg border-2 border-border bg-card p-3 text-left transition-colors hover:border-brand hover:bg-brand-soft/40"
          >
            <span className="block text-[14px] leading-snug">{op.texto}</span>
            <span className="mt-0.5 block text-[12px] text-muted-foreground">
              {op.traducao}
            </span>
          </button>
        ))}
      </div>

      <p className="mt-4 text-[11px] text-muted-foreground">
        {ehVozAvatarLuiz(state.vozUri) ? 'Voz: Luiz Sena' : 'Voz: navegador'}
      </p>
    </div>
  )
}
