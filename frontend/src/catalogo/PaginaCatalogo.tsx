import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink } from 'react-router'
import {
  descartar, favoritar, type FiltrosDoCatalogo, type ItemDoCatalogo, limparHistorico, type ListaDoCatalogo, type Marcada,
  minhasMarcacoes, navegarNoCatalogo, type ResultadoDoCatalogo, SEM_FILTROS, consultaDosFiltros, type TipoDeMarcacao,
} from '../api/catalogo'
import { capaNoCatalogo } from '../api/inicio'
import { opcoesDaLista } from '../api/organizacoes'
import { NOMES_DA_MATURIDADE } from '../api/perfilDeInvestimento'
import { FORMATO_DATA_HORA } from '../admin/datas'
import { AlertaErro } from '../ui/Campo'
import { CLASSE_BOTAO_PRIMARIO, CLASSE_LINK } from '../ui/estilos'
import { Icone } from '../ui/Icones'
import { CapaPadrao } from '../ui/Ilustracoes'
import { ImagemProtegida } from '../ui/ImagemProtegida'
import { CartaoEditorial, LogotipoDaStartup } from './CartaoEditorial'
import { Folheador } from './Folheador'

type Opcao = { codigo: string; rotulo: string }
const CHAVE_POSICAO = 'orbit_catalogo_posicao'
const CHAVE_VISAO = 'orbit_catalogo_visao'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 11:03
 * Cartão Jira: KAN-37
 * Título: Posição lembrada
 * Objetivo: Ler e guardar a última página visitada de cada lista com os mesmos filtros.
 * Decisões: No navegador (localStorage), por lista e filtros; é só conforto de navegação, sem dado sensível.
 */
function posicaoSalva(chave: string): number {
  try {
    const mapa = JSON.parse(localStorage.getItem(CHAVE_POSICAO) ?? '{}') as Record<string, number>
    return mapa[chave] ?? 0
  } catch {
    return 0
  }
}

function salvarPosicao(chave: string, indice: number) {
  try {
    const mapa = JSON.parse(localStorage.getItem(CHAVE_POSICAO) ?? '{}') as Record<string, number>
    localStorage.setItem(CHAVE_POSICAO, JSON.stringify({ ...mapa, [chave]: indice }))
  } catch {
    localStorage.setItem(CHAVE_POSICAO, JSON.stringify({ [chave]: indice }))
  }
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 02/12/2026
 * Hora: 00:32
 * Cartão Jira: KAN-38, KAN-169
 * Título: Item de filtro
 * Objetivo: Mostrar um filtro como uma linha que expande e recolhe, com o nome, quantos valores estão marcados e uma
 *           seta, no estilo dos sites de classificados.
 * Decisões: Começa recolhido. O corpo só existe na tela quando aberto. A seta gira para indicar o estado.
 */
function ItemDeFiltro({ titulo, marcados = 0, children }: { titulo: string; marcados?: number; children: React.ReactNode }) {
  const [aberto, setAberto] = useState(false)
  const id = `filtro-${titulo.replace(/\W+/g, '-').toLowerCase()}`
  return (
    <div className="border-b border-line last:border-b-0">
      <button type="button" aria-expanded={aberto} aria-controls={id} onClick={() => setAberto(!aberto)}
        className="flex w-full items-center gap-2 py-3.5 text-left font-semibold hover:text-primary">
        <span className="flex-1">{titulo}</span>
        {marcados > 0 && <span className="rounded-full bg-primary px-2 text-xs font-bold text-on-primary">{marcados}</span>}
        <Icone nome="baixo" className={`h-5 w-5 transition-transform ${aberto ? 'rotate-180' : ''}`} />
      </button>
      {aberto && <div id={id} className="pb-4">{children}</div>}
    </div>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 02/12/2026
 * Hora: 00:32
 * Cartão Jira: KAN-38, KAN-169
 * Título: Escolha múltipla
 * Objetivo: Listar os valores de um filtro com caixas de seleção.
 * Decisões: Caixa à esquerda e o nome ao lado, como no modelo do PO. Listas longas (estados) rolam por dentro.
 */
function Multipla({ rotulo, opcoes, valor, aoMudar }: { rotulo: string; opcoes: Opcao[]; valor: string[]; aoMudar: (v: string[]) => void }) {
  return (
    <fieldset className="flex max-h-64 flex-col gap-0.5 overflow-y-auto pr-1">
      <legend className="sr-only">{rotulo}</legend>
      {opcoes.map((o) => (
        <label key={o.codigo} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-surface-2">
          <input type="checkbox" className="h-4 w-4 shrink-0 accent-primary" checked={valor.includes(o.codigo)}
            onChange={(e) => aoMudar(e.target.checked ? [...valor, o.codigo] : valor.filter((v) => v !== o.codigo))} />
          {o.rotulo}
        </label>
      ))}
    </fieldset>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 02/12/2026
 * Hora: 00:32
 * Cartão Jira: KAN-38, KAN-169
 * Título: Grupo de filtros
 * Objetivo: Reunir filtros afins num cartão com título.
 * Decisões: Cartão arredondado com borda, como no modelo do PO.
 */
function GrupoDeFiltros({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section aria-label={titulo} className="rounded-2xl border border-line bg-surface px-4 pt-4">
      <h3 className="text-lg font-bold">{titulo}</h3>
      <div className="flex flex-col">{children}</div>
    </section>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 02/12/2026
 * Hora: 00:32
 * Cartão Jira: KAN-38, KAN-169
 * Título: Quantos filtros
 * Objetivo: Contar os filtros aplicados, para o selo da coluna.
 * Decisões: Cada valor marcado conta um; rodada aberta e faixa de captação contam um cada.
 */
function quantosFiltros(f: FiltrosDoCatalogo): number {
  return f.segmento.length + f.maturidade.length + f.localizacao.length + f.estagio.length + f.instrumento.length
    + (f.comRodada ? 1 : 0) + (f.captacaoMinima || f.captacaoMaxima ? 1 : 0)
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 02/12/2026
 * Hora: 00:32
 * Cartão Jira: KAN-38, KAN-169
 * Título: Coluna de filtros do catálogo
 * Objetivo: Filtrar por segmento, maturidade, localização e rodada aberta e, para investidor verificado, estágio,
 *           instrumento e faixa de captação, numa coluna vertical à direita que expande e recolhe.
 * Decisões: Modelo do PO (classificados de veículos): grupos em cartões ("O negócio" e "A rodada"), cada filtro
 *           expande com caixas de seleção. Marcar ou desmarcar já filtra; a faixa de captação vale ao clicar em
 *           "Aplicar faixa" (ou Enter). A coluna sempre começa recolhida, mostrando só o botão de expandir, a palavra
 *           "Filtros" e quantos estão aplicados. No celular, abre como gaveta sobre o conteúdo.
 */
function ColunaDeFiltros({ verificado, aplicados, aoAplicar }: {
  verificado: boolean
  aplicados: FiltrosDoCatalogo
  aoAplicar: (f: FiltrosDoCatalogo) => void
}) {
  const [aberta, setAberta] = useState(false)
  const [faixa, setFaixa] = useState({ min: aplicados.captacaoMinima, max: aplicados.captacaoMaxima })
  const [opcoes, setOpcoes] = useState<Record<string, Opcao[]>>({})
  useEffect(() => {
    let ativo = true
    for (const lista of ['SEGMENTO', 'LOCALIZACAO', 'ESTAGIO_RODADA', 'INSTRUMENTO']) {
      opcoesDaLista(lista).then((o) => { if (ativo) setOpcoes((atual) => ({ ...atual, [lista]: o })) }).catch(() => undefined)
    }
    return () => { ativo = false }
  }, [])
  const maturidades = Object.entries(NOMES_DA_MATURIDADE).map(([codigo, rotulo]) => ({ codigo, rotulo }))
  const f = aplicados
  const mudar = (parte: Partial<FiltrosDoCatalogo>) => aoAplicar({ ...f, ...parte })
  const total = quantosFiltros(f)
  const selo = total > 0 && <span aria-label={`${total} filtros aplicados`} className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-on-accent">{total}</span>
  const botao = 'flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-surface-2'
  const campo = 'w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-sm'
  const multipla = (rotulo: string, chave: 'segmento' | 'maturidade' | 'localizacao' | 'estagio' | 'instrumento', lista: Opcao[]) => (
    <ItemDeFiltro titulo={rotulo} marcados={f[chave].length}>
      <Multipla rotulo={rotulo} opcoes={lista} valor={f[chave]} aoMudar={(v) => mudar({ [chave]: v })} />
    </ItemDeFiltro>
  )

  if (!aberta) {
    return (
      <aside aria-label="Filtros" className="fixed bottom-4 right-4 z-20 lg:sticky lg:top-20 lg:bottom-auto lg:right-auto lg:self-start">
        <div className="flex items-center gap-2 rounded-full border border-line bg-surface p-1 shadow-lg lg:w-14 lg:flex-col lg:gap-3 lg:rounded-2xl lg:py-3 lg:shadow-none">
          <button type="button" aria-label="Expandir filtros" aria-expanded="false" title="Expandir filtros" onClick={() => setAberta(true)} className={botao}>
            <Icone nome="painelExpandir" />
          </button>
          <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => setAberta(true)}
            className="flex items-center gap-2 pr-3 text-sm font-semibold lg:pr-0 lg:[writing-mode:vertical-rl]">
            Filtros
          </button>
          {selo}
        </div>
      </aside>
    )
  }

  return (
    <>
      <button type="button" aria-label="Fechar filtros" onClick={() => setAberta(false)} className="fixed inset-0 z-30 bg-ink/60 lg:hidden" />
      <aside aria-label="Filtros" className="fixed inset-y-0 right-0 z-40 flex w-[min(22rem,100vw)] flex-col bg-bg lg:sticky lg:inset-auto lg:top-20 lg:z-auto lg:h-[calc(100svh-6rem)] lg:w-80 lg:shrink-0 lg:self-start">
        <header className="flex items-center gap-2 px-4 py-2 lg:px-1">
          <h2 className="text-xl font-bold">Filtros</h2>
          {selo}
          {total > 0 && <button type="button" onClick={() => { setFaixa({ min: '', max: '' }); aoAplicar(SEM_FILTROS) }} className={`${CLASSE_LINK} ml-auto text-sm`}>Limpar tudo</button>}
          <button type="button" aria-label="Recolher filtros" aria-expanded="true" title="Recolher filtros" onClick={() => setAberta(false)} className={`${botao} ${total > 0 ? '' : 'ml-auto'}`}>
            <Icone nome="painelRecolher" />
          </button>
        </header>
        <div role="form" aria-label="Filtros" className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4 [scrollbar-width:thin] lg:px-0">
          <GrupoDeFiltros titulo="O negócio">
            {multipla('Segmento', 'segmento', opcoes.SEGMENTO ?? [])}
            {multipla('Maturidade', 'maturidade', maturidades)}
            {multipla('Localização', 'localizacao', opcoes.LOCALIZACAO ?? [])}
          </GrupoDeFiltros>
          <GrupoDeFiltros titulo="A rodada">
            <ItemDeFiltro titulo="Rodada aberta" marcados={f.comRodada ? 1 : 0}>
              <fieldset className="flex flex-col gap-0.5">
                <legend className="sr-only">Rodada aberta</legend>
                {([['', 'Tanto faz'], ['true', 'Com rodada aberta'], ['false', 'Sem rodada aberta']] as const).map(([valor, nome]) => (
                  <label key={valor} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-surface-2">
                    <input type="radio" name="comRodada" className="h-4 w-4 accent-primary" checked={f.comRodada === valor}
                      onChange={() => mudar({ comRodada: valor })} />
                    {nome}
                  </label>
                ))}
              </fieldset>
            </ItemDeFiltro>
            {verificado ? (
              <>
                {multipla('Estágio da rodada', 'estagio', opcoes.ESTAGIO_RODADA ?? [])}
                {multipla('Instrumento', 'instrumento', opcoes.INSTRUMENTO ?? [])}
                <ItemDeFiltro titulo="Faixa de captação" marcados={f.captacaoMinima || f.captacaoMaxima ? 1 : 0}>
                  <form aria-label="Faixa de captação" className="flex flex-col gap-2 px-2"
                    onSubmit={(e) => { e.preventDefault(); mudar({ captacaoMinima: faixa.min, captacaoMaxima: faixa.max }) }}>
                    <div className="grid grid-cols-2 gap-2">
                      <input type="number" min={0} aria-label="Captação mínima" placeholder="Mínimo (R$)" value={faixa.min}
                        onChange={(e) => setFaixa({ ...faixa, min: e.target.value })} className={campo} />
                      <input type="number" min={0} aria-label="Captação máxima" placeholder="Máximo (R$)" value={faixa.max}
                        onChange={(e) => setFaixa({ ...faixa, max: e.target.value })} className={campo} />
                    </div>
                    <button type="submit" className={CLASSE_BOTAO_PRIMARIO}>Aplicar faixa</button>
                  </form>
                </ItemDeFiltro>
              </>
            ) : <p className="border-t border-line py-3 text-xs text-muted">Estágio, instrumento e faixa de captação aparecem para investidores verificados.</p>}
          </GrupoDeFiltros>
        </div>
      </aside>
    </>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 11:03
 * Cartão Jira: KAN-35, KAN-39, KAN-41, KAN-44
 * Título: Página de uma startup no catálogo
 * Objetivo: Mostrar, numa página do folheador, a startup com capa, logotipo, chamada, os critérios da tese que combinaram e as ações de abrir,
 *           favoritar e descartar.
 * Decisões: Só os critérios atendidos, nunca percentual. Ocupa a tela inteira no celular (classe do folheador).
 */
function PaginaDeStartup({ item, aoMudar }: { item: ItemDoCatalogo; aoMudar: () => void }) {
  const s = item.startup
  return (
    <article className="revista">
      <header className="relative flex min-h-56 flex-col justify-end gap-3 overflow-hidden bg-ink p-6 text-white sm:p-8">
        <div className="absolute inset-0">
          <ImagemProtegida chave={s.temCapa ? `capa-${s.id}` : null} carregar={() => capaNoCatalogo(s.id)} alt={`Capa da ${s.nome}`}
            reserva={<CapaPadrao segmento={s.segmento} nome={s.nome} />} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />
        <div className="relative flex flex-col gap-3">
          <LogotipoDaStartup id={s.id} nome={s.nome} temLogotipo={s.temLogotipo} className="h-14 w-14" />
          <h3 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">{s.nome}</h3>
          {s.chamada && <p className="text-lg">{s.chamada}</p>}
        </div>
      </header>
      <div className="flex flex-col gap-6 p-6 sm:p-10 md:justify-center-safe md:overflow-y-auto">
      <span className="text-xs uppercase tracking-widest text-muted">{s.segmento}</span>
      <p className="flex flex-wrap gap-2 text-xs">
        {s.estagio && <span className="rounded-full bg-surface-2 px-3 py-1">{s.estagio}</span>}
        {s.localizacao && <span className="rounded-full bg-surface-2 px-3 py-1">{s.localizacao}</span>}
        <span className="rounded-full bg-surface-2 px-3 py-1">{item.rodadaAberta ? 'Rodada aberta' : 'Sem rodada aberta'}</span>
      </p>
      {item.criterios.length > 0 && (
        <section aria-label="Critérios da sua tese que combinaram" className="flex flex-col gap-1 text-sm">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">Critérios da sua tese que combinaram</h4>
          <ul className="flex flex-col gap-1">
            {item.criterios.map((c) => <li key={c} className="flex gap-2"><span aria-hidden="true" className="text-ok">✓</span>{c}</li>)}
          </ul>
        </section>
      )}
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Link to={`/catalogo/startups/${s.id}`} className={CLASSE_BOTAO_PRIMARIO}>Ver apresentação</Link>
        <button type="button" aria-pressed={item.favorito} className={CLASSE_LINK}
          onClick={() => void favoritar(s.id, !item.favorito).then(aoMudar)}>
          {item.favorito ? '★ Nos favoritos' : '☆ Salvar nos favoritos'}
        </button>
        <button type="button" className={CLASSE_LINK} onClick={() => void descartar(s.id, true).then(aoMudar)}>Descartar</button>
      </div>
      <p className="text-xs text-muted">O Orbit Hub conecta as partes e não faz recomendação de investimento nem intermedeia ofertas.</p>
      </div>
    </article>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 02/12/2026
 * Hora: 00:32
 * Cartão Jira: KAN-35, KAN-37, KAN-38, KAN-39, KAN-40, KAN-169
 * Título: Catálogo
 * Objetivo: Folhear a seleção personalizada ou as novas oportunidades, com filtros, posição e progresso, e chegar às
 *           edições e às listas pessoais.
 * Decisões: Abre em grade e lembra a última visão escolhida neste navegador. Na visão página a página, uma startup
 *           por página do folheador (mouse, teclado e toque já vêm dele). A posição volta à última visitada
 *           de cada lista e filtros. Sem resultado, orienta a ajustar os filtros.
 *           Filtros numa coluna à direita, que sempre abre recolhida.
 */
export function PaginaCatalogo() {
  const [lista, setLista] = useState<ListaDoCatalogo>('PERSONALIZADA')
  const [filtros, setFiltros] = useState<FiltrosDoCatalogo>(SEM_FILTROS)
  const [resultado, setResultado] = useState<ResultadoDoCatalogo | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [versao, setVersao] = useState(0)
  const [grade, setGrade] = useState(() => localStorage.getItem(CHAVE_VISAO) !== 'PAGINAS')
  const escolherVisao = (emGrade: boolean) => {
    localStorage.setItem(CHAVE_VISAO, emGrade ? 'GRADE' : 'PAGINAS')
    setGrade(emGrade)
  }
  const chave = useMemo(() => consultaDosFiltros(lista, filtros), [lista, filtros])

  useEffect(() => {
    let ativo = true
    navegarNoCatalogo(lista, filtros).then((r) => { if (ativo) { setResultado(r); setErro(null) } })
      .catch((e: unknown) => { if (ativo) setErro(e instanceof Error ? e.message : 'Não foi possível carregar.') })
    return () => { ativo = false }
  }, [lista, filtros, versao])

  const paginas = (resultado?.itens ?? []).map((i) => ({ ...i, id: i.startup.id, titulo: i.startup.nome }))
  return (
    <div className="flex items-start gap-6">
    <section className="flex min-w-0 flex-1 flex-col gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-3xl font-bold tracking-tight">Explorar</h1>
          <nav aria-label="Listas do catálogo" className="flex flex-wrap gap-2 text-sm">
            {([['PERSONALIZADA', 'Seleção personalizada'], ['NOVAS', 'Novas oportunidades']] as const).map(([valor, nome]) => (
              <button key={valor} type="button" aria-pressed={lista === valor} onClick={() => setLista(valor)}
                className={lista === valor ? 'rounded-full bg-primary px-4 py-1.5 font-medium text-on-primary' : 'rounded-full bg-surface-2 px-4 py-1.5 font-medium hover:bg-line'}>
                {nome}
              </button>
            ))}
            <Link to="/catalogo/edicoes" className="rounded-full bg-surface-2 px-4 py-1.5 font-medium hover:bg-line">Edições temáticas</Link>
          </nav>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <div role="group" aria-label="Visualização" className="flex rounded-full bg-surface-2 p-1">
            <button type="button" aria-pressed={!grade} onClick={() => escolherVisao(false)} className={`rounded-full px-3 py-1 ${!grade ? 'bg-primary text-on-primary' : ''}`}>Página a página</button>
            <button type="button" aria-pressed={grade} onClick={() => escolherVisao(true)} className={`rounded-full px-3 py-1 ${grade ? 'bg-primary text-on-primary' : ''}`}>Grade</button>
          </div>
          <Link to="/catalogo/minhas" className={CLASSE_LINK}>Favoritos, histórico e descartadas</Link>
        </div>
      </header>
      {resultado && lista === 'PERSONALIZADA' && !resultado.comPerfil && (
        <p className="rounded-md bg-warn-soft px-3 py-2 text-sm text-warn">
          Sem tese de investimento, mostramos as mais recentes. <Link to="/investidor/onboarding" className={CLASSE_LINK}>Definir a tese</Link>
        </p>
      )}
      {erro && <AlertaErro>{erro}</AlertaErro>}
      {resultado && paginas.length === 0 && (
        <p className="rounded-lg border border-line bg-surface p-5 text-muted">Nenhuma startup encontrada. Ajuste ou limpe os filtros.</p>
      )}
      {grade && paginas.length > 0 && (
        <div role="list" aria-label="Grade de startups" className="grid grid-cols-[repeat(auto-fill,minmax(min(17rem,100%),1fr))] gap-x-4 gap-y-8">
          {resultado?.itens.map((i) => <div role="listitem" key={i.startup.id}><CartaoEditorial item={i} aoFavoritar={() => setVersao((v) => v + 1)} /></div>)}
        </div>
      )}
      {!grade && paginas.length > 0 && (
        <Folheador key={`${chave}-${paginas.length}`} paginas={paginas} rotulo="Startups do catálogo" comProgresso
          inicial={posicaoSalva(chave)} aoMudar={(i) => salvarPosicao(chave, i)}
          renderizar={(p) => <PaginaDeStartup item={p} aoMudar={() => setVersao((v) => v + 1)} />} />
      )}
    </section>
    <ColunaDeFiltros verificado={resultado?.verificado ?? false} aplicados={filtros} aoAplicar={setFiltros} />
    </div>
  )
}

const NOMES_DAS_MINHAS: Record<TipoDeMarcacao, string> = { FAVORITOS: 'Favoritos', HISTORICO: 'Visualizadas', DESCARTADAS: 'Descartadas' }

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 11:03
 * Cartão Jira: KAN-42, KAN-43, KAN-44
 * Título: Minhas listas do catálogo
 * Objetivo: Listar favoritos (com data em que foram salvos), visualizadas (com limpar) e descartadas (com desfazer).
 * Decisões: Startup que saiu do catálogo aparece como indisponível, sem link. Tudo é privado da pessoa.
 */
export function PaginaMinhasDoCatalogo() {
  const [tipo, setTipo] = useState<TipoDeMarcacao>('FAVORITOS')
  const [itens, setItens] = useState<Marcada[] | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [versao, setVersao] = useState(0)

  useEffect(() => {
    let ativo = true
    minhasMarcacoes(tipo).then((m) => { if (ativo) setItens(m) })
      .catch((e: unknown) => { if (ativo) setErro(e instanceof Error ? e.message : 'Não foi possível carregar.') })
    return () => { ativo = false }
  }, [tipo, versao])

  const recarregar = () => setVersao((v) => v + 1)
  return (
    <section className="flex flex-col gap-4">
      <Link to="/catalogo" className={`${CLASSE_LINK} text-sm`}>← Catálogo</Link>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Minhas listas</h1>
      <nav aria-label="Minhas listas" className="flex flex-wrap gap-2 text-sm">
        {(Object.keys(NOMES_DAS_MINHAS) as TipoDeMarcacao[]).map((t) => (
          <button key={t} type="button" aria-pressed={tipo === t} onClick={() => setTipo(t)}
            className={tipo === t ? 'rounded-md bg-primary px-3 py-1 font-semibold text-on-primary' : 'rounded-md border border-line px-3 py-1'}>
            {NOMES_DAS_MINHAS[t]}
          </button>
        ))}
      </nav>
      <p className="text-xs text-muted">Só você vê estas listas. Favoritar ou descartar não avisa o empreendedor.</p>
      {erro && <AlertaErro>{erro}</AlertaErro>}
      {tipo === 'HISTORICO' && itens && itens.length > 0 && (
        <button type="button" className={`${CLASSE_LINK} self-start text-sm`} onClick={() => void limparHistorico().then(recarregar)}>Limpar histórico</button>
      )}
      {itens && itens.length === 0 && <p className="rounded-lg border border-line bg-surface p-5 text-muted">Nada por aqui ainda.</p>}
      {itens && itens.length > 0 && (
        <ul aria-label={NOMES_DAS_MINHAS[tipo]} className="flex flex-col gap-2">
          {itens.map((m) => (
            <li key={m.startup.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface p-4 text-sm">
              <span>
                {m.disponivel ? <Link to={`/catalogo/startups/${m.startup.id}`} className={CLASSE_LINK}>{m.startup.nome}</Link>
                  : <span className="font-semibold">{m.startup.nome} <span className="text-xs text-warn">(indisponível)</span></span>}
                <span className="block text-xs text-muted">
                  {[m.startup.segmento, m.startup.estagio].filter(Boolean).join(' · ')} · {tipo === 'FAVORITOS' ? 'salva' : tipo === 'HISTORICO' ? 'vista' : 'descartada'} em {FORMATO_DATA_HORA.format(new Date(m.em))}
                </span>
              </span>
              {tipo === 'FAVORITOS' && <button type="button" className={CLASSE_LINK} onClick={() => void favoritar(m.startup.id, false).then(recarregar)}>Remover</button>}
              {tipo === 'DESCARTADAS' && <button type="button" className={CLASSE_LINK} onClick={() => void descartar(m.startup.id, false).then(recarregar)}>Desfazer</button>}
            </li>
          ))}
        </ul>
      )}
      <NavLink to="/catalogo/edicoes" className={`${CLASSE_LINK} text-sm`}>Edições temáticas</NavLink>
    </section>
  )
}
