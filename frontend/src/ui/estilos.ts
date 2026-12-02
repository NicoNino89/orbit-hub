/**
 * Classes de estilo compartilhadas pelas telas (KAN-12). Ficam fora dos componentes para o Fast Refresh
 * do Vite funcionar (um arquivo de componente só exporta componentes).
 */
export const CLASSE_BOTAO_PRIMARIO =
  'rounded-md bg-primary px-4 py-2 font-semibold text-on-primary disabled:opacity-60'

export const CLASSE_LINK = 'font-semibold text-primary underline-offset-2 hover:underline'

/** Botão âmbar das telas de conta (KAN-12). */
export const CLASSE_BOTAO_DESTAQUE =
  'flex items-center justify-center gap-3 rounded-md bg-accent px-6 py-3.5 text-center font-semibold baixa:py-2.5 text-on-accent hover:brightness-105 disabled:opacity-60'

/** Botão secundário, só com a borda (KAN-21). */
export const CLASSE_BOTAO_CONTORNO =
  'flex items-center gap-2 rounded-md border border-line px-4 py-3 font-semibold hover:border-accent disabled:opacity-40 baixa:py-2'

/** Telas de trabalho da área logada: no computador, ocupam a altura da janela abaixo da barra superior (KAN-21). */
export const CLASSE_TELA_DE_TRABALHO = 'flex flex-col gap-4 lg:-mb-6 lg:min-h-[calc(100svh-6rem)] baixa:gap-2'
