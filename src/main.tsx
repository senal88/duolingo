/* Ponto de entrada: aplica o tema salvo antes de renderizar para não piscar.
   O ProvedorPaleta vive dentro de App.tsx, depois do AppProvider — ele lê
   state.paleta da store, então precisa estar dentro do contexto dela. */
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './main.css'
import { aplicarTema, lerTema } from './lib/theme'
import { aplicarPaleta, lerPaleta } from './lib/paleta'

aplicarTema(lerTema())
aplicarPaleta(lerPaleta())

createRoot(document.getElementById('root')!).render(<App />)
