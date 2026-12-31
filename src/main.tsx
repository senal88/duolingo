/* Ponto de entrada: aplica o tema salvo antes de renderizar para não piscar. */
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './main.css'
import { aplicarTema, lerTema } from './lib/theme'
import { ProvedorPaleta, aplicarPaleta, lerPaleta } from './lib/paleta'

aplicarTema(lerTema())
aplicarPaleta(lerPaleta())

createRoot(document.getElementById('root')!).render(
  <ProvedorPaleta>
    <App />
  </ProvedorPaleta>,
)
