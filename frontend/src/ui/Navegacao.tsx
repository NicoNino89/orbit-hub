import type { KeyboardEvent } from 'react'
import { Icone, type NomeDoIcone } from './Icones'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-21, KAN-183
 * Título: Abas
 * Objetivo: Trocar entre as partes de uma tela.
 * Decisões: As setas do teclado mudam de aba e o foco acompanha. A aba aberta fica em âmbar.
 */
export function Abas<T extends string>({ rotulo, itens, atual, aoMudar }: {
  rotulo: string
  itens: { id: T; icone: NomeDoIcone; titulo: string }[]
  atual: T
  aoMudar: (id: T) => void
}) {
  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 30/11/2026
   * Hora: 23:45
   * Cartão Jira: KAN-183
   * Título: Trocar pelo teclado
   * Objetivo: Ir para a aba anterior ou para a próxima.
   * Decisões: Depois da última, volta para a primeira.
   */
  function aoTeclar(e: KeyboardEvent<HTMLDivElement>) {
    const passo = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!passo) return
    e.preventDefault()
    const n = (itens.findIndex((i) => i.id === atual) + passo + itens.length) % itens.length
    aoMudar(itens[n].id)
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[n]?.focus()
  }

  return (
    <div role="tablist" aria-label={rotulo} onKeyDown={aoTeclar} className="flex flex-col gap-2 sm:flex-row">
      {itens.map((i) => (
        <button key={i.id} type="button" role="tab" aria-selected={i.id === atual} tabIndex={i.id === atual ? 0 : -1} onClick={() => aoMudar(i.id)}
          className={`flex flex-1 items-center gap-3 rounded-md border px-4 py-3 text-left font-semibold leading-tight lg:px-3 baixa:py-2 ${
            i.id === atual ? 'border-accent bg-accent text-on-accent' : 'border-line hover:border-accent'}`}>
          <Icone nome={i.icone} className={`h-6 w-6 ${itens.length > 3 ? 'lg:hidden 2xl:block' : ''}`} />{i.titulo}
        </button>
      ))}
    </div>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-21, KAN-22
 * Título: Paginador
 * Objetivo: Passar pelas páginas de um formulário ou de uma lista.
 * Decisões: Com uma página só, não aparece. Trocar de página não perde o que foi digitado.
 */
export function Paginador({ rotulo, pagina, total, aoMudar }: { rotulo: string; pagina: number; total: number; aoMudar: (pagina: number) => void }) {
  if (total < 2) return null
  const botao = 'flex h-10 w-10 items-center justify-center rounded-full border border-line hover:border-accent disabled:opacity-40 baixa:h-9 baixa:w-9'
  return (
    <nav aria-label={rotulo} className="flex items-center gap-3">
      <button type="button" aria-label="Página anterior" disabled={pagina === 0} onClick={() => aoMudar(pagina - 1)} className={botao}>
        <Icone nome="seta" className="h-5 w-5 rotate-180" />
      </button>
      <span aria-live="polite" className="whitespace-nowrap tabular-nums">Página {pagina + 1} de {total}</span>
      <button type="button" aria-label="Próxima página" disabled={pagina === total - 1} onClick={() => aoMudar(pagina + 1)} className={botao}>
        <Icone nome="seta" className="h-5 w-5" />
      </button>
    </nav>
  )
}
