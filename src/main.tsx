/* Ponto de entrada: aplica o tema salvo antes de renderizar para não piscar. */
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './main.css'
import { aplicarTema, lerTema } from './lib/theme'

aplicarTema(lerTema())

createRoot(document.getElementById('root')!).render(<App />)
