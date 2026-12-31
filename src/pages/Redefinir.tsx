import * as React from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  KeyRound,
  Mail,
  ShieldCheck,
  AlertTriangle,
  MailCheck,
} from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Cartao } from '@/components/ui/Primitivos'
import {
  backendConfigurado,
  mensagemDeErro,
  pedirRedefinicao,
  redefinirSenha,
} from '@/lib/backend'

/* Redefinir: duas fases na mesma rota.
   - Sem ?token=: o usuário digita o e-mail e pede o link de recuperação.
   - Com ?token=...: abre pelo link do e-mail e define a nova senha.
   Volta para /conta para entrar com a senha nova.

   Fluxo totalmente aberto (pedido do usuário): qualquer e-mail digitado
   recebe a mesma resposta, sem regra restritiva de cadastro ou recuperação. */

export default function Redefinir() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''

  if (!backendConfigurado) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <AlertTriangle className="h-10 w-10 text-muted-foreground" />
        <p className="text-lg font-semibold">Este ambiente não tem servidor</p>
        <p className="text-[13px] text-muted-foreground">
          A redefinição de senha precisa do backend.
        </p>
      </div>
    )
  }

  return token ? (
    <NovaSenha token={token} />
  ) : (
    <PedirLink emailInicial={params.get('email') ?? ''} />
  )
}

/* Fase 1: pedir o link. Qualquer e-mail cadastrado recebe o e-mail;
   a resposta é a mesma para e-mail existente ou não. */
function PedirLink({ emailInicial }: { emailInicial: string }) {
  const navigate = useNavigate()
  const [email, setEmail] = React.useState(emailInicial)
  const [erro, setErro] = React.useState<string | null>(null)
  const [ocupado, setOcupado] = React.useState(false)
  const [enviado, setEnviado] = React.useState(false)

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro(null)
    setOcupado(true)
    try {
      await pedirRedefinicao(email)
      setEnviado(true)
    } catch (e2) {
      setErro(e2 instanceof Error ? e2.message : mensagemDeErro(e2))
    } finally {
      setOcupado(false)
    }
  }

  if (enviado) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-5 px-6 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-soft text-brand-strong">
          <MailCheck className="h-7 w-7" />
        </span>
        <div>
          <p className="eyebrow">Confira seu e-mail</p>
          <h1 className="mt-1 text-xl font-semibold">Link enviado</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            Se <strong>{email.trim()}</strong> estiver cadastrado, você vai
            receber um e-mail com o link para escolher uma nova senha. Ele
            expira em poucos minutos.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2">
          <Botao larguraTotal tamanho="lg" onClick={() => navigate('/conta')}>
            Voltar para a conta
          </Botao>
          <button
            type="button"
            onClick={() => setEnviado(false)}
            className="self-center rounded-md px-2 py-1 text-[12px] font-semibold text-muted-foreground underline-offset-2 hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            Não chegou? Tentar outro e-mail
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-5 px-6 pb-10">
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-brand-strong">
          <KeyRound className="h-6 w-6" />
        </span>
        <h1 className="text-xl font-semibold">Esqueci minha senha</h1>
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          Digite o e-mail da sua conta e enviaremos um link para você escolher
          uma nova senha.
        </p>
      </div>

      <Cartao>
        <form onSubmit={enviar} className="flex flex-col gap-4">
          <Campo
            id="email"
            rotulo="E-mail da conta"
            valor={email}
            onChange={setEmail}
            tipo="email"
            autoComplete="email"
            dica="o mesmo e-mail usado ao criar a conta"
            required
          />

          {erro ? (
            <p className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive-soft p-2.5 text-[12px] text-destructive">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {erro}
            </p>
          ) : null}

          <Botao type="submit" larguraTotal tamanho="lg" disabled={ocupado}>
            {ocupado ? 'Enviando…' : 'Enviar link de redefinição'}
          </Botao>

          <button
            type="button"
            onClick={() => navigate('/conta')}
            className="text-center text-[12px] font-semibold text-muted-foreground underline-offset-2 hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            Voltar para a conta
          </button>
        </form>
      </Cartao>

      <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
        Isso não muda nada na sua conta até você abrir o link e confirmar a nova
        senha.
      </p>
    </div>
  )
}

/* Fase 2: definir a nova senha com o token do e-mail. */
function NovaSenha({ token }: { token: string }) {
  const navigate = useNavigate()
  const [senha, setSenha] = React.useState('')
  const [confirmar, setConfirmar] = React.useState('')
  const [erro, setErro] = React.useState<string | null>(null)
  const [ocupado, setOcupado] = React.useState(false)
  const [pronto, setPronto] = React.useState(false)

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro(null)
    if (senha.length < 8) {
      setErro('A senha precisa de pelo menos 8 caracteres.')
      return
    }
    if (senha !== confirmar) {
      setErro('As senhas não são iguais. Confira e tente de novo.')
      return
    }
    setOcupado(true)
    try {
      await redefinirSenha(token, senha)
      setPronto(true)
      setSenha('')
      setConfirmar('')
    } catch (e2) {
      setErro(
        e2 instanceof Error
          ? e2.message
          : mensagemDeErro(e2) ||
              'Este link pode ter expirado. Peça um novo na tela de conta.',
      )
      if (!(e2 instanceof Error)) {
        setErro('Este link pode ter expirado. Peça um novo na tela de conta.')
      }
    } finally {
      setOcupado(false)
    }
  }

  if (pronto) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-5 px-6 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-brand text-brand-foreground">
          <ShieldCheck className="h-7 w-7" />
        </span>
        <div>
          <p className="eyebrow">Tudo certo</p>
          <h1 className="mt-1 text-xl font-semibold">Senha redefinida</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            Sua nova senha já está valendo. Entre com ela na tela de conta.
          </p>
        </div>
        <Botao larguraTotal tamanho="lg" onClick={() => navigate('/conta')}>
          Ir para a conta
        </Botao>
      </div>
    )
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-5 px-6 pb-10">
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-brand-strong">
          <ShieldCheck className="h-6 w-6" />
        </span>
        <h1 className="text-xl font-semibold">Escolha uma nova senha</h1>
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          Você chegou aqui pelo link do e-mail. Defina a nova senha e volte para
          entrar normalmente.
        </p>
      </div>

      <Cartao>
        <form onSubmit={enviar} className="flex flex-col gap-4">
          <Campo
            id="senha"
            rotulo="Nova senha"
            valor={senha}
            onChange={setSenha}
            dica="pelo menos 8 caracteres"
            required
          />
          <Campo
            id="confirmar"
            rotulo="Repetir a nova senha"
            valor={confirmar}
            onChange={setConfirmar}
            required
          />

          {erro ? (
            <p className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive-soft p-2.5 text-[12px] text-destructive">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {erro}
            </p>
          ) : null}

          <Botao type="submit" larguraTotal tamanho="lg" disabled={ocupado}>
            {ocupado ? 'Salvando…' : 'Salvar nova senha'}
          </Botao>

          <button
            type="button"
            onClick={() => navigate('/conta')}
            className="text-center text-[12px] font-semibold text-muted-foreground underline-offset-2 hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            Voltar para a conta
          </button>
        </form>
      </Cartao>
    </div>
  )
}

function Campo({
  id,
  rotulo,
  valor,
  onChange,
  tipo = 'password',
  autoComplete = 'new-password',
  dica,
  required,
}: {
  id: string
  rotulo: string
  valor: string
  onChange: (v: string) => void
  tipo?: string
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
        {tipo === 'email' ? (
          <Mail className="h-3 w-3" />
        ) : (
          <KeyRound className="h-3 w-3" />
        )}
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
