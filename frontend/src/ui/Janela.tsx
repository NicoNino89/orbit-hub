import type { ReactNode } from 'react'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-49, KAN-67
 * Título: Janela central
 * Objetivo: Mostrar um conteúdo por cima da tela, com o fundo escurecido.
 * Decisões: Esc fecha. Quem usa põe o foco inicial em um campo ou botão de dentro dela.
 */
export function Janela({ rotulo, aoFechar, children }: { rotulo: string; aoFechar: () => void; children: ReactNode }) {
  return (
    <div role="dialog" aria-label={rotulo} onKeyDown={(e) => { if (e.key === 'Escape') aoFechar() }}
      className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-ink/60 p-4">
      {children}
    </div>
  )
}
