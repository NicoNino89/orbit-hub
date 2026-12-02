import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import {
  type EdicaoNoCatalogo, edicoesVigentes, type ItemDoCatalogo, type ListaDoCatalogo, navegarNoCatalogo, SEM_FILTROS,
} from '../api/catalogo'
import { requisitar } from '../api/cliente'
import { bannersVigentes, capaNoCatalogo, imagemDoBanner, type Banner } from '../api/inicio'
import { opcoesDaLista } from '../api/organizacoes'
import { lerPerfil, salvarPerfil, type SituacaoDoPerfil } from '../api/perfilDeInvestimento'
import { BotaoDeFavorito, CartaoEditorial } from '../catalogo/CartaoEditorial'
import { useSessao } from '../sessao/contexto'
import { Icone, type NomeDoIcone } from '../ui/Icones'
import { Alvo, CapaPadrao, FundoDoBanner, Grafico, Trofeu } from '../ui/Ilustracoes'
import { FaixaRolavel } from '../ui/FaixaRolavel'
import { ImagemProtegida } from '../ui/ImagemProtegida'

/** Item do destaque: um banner da equipe ou um editorial, que traz a própria forma de baixar a imagem (KAN-171). */
type Destaque = Banner & { carregar?: () => Promise<Blob> }

const CARTAO = 'rounded-2xl border border-line bg-surface p-5 shadow-sm'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 22:40
 * Cartão Jira: KAN-170, KAN-41, KAN-62
 * Título: Cartão de oportunidade
 * Objetivo: Mostrar a startup com capa, nome, chamada, localização e o favorito, como no mockup.
 * Decisões: Sem capa, ilustração do segmento. Nunca mostra valuation nem a situação da curadoria (KAN-28).
 */
export function CartaoDeOportunidade({ item, aoFavoritar }: { item: ItemDoCatalogo; aoFavoritar?: (favorito: boolean) => void }) {
  const s = item.startup
  return (
    <article aria-label={s.nome} className="relative flex h-72 w-60 shrink-0 snap-start flex-col justify-end overflow-hidden rounded-2xl bg-ink text-white shadow-md 2xl:w-[calc((100%-3rem)/4)]">
      <div className="absolute inset-0">
        <ImagemProtegida chave={s.temCapa ? `capa-${s.id}` : null} carregar={() => capaNoCatalogo(s.id)} alt={`Capa da ${s.nome}`}
          reserva={<CapaPadrao segmento={s.segmento} nome={s.nome} />} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
      {item.rodadaAberta && <span className="absolute left-3 top-3 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-on-accent">Rodada aberta</span>}
      <BotaoDeFavorito item={item} aoFavoritar={aoFavoritar} />
      <Link to={`/catalogo/startups/${s.id}`} className="relative flex flex-col gap-1 p-4">
        <span className="text-lg font-bold leading-tight">{s.nome}</span>
        <span className="line-clamp-2 text-sm text-white/85">{s.chamada ?? s.segmento}</span>
        <span className="mt-1 flex gap-3 text-xs text-white/80">
          <span>{s.segmento}</span>{s.localizacao && <span className="flex items-center gap-1"><Icone nome="local" className="h-3.5 w-3.5" />{s.localizacao}</span>}
        </span>
      </Link>
    </article>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 22:40
 * Cartão Jira: KAN-165, KAN-183
 * Título: Carrossel
 * Objetivo: Rolar cartões na horizontal com setas, toque ou teclado.
 * Decisões: Sem rolagem automática.
 */
export function Carrossel({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  const trilho = useRef<HTMLDivElement>(null)
  const rolar = (lado: number) => trilho.current?.scrollBy?.({ left: lado * 260, behavior: 'smooth' })
  return (
    <div className="relative">
      <div ref={trilho} role="region" aria-label={rotulo} tabIndex={0} className="flex snap-x gap-4 overflow-x-auto pb-2 [scrollbar-width:none]">{children}</div>
      <button type="button" aria-label="Anteriores" onClick={() => rolar(-1)} className="absolute -left-3 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 rounded-full border border-line bg-surface text-2xl leading-none shadow-lg md:block">‹</button>
      <button type="button" aria-label="Próximos" onClick={() => rolar(1)} className="absolute -right-3 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 rounded-full border border-line bg-surface text-2xl leading-none shadow-lg md:block">›</button>
    </div>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 02/12/2026
 * Hora: 00:32
 * Cartão Jira: KAN-171
 * Título: Banner rotativo
 * Objetivo: Mostrar os banners institucionais, as edições e os editoriais, com troca automática, pausa, indicadores
 *           e setas para voltar e avançar.
 * Decisões: Respeita "reduzir movimento"; título com a parte de destaque em âmbar. As setas dão a volta (do último
 *           para o primeiro) e ficam nas bordas, sobre o esmaecido, sem cobrir o texto.
 */
export function BannerRotativo({ banners }: { banners: Destaque[] }) {
  const [i, setI] = useState(0)
  const [pausado, setPausado] = useState(false)
  useEffect(() => {
    const reduzir = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (banners.length < 2 || pausado || reduzir) return
    const t = setInterval(() => setI((x) => (x + 1) % banners.length), 7000)
    return () => clearInterval(t)
  }, [banners.length, pausado])
  const b = banners[i] ?? banners[0]
  if (!b) return null
  const ir = (passo: number) => setI((x) => (x + passo + banners.length) % banners.length)
  const seta = 'absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-ink/50 text-3xl leading-none text-white backdrop-blur hover:bg-ink/80'
  return (
    <section aria-label="Destaques da plataforma" aria-roledescription="carrossel" onMouseEnter={() => setPausado(true)} onMouseLeave={() => setPausado(false)}
      className="relative overflow-hidden rounded-2xl bg-ink text-white">
      <div className="absolute inset-0">
        <ImagemProtegida chave={b.temImagem ? `banner-${b.id}` : null} carregar={b.carregar ?? (() => imagemDoBanner(b.id))} alt={b.textoAlt ?? ''}
          reserva={<FundoDoBanner />} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-transparent" />
      <div className="relative flex min-h-64 flex-col justify-center gap-3 p-6 pb-10 sm:px-16 sm:py-9">
        <h2 className="max-w-xl text-3xl font-bold leading-tight md:text-4xl">{b.titulo}{b.destaque && <> <span className="text-accent">{b.destaque}</span></>}</h2>
        {b.texto && <p className="max-w-xl text-lg text-white/90">{b.texto}</p>}
        {b.botao && b.link && <Link to={b.link} className="self-start rounded-lg bg-accent px-5 py-2 font-semibold text-on-accent">{b.botao} →</Link>}
      </div>
      {banners.length > 1 && (
        <>
          <button type="button" aria-label="Destaque anterior" onClick={() => ir(-1)} className={`${seta} left-3`}>‹</button>
          <button type="button" aria-label="Próximo destaque" onClick={() => ir(1)} className={`${seta} right-3`}>›</button>
        </>
      )}
      {banners.length > 1 && (
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
          {banners.map((x, n) => <button key={x.id} type="button" aria-label={`Destaque ${n + 1}`} aria-current={n === i}
            onClick={() => setI(n)} className={`h-2.5 w-2.5 rounded-full border border-white ${n === i ? 'bg-white' : ''}`} />)}
        </div>
      )}
    </section>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 22:40
 * Cartão Jira: KAN-172, KAN-39
 * Título: Painel do perfil de investidor
 * Objetivo: Mostrar o tipo, o perfil de risco e os interesses (segmentos da tese) como etiquetas removíveis, com
 *           "+ Adicionar interesse"; sem tese, a chamada para defini-la.
 * Decisões: Mudar interesses grava o perfil inteiro (a mesma rota da tese); quem só observa a organização não edita.
 */
export function PainelDoPerfil({ aoMudar }: { aoMudar: () => void }) {
  const [s, setS] = useState<SituacaoDoPerfil | null>(null)
  const [segmentos, setSegmentos] = useState<{ codigo: string; rotulo: string }[]>([])
  const [riscos, setRiscos] = useState<{ codigo: string; rotulo: string }[]>([])
  const [tipos, setTipos] = useState<{ codigo: string; rotulo: string }[]>([])
  const [novo, setNovo] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  useEffect(() => {
    lerPerfil().then(setS).catch(() => setS({ daOrganizacao: false, podeEditar: false, tipoFixo: null, perfil: null, atualizadoPor: null, atualizadoEm: null }))
    opcoesDaLista('SEGMENTO').then(setSegmentos).catch(() => setSegmentos([]))
    opcoesDaLista('PERFIL_RISCO').then(setRiscos).catch(() => setRiscos([]))
    opcoesDaLista('TIPO_INVESTIDOR').then(setTipos).catch(() => setTipos([]))
  }, [])

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 25/11/2026
   * Hora: 22:40
   * Cartão Jira: KAN-172
   * Título: Gravar interesses
   * Objetivo: Salvar os segmentos novos e atualizar a seleção.
   * Decisões: Pelo menos um segmento (regra da tese).
   */
  async function gravar(lista: string[]) {
    if (!s?.perfil) return
    setErro(null)
    try {
      setS(await salvarPerfil({ ...s.perfil, segmentos: lista }))
      setNovo('')
      aoMudar()
    } catch (x) {
      setErro(x instanceof Error ? x.message : 'Não foi possível salvar.')
    }
  }

  if (!s) return null
  if (!s.perfil) {
    return (
      <section aria-label="Seu perfil, seu foco" className="flex flex-col gap-3 rounded-2xl border border-line bg-primary-soft p-5 shadow-sm">
        <div className="flex items-center gap-3"><Alvo /><h2 className="text-xl font-bold">Seu perfil, seu foco</h2></div>
        <p>Defina sua tese de investimento e receba indicações personalizadas de empresas e conteúdos.</p>
        <div className="flex items-end justify-between gap-2">
          <Link to="/investidor/onboarding" className="rounded-lg bg-primary px-4 py-2 font-semibold text-on-primary">Definir tese →</Link>
          <Grafico className="h-16 w-16" />
        </div>
      </section>
    )
  }
  const p = s.perfil
  const nome = (lista: { codigo: string; rotulo: string }[], c: string | null) => lista.find((x) => x.codigo === c)?.rotulo ?? c
  return (
    <section aria-label="Seu perfil de investidor" className={`${CARTAO} flex flex-col gap-3`}>
      <div>
        <h2 className="font-semibold">Seu perfil de investidor</h2>
        <p className="text-sm text-muted">{nome(tipos, p.tipo)}{p.complementares.perfilRisco ? ` · Perfil: ${nome(riscos, p.complementares.perfilRisco)}` : ''}</p>
      </div>
      <Link to="/investidor/perfil" className="rounded-lg border border-line py-2 text-center font-medium">Editar perfil</Link>
      <h3 className="font-semibold">Seus interesses</h3>
      <ul className="flex flex-wrap gap-2">
        {p.segmentos.map((c) => (
          <li key={c} className="flex items-center gap-1 rounded-full border border-line bg-surface-2 px-3 py-1 text-sm">
            {nome(segmentos, c)}
            {s.podeEditar && p.segmentos.length > 1 && (
              <button type="button" aria-label={`Remover ${nome(segmentos, c)}`} onClick={() => void gravar(p.segmentos.filter((x) => x !== c))}>×</button>
            )}
          </li>
        ))}
      </ul>
      {s.podeEditar && (
        <form aria-label="Adicionar interesse" onSubmit={(e) => { e.preventDefault(); if (novo) void gravar([...p.segmentos, novo]) }} className="flex gap-2">
          <select aria-label="Novo interesse" value={novo} onChange={(e) => setNovo(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-2 py-1 text-sm">
            <option value="">+ Adicionar interesse</option>
            {segmentos.filter((x) => !p.segmentos.includes(x.codigo)).map((x) => <option key={x.codigo} value={x.codigo}>{x.rotulo}</option>)}
          </select>
          <button type="submit" className="rounded-lg bg-primary px-3 text-sm font-semibold text-on-primary">Adicionar</button>
        </form>
      )}
      {erro && <p role="alert" className="text-sm text-crit">{erro}</p>}
    </section>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 22:40
 * Cartão Jira: KAN-171
 * Título: Chamada lateral
 * Objetivo: Mostrar uma chamada institucional (como "Conquiste seu espaço – Participe!").
 * Decisões: Cartão escuro com troféu.
 */
function ChamadaLateral({ b }: { b: Banner }) {
  return (
    <section aria-label={b.titulo} className="flex items-center gap-4 rounded-2xl bg-ink p-5 text-white">
      <Trofeu className="h-14 w-14 shrink-0" />
      <div className="flex flex-col gap-2">
        <p className="font-semibold">{b.titulo}{b.texto ? ` ${b.texto}` : ''}</p>
        {b.botao && b.link && <Link to={b.link} className="self-start rounded-lg bg-accent px-3 py-1 text-sm font-semibold text-on-accent">{b.botao}</Link>}
      </div>
    </section>
  )
}

const ABAS: { lista: ListaDoCatalogo; rotulo: string }[] = [{ lista: 'PERSONALIZADA', rotulo: 'Para você' }, { lista: 'NOVAS', rotulo: 'Empresas' }]
const QUANTOS_EM_DESTAQUE = 8
const QUANTOS_NO_TOPO = 3

const PASSOS: { icone: NomeDoIcone; titulo: string; texto: string }[] = [
  { icone: 'livro', titulo: 'Leia o editorial', texto: 'Folheie a apresentação pública da empresa.' },
  { icone: 'rede', titulo: 'Manifeste interesse', texto: 'A conversa começa quando a startup aceita.' },
  { icone: 'cadeado', titulo: 'Acesse os dados privados', texto: 'Com a liberação da startup e o termo de confidencialidade.' },
]

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-85, KAN-168
 * Título: Baixar a capa da edição
 * Objetivo: Buscar a imagem da edição temática.
 * Decisões: Arquivo protegido por login.
 */
function capaDaEdicao(id: string) {
  return requisitar<Blob>(`/api/v1/catalogo/edicoes/${id}/capa`, { comoArquivo: true })
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-171, KAN-85
 * Título: Destaques do topo
 * Objetivo: Juntar os banners da equipe, as edições no ar e os primeiros editoriais com capa.
 * Decisões: Os banners da equipe vêm primeiro. Os editoriais seguem a ordem da lista do investidor, sem patrocínio.
 */
function montarDestaques(banners: Banner[], edicoes: EdicaoNoCatalogo[], itens: ItemDoCatalogo[]): Destaque[] {
  const base = { tipo: 'BANNER', publico: 'TODOS', inicio: '', fim: null, ordem: 0, textoAlt: null, ativo: true } as const
  return [
    ...banners.filter((b) => b.tipo === 'BANNER'),
    ...edicoes.map((e): Destaque => ({ ...base, id: e.id, titulo: 'Edição temática:', destaque: e.titulo, texto: e.descricao, botao: 'Ler a edição',
      link: `/catalogo/edicoes/${e.id}`, temImagem: e.temCapa, carregar: () => capaDaEdicao(e.id) })),
    ...itens.filter((i) => i.startup.temCapa).slice(0, QUANTOS_NO_TOPO).map(({ startup: s }): Destaque => ({ ...base, id: s.id, titulo: s.nome,
      destaque: null, texto: s.chamada ?? s.segmento, botao: 'Ler o editorial', link: `/catalogo/startups/${s.id}`, temImagem: true,
      carregar: () => capaNoCatalogo(s.id) })),
  ]
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-85, KAN-168
 * Título: Prateleira de edições
 * Objetivo: Mostrar a capa de cada edição temática no ar, como numa banca de revistas.
 * Decisões: Sem edição no ar, a prateleira não aparece.
 */
function PrateleiraDeEdicoes({ edicoes }: { edicoes: EdicaoNoCatalogo[] }) {
  if (edicoes.length === 0) return null
  return (
    <section aria-labelledby="t-edicoes" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 id="t-edicoes" className="flex items-center gap-3 text-xl font-bold"><Icone nome="livro" />Edições temáticas</h2>
        <Link to="/catalogo/edicoes" className="font-semibold">Ver todas →</Link>
      </div>
      <Carrossel rotulo="Edições temáticas">
        {edicoes.map((e) => (
          <Link key={e.id} to={`/catalogo/edicoes/${e.id}`} className="relative flex h-52 w-72 shrink-0 snap-start flex-col justify-end overflow-hidden rounded-2xl bg-ink p-4 text-white">
            <span className="absolute inset-0">
              <ImagemProtegida chave={e.temCapa ? `edicao-${e.id}` : null} carregar={() => capaDaEdicao(e.id)} alt="" reserva={<FundoDoBanner />} />
            </span>
            <span className="absolute inset-0 bg-gradient-to-t from-black/90 to-black/10" />
            <span className="relative text-lg font-bold leading-tight">{e.titulo}</span>
            <span className="relative text-sm">{e.startups.length === 1 ? '1 empresa' : `${e.startups.length} empresas`}</span>
          </Link>
        ))}
      </Carrossel>
    </section>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-168
 * Título: Como funciona
 * Objetivo: Explicar, em três passos, o caminho do editorial até os dados privados.
 * Decisões: Usa o fluxo que já existe; as consultorias da referência são da fase 2.
 */
function ComoFunciona() {
  return (
    <section aria-label="Como funciona" className={`${CARTAO} flex flex-col gap-4`}>
      <h2 className="text-lg font-bold">Como funciona</h2>
      <ol className="flex flex-col gap-4">
        {PASSOS.map((p, n) => (
          <li key={p.titulo} className="flex items-start gap-3 text-sm">
            <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-on-primary">{n + 1}</span>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-2"><Icone nome={p.icone} className="h-5 w-5" /></span>
            <span><strong className="block">{p.titulo}</strong><span className="text-muted">{p.texto}</span></span>
          </li>
        ))}
      </ol>
    </section>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 02/12/2026
 * Hora: 00:32
 * Cartão Jira: KAN-168, KAN-85
 * Título: Página inicial do investidor
 * Objetivo: Reunir o destaque, as abas, os segmentos, as empresas em destaque, as edições, a grade de editoriais e o
 *           painel lateral.
 * Decisões: Grade no estilo das plataformas de vídeo. Os segmentos filtram o que já foi carregado. Favoritar muda só
 *           o cartão, sem recarregar. Abas de módulos futuros só entram quando existirem.
 *           Abas e segmentos numa faixa com setas nas pontas, porque os segmentos não cabem na largura.
 */
export function PaginaInicialDoInvestidor() {
  const { papelAtivo, estado } = useSessao()
  const nome = estado.status === 'autenticado' ? estado.usuario.nome.split(' ')[0] : ''
  const [banners, setBanners] = useState<Banner[]>([])
  const [edicoes, setEdicoes] = useState<EdicaoNoCatalogo[]>([])
  const [aba, setAba] = useState<ListaDoCatalogo>('PERSONALIZADA')
  const [segmento, setSegmento] = useState<string | null>(null)
  const [itens, setItens] = useState<ItemDoCatalogo[] | null>(null)
  const [versao, setVersao] = useState(0)
  useEffect(() => {
    bannersVigentes(papelAtivo).then(setBanners).catch(() => setBanners([]))
    edicoesVigentes().then(setEdicoes).catch(() => setEdicoes([]))
  }, [papelAtivo])
  useEffect(() => {
    let ativo = true
    setItens(null)
    setSegmento(null)
    navegarNoCatalogo(aba, SEM_FILTROS).then((r) => { if (ativo) setItens(r.itens) }).catch(() => { if (ativo) setItens([]) })
    return () => { ativo = false }
  }, [aba, versao])

  const todos = itens ?? []
  const segmentos = [...new Set(todos.map((i) => i.startup.segmento))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
  const emDestaque = segmento ? [] : todos.slice(0, QUANTOS_EM_DESTAQUE)
  const editoriais = segmento ? todos.filter((i) => i.startup.segmento === segmento) : todos.slice(QUANTOS_EM_DESTAQUE)
  const marcar = (id: string) => (favorito: boolean) =>
    setItens((atual) => atual?.map((i) => (i.startup.id === id ? { ...i, favorito } : i)) ?? null)
  const chip = (ativo: boolean) => `shrink-0 rounded-full px-4 py-1.5 font-medium ${ativo ? 'bg-primary text-on-primary' : 'bg-surface-2 hover:bg-line'}`
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex min-w-0 flex-col gap-5">
        <h1 className="sr-only">Olá, {nome}</h1>
        <BannerRotativo banners={montarDestaques(banners, edicoes, todos)} />
        <FaixaRolavel className="sticky top-16 z-10 bg-bg">
          <div role="tablist" aria-label="Seções" className="flex shrink-0 gap-2">
            {ABAS.map((a) => (
              <button key={a.lista} type="button" role="tab" aria-selected={aba === a.lista} onClick={() => { setAba(a.lista); setSegmento(null) }}
                className={chip(aba === a.lista && !segmento)}>{a.rotulo}</button>
            ))}
          </div>
          {segmentos.length > 1 && (
            <div role="group" aria-label="Segmentos" className="flex shrink-0 gap-2 border-l border-line pl-2">
              {segmentos.map((s) => (
                <button key={s} type="button" aria-pressed={segmento === s} onClick={() => setSegmento(segmento === s ? null : s)}
                  className={chip(segmento === s)}>{s}</button>
              ))}
            </div>
          )}
        </FaixaRolavel>
        {itens === null && <p className="text-muted">Carregando…</p>}
        {itens?.length === 0 && <p className="text-muted">Nenhuma empresa por aqui ainda. Volte em breve ou explore o catálogo.</p>}
        {emDestaque.length > 0 && (
          <section aria-labelledby="t-destaques" className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 id="t-destaques" className="flex items-center gap-3 text-xl font-bold"><Icone nome="startup" />Empresas em destaque</h2>
              <Link to="/catalogo" className="font-semibold">Ver todas →</Link>
            </div>
            <Carrossel rotulo="Empresas em destaque">
              {emDestaque.map((i) => <CartaoDeOportunidade key={i.startup.id} item={i} aoFavoritar={marcar(i.startup.id)} />)}
            </Carrossel>
          </section>
        )}
        {!segmento && <PrateleiraDeEdicoes edicoes={edicoes} />}
        {editoriais.length > 0 && (
          <section aria-labelledby="t-editoriais" className="flex flex-col gap-4 border-t border-line pt-5">
            <h2 id="t-editoriais" className="flex items-center gap-3 text-xl font-bold"><Icone nome="livro" />{segmento ?? 'Editoriais de investimento'}</h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(17rem,100%),1fr))] gap-x-4 gap-y-8">
              {editoriais.map((i) => <CartaoEditorial key={i.startup.id} item={i} aoFavoritar={marcar(i.startup.id)} />)}
            </div>
          </section>
        )}
      </div>
      <aside aria-label="Seu painel" className="flex flex-col gap-4">
        <PainelDoPerfil aoMudar={() => setVersao((v) => v + 1)} />
        <ComoFunciona />
        {banners.filter((b) => b.tipo === 'CHAMADA').map((b) => <ChamadaLateral key={b.id} b={b} />)}
      </aside>
    </div>
  )
}
