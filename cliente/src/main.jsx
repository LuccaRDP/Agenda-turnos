import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'

// La demo publicada usa HashRouter (rutas con #) porque vive en una sola página
const Router = import.meta.env.VITE_DEMO ? HashRouter : BrowserRouter

// El link de claude.ai solo deja pasar "#reservar" (sin barra): lo convertimos en la ruta /reservar
if (import.meta.env.VITE_DEMO && /^#[a-z-]+$/.test(window.location.hash)) {
  window.location.replace('#/' + window.location.hash.slice(1))
}
import App from './App'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <App />
    </Router>
  </StrictMode>
)
