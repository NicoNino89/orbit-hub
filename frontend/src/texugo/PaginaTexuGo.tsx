import { useEffect, useState } from 'react'
import telaDoOrbit from '../assets/orbit-hub-inicio.webp'
import simbolo from '../assets/texugo-simbolo-preto.png'
import wordmark from '../assets/texugo-wordmark-preto.png'
import { MARCAS_DE_TECNOLOGIA } from './icones'
import './texugo.css'

const FONTES = 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=IBM+Plex+Sans:wght@400;500;600&display=swap'
const CONTATO = 'mailto:contato@texu-go.com.br?subject=Contato%20pelo%20site'

const LOGOS = {
  simbolo: { arquivo: simbolo, proporcao: '1116 / 602' },
  wordmark: { arquivo: wordmark, proporcao: '1215 / 153' },
}

const MENU = [['#empresa', 'Empresa'], ['#solucoes', 'Soluções'], ['#projetos', 'Projetos'], ['#tecnologias', 'Tecnologias'], ['#contato', 'Contato']]

const TRACOS = {
  codigo: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  cubo: 'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3ZM4 7.5l8 4.5 8-4.5M12 12v9',
  nuvemEnvio: 'M8 18H6.5a4.5 4.5 0 0 1-.6-8.96A6.5 6.5 0 0 1 18.4 10 4 4 0 0 1 18 18h-2M12 20v-8M9 14.5l3-3 3 3',
  nuvem: 'M6.5 19a4.5 4.5 0 0 1-.6-8.96A6.5 6.5 0 0 1 18.4 11 4 4 0 0 1 18 19H6.5Z',
  pessoas: 'M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6.5 20v-1a5.5 5.5 0 0 1 11 0v1M6.5 10.5A2.5 2.5 0 1 1 8 6M2 18v-.5A4.5 4.5 0 0 1 5.5 13M17.5 10.5A2.5 2.5 0 1 0 16 6M22 18v-.5a4.5 4.5 0 0 0-3.5-4.5',
  carta: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM2.5 6.5 12 13l9.5-6.5',
  seta: 'M4 12h16M14 6l6 6-6 6',
}

const SOLUCOES: { icone: keyof typeof TRACOS; titulo: string; texto: string }[] = [
  { icone: 'codigo', titulo: 'Sistemas e Aplicações', texto: 'Desenvolvimento de sistemas web e aplicações robustas.' },
  { icone: 'cubo', titulo: 'Produtos Digitais', texto: 'Criação de produtos inovadores para o seu negócio.' },
  { icone: 'nuvemEnvio', titulo: 'Soluções em Nuvem', texto: 'Infraestrutura e escalabilidade com as melhores tecnologias.' },
  { icone: 'pessoas', titulo: 'Consultoria Técnica', texto: 'Orientação especializada para seus projetos.' },
]

const PRINCIPIOS = [
  ['Faro', 'Antes de programar, entendemos o problema, as regras do negócio e quem vai usar o sistema.'],
  ['Toca', 'Segurança, testes e infraestrutura formam a base do projeto e acompanham cada etapa.'],
  ['Preto no branco', 'As decisões ficam registradas e o código é escrito para outras pessoas entenderem.'],
]

const TECNOLOGIAS = ['Python', 'Django', 'React', 'PostgreSQL', 'Docker', 'Linux', 'GitHub'] as const

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-181
 * Título: Logo da Texu-Go
 * Objetivo: Mostrar o símbolo ou o wordmark oficial na cor do texto em volta.
 * Decisões: Arquivo oficial como máscara, sempre na proporção original. Decorativo: o nome acessível fica em quem usa.
 */
function Logo({ versao }: { versao: keyof typeof LOGOS }) {
  const { arquivo, proporcao } = LOGOS[versao]
  const mascara = `url("${arquivo}") center / contain no-repeat`
  return <span aria-hidden="true" className={`tx-logo tx-logo-${versao}`} style={{ aspectRatio: proporcao, mask: mascara, WebkitMask: mascara }} />
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-181
 * Título: Marca na horizontal
 * Objetivo: Mostrar o símbolo e o wordmark lado a lado, no topo e no rodapé.
 * Decisões: Composição pedida pelo PO na referência; os dois arquivos são os oficiais.
 */
function MarcaHorizontal() {
  return <span role="img" aria-label="Texu-Go" className="tx-marca"><Logo versao="simbolo" /><Logo versao="wordmark" /></span>
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-181
 * Título: Ícone de traço
 * Objetivo: Desenhar os ícones de soluções, contato e setas.
 * Decisões: Desenhados para o projeto; decorativos.
 */
function Traco({ nome }: { nome: keyof typeof TRACOS }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`tx-traco tx-traco-${nome}`}><path d={TRACOS[nome]} /></svg>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-181
 * Título: Página da Texu-Go
 * Objetivo: Apresentar a Texu-Go, as soluções, o Orbit Hub como produto em destaque, as tecnologias e o contato.
 * Decisões: Layout, textos e tecnologias da referência enviada pelo PO, com as logos oficiais no lugar dos desenhos dela.
 *           A faixa âmbar da abertura continua a inclinação da tela do notebook e não passa por trás do texugo, porque
 *           a logo é transparente. O notebook do produto mostra uma tela real, com empresas fictícias. As redes sociais
 *           ficam sem link até existirem os endereços. Sempre clara, como na referência. Página pública.
 */
export function PaginaTexuGo() {
  const [maisSobre, setMaisSobre] = useState(false)
  useEffect(() => {
    const anterior = document.title
    document.title = 'Texu-Go | Desenvolvimento de software e inovação digital'
    window.scrollTo?.(0, 0)
    return () => { document.title = anterior }
  }, [])

  const faleConosco = <a href={CONTATO} className="tx-botao">Fale conosco<Traco nome="seta" /></a>
  return (
    <div className="tx" id="empresa">
      <link rel="stylesheet" href={FONTES} />
      <header className="tx-topo">
        <div className="tx-caixa">
          <MarcaHorizontal />
          <nav aria-label="Texu-Go">
            {MENU.map(([destino, nome], i) => <a key={destino} href={destino} aria-current={i === 0 ? 'true' : undefined}>{nome}</a>)}
          </nav>
          {faleConosco}
        </div>
      </header>

      <main>
        <section className="tx-abertura">
          <div className="tx-caixa">
            <div className="tx-chamada">
              <h1>Desenvolvimento de software e <em>inovação digital.</em></h1>
              <p>A TEXU-GO transforma ideias em soluções tecnológicas, criando produtos e sistemas para impulsionar o seu negócio.</p>
              <div className="tx-acoes">
                <a href="#projetos" className="tx-botao">Conheça nossos projetos<Traco nome="seta" /></a>
                <a href="#sobre" className="tx-botao tx-vazado">Sobre a TEXU-GO</a>
              </div>
            </div>
            <div className="tx-cena">
              <svg viewBox="0 0 2233 1204" aria-hidden="true">
                <path d="M-260 560 190-340H640L190 560ZM2960 1204 3500 120H4100L3560 1204Z" fill="none" stroke="#DADCD9" strokeWidth="5" />
                <polygon points="1700,900 2150,900 3150,-1100 2700,-1100" fill="#F5B301" />
              </svg>
              <Logo versao="simbolo" />
            </div>
          </div>
        </section>

        <section id="projetos" aria-labelledby="t-produto" className="tx-painel tx-produto">
          <svg viewBox="0 0 600 300" aria-hidden="true" className="tx-orbitas">
            <circle cx="300" cy="300" r="130" /><circle cx="300" cy="300" r="215" /><circle cx="300" cy="300" r="300" />
          </svg>
          <div className="tx-produto-texto">
            <p className="tx-selo">Produto em destaque</p>
            <h2 id="t-produto">Orbit Hub</h2>
            <p>Uma rede social para conectar empreendimentos e empreendedores.</p>
            <a href="/" className="tx-seguir">Conhecer o Orbit Hub<Traco nome="seta" /></a>
          </div>
          <figure className="tx-notebook">
            <div><img src={telaDoOrbit} width={1536} height={1024} alt="Página inicial do Orbit Hub, com empresas fictícias em destaque e editoriais de investimento" /></div>
          </figure>
        </section>

        <section id="solucoes" aria-labelledby="t-solucoes" className="tx-caixa tx-solucoes">
          <h2 id="t-solucoes">O que desenvolvemos</h2>
          <p>Soluções sob medida para transformar desafios em oportunidades.</p>
          <ul>
            {SOLUCOES.map((s) => <li key={s.titulo}><Traco nome={s.icone} /><h3>{s.titulo}</h3><p>{s.texto}</p></li>)}
          </ul>
        </section>

        <section id="sobre" aria-labelledby="t-sobre" className="tx-sobre">
          <div className="tx-sobre-arte"><Logo versao="simbolo" /></div>
          <div className="tx-sobre-texto">
            <p className="tx-rotulo">Sobre a TEXU-GO</p>
            <h2 id="t-sobre">Tecnologia com propósito.</h2>
            <p>Somos uma software house dedicada a desenvolver soluções digitais com qualidade, foco em resultados e compromisso com nossos clientes.</p>
            <p>Unimos experiência em desenvolvimento, tecnologias modernas e uma visão estratégica para entregar projetos que fazem a diferença.</p>
            <button type="button" className="tx-botao" aria-expanded={maisSobre} aria-controls="mais-sobre" onClick={() => setMaisSobre(!maisSobre)}>
              {maisSobre ? 'Mostrar menos' : 'Saiba mais sobre nós'}<Traco nome="seta" />
            </button>
            <dl id="mais-sobre" hidden={!maisSobre}>
              {PRINCIPIOS.map(([nome, texto]) => <div key={nome}><dt>{nome}</dt><dd>{texto}</dd></div>)}
            </dl>
          </div>
        </section>

        <section id="tecnologias" aria-labelledby="t-tecnologias" className="tx-caixa tx-tecnologias">
          <h2 id="t-tecnologias">Tecnologias</h2>
          <p>Utilizamos as melhores ferramentas para entregar soluções de alta performance.</p>
          <ul>
            {TECNOLOGIAS.map((t) => (
              <li key={t} title={t}><svg viewBox="0 0 24 24" role="img" aria-label={t}><path d={MARCAS_DE_TECNOLOGIA[t]} /></svg></li>
            ))}
            <li title="Nuvem"><Traco nome="nuvem" /><span className="sr-only">Nuvem</span></li>
          </ul>
        </section>

        <section id="contato" aria-labelledby="t-contato" className="tx-painel tx-contato">
          <Traco nome="carta" />
          <div>
            <h2 id="t-contato">Vamos conversar?</h2>
            <p>Entre em contato e descubra como a TEXU-GO pode ajudar no seu próximo projeto.</p>
          </div>
          {faleConosco}
        </section>
      </main>

      <footer className="tx-caixa tx-rodape">
        <MarcaHorizontal />
        <p>Desenvolvimento. Inovação. Resultados.</p>
        <div aria-hidden="true" className="tx-redes">
          {(['LinkedIn', 'GitHub', 'YouTube'] as const).map((r) => <svg key={r} viewBox="0 0 24 24"><path fillRule="evenodd" d={MARCAS_DE_TECNOLOGIA[r]} /></svg>)}
        </div>
      </footer>
    </div>
  )
}
