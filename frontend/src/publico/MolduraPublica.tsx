import type { ReactNode } from 'react'
import { CreditoDeDesenvolvimento } from '../ui/CreditoDeDesenvolvimento'
import { Grafico } from '../ui/Ilustracoes'
import { type CartaoDaCena, CenaPublica } from './CenaPublica'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-181
 * Título: Moldura das páginas públicas
 * Objetivo: Repetir o mesmo topo (marca, entrar e criar conta) e o mesmo rodapé nas páginas públicas.
 * Decisões: Quem já entrou vê o caminho para o painel no lugar de entrar e criar conta. "semAcesso"
 *           esconde esses botões quando a pessoa precisa concluir uma etapa antes. Com
 *           "umaTela", no computador o conteúdo ocupa a altura da janela e o rodapé fica na base. Se algo não
 *           couber (zoom ou mensagens de erro), a página rola, sem cortar nada.
 */
export function MolduraPublica({ logado = false, semAcesso = false, umaTela = false, children }: {
  logado?: boolean
  semAcesso?: boolean
  umaTela?: boolean
  children: ReactNode
}) {
  return (
    <div className={`min-h-svh bg-bg ${umaTela ? 'lg:flex lg:flex-col' : ''}`}>
      <header className="print:hidden mx-auto flex w-full max-w-[1304px] items-center justify-between gap-3 px-4 py-4 sm:px-8 lg:py-3 xl:px-4 baixa:py-2">
        <a href={logado ? '/painel' : '/'} className="flex items-center gap-2 text-lg font-bold tracking-tight sm:gap-3 sm:text-xl">
          <Grafico className="h-8 w-8 sm:h-10 sm:w-10" />Orbit Hub
        </a>
        {!semAcesso && <nav aria-label="Acesso" className="flex gap-2 text-sm sm:text-base">
          {logado ? <a href="/painel" className="rounded-full bg-primary px-5 py-2 font-semibold text-on-primary">Ir para o painel</a> : (
            <>
              <a href="/entrar" className="rounded-full border border-line px-4 py-2 font-semibold hover:bg-surface-2 sm:px-6">Entrar</a>
              <a href="/cadastro" className="rounded-full bg-primary px-4 py-2 font-semibold text-on-primary sm:px-6">Criar conta</a>
            </>
          )}
        </nav>}
      </header>
      <main className={umaTela ? 'lg:flex lg:flex-1 lg:flex-col' : undefined}>{children}</main>
      <footer className="print:hidden mx-auto w-full max-w-[1304px] px-4 sm:px-8 xl:px-4">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line py-5 lg:py-2 baixa:py-0 text-sm text-muted">
          <nav aria-label="Rodapé" className="flex flex-wrap gap-x-8 gap-y-3">
            <a href="/termos" className="text-fg hover:underline">Termos, políticas e avisos</a>
            <a href="/ajuda" className="text-fg hover:underline">Central de ajuda</a>
          </nav>
          <CreditoDeDesenvolvimento />
        </div>
      </footer>
    </div>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-181
 * Título: Abertura ilustrada
 * Objetivo: Mostrar o título, com a segunda parte em âmbar, o texto e a cena ilustrada.
 * Decisões: Com "faixa", a abertura fica baixa no computador, para sobrar altura para a leitura. A cena mantém a
 *           proporção no computador, fica à direita do texto e acompanha a altura disponível. No celular
 *           e no tablet, fica abaixo do texto.
 */
export function AberturaIlustrada({ titulo, destaque, texto, cartoes, faixa = false, children }: {
  titulo: string
  destaque: string
  texto: string
  cartoes: [CartaoDaCena, CartaoDaCena, CartaoDaCena]
  faixa?: boolean
  children?: ReactNode
}) {
  return (
    <div className={`mx-auto w-full max-w-[1304px] px-4 sm:px-8 lg:flex xl:px-4 ${faixa ? 'lg:h-28 baixa:h-20 minima:h-14' : 'lg:max-h-[220px] lg:flex-1 xl:max-h-[330px]'}`}>
      <section className="relative w-full overflow-hidden rounded-xl bg-ink text-white lg:flex">
        <div className="absolute -right-12 bottom-0 left-0 h-52 md:right-0 md:h-60 lg:left-auto lg:aspect-[1274/292] lg:h-full">
          <CenaPublica cartoes={cartoes} />
          <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-ink to-transparent lg:hidden" />
        </div>
        <div className={`relative flex flex-col justify-center gap-5 px-6 pb-56 pt-10 sm:px-10 md:pb-64 ${faixa ? 'lg:gap-1 lg:py-0 lg:pb-0 xl:pl-12' : 'lg:max-w-[54%] lg:gap-3 lg:py-4 xl:gap-5 xl:py-8 xl:pl-16 baixa:gap-2 baixa:py-4'}`}>
          <h1 className={`font-display text-4xl font-bold leading-[1.060] tracking-tight sm:text-5xl ${faixa ? 'lg:text-3xl minima:text-2xl' : 'lg:text-4xl xl:text-6xl baixa:text-4xl'}`}>
            {titulo} <span className={`block text-accent ${faixa ? 'lg:inline' : ''}`}>{destaque}</span>
          </h1>
          <p className={`max-w-md text-lg leading-relaxed baixa:text-base baixa:leading-normal ${faixa ? 'lg:max-w-none minima:hidden' : ''} ${children ? 'minima:hidden' : ''}`}>{texto}</p>
          {children}
        </div>
      </section>
    </div>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-181
 * Título: Título de seção
 * Objetivo: Mostrar o traço, o título e o texto de apoio.
 * Decisões: O id liga o título à seção, para o leitor de tela. "sobreAmbar" ajusta as cores para o fundo âmbar. Em
 *           janelas baixas, o traço some e o texto encolhe.
 */
export function TituloDeSecao({ id, titulo, texto, sobreAmbar = false }: { id: string; titulo: string; texto: string; sobreAmbar?: boolean }) {
  return (
    <div>
      <span aria-hidden="true" className={`mb-4 block h-1 w-14 rounded-full baixa:hidden ${sobreAmbar ? 'bg-on-accent' : 'bg-accent'}`} />
      <h2 id={id} className="text-balance font-display text-3xl font-bold leading-tight tracking-tight baixa:text-2xl">{titulo}</h2>
      <p className={`mt-2 text-lg leading-relaxed baixa:mt-0.5 baixa:text-base baixa:leading-snug ${sobreAmbar ? '' : 'text-muted'}`}>{texto}</p>
    </div>
  )
}
