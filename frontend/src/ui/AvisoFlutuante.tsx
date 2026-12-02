import { AlertaErro } from './Campo'
import { Icone } from './Icones'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-21, KAN-183
 * Título: Aviso flutuante
 * Objetivo: Mostrar o erro ou a confirmação por cima da tela, sem empurrar o conteúdo.
 * Decisões: Fica até a pessoa fechar ou fazer outra ação, para dar tempo de ler.
 */
export function AvisoFlutuante({ erro, aviso, aoFechar }: { erro: string | null; aviso?: string | null; aoFechar: () => void }) {
  if (!erro && !aviso) return null
  return (
    <div className="fixed right-4 top-20 z-30 flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-md border border-line bg-surface p-2 shadow-lg sm:max-w-md">
      <div className="min-w-0">
        {erro && <AlertaErro>{erro}</AlertaErro>}
        {aviso && <p role="status" className="rounded-md bg-ok-soft px-3 py-2 text-sm text-ok">{aviso}</p>}
      </div>
      <button type="button" aria-label="Fechar aviso" onClick={aoFechar} className="rounded-full p-1 hover:bg-surface-2">
        <Icone nome="fechar" className="h-5 w-5" />
      </button>
    </div>
  )
}
