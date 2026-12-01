import { TRACOS, type NomeDoIcone } from './tracos'

export type { NomeDoIcone }

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-165, KAN-182, KAN-183
 * Título: Ícone
 * Objetivo: Desenhar um ícone pelo nome.
 * Decisões: Decorativo (aria-hidden): o nome acessível fica no botão ou no link. "cheio" pinta o miolo (favorito).
 */
export function Icone({ nome, className = 'h-6 w-6', cheio = false }: { nome: NomeDoIcone; className?: string; cheio?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${className}`} fill={cheio ? 'currentColor' : 'none'} stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={TRACOS[nome]} /></svg>
  )
}
