import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import type { Apresentacao, PaginaDaApresentacao } from '../api/catalogo'
import { Icone } from '../ui/Icones'
import { CapaPadrao } from '../ui/Ilustracoes'
import { ImagemProtegida } from '../ui/ImagemProtegida'
import { Folheador } from './Folheador'

const PAGINA_PRIVADA: PaginaDaApresentacao = { id: 'dados-privados', titulo: 'Dados privados', blocos: [] }
const SEM_IMAGEM = () => Promise.reject(new Error('Sem imagem'))

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-36, KAN-29
 * Título: Blocos da página
 * Objetivo: Mostrar os blocos autorizados de uma página da apresentação.
 * Decisões: Os blocos não quebram entre as duas folhas da revista.
 */
function Blocos({ pagina }: { pagina: PaginaDaApresentacao }) {
  if (pagina.blocos.length === 0) return <p className="text-sm text-muted">Nada público nesta página ainda.</p>
  return pagina.blocos.map((b) => (
    <section key={b.titulo} aria-label={b.titulo} className="mb-5 flex break-inside-avoid flex-col gap-1">
      <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">{b.titulo}</h4>
      <dl className="flex flex-col gap-1 text-sm">
        {b.itens.map((i) => (
          <div key={i.rotulo + i.valor}>
            <dt className="sr-only">{i.rotulo}</dt>
            <dd><span className="text-muted">{i.rotulo}: </span><span className="whitespace-pre-line">{i.valor}</span></dd>
          </div>
        ))}
      </dl>
      {b.avisos.map((a) => <p key={a} className="text-xs italic text-muted">{a}</p>)}
    </section>
  ))
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-36, KAN-29, KAN-170
 * Título: Apresentação da startup como revista
 * Objetivo: Mostrar a apresentação no folheador como uma revista aberta, a mesma para o investidor, a pré-visualização
 *           da equipe e a conferência do curador.
 * Decisões: A abertura traz a capa inteira de um lado e o texto do outro; as demais páginas ocupam as duas folhas. Só
 *           aparecem os blocos que vieram da API. Barra escura com tela cheia e, no catálogo, o botão de fechar. Com
 *           "aoVerAcesso", entra a página "Dados privados", que só explica o caminho e leva ao fluxo de acesso: nenhum
 *           dado confidencial entra aqui. O aviso de que a plataforma não recomenda investimento fecha a apresentação.
 */
export function ApresentacaoEmPaginas({ apresentacao, carregarLogotipo, carregarCapa, fecharEm, aoVerAcesso }: {
  apresentacao: Apresentacao
  carregarLogotipo?: () => Promise<Blob>
  carregarCapa?: () => Promise<Blob>
  fecharEm?: string
  aoVerAcesso?: () => void
}) {
  const leitor = useRef<HTMLElement>(null)
  const [atual, setAtual] = useState(0)
  const { cabecalho: c } = apresentacao
  const comAcesso = aoVerAcesso !== undefined
  const paginas = useMemo(() => (comAcesso ? [...apresentacao.paginas, PAGINA_PRIVADA] : apresentacao.paginas), [apresentacao.paginas, comAcesso])
  const total = paginas.length

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 30/11/2026
   * Hora: 23:45
   * Cartão Jira: KAN-36
   * Título: Alternar tela cheia
   * Objetivo: Abrir o leitor em tela cheia ou voltar ao normal.
   * Decisões: Se o navegador recusar, o leitor continua como está.
   */
  function alternarTelaCheia() {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined)
    else void leitor.current?.requestFullscreen?.().catch(() => undefined)
  }

  const logotipo = (classe: string, alt: string) => (
    <span className={`block shrink-0 overflow-hidden rounded-xl bg-white ${classe}`}>
      <ImagemProtegida chave={c.temLogotipo && carregarLogotipo ? `logo-${c.id}` : null} carregar={carregarLogotipo ?? SEM_IMAGEM} alt={alt}
        className="h-full w-full object-contain"
        reserva={<span aria-hidden="true" className="flex h-full w-full items-center justify-center bg-accent font-bold text-on-accent">{c.nome[0]}</span>} />
    </span>
  )

  return (
    <section ref={leitor} aria-label={`Leitor da ${c.nome}`} className="leitor">
      <div className="flex items-center gap-3 px-1 pb-3 text-white">
        {logotipo('h-8 w-8', '')}
        <span className="min-w-0 flex-1 truncate font-semibold">{c.nome}</span>
        <span aria-hidden="true" className="text-sm tabular-nums">{Math.min(atual + 1, total)} / {total}</span>
        <button type="button" aria-label="Tela cheia" onClick={alternarTelaCheia} className="rounded-full p-2 hover:bg-white/15"><Icone nome="telaCheia" className="h-5 w-5" /></button>
        {fecharEm && <Link to={fecharEm} aria-label="Fechar leitor" className="rounded-full p-2 hover:bg-white/15"><Icone nome="fechar" className="h-5 w-5" /></Link>}
      </div>
      <Folheador paginas={paginas} rotulo={`Apresentação da ${c.nome}`} aoMudar={setAtual}
        renderizar={(p: PaginaDaApresentacao) => {
          if (p === PAGINA_PRIVADA) {
            return (
              <article className="revista">
                <div className="flex flex-col justify-center gap-4 p-6 sm:p-10">
                  <h3 className="font-display text-3xl font-semibold tracking-tight">Quer conhecer mais?</h3>
                  <p>Manifeste interesse. Se a startup aceitar, vocês formam um Match e podem conversar.</p>
                  <p className="text-sm text-muted">Os dados confidenciais dependem da liberação da startup e do termo de confidencialidade.</p>
                </div>
                <div className="flex flex-col items-center justify-center gap-4 bg-ink p-6 text-center text-white sm:p-10">
                  <Icone nome="cadeado" className="h-14 w-14" />
                  <h3 className="text-2xl font-bold">Dados privados</h3>
                  <p className="max-w-sm">Estas informações ficam fora da revista, numa área protegida.</p>
                  <button type="button" onClick={() => {
                    if (document.fullscreenElement) void document.exitFullscreen().then(aoVerAcesso, aoVerAcesso)
                    else aoVerAcesso?.()
                  }} className="rounded-lg bg-white px-5 py-2 font-semibold text-ink">Ver meu acesso</button>
                </div>
              </article>
            )
          }
          const indice = paginas.indexOf(p)
          const aviso = indice === apresentacao.paginas.length - 1 && (
            <p className="text-xs text-muted">O Orbit Hub conecta as partes e não faz recomendação de investimento nem intermedeia ofertas.</p>
          )
          if (indice > 0) {
            return (
              <article className="revista-corrida">
                <span className="text-xs uppercase tracking-widest text-muted">{c.nome} · página {indice + 1} de {total}</span>
                <h3 className="mb-5 mt-2 font-display text-3xl font-semibold tracking-tight">{p.titulo}</h3>
                <div className="gap-16 md:columns-2"><Blocos pagina={p} /></div>
                {aviso}
              </article>
            )
          }
          return (
            <article className="revista">
              <header className="relative flex min-h-64 flex-col justify-end gap-3 overflow-hidden bg-ink p-6 text-white sm:p-8">
                <div className="absolute inset-0">
                  <ImagemProtegida chave={c.temCapa && carregarCapa ? `capa-${c.id}` : null} carregar={carregarCapa ?? SEM_IMAGEM} alt={`Capa da ${c.nome}`}
                    reserva={<CapaPadrao segmento={c.segmento} nome={c.nome} />} />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />
                <div className="relative flex flex-col gap-3">
                  {logotipo('h-16 w-16', `Logotipo de ${c.nome}`)}
                  <h3 className="font-display text-4xl font-bold leading-none tracking-tight sm:text-5xl">{c.nome}</h3>
                  {c.chamada && <p className="text-lg">{c.chamada}</p>}
                  <p className="flex flex-wrap gap-2 text-xs">
                    {[c.segmento, c.estagio, c.localizacao].filter(Boolean).map((x) => <span key={x} className="rounded-full bg-black/50 px-3 py-1">{x}</span>)}
                    {c.selo === 'VERIFICADO' && <span className="rounded-full bg-ok-soft px-3 py-1 font-semibold text-ok">Startup verificada</span>}
                    {c.naoConstituida && <span className="rounded-full bg-warn-soft px-3 py-1 font-semibold text-warn">Empresa ainda não constituída</span>}
                  </p>
                  {c.site && <a href={c.site} target="_blank" rel="noreferrer noopener" className="text-sm underline">{c.site}</a>}
                </div>
              </header>
              <div className="p-6 sm:p-8 md:overflow-y-auto">
                <span className="text-xs uppercase tracking-widest text-muted">{c.nome} · página 1 de {total}</span>
                <h3 className="mb-5 mt-2 font-display text-3xl font-semibold tracking-tight">{p.titulo}</h3>
                <Blocos pagina={p} />
                {aviso}
              </div>
            </article>
          )
        }} />
    </section>
  )
}
