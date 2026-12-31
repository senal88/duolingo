import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Download,
  Upload,
  RotateCcw,
  User,
  Target,
  Moon,
  Sun,
  Mic,
  Palette,
  Play,
} from 'lucide-react'
import { Botao } from '@/components/ui/Botao'
import { Cartao, Dialogo, Etiqueta } from '@/components/ui/Primitivos'
import useAppStore, { exportarEstado, lerBackup } from '@/stores/useAppStore'
import { definirSomHabilitado } from '@/lib/som'
import { aplicarTema, lerTema, type Tema } from '@/lib/theme'
import { SeletorPaleta } from '@/lib/paleta'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import {
  VOZ_LUIZ_AVATAR_LAB_URI,
  VOZ_NAVEGADOR_AUTO_URI,
  aoCarregarVozes,
  ehVozAvatarLuiz,
  falarComVoz,
  listarVozes,
  pararFala,
  suportaVozNoApp,
  tocarAmostraOriginalLuiz,
  type VozDisponivel,
} from '@/lib/voz'

export default function Ajustes() {
  const navigate = useNavigate()
  const { state, dispatch } = useAppStore()
  const [nome, setNome] = React.useState(state.perfil.nome)
  const [tema, setTema] = React.useState<Tema>(() => lerTema())
  const [confirmarReset, setConfirmarReset] = React.useState(false)
  const [confirmarImport, setConfirmarImport] = React.useState(false)
  const [texto, setTexto] = React.useState('')
  const [erroImport, setErroImport] = React.useState<string | null>(null)
  const [vozes, setVozes] = React.useState<VozDisponivel[]>(() => listarVozes())
  const [vozUri, setVozUri] = React.useState<string>(
    state.vozUri || VOZ_LUIZ_AVATAR_LAB_URI,
  )
  const suportaVoz = suportaVozNoApp()
  const usandoLuiz = ehVozAvatarLuiz(vozUri)

  React.useEffect(() => {
    setVozUri(state.vozUri || VOZ_LUIZ_AVATAR_LAB_URI)
  }, [state.vozUri])

  React.useEffect(() => {
    const parar = aoCarregarVozes(() => setVozes(listarVozes()))
    return () => {
      parar()
      pararFala()
    }
  }, [])

  React.useEffect(() => {
    definirSomHabilitado(state.som)
  }, [state.som])

  const salvarNome = () => {
    dispatch({ type: 'DEFINIR_NOME', payload: nome })
    toast.success('Nome atualizado')
  }

  const exportar = () => {
    const conteudo = exportarEstado(state)
    try {
      const blob = new Blob([conteudo], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `duolingo-smart-${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      toast.success('Backup baixado')
    } catch {
      void navigator.clipboard?.writeText(conteudo)
      toast.success('Backup copiado')
    }
  }

  const importar = () => {
    try {
      const dados = JSON.parse(texto)
      if (!dados || typeof dados !== 'object' || !('xp' in dados)) {
        setErroImport('Arquivo inválido.')
        return
      }
      dispatch({ type: 'IMPORTAR_ESTADO', payload: dados })
      setConfirmarImport(false)
      setTexto('')
      setErroImport(null)
      toast.success('Progresso restaurado')
    } catch {
      setErroImport('JSON inválido.')
    }
  }

  const restaurarBackup = () => {
    const backup = lerBackup()
    if (!backup) {
      toast.error('Nenhum backup encontrado')
      return
    }
    dispatch({ type: 'IMPORTAR_ESTADO', payload: backup })
    toast.success('Backup restaurado')
  }

  return (
    <div className="flex flex-col gap-4 pb-6">
      <header className="flex items-center gap-3">
        <button
          onClick={() => navigate('/perfil')}
          className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Voltar"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-xl font-semibold">Ajustes</h1>
      </header>

      <Cartao>
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold">
            <Mic className="h-3.5 w-3.5" /> Voz
          </p>
          {usandoLuiz ? <Etiqueta tom="marca">Luiz Sena</Etiqueta> : null}
        </div>
        {suportaVoz ? (
          <div className="mt-2.5 flex flex-col gap-2">
            <select
              id="voz-seletor"
              aria-label="Voz dos exercícios"
              value={vozUri}
              onChange={(e) => {
                const uri = e.target.value || VOZ_LUIZ_AVATAR_LAB_URI
                setVozUri(uri)
                dispatch({ type: 'DEFINIR_VOZ', payload: uri })
              }}
              className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value={VOZ_LUIZ_AVATAR_LAB_URI}>
                Luiz Sena (padrão)
              </option>
              <option value={VOZ_NAVEGADOR_AUTO_URI}>
                Navegador (automática)
              </option>
              {vozes.length ? (
                <optgroup label="Navegador">
                  {vozes.map((v) => (
                    <option key={v.uri} value={v.uri}>
                      {v.nome} ({v.lang})
                    </option>
                  ))}
                </optgroup>
              ) : null}
            </select>
            <div className="flex flex-wrap gap-2">
              <Botao
                tamanho="sm"
                onClick={() =>
                  falarComVoz('Hello! This is your voice.', vozUri, {
                    onErro: () =>
                      toast.error('Áudio indisponível — usando navegador'),
                  })
                }
              >
                <Play className="mr-1 h-3.5 w-3.5" /> Testar voz
              </Botao>
              {usandoLuiz ? (
                <Botao
                  tamanho="sm"
                  variante="quieto"
                  onClick={() =>
                    tocarAmostraOriginalLuiz(() =>
                      toast.error('Não foi possível tocar a amostra'),
                    )
                  }
                >
                  Original (PT-BR)
                </Botao>
              ) : null}
            </div>
          </div>
        ) : (
          <p className="mt-2 text-[12px] text-muted-foreground">
            Áudio indisponível neste navegador.
          </p>
        )}
      </Cartao>

      <Cartao>
        <p className="flex items-center gap-1.5 text-[13px] font-semibold">
          <User className="h-3.5 w-3.5" /> Perfil
        </p>
        <div className="mt-2 flex gap-2">
          <input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            maxLength={40}
            placeholder="Seu nome"
            className="min-w-0 flex-1 rounded-md border border-input bg-card px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <Botao
            tamanho="sm"
            onClick={salvarNome}
            disabled={nome.trim() === state.perfil.nome}
          >
            Salvar
          </Botao>
        </div>
      </Cartao>

      <Cartao>
        <p className="flex items-center gap-1.5 text-[13px] font-semibold">
          <Target className="h-3.5 w-3.5" /> Meta diária
        </p>
        <div className="mt-2 flex gap-2">
          {[10, 20, 30, 50].map((valor) => (
            <button
              key={valor}
              onClick={() => {
                dispatch({ type: 'DEFINIR_META', payload: valor })
                toast.success(`Meta: ${valor} XP/dia`)
              }}
              className={cn(
                'flex-1 rounded-md border-2 px-2 py-2 text-[12px] font-semibold transition-colors',
                state.metaDiaria === valor
                  ? 'border-brand bg-brand-soft text-brand-strong'
                  : 'border-border bg-card hover:bg-muted',
              )}
            >
              {valor} XP
            </button>
          ))}
        </div>
      </Cartao>

      <Cartao>
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold">
            {state.som ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            Sons de retorno
          </p>
          <button
            role="switch"
            aria-checked={state.som}
            aria-label="Som do app"
            onClick={() =>
              dispatch({ type: 'ALTERAR_SOM', payload: !state.som })
            }
            className={cn(
              'relative h-6 w-11 shrink-0 rounded-full transition-colors',
              state.som ? 'bg-brand' : 'bg-muted',
            )}
          >
            <span
              className={cn(
                'absolute top-0.5 h-5 w-5 rounded-full bg-card shadow transition-all',
                state.som ? 'left-[22px]' : 'left-0.5',
              )}
            />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-3">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold">
            {tema === 'dark' ? (
              <Moon className="h-3.5 w-3.5" />
            ) : (
              <Sun className="h-3.5 w-3.5" />
            )}
            Tema
          </p>
          <Botao
            tamanho="sm"
            variante="quieto"
            onClick={() => {
              const novo: Tema = tema === 'dark' ? 'light' : 'dark'
              aplicarTema(novo)
              setTema(novo)
            }}
          >
            {tema === 'dark' ? 'Claro' : 'Escuro'}
          </Botao>
        </div>
      </Cartao>

      <Cartao>
        <p className="flex items-center gap-1.5 text-[13px] font-semibold">
          <Palette className="h-3.5 w-3.5" /> Paleta
        </p>
        <SeletorPaleta className="mt-2.5" />
      </Cartao>

      <Cartao>
        <p className="flex items-center gap-1.5 text-[13px] font-semibold">
          <Download className="h-3.5 w-3.5" /> Dados
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <Botao tamanho="sm" onClick={exportar}>
            <Download className="mr-1.5 h-3.5 w-3.5" /> Exportar
          </Botao>
          <Botao
            tamanho="sm"
            variante="quieto"
            onClick={() => {
              setErroImport(null)
              setConfirmarImport(true)
            }}
          >
            <Upload className="mr-1.5 h-3.5 w-3.5" /> Importar
          </Botao>
          <Botao tamanho="sm" variante="quieto" onClick={restaurarBackup}>
            Backup de hoje
          </Botao>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <Etiqueta tom="neutro">{state.xp} XP</Etiqueta>
          <Etiqueta tom="neutro">
            {state.licoesConcluidas.length} lições
          </Etiqueta>
          <Etiqueta tom="neutro">{state.ofensiva} dias</Etiqueta>
          <Etiqueta tom="neutro">{state.gems} gemas</Etiqueta>
        </div>
      </Cartao>

      <Cartao className="border-destructive/30">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[13px] font-semibold">Reiniciar progresso</p>
          <Botao
            tamanho="sm"
            variante="perigo"
            onClick={() => setConfirmarReset(true)}
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reiniciar
          </Botao>
        </div>
      </Cartao>

      <Dialogo
        aberto={confirmarReset}
        onFechar={() => setConfirmarReset(false)}
        titulo="Reiniciar progresso?"
        acoes={
          <>
            <Botao
              larguraTotal
              variante="perigo"
              onClick={() => {
                dispatch({ type: 'RESET' })
                setConfirmarReset(false)
                toast.success('Progresso reiniciado')
              }}
            >
              Apagar tudo
            </Botao>
            <Botao variante="quieto" onClick={() => setConfirmarReset(false)}>
              Cancelar
            </Botao>
          </>
        }
      >
        Apaga XP, gemas, lições e ofensiva deste navegador.
      </Dialogo>

      <Dialogo
        aberto={confirmarImport}
        onFechar={() => setConfirmarImport(false)}
        titulo="Importar backup"
        acoes={
          <>
            <Botao larguraTotal onClick={importar} disabled={!texto.trim()}>
              Restaurar
            </Botao>
            <Botao variante="quieto" onClick={() => setConfirmarImport(false)}>
              Cancelar
            </Botao>
          </>
        }
      >
        <textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={6}
          spellCheck={false}
          className="w-full rounded-md border border-input bg-card p-2 font-mono text-[11px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
          placeholder='{"versao":2,"xp":...}'
        />
        {erroImport ? (
          <p className="mt-2 text-[12px] text-destructive">{erroImport}</p>
        ) : null}
      </Dialogo>
    </div>
  )
}
