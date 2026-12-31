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
  VOZ_LUIZ_META,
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

/* Ajustes: nome, meta, som, tema, backup e reinício.
   O app não tem backend — a exportação é o que garante não perder o progresso. */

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
    state.vozUri ?? VOZ_LUIZ_AVATAR_LAB_URI,
  )
  const suportaVoz = suportaVozNoApp()
  const usandoLuiz = ehVozAvatarLuiz(vozUri)

  React.useEffect(() => {
    setVozUri(state.vozUri ?? VOZ_LUIZ_AVATAR_LAB_URI)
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
      // sem download: copia para a área de transferência
      void navigator.clipboard?.writeText(conteudo)
      toast.success('Backup copiado para a área de transferência')
    }
  }

  const importar = () => {
    try {
      const dados = JSON.parse(texto)
      if (!dados || typeof dados !== 'object' || !('xp' in dados)) {
        setErroImport('O arquivo não parece um backup do Duolingo Smart.')
        return
      }
      dispatch({ type: 'IMPORTAR_ESTADO', payload: dados })
      setConfirmarImport(false)
      setTexto('')
      setErroImport(null)
      toast.success('Progresso restaurado')
    } catch {
      setErroImport(
        'Não consegui ler esse JSON. Confira se copiou o arquivo inteiro.',
      )
    }
  }

  const restaurarBackup = () => {
    const backup = lerBackup()
    if (!backup) {
      toast.error('Nenhum backup automático encontrado')
      return
    }
    dispatch({ type: 'IMPORTAR_ESTADO', payload: backup })
    toast.success('Progresso do backup automático restaurado')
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
          <p className="eyebrow">Ajustes</p>
          <h1 className="text-xl font-semibold">Preferências e dados</h1>
        </div>
      </header>

      <Cartao>
        <p className="flex items-center gap-1.5 text-[13px] font-semibold">
          <User className="h-3.5 w-3.5" /> Perfil
        </p>
        <label className="mt-2 block text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
          Como você aparece
        </label>
        <div className="mt-1 flex gap-2">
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
        <p className="mt-1 text-[12px] text-muted-foreground">
          A meta é o gatilho do hábito. Escolha algo que caiba num dia ruim.
        </p>
        <div className="mt-2 flex gap-2">
          {[10, 20, 30, 50].map((valor) => (
            <button
              key={valor}
              onClick={() => {
                dispatch({ type: 'DEFINIR_META', payload: valor })
                toast.success(`Meta de ${valor} XP por dia`)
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
          <div>
            <p className="flex items-center gap-1.5 text-[13px] font-semibold">
              {state.som ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              Som
            </p>
            <p className="mt-1 text-[12px] text-muted-foreground">
              Retorno curto ao acertar e ao errar. Desligado, nada toca.
            </p>
          </div>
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

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
          <div>
            <p className="flex items-center gap-1.5 text-[13px] font-semibold">
              {tema === 'dark' ? (
                <Moon className="h-3.5 w-3.5" />
              ) : (
                <Sun className="h-3.5 w-3.5" />
              )}
              Tema
            </p>
            <p className="mt-1 text-[12px] text-muted-foreground">
              Claro e escuro usam os mesmos tokens de cor.
            </p>
          </div>
          <Botao
            tamanho="sm"
            variante="quieto"
            onClick={() => {
              const novo: Tema = tema === 'dark' ? 'light' : 'dark'
              aplicarTema(novo)
              setTema(novo)
            }}
          >
            {tema === 'dark' ? 'Usar claro' : 'Usar escuro'}
          </Botao>
        </div>
      </Cartao>

      <Cartao>
        <p className="flex items-center gap-1.5 text-[13px] font-semibold">
          <Palette className="h-3.5 w-3.5" /> Design do app
        </p>
        <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
          Escolhido no cadastro, pode mudar aqui a qualquer momento. As opções
          feminina e masculina têm cores e contraste mais fortes.
        </p>
        <SeletorPaleta className="mt-3" />
      </Cartao>

      <Cartao>
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold">
            <Mic className="h-3.5 w-3.5" /> Voz dos exercícios
          </p>
          {usandoLuiz ? (
            <Etiqueta tom="marca">Avatar Lab · padrão</Etiqueta>
          ) : null}
        </div>
        <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
          Por padrão o app fala com a voz gravada do Luiz no projeto Avatar Lab
          (clonada localmente, sem API paga). Você pode alternar para qualquer
          voz nativa do navegador quando quiser.
        </p>
        {suportaVoz ? (
          <>
            <label
              htmlFor="voz-seletor"
              className="mt-3 block text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground"
            >
              Voz preferida
            </label>
            <div className="mt-1 flex gap-2">
              <select
                id="voz-seletor"
                value={vozUri}
                onChange={(e) => {
                  const uri = e.target.value || VOZ_LUIZ_AVATAR_LAB_URI
                  setVozUri(uri)
                  dispatch({ type: 'DEFINIR_VOZ', payload: uri })
                }}
                className="min-w-0 flex-1 rounded-md border border-input bg-card px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value={VOZ_LUIZ_AVATAR_LAB_URI}>
                  Luiz Sena · Avatar Lab (padrão · voz gravada)
                </option>
                <option value={VOZ_NAVEGADOR_AUTO_URI}>
                  Automática do navegador (melhor voz de inglês)
                </option>
                {vozes.length ? (
                  <optgroup label="Vozes nativas do navegador">
                    {vozes.map((v) => (
                      <option key={v.uri} value={v.uri}>
                        {v.nome} ({v.lang})
                      </option>
                    ))}
                  </optgroup>
                ) : null}
              </select>
              <Botao
                tamanho="sm"
                onClick={() =>
                  falarComVoz('Hello! This is your voice.', vozUri)
                }
              >
                Testar
              </Botao>
            </div>
            {usandoLuiz ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-brand/25 bg-brand-soft/40 px-3 py-2">
                <p className="text-[11px] leading-snug text-foreground/80">
                  {VOZ_LUIZ_META.totalClipes} frases gravadas em inglês (Avatar
                  Lab · tomada{' '}
                  <span className="font-mono">
                    {VOZ_LUIZ_META.assetSha256Curto}
                  </span>
                  ). Textos colados livres usam fallback automático em inglês.
                </p>
                <Botao
                  tamanho="sm"
                  variante="quieto"
                  onClick={() => tocarAmostraOriginalLuiz()}
                >
                  Ouvir original (PT-BR)
                </Botao>
              </div>
            ) : !vozes.length ? (
              <p className="mt-2 text-[12px] text-muted-foreground">
                Nenhuma voz nativa listada ainda — alguns navegadores só listam
                as vozes depois do primeiro uso.
              </p>
            ) : null}
          </>
        ) : (
          <p className="mt-3 text-[12px] text-muted-foreground">
            Este navegador não oferece áudio nem síntese de voz; os exercícios
            continuam com o texto na tela.
          </p>
        )}
      </Cartao>

      <Cartao>
        <p className="flex items-center gap-1.5 text-[13px] font-semibold">
          <Download className="h-3.5 w-3.5" /> Seu progresso
        </p>
        <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
          Sem conta e sem servidor, o progresso fica neste navegador. Exporte um
          backup antes de trocar de aparelho ou limpar os dados.
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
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
            Restaurar backup de hoje
          </Botao>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <Etiqueta tom="neutro">{state.xp} XP</Etiqueta>
          <Etiqueta tom="neutro">
            {state.licoesConcluidas.length} lições
          </Etiqueta>
          <Etiqueta tom="neutro">{state.ofensiva} dias de ofensiva</Etiqueta>
          <Etiqueta tom="neutro">{state.gems} gemas</Etiqueta>
        </div>
      </Cartao>

      <Cartao className="border-destructive/30">
        <p className="text-[13px] font-semibold">Reiniciar</p>
        <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
          Apaga XP, lições, ofensiva e conquistas deste navegador. Não há como
          desfazer — exporte antes.
        </p>
        <Botao
          tamanho="sm"
          variante="perigo"
          className="mt-2.5"
          onClick={() => setConfirmarReset(true)}
        >
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reiniciar progresso
        </Botao>
      </Cartao>

      <Dialogo
        aberto={confirmarReset}
        onFechar={() => setConfirmarReset(false)}
        titulo="Reiniciar o progresso?"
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
              Sim, apagar tudo
            </Botao>
            <Botao variante="quieto" onClick={() => setConfirmarReset(false)}>
              Cancelar
            </Botao>
          </>
        }
      >
        Isso apaga XP, gemas, lições concluídas e ofensiva. Exporte um backup
        antes se quiser guardar o que fez.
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
        <p className="mb-2">cole o conteúdo do arquivo JSON exportado:</p>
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
