import * as React from 'react'
import {
  ArrowLeft,
  LogIn,
  LogOut,
  Cloud,
  CloudOff,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  Users,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Botao } from '@/components/ui/Botao'
import { Cartao, Etiqueta } from '@/components/ui/Primitivos'
import { useSync } from '@/lib/sync'
import { backendConfigurado, sair } from '@/lib/backend'
import { cn } from '@/lib/utils'

/** Cartão de conta: mostra sessão e estado da sincronização em qualquer tela. */
export function CartaoConta({ compacto = false }: { compacto?: boolean }) {
  const navigate = useNavigate()
  const { sync } = useSync()

  const mapa = {
    sincronizado: {
      texto: 'Progresso salvo no servidor',
      tom: 'sucesso' as const,
      Icone: Cloud,
    },
    enviando: {
      texto: 'Salvando no servidor…',
      tom: 'info' as const,
      Icone: RefreshCw,
    },
    baixando: {
      texto: 'Baixando seu progresso…',
      tom: 'info' as const,
      Icone: RefreshCw,
    },
    erro: {
      texto: 'Falha ao sincronizar',
      tom: 'alerta' as const,
      Icone: AlertTriangle,
    },
    deslogado: {
      texto: 'Sem conta — progresso só neste navegador',
      tom: 'neutro' as const,
      Icone: CloudOff,
    },
    offline: {
      texto: 'Sem servidor neste ambiente',
      tom: 'neutro' as const,
      Icone: CloudOff,
    },
  }
  const estado = mapa[sync.status]

  if (!backendConfigurado) {
    return (
      <Cartao className="bg-muted/40">
        <p className="flex items-center gap-1.5 text-[13px] font-semibold">
          <CloudOff className="h-3.5 w-3.5" /> Sem servidor neste ambiente
        </p>
        <p className="mt-1 text-[12px] text-muted-foreground">
          O progresso fica neste navegador. Em produção, a conta sincroniza
          tudo.
        </p>
      </Cartao>
    )
  }

  if (!sync.conta) {
    return (
      <Cartao className="border-brand/30 bg-brand-soft/40">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[13px] font-semibold text-brand-strong">
              <ShieldCheck className="h-3.5 w-3.5" /> Salve seu progresso
            </p>
            <p className="mt-1 text-[12px] leading-snug text-foreground/80">
              Sem conta, trocar de navegador ou limpar os dados apaga tudo.
              Entrar leva XP, ofensiva e revisão para o servidor — e traz de
              volta em qualquer aparelho.
            </p>
          </div>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <Botao
            tamanho="sm"
            variante="dourado"
            onClick={() => navigate('/conta')}
          >
            <LogIn className="mr-1.5 h-3.5 w-3.5" />
            Entrar ou criar conta
          </Botao>
          {!compacto ? (
            <Botao
              tamanho="sm"
              variante="quieto"
              onClick={() => navigate('/ajustes')}
            >
              Exportar backup
            </Botao>
          ) : null}
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">{estado.texto}</p>
      </Cartao>
    )
  }

  return (
    <Cartao>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-sm font-semibold text-brand-foreground">
            {sync.conta.nome.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold">
              {sync.conta.nome}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {sync.conta.email}
            </p>
          </div>
        </div>
        <Etiqueta tom={estado.tom}>
          <span className="inline-flex items-center gap-1">
            <estado.Icone
              className={cn(
                'h-3 w-3',
                (sync.status === 'enviando' || sync.status === 'baixando') &&
                  'animate-spin',
              )}
            />
            {estado.texto}
          </span>
        </Etiqueta>
      </div>

      {sync.status === 'erro' && sync.ultimoErro ? (
        <p className="mt-2 rounded-md border border-destructive/30 bg-destructive-soft p-2 text-[11px] text-destructive">
          {sync.ultimoErro}
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-2">
        <Botao tamanho="sm" variante="quieto" onClick={() => navigate('/liga')}>
          <Users className="mr-1.5 h-3.5 w-3.5" />
          Liga da semana
        </Botao>
        <Botao
          tamanho="sm"
          variante="quieto"
          onClick={() => {
            if (
              window.confirm(
                'Sair da conta? O progresso continua salvo no servidor.',
              )
            )
              sair()
          }}
        >
          <LogOut className="mr-1.5 h-3.5 w-3.5" />
          Sair
        </Botao>
      </div>
    </Cartao>
  )
}

export { ArrowLeft }
