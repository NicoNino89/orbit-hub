/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 18/11/2026
 * Hora: 20:47
 * Cartão Jira: KAN-52
 * Título: Inicialização do front-end
 * Objetivo: Montar a aplicação React no elemento #root.
 * Decisões: StrictMode ligado, para efeitos sem limpeza aparecerem já em desenvolvimento.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { aplicarTema, temaSalvo } from './ui/tema'

aplicarTema(temaSalvo())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
