import { useSessao } from '../sessao/contexto'
import { Icone, type NomeDoIcone } from '../ui/Icones'
import { AberturaIlustrada, MolduraPublica, TituloDeSecao } from './MolduraPublica'

const PASSOS: { icone: NomeDoIcone; titulo: string; texto: string; largura: string }[] = [
  { icone: 'perfil', titulo: 'Crie sua conta', texto: 'Cadastre-se de forma rápida e segura.', largura: 'xl:w-[160px]' },
  { icone: 'busca', titulo: 'Explore a plataforma', texto: 'Encontre oportunidades, conheça investidores e conecte-se com o mercado.', largura: 'xl:w-[204px]' },
  { icone: 'aperto', titulo: 'Conecte-se', texto: 'Inicie contatos e construa parcerias.', largura: 'xl:w-[140px]' },
  { icone: 'barras', titulo: 'Faça seu negócio crescer', texto: 'Aproveite as oportunidades e alcance novos patamares.', largura: 'xl:w-[206px]' },
]

const VANTAGENS: { icone: NomeDoIcone; titulo: string; texto: string }[] = [
  { icone: 'equipe', titulo: 'Segurança', texto: 'Seus dados protegidos em todas as etapas.' },
  { icone: 'raio', titulo: 'Agilidade', texto: 'Conexões mais rápidas e sem complicação.' },
  { icone: 'conexoes', titulo: 'Oportunidades', texto: 'Acesso a uma rede vibrante de inovação.' },
]

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-181
 * Título: Como funciona
 * Objetivo: Explicar o Orbit Hub em quatro passos e mostrar as vantagens.
 * Decisões: Layout e textos da referência do PO. Antes, o botão "Como funciona" abria a central de ajuda. As setas
 *           entre os passos só aparecem quando os quatro cabem numa linha. No computador, cabe
 *           na janela sem rolagem. A faixa usa o âmbar da marca, sem tons pastel. Página pública.
 */
export function PaginaComoFunciona() {
  const { estado } = useSessao()
  return (
    <MolduraPublica umaTela logado={estado.status === 'autenticado'}>
      <AberturaIlustrada titulo="Como funciona" destaque="o Orbit Hub?"
        texto="Uma plataforma simples e intuitiva para conectar empreendedores, investidores e oportunidades."
        cartoes={[{ icone: 'lampada', cor: '#FFC04D', cheio: true }, { icone: 'rede', cor: '#FFFFFF', cheio: true }, { icone: 'aperto', cor: '#FFFFFF' }]} />

      <section aria-labelledby="t-passos" className="mx-auto w-full max-w-[1304px] px-4 py-12 sm:px-8 lg:my-auto lg:py-6 xl:px-4 baixa:py-3">
        <TituloDeSecao id="t-passos" titulo="Do cadastro ao crescimento" texto="Siga o passo a passo e descubra como o Orbit Hub torna sua jornada mais eficiente." />
        <ol className="mt-8 grid gap-8 lg:gap-4 baixa:mt-4 sm:grid-cols-2 xl:flex xl:justify-between xl:gap-2">
          {PASSOS.map((p, n) => (
            <li key={p.titulo} className="flex items-start gap-4">
              {n > 0 && <Icone nome="seta" className="mr-1 mt-6 hidden h-6 w-6 text-muted xl:block" />}
              <span className="flex h-[74px] w-[74px] shrink-0 baixa:h-16 baixa:w-16 items-center justify-center rounded-lg bg-accent text-on-accent"><Icone nome={p.icone} className="h-10 w-10" /></span>
              <div className={`pt-2 baixa:pt-0 ${p.largura}`}>
                <h3 className="font-bold leading-snug xl:whitespace-nowrap">{n + 1}. {p.titulo}</h3>
                <p className="mt-1 text-muted baixa:text-[15px] baixa:leading-snug">{p.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="mx-auto mb-8 w-full max-w-[1304px] px-4 sm:px-8 lg:mb-4 xl:px-4 baixa:mb-2">
        <section aria-labelledby="t-vantagens" className="grid items-center gap-6 rounded-xl bg-accent p-6 text-on-accent lg:grid-cols-[230px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)] xl:px-10 baixa:gap-5 baixa:py-3">
          <TituloDeSecao sobreAmbar id="t-vantagens" titulo="Tudo o que você precisa em um só lugar" texto="Uma experiência completa para impulsionar suas ideias." />
          <ul className="grid gap-3 md:grid-cols-3">
            {VANTAGENS.map((v) => (
              <li key={v.titulo} className="flex items-center gap-4 rounded-lg bg-surface p-5 text-fg lg:gap-2 lg:p-3 xl:gap-4 xl:p-5 baixa:py-3">
                <Icone nome={v.icone} className="h-11 w-11 text-accent lg:h-7 lg:w-7 xl:h-11 xl:w-11" />
                <div>
                  <h3 className="text-lg font-bold leading-snug">{v.titulo}</h3>
                  <p className="text-muted baixa:text-[15px] baixa:leading-snug">{v.texto}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </MolduraPublica>
  )
}
