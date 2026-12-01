import { useState } from 'react'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-18, KAN-21, KAN-183
 * Título: Primeiro campo inválido
 * Objetivo: Achar o primeiro campo inválido do formulário e a etapa (data-etapa) em que ele está.
 * Decisões: O navegador não consegue mostrar o erro de um campo escondido; quem chama abre a etapa antes.
 */
export function primeiroInvalido(formulario: HTMLFormElement) {
  const campos = [...formulario.elements] as HTMLInputElement[]
  const campo = campos.find((c) => typeof c.checkValidity === 'function' && !c.checkValidity())
  return campo ? { campo, etapa: campo.closest<HTMLElement>('[data-etapa]')?.dataset.etapa } : null
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-59, KAN-64
 * Título: Dia no formato brasileiro
 * Objetivo: Mostrar "2027-01-30" como "30/01/2027".
 * Decisões: Troca só a ordem do texto; converter para Date mudaria o dia por causa do fuso. Sem data, mostra "—".
 */
export function diaBr(dia: string | null) {
  return dia ? dia.split('-').reverse().join('/') : '—'
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-47, KAN-59, KAN-65
 * Título: Lista em páginas
 * Objetivo: Mostrar só os itens da página atual de uma lista.
 * Decisões: Se a lista encolher, a página atual passa a ser a última que existe.
 */
export function usePaginas<T>(itens: T[], porPagina: number) {
  const [escolhida, setPagina] = useState(0)
  const total = Math.max(1, Math.ceil(itens.length / porPagina))
  const pagina = Math.min(escolhida, total - 1)
  return { visiveis: itens.slice(pagina * porPagina, (pagina + 1) * porPagina), pagina, total, setPagina }
}
