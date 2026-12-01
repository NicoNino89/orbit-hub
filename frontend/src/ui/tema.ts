export type Tema = 'light' | 'dark'
const CHAVE_TEMA = 'orbit_tema'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-165
 * Título: Tema da interface
 * Objetivo: Ler o tema escolhido pela pessoa.
 * Decisões: Claro por padrão, como na referência do PO (antes seguia o sistema operacional).
 */
export function temaSalvo(): Tema {
  return localStorage.getItem(CHAVE_TEMA) === 'dark' ? 'dark' : 'light'
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-165
 * Título: Aplicar tema
 * Objetivo: Trocar o tema da página e guardar a escolha.
 * Decisões: Atributo data-theme na raiz, lido pelos tokens; a escolha fica só no navegador.
 */
export function aplicarTema(tema: Tema) {
  document.documentElement.dataset.theme = tema
  localStorage.setItem(CHAVE_TEMA, tema)
}
