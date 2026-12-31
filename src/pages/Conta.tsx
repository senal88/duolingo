import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  LogIn,
  UserPlus,
  LogOut,
  Cloud,
  CloudOff,
  ShieldCheck,
  AlertTriangle,
  Mail,
  KeyRound,
  User as UserIcon,
} from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Cartao, Etiqueta } from '@/components/ui/Primitivos'
import { useSync } from '@/lib/sync'
import {
  backendConfigurado,
  criarConta,
  entrar,
  mensagemDeErro,
  renomearConta,
  sair,
} from '@/lib/backend'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { SeletorPaleta, usePaleta, type Paleta } from '@/lib/paleta'

/* Conta: entrar, criar e sair. Sem conta o app funciona, mas o progresso
   fica preso a este navegador. */

type Modo = 'entrar' | 'criar'

export default function Conta() {
  const navigate = useNavigate()
  const { sync } = useSync()
  const [modo, setModo] = React.useState<Modo>('entrar')
  const [nome, setNome] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [senha, setSenha] = React.useState('')
  const [erro, setErro] = React.useState<string | null>(null)
  const [ocupado, setOcupado] = React.useState(false)
  const { definir: definirPaleta, paleta } = usePaleta()
  // Guarda a escolha feita antes de ter conta; aplica na hora e persiste
  // quando o cadastro/entrada conclui (a store já espelha para o DOM).
  const [paletaPreCadastro, setPaletaPreCadastro] = React.useState<Paleta>(
    () => paleta,
  )

  React.useEffect(() => {
    setPaletaPreCadastro(paleta)
  }, [paleta])

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro(null)
    setOcupado(true)
    try {
      if (modo === 'criar') {
        if (senha.length < 8)
          throw new Error('A senha precisa de pelo menos 8 caracteres.')
        await criarConta(nome, email, senha)
        toast.success('Conta criada. Seu progresso já está sendo enviado.')
      } else {
        await entrar(email, senha)
        toast.success('Bem-vindo de volta.')
      }
      setSenha('')
      navigate('/perfil')
    } catch (e2) {
      setErro(e2 instanceof Error ? e2.message : mensagemDeErro(e2))
    } finally {
      setOcupado(false)
    }
  }

  if (!backendConfigurado) {
    return (
      <Aviso
        titulo="Este ambiente não tem servidor"
        texto="A conta precisa do backend. O resto do app funciona, com o progresso salvo apenas neste navegador."
        onVoltar={() => navigate('/perfil')}
      />
    )
  }

  if (sync.conta) {
    return (
      <div className="flex flex-col gap-5 pb-6">
        <header className="flex items-center gap-3">
          <button
            onClick={() => navigate('/perfil')}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Voltar"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <p className="eyebrow">Conta</p>
            <h1 className="text-xl font-semibold">Sua conta</h1>
          </div>
        </header>

        <Cartao>
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand text-lg font-semibold text-brand-foreground">
              {sync.conta.nome.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold">
                {sync.conta.nome}
              </p>
              <p className="truncate text-[12px] text-muted-foreground">
                {sync.conta.email}
              </p>
            </div>
          </div>
          <Separador />
          <StatusDaLinha />
        </Cartao>

        <Cartao>
          <p className="text-[13px] font-semibold">
            Seu progresso agora vive no servidor
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
            Entrar em outro aparelho com este e-mail traz XP, ofensiva, lições e
            fila de revisão de volta. O ranking também usa os dados da conta.
          </p>
        </Cartao>

        <Botao
          variante="perigo"
          larguraTotal
          onClick={() => {
            if (
              window.confirm(
                'Sair desta conta? O progresso continua salvo no servidor e volta quando você entrar de novo.',
              )
            ) {
              sair()
              toast.success('Sessão encerrada')
              navigate('/perfil')
            }
          }}
        >
          <LogOut className="mr-1.5 h-4 w-4" />
          Sair da conta
        </Botao>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5 pb-6">
      <header className="flex items-center gap-3">
        <button
          onClick={() => navigate('/perfil')}
          className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Voltar"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <p className="eyebrow">Conta</p>
          <h1 className="text-xl font-semibold">Leve seu progresso junto</h1>
        </div>
      </header>

      <Cartao className="border-brand/30 bg-brand-soft/40">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-strong" />
          <p className="text-[13px] leading-relaxed text-foreground/85">
            <strong>O que você já fez não se perde.</strong> Ao entrar, o app
            compara o progresso deste navegador com o do servidor e mantém o
            mais avançado — e envia este para lá.
          </p>
        </div>
      </Cartao>

      <div className="flex gap-1 rounded-lg border border-border bg-muted/50 p-1">
        {(
          [
            ['entrar', 'Entrar', LogIn],
            ['criar', 'Criar conta', UserPlus],
          ] as const
        ).map(([id, rotulo, Icone]) => (
          <button
            key={id}
            onClick={() => {
              setModo(id)
              setErro(null)
            }}
            aria-pressed={modo === id}
            className={cn(
              'flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-[12px] font-semibold transition-colors',
              modo === id
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Icone className="h-3.5 w-3.5" />
            {rotulo}
          </button>
        ))}
      </div>

      <form onSubmit={enviar} className="flex w-full flex-col gap-3">
        {modo === 'criar' ? (
          <Campo
            id="nome"
            rotulo="Como você aparece"
            icone={UserIcon}
            valor={nome}
            onChange={setNome}
            autoComplete="nome"
            required
          />
        ) : null}
        <Campo
          id="email"
          rotulo="E-mail"
          tipo="email"
          icone={Mail}
          valor={email}
          onChange={setEmail}
          autoComplete="email"
          required
        />
        <Campo
          id="senha"
          rotulo="Senha"
          tipo="password"
          icone={KeyRound}
          valor={senha}
          onChange={setSenha}
          autoComplete={modo === 'criar' ? 'new-password' : 'current-password'}
          dica={modo === 'criar' ? 'pelo menos 8 caracteres' : undefined}
          required
        />

        {modo === 'criar' ? (
          <Cartao className="gap-3">
            <div>
              <p className="text-[13px] font-semibold">
                Escolha o design do app
              </p>
              <p className="mt-1 text-[12px] text-muted-foreground">
                Opcional: um visual com cores e contraste mais fortes. Pode ser
                trocado depois em Ajustes.
              </p>
            </div>
            <SeletorPaleta
              onChange={(id) => {
                setPaletaPreCadastro(id)
                definirPaleta(id)
              }}
              valor={paletaPreCadastro}
            />
          </Cartao>
        ) : null}

        {erro ? (
          <p className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive-soft p-2.5 text-[12px] text-destructive">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {erro}
          </p>
        ) : null}

        <Botao type="submit" larguraTotal tamanho="lg" disabled={ocupado}>
          {ocupado
            ? 'Aguarde…'
            : modo === 'criar'
              ? 'Criar conta e sincronizar'
              : 'Entrar'}
        </Botao>
      </form>

      {modo === 'entrar' ? (
        <button
          type="button"
          onClick={() =>
            navigate(`/redefinir?email=${encodeURIComponent(email)}`)
          }
          className="self-center rounded-md text-[12px] font-semibold text-brand-strong underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          Esqueci minha senha
        </button>
      ) : null}

      <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
        Sem conta, o app continua funcionando: só não há como recuperar o
        progresso em outro aparelho.
      </p>
    </div>
  )
}

function Separador() {
  return <div className="my-3 h-px w-full bg-border" />
}

function StatusDaLinha() {
  const { sync } = useSync()
  const mapas = {
    sincronizado: {
      tom: 'sucesso' as const,
      texto: 'Sincronizado',
      Icone: Cloud,
    },
    enviando: { tom: 'info' as const, texto: 'Salvando…', Icone: Cloud },
    baixando: { tom: 'info' as const, texto: 'Baixando…', Icone: Cloud },
    erro: {
      tom: 'alerta' as const,
      texto: 'Falha ao sincronizar',
      Icone: CloudOff,
    },
    deslogado: { tom: 'neutro' as const, texto: 'Sem sessão', Icone: CloudOff },
    offline: { tom: 'neutro' as const, texto: 'Sem servidor', Icone: CloudOff },
  }
  const item = mapas[sync.status]
  return (
    <div className="flex items-center justify-between gap-3">
      <Etiqueta tom={item.tom}>
        <span className="inline-flex items-center gap-1">
          <item.Icone className="h-3 w-3" />
          {item.texto}
        </span>
      </Etiqueta>
      {sync.ultimoEnvio ? (
        <span className="text-[11px] text-muted-foreground">
          último envio {new Date(sync.ultimoEnvio).toLocaleTimeString('pt-BR')}
        </span>
      ) : null}
    </div>
  )
}

function Campo({
  id,
  rotulo,
  valor,
  onChange,
  tipo = 'text',
  icone: Icone,
  autoComplete,
  dica,
  required,
}: {
  id: string
  rotulo: string
  valor: string
  onChange: (v: string) => void
  tipo?: string
  icone: React.ElementType
  autoComplete?: string
  dica?: string
  required?: boolean
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground"
      >
        <Icone className="h-3 w-3" />
        {rotulo}
        {dica ? (
          <span className="normal-case tracking-normal">· {dica}</span>
        ) : null}
      </label>
      <input
        id={id}
        type={tipo}
        value={valor}
        required={required}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
    </div>
  )
}

function Aviso({
  titulo,
  texto,
  onVoltar,
}: {
  titulo: string
  texto: string
  onVoltar: () => void
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 text-center">
      <CloudOff className="h-10 w-10 text-muted-foreground" />
      <div>
        <p className="text-lg font-semibold">{titulo}</p>
        <p className="mt-1 text-[13px] text-muted-foreground">{texto}</p>
      </div>
      <Botao onClick={onVoltar}>Voltar ao perfil</Botao>
    </div>
  )
}

export { renomearConta }
