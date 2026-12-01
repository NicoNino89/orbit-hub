import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Icone } from '../ui/Icones'
import type { SecaoDoDocumento } from './documento'
import './leitor.css'
import { TextoLegal } from './TextoLegal'

const ESPACO_ENTRE_COLUNAS = 48

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-92, KAN-181, KAN-183
 * Título: Leitor de páginas
 * Objetivo: Mostrar o documento em páginas do tamanho da janela, com botões, setas do teclado e a lista de seções.
 * Decisões: As páginas vêm das colunas do CSS e são recontadas quando a janela muda ou as fontes carregam. O texto
 *           inteiro continua na página, para o leitor de tela e a busca do navegador; se o navegador rolar o texto para
 *           mostrar um trecho, o leitor vai para aquela página. Com uma página só (como no celular), os botões somem e a
 *           lista de seções leva ao trecho.
 */
export function Leitor({ conteudo, secoes }: { conteudo: string; secoes: SecaoDoDocumento[] }) {
  const janela = useRef<HTMLElement>(null)
  const texto = useRef<HTMLDivElement>(null)
  const [pagina, setPagina] = useState(0)
  const [escolhida, setEscolhida] = useState<string | null>(null)
  const [medida, setMedida] = useState<{ total: number; passo: number; inicios: number[] }>({ total: 1, passo: 0, inicios: [] })

  useLayoutEffect(() => {
    const area = texto.current
    if (!area) return

    /**
     * Autor: Nicholas Bruno Pimentel
     * Data: 30/11/2026
     * Hora: 23:45
     * Cartão Jira: KAN-92
     * Título: Contar as páginas
     * Objetivo: Calcular o total de páginas, a distância entre elas e onde cada seção começa.
     * Decisões: Usa a posição relativa ao texto, que não muda quando a página é virada.
     */
    function medir() {
      if (!area) return
      const passo = area.clientWidth + ESPACO_ENTRE_COLUNAS
      const total = area.clientWidth > 0 ? Math.max(1, Math.ceil((area.scrollWidth + ESPACO_ENTRE_COLUNAS - 2) / passo)) : 1
      const origem = area.getBoundingClientRect().left
      const inicios = secoes.map((s) => {
        const titulo = document.getElementById(`${s.id}-titulo`)
        return titulo && total > 1 ? Math.max(0, Math.floor((titulo.getBoundingClientRect().left - origem + 2) / passo)) : 0
      })
      setMedida({ total, passo, inicios })
      setPagina((p) => Math.min(p, total - 1))
    }

    medir()
    const observador = typeof ResizeObserver === 'function' ? new ResizeObserver(medir) : null
    observador?.observe(area)
    void document.fonts?.ready.then(medir)
    return () => observador?.disconnect()
  }, [conteudo, secoes])

  // Busca do navegador ou foco em outra página: troca a rolagem interna pela página certa.
  useEffect(() => {
    const el = janela.current
    if (!el) return
    const aoRolar = () => {
      const desvio = el.scrollLeft
      if (desvio <= 0 || medida.passo === 0) return
      el.scrollLeft = 0
      setPagina((p) => Math.min(medida.total - 1, p + Math.max(1, Math.round(desvio / medida.passo))))
    }
    el.addEventListener('scroll', aoRolar)
    return () => el.removeEventListener('scroll', aoRolar)
  }, [medida])

  const { total, passo, inicios } = medida
  const ir = (nova: number) => setPagina(Math.max(0, Math.min(total - 1, nova)))
  // Mostra a seção escolhida, se ela começa nesta página; senão, a primeira que começa aqui ou a que continua.
  const daPagina = secoes.filter((_, n) => inicios[n] === pagina)
  const emCurso = daPagina.find((s) => s.id === escolhida) ?? daPagina[0] ?? secoes.filter((_, n) => inicios[n] < pagina).at(-1)
  const secaoAtual = total > 1 ? emCurso?.id ?? '' : ''

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 30/11/2026
   * Hora: 23:45
   * Cartão Jira: KAN-92
   * Título: Ir para a seção
   * Objetivo: Abrir a página em que a seção começa.
   * Decisões: Sem páginas (celular), rola até a seção.
   */
  function irParaSecao(id: string) {
    const n = secoes.findIndex((s) => s.id === id)
    if (n < 0) return
    setEscolhida(id)
    if (total > 1) ir(inicios[n])
    else document.getElementById(id)?.scrollIntoView?.()
  }

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 30/11/2026
   * Hora: 23:45
   * Cartão Jira: KAN-183
   * Título: Virar a página pelo teclado
   * Objetivo: Usar as setas, Page Up, Page Down, Home e End.
   * Decisões: Só age quando há mais de uma página, para não atrapalhar a rolagem no celular e no tablet.
   */
  function aoTeclar(e: KeyboardEvent) {
    if (total < 2) return
    const destinos: Record<string, number> = { ArrowRight: pagina + 1, PageDown: pagina + 1, ArrowLeft: pagina - 1, PageUp: pagina - 1, Home: 0, End: total - 1 }
    if (!(e.key in destinos)) return
    e.preventDefault()
    ir(destinos[e.key])
  }

  const botao = 'flex items-center gap-2 rounded-full border px-4 py-2 font-semibold disabled:opacity-40 baixa:py-1.5'
  const seletor = secoes.length > 0 && (
    <select aria-label="Ir para a seção" value={secaoAtual} onChange={(e) => irParaSecao(e.target.value)}
      className="w-full min-w-0 rounded-full border border-line bg-surface px-4 py-2 baixa:py-1.5 lg:w-72 xl:w-96">
      {total < 2 && <option value="">Escolha uma seção</option>}
      {total > 1 && secaoAtual === '' && <option value="">Início do documento</option>}
      {secoes.map((s) => <option key={s.id} value={s.id}>{s.numero ? `${s.numero}. ${s.titulo}` : s.titulo}</option>)}
    </select>
  )
  return (
    <div className="flex flex-col gap-5 lg:flex-1 lg:gap-4 baixa:gap-2">
      {total < 2 && <div className="print:hidden">{seletor}</div>}
      <div className="leitor-legal">
        <section ref={janela} aria-label="Texto do documento" tabIndex={0} onKeyDown={aoTeclar} className="leitor-legal-janela">
          <div ref={texto} className="leitor-legal-texto" style={total > 1 ? { transform: `translateX(-${pagina * passo}px)` } : undefined}>
            <TextoLegal conteudo={conteudo} />
          </div>
        </section>
      </div>
      {total > 1 && (
        <nav aria-label="Páginas do documento" className="flex items-center justify-between gap-3 border-t border-line pt-3 baixa:pt-2 print:hidden">
          <button type="button" disabled={pagina === 0} onClick={() => ir(pagina - 1)} className={`${botao} border-line hover:border-accent`}>
            <Icone nome="seta" className="h-5 w-5 rotate-180" />Anterior
          </button>
          {seletor}
          <p aria-live="polite" className="whitespace-nowrap tabular-nums">Página {pagina + 1} de {total}</p>
          <button type="button" disabled={pagina === total - 1} onClick={() => ir(pagina + 1)} className={`${botao} border-accent bg-accent text-on-accent`}>
            Próxima<Icone nome="seta" className="h-5 w-5" />
          </button>
        </nav>
      )}
    </div>
  )
}
