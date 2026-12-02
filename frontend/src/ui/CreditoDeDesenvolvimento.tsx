import wordmark from '../assets/texugo-wordmark-preto.png'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-181
 * Título: Crédito de desenvolvimento
 * Objetivo: Mostrar no rodapé que a Texu-Go desenvolveu o sistema e levar à página dela.
 * Decisões: Wordmark oficial, a versão que o manual da marca indica para rodapés, sem distorcer (proporção 1215 x 153) e
 *           com área livre em volta. Aplicado como máscara, como no manual: grafite no tema claro e osso no escuro.
 *           O link abre a página da Texu-Go dentro do Orbit Hub.
 */
export function CreditoDeDesenvolvimento() {
  const mascara = `url("${wordmark}") center / contain no-repeat`
  return (
    <a href="/texu-go" className="flex flex-wrap items-center gap-4 rounded-sm py-2 hover:text-fg">
      <span>Desenvolvido por</span>{' '}
      <span role="img" aria-label="Texu-Go" className="block aspect-[1215/153] w-32 bg-texugo" style={{ mask: mascara, WebkitMask: mascara }} />
    </a>
  )
}
