import { MolduraPublica } from './publico/MolduraPublica'
import { Icone, type NomeDoIcone } from './ui/Icones'
import { FundoDoBanner } from './ui/Ilustracoes'

const PUBLICOS: { icone: NomeDoIcone; titulo: string; texto: string }[] = [
  { icone: 'barras', titulo: 'Para investidores',
    texto: 'Defina sua tese, receba startups compatíveis, manifeste interesse e, com o Match, acesse informações confidenciais liberadas pela startup.' },
  { icone: 'lampada', titulo: 'Para empreendedores',
    texto: 'Cadastre a startup, passe pela curadoria, escolha o que é público e converse com investidores verificados, inclusive na sua rodada.' },
]

const CONFIANCA: { icone: NomeDoIcone; titulo: string; texto: string }[] = [
  { icone: 'equipe', titulo: 'Verificação', texto: 'Investidores e startups com identidade conferida.' },
  { icone: 'startup', titulo: 'Curadoria', texto: 'Cada startup é revisada antes de ir ao catálogo.' },
  { icone: 'cadeado', titulo: 'Confidencialidade', texto: 'Dados sensíveis só com liberação da startup e termo aceito.' },
]

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-181
 * Título: Página pública
 * Objetivo: Apresentar o Orbit Hub a quem ainda não entrou e levar ao cadastro, ao login, à ajuda e aos termos.
 * Decisões: Não mostra dados técnicos (situação, versão e ambiente da API): a equipe os acompanha no monitoramento.
 */
export function Inicio() {
  return (
    <MolduraPublica umaTela>
      <section className="mx-auto w-full max-w-[1304px] px-4 text-white sm:px-8 lg:flex lg:max-h-[520px] lg:flex-1 xl:px-4">
        <div className="relative w-full overflow-hidden rounded-xl lg:flex">
          <FundoDoBanner />
          <div className="relative flex flex-col justify-center gap-4 p-7 sm:p-10 xl:pl-16 baixa:gap-3 baixa:py-5">
            <h1 className="max-w-2xl text-4xl font-bold leading-tight md:text-5xl baixa:text-4xl baixa:leading-tight">Empresas que inspiram. <span className="block text-accent">Investidores que acreditam.</span></h1>
            <p className="max-w-xl text-lg text-white/90">Uma rede para conectar empreendedores, investidores e conhecimento, com verificação, curadoria e confidencialidade.</p>
            <div className="flex flex-wrap gap-3">
              <a href="/cadastro" className="rounded-lg bg-accent px-5 py-2 font-semibold text-on-accent">Começar agora →</a>
              <a href="/como-funciona" className="rounded-lg border border-white/60 px-5 py-2 font-semibold">Como funciona</a>
            </div>
          </div>
        </div>
      </section>
      <section aria-label="Para quem é" className="mx-auto grid w-full max-w-[1304px] gap-4 px-4 py-6 sm:px-8 md:grid-cols-2 lg:py-5 xl:px-4 baixa:py-3">
        {PUBLICOS.map((x) => (
          <article key={x.titulo} className="flex items-start gap-5 rounded-lg border border-line bg-surface p-6 sm:p-7 baixa:p-4">
            <span className="flex h-[74px] w-[74px] shrink-0 baixa:h-14 baixa:w-14 items-center justify-center rounded-lg bg-accent text-on-accent"><Icone nome={x.icone} className="h-10 w-10" /></span>
            <div>
              <h2 className="text-2xl font-bold tracking-tight baixa:text-xl">{x.titulo}</h2>
              <p className="mt-2 leading-relaxed text-muted baixa:mt-0.5 baixa:text-[15px] baixa:leading-snug">{x.texto}</p>
            </div>
          </article>
        ))}
      </section>
      <section aria-label="Confiança" className="mx-auto grid w-full max-w-[1304px] gap-4 px-4 pb-8 sm:px-8 md:grid-cols-3 lg:pb-5 xl:px-4 baixa:pb-3">
        {CONFIANCA.map((x) => (
          <div key={x.titulo} className="flex items-center gap-4 rounded-lg border border-line bg-surface p-5 baixa:p-3">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-accent text-on-accent baixa:h-12 baixa:w-12"><Icone nome={x.icone} className="h-8 w-8" /></span>
            <div><h3 className="text-lg font-bold">{x.titulo}</h3><p className="text-muted baixa:text-[15px] baixa:leading-snug">{x.texto}</p></div>
          </div>
        ))}
      </section>
    </MolduraPublica>
  )
}
