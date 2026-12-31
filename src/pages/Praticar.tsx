import { Link, useNavigate } from 'react-router-dom'
import {
  RotateCcw,
  Brain,
  Mic,
  Layers,
  Sparkles,
  Volume2,
  ArrowRight,
  Radio,
  Video,
  Users,
} from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Cartao, Etiqueta, Numero } from '@/components/ui/Primitivos'
import useAppStore, { erroNaFila, missaoAmigoInfo } from '@/stores/useAppStore'
import { lessonsWithMistakes, units } from '@/data/curriculum'
import { plans } from '@/data/mechanics'
import { cn } from '@/lib/utils'

export default function Praticar() {
  const { state } = useAppStore()
  const navigate = useNavigate()

  const erros = erroNaFila(state)
  const licoesComErro = lessonsWithMistakes(Object.keys(state.revisaoPendente))
  const desafios = units.flatMap((u) => u.lessons.filter((l) => l.legendary))
  const desafiosFeitos = desafios.filter((l) =>
    state.desafiosConcluidos.includes(l.id),
  ).length
  const ilimitado = plans[state.plano].revisaoDesafioIlimitada
  const amigo = missaoAmigoInfo(state)

  const cartoes = [
    {
      id: 'erros',
      icone: RotateCcw,
      titulo: 'Erros',
      descricao:
        erros > 0
          ? `${erros} ${erros === 1 ? 'exercício esperando' : 'exercícios esperando'} revisão`
          : 'Nenhum erro pendente. Bom sinal.',
      acao: erros > 0 ? 'Revisar' : 'Sem pendências',
      destino: licoesComErro[0]
        ? `/licao/${licoesComErro[0].id}?modo=revisao`
        : null,
      tom: erros > 0 ? 'alerta' : 'sucesso',
      pronto: erros > 0,
    },
    {
      id: 'desafio',
      icone: Sparkles,
      titulo: 'Desafio',
      descricao: ilimitado
        ? `${desafiosFeitos} de ${desafios.length} concluídos · tentativas ilimitadas`
        : `${desafiosFeitos} de ${desafios.length} concluídos · 1 por dia no grátis`,
      acao: 'Tentar',
      destino: desafios[0] ? `/licao/${desafios[0].id}?modo=desafio` : null,
      tom: 'marca',
      pronto: !!desafios[0],
    },
    {
      id: 'falar',
      icone: Mic,
      titulo: 'Falar',
      descricao: 'Situações reais de conversa, com retorno a cada turno',
      acao: 'Abrir',
      destino: '/praticar/conversa',
      tom: 'info',
      pronto: true,
    },
    {
      id: 'chamada',
      icone: Video,
      titulo: 'Chamada com a Lily',
      descricao: 'Conversa curta, fala a fala, com retorno no fim',
      acao: 'Chamar',
      destino: '/praticar/chamada',
      tom: 'marca',
      pronto: true,
    },
    {
      id: 'ouvir',
      icone: Volume2,
      titulo: 'Ouvir',
      descricao: 'Reconhecer a frase pelo som, com voz em inglês',
      acao: 'Treinar',
      destino: '/praticar/ouvir',
      tom: 'neutro',
      pronto: true,
    },
    {
      id: 'radio',
      icone: Radio,
      titulo: 'Rádio',
      descricao: 'Faixas em sequência, sem responder nada',
      acao: 'Ligar',
      destino: '/praticar/radio',
      tom: 'neutro',
      pronto: true,
    },
    {
      id: 'palavras',
      icone: Layers,
      titulo: 'Palavras',
      descricao: `${state.palavrasDominadas.length} palavras dominadas no glossário`,
      acao: 'Praticar',
      destino: '/praticar/palavras',
      tom: 'marca',
      pronto: true,
    },
    {
      id: 'amigo',
      icone: Users,
      titulo: 'Com amigo',
      descricao: `${amigo.total} de ${amigo.alvo} XP somados nesta semana`,
      acao: 'Ver',
      destino: '/praticar/amigo',
      tom: 'info',
      pronto: true,
    },
  ]

  return (
    <div className="flex flex-col gap-6 pb-6">
      <header>
        <p className="eyebrow">Praticar</p>
        <h1 className="mt-1 text-2xl font-semibold leading-tight">
          Escolha o que treinar hoje
        </h1>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Prática livre: nada aqui avança a trilha — tudo aqui reforça o que
          você já viu.
        </p>
      </header>

      <div className="grid grid-cols-3 gap-2.5">
        <Cartao className="min-w-0 p-3">
          <Numero valor={erros} rotulo="erros na fila" />
        </Cartao>
        <Cartao className="min-w-0 p-3">
          <Numero
            valor={state.palavrasDominadas.length}
            rotulo="palavras"
            tom="sage"
          />
        </Cartao>
        <Cartao className="min-w-0 p-3">
          <Numero valor={state.revisoesFeitas} rotulo="revisões" tom="brand" />
        </Cartao>
      </div>

      <div className="flex flex-col gap-2.5">
        {cartoes.map((c) => (
          <div
            key={c.id}
            className={cn(
              'surface flex flex-wrap items-start gap-3 p-4 transition-colors sm:flex-nowrap',
              c.pronto ? 'hover:bg-muted/40' : 'opacity-70',
            )}
          >
            <span
              className={cn(
                'grid h-10 w-10 shrink-0 place-items-center rounded-md',
                c.tom === 'alerta'
                  ? 'bg-destructive-soft text-destructive'
                  : c.tom === 'sucesso'
                    ? 'bg-success-soft text-success'
                    : c.tom === 'info'
                      ? 'bg-info-soft text-info'
                      : c.tom === 'marca'
                        ? 'bg-brand-soft text-brand-strong'
                        : 'bg-muted text-muted-foreground',
              )}
            >
              <c.icone className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[15px] font-semibold">{c.titulo}</p>
                {c.tom === 'alerta' ? (
                  <Etiqueta tom="alerta">pendente</Etiqueta>
                ) : null}
              </div>
              <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">
                {c.descricao}
              </p>
            </div>
            <Botao
              tamanho="sm"
              variante={c.id === 'erros' && erros > 0 ? 'dourado' : 'quieto'}
              disabled={!c.destino}
              onClick={() => c.destino && navigate(c.destino)}
              className="h-11 shrink-0 px-4"
            >
              {c.acao}
              <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Botao>
          </div>
        ))}
      </div>

      <Cartao className="border-brand/30 bg-brand-soft/40">
        <div className="flex items-start gap-3">
          <Brain
            className="mt-0.5 h-5 w-5 shrink-0 text-brand-strong"
            aria-hidden="true"
          />
          <div>
            <p className="text-[14px] font-semibold">
              Por que a revisão existe
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-foreground/80">
              Errar não é o problema — repetir o mesmo erro é. Todo exercício
              errado entra na fila com a explicação e só sai quando você acerta
              de novo.
            </p>
          </div>
        </div>
      </Cartao>

      <p className="text-center text-[12px] text-muted-foreground">
        Quer ver o que dá XP hoje?{' '}
        <Link
          to="/missoes"
          className="font-medium text-brand-strong underline-offset-2 hover:underline"
        >
          Abrir missões
        </Link>
        .
      </p>
    </div>
  )
}
