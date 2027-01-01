import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ProvedorPaleta } from './lib/paleta'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import Layout from './components/Layout'
import { AppProvider } from './stores/useAppStore'
import { SyncProvider } from './lib/sync'
import Trilha from './pages/Trilha'
import Licao from './pages/Licao'
import Praticar from './pages/Praticar'
import PraticarPalavras from './pages/PraticarPalavras'
import PraticarConversa from './pages/PraticarConversa'
import PraticarOuvir from './pages/PraticarOuvir'
import PraticarRadio from './pages/PraticarRadio'
import PraticarChamada from './pages/PraticarChamada'
import PraticarAmigo from './pages/PraticarAmigo'
import Missoes from './pages/Missoes'
import Liga from './pages/Liga'
import Loja from './pages/Loja'
import Perfil from './pages/Perfil'
import Conquistas from './pages/Conquistas'
import Ajustes from './pages/Ajustes'
import Conta from './pages/Conta'
import Historia from './pages/Historia'
import Nivelamento from './pages/Nivelamento'
import Redefinir from './pages/Redefinir'
import NaoEncontrado from './pages/NaoEncontrado'

const App = () => (
  <BrowserRouter>
    <AppProvider>
      {/* A paleta lê/espelha state.paleta da store, então precisa ficar
          DENTRO do AppProvider (era a causa do crash na "/"). */}
      <ProvedorPaleta>
        <SyncProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Trilha />} />
                {/* Links antigos (/trilha, /ultra) caem na própria trilha —
                    nunca no 404 genérico. */}
                <Route path="/trilha" element={<Trilha />} />
                <Route path="/ultra" element={<Trilha />} />
                <Route path="/praticar" element={<Praticar />} />
                <Route
                  path="/praticar/palavras"
                  element={<PraticarPalavras />}
                />
                <Route
                  path="/praticar/conversa"
                  element={<PraticarConversa />}
                />
                <Route path="/praticar/ouvir" element={<PraticarOuvir />} />
                <Route path="/praticar/radio" element={<PraticarRadio />} />
                <Route path="/praticar/chamada" element={<PraticarChamada />} />
                <Route path="/praticar/amigo" element={<PraticarAmigo />} />
                <Route path="/missoes" element={<Missoes />} />
                <Route path="/liga" element={<Liga />} />
                <Route path="/loja" element={<Loja />} />
                <Route path="/perfil" element={<Perfil />} />
                <Route path="/conquistas" element={<Conquistas />} />
                <Route path="/ajustes" element={<Ajustes />} />
                <Route path="/conta" element={<Conta />} />
                <Route path="/nivelamento" element={<Nivelamento />} />
              </Route>
              <Route path="/licao/:id" element={<Licao />} />
              <Route path="/historia/:id" element={<Historia />} />
              <Route path="/redefinir" element={<Redefinir />} />
              <Route path="*" element={<NaoEncontrado />} />
            </Routes>
          </TooltipProvider>
        </SyncProvider>
      </ProvedorPaleta>
    </AppProvider>
  </BrowserRouter>
)

export default App
