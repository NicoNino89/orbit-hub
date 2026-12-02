import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { ehPapelPublico, NOMES_DOS_PAPEIS, type Papel } from '../api/contas'
import { buscar, type ResultadoDaBusca } from '../api/inicio'
import { lerPerfil } from '../api/perfilDeInvestimento'
import { requisitar } from '../api/cliente'
import { SeletorDeAtuacao } from '../investidor/SeletorDeAtuacao'
import { Sino } from '../notificacoes/Sino'
import { useSessao } from '../sessao/contexto'
import { Icone, type NomeDoIcone } from '../ui/Icones'
import { Foguete, Grafico } from '../ui/Ilustracoes'
import { aplicarTema, type Tema, temaSalvo } from '../ui/tema'

interface ItemDoMenu { caminho: string; rotulo: string; icone: NomeDoIcone }

const ITENS: Record<'INVESTIDOR' | 'EMPREENDEDOR', ItemDoMenu[]> = {
  INVESTIDOR: [
    { caminho: '/painel', rotulo: 'Início', icone: 'inicio' }, { caminho: '/catalogo', rotulo: 'Explorar', icone: 'explorar' },
    { caminho: '/rede', rotulo: 'Minha Rede', icone: 'rede' }, { caminho: '/investidor/carteira', rotulo: 'Minha Carteira', icone: 'carteira' },
    { caminho: '/agenda', rotulo: 'Agenda', icone: 'agenda' },
    { caminho: '/notificacoes', rotulo: 'Notificações', icone: 'sino' }, { caminho: '/investidor', rotulo: 'Meu perfil', icone: 'perfil' },
    { caminho: '/ajuda/chamados', rotulo: 'Ajuda', icone: 'ajuda' }, { caminho: '/conta', rotulo: 'Configurações', icone: 'config' },
  ],
  EMPREENDEDOR: [
    { caminho: '/painel', rotulo: 'Início', icone: 'inicio' }, { caminho: '/empreendedor', rotulo: 'Minha Startup', icone: 'startup' },
    { caminho: '/catalogo', rotulo: 'Explorar', icone: 'explorar' }, { caminho: '/rede', rotulo: 'Minha Rede', icone: 'rede' },
    { caminho: '/agenda', rotulo: 'Agenda', icone: 'agenda' }, { caminho: '/notificacoes', rotulo: 'Notificações', icone: 'sino' }, { caminho: '/ajuda/chamados', rotulo: 'Ajuda', icone: 'ajuda' },
    { caminho: '/conta', rotulo: 'Configurações', icone: 'config' },
  ],
}

const CRIACAO: Record<'INVESTIDOR' | 'EMPREENDEDOR', { caminho: string; rotulo: string }[]> = {
  INVESTIDOR: [{ caminho: '/investidor/perfil', rotulo: 'Definir tese' }, { caminho: '/investidor/organizacoes', rotulo: 'Nova organização' },
    { caminho: '/ajuda/chamados', rotulo: 'Abrir chamado' }],
  EMPREENDEDOR: [{ caminho: '/empreendedor/startups/nova', rotulo: 'Nova startup' }, { caminho: '/agenda', rotulo: 'Ver reuniões' },
    { caminho: '/ajuda/chamados', rotulo: 'Abrir chamado' }],
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 22:40
 * Cartão Jira: KAN-166
 * Título: Próximo passo do perfil
 * Objetivo: Descobrir se falta a tese (investidor) ou a startup (empreendedor), para o cartão "Comece agora".
 * Decisões: Em caso de erro, não mostra o cartão.
 */
function useProximoPasso(papel: Papel | null) {
  const [passo, setPasso] = useState<{ texto: string; caminho: string; botao: string } | null>(null)
  useEffect(() => {
    let ativo = true
    setPasso(null)
    if (papel === 'INVESTIDOR') {
      lerPerfil().then((s) => {
        if (ativo && !s.perfil) setPasso({ texto: 'Defina seu perfil e receba startups e conteúdos alinhados com seus interesses.', caminho: '/investidor/onboarding', botao: 'Configurar perfil' })
      }).catch(() => undefined)
    } else if (papel === 'EMPREENDEDOR') {
      requisitar<unknown[]>('/api/v1/startups').then((l) => {
        if (ativo && l.length === 0) setPasso({ texto: 'Cadastre sua startup para apresentá-la a investidores.', caminho: '/empreendedor/startups/nova', botao: 'Cadastrar startup' })
      }).catch(() => undefined)
    }
    return () => { ativo = false }
  }, [papel])
  return passo
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 22:40
 * Cartão Jira: KAN-166
 * Título: Menu lateral
 * Objetivo: Mostrar as áreas do papel ativo, o item atual destacado, o atalho da equipe e o cartão "Comece agora".
 * Decisões: Itens de fases futuras (Escola, Consultorias, Mensagens, Carteira) só entram quando existirem.
 */
export function MenuLateral({ aberto, recolhido = false, aoNavegar }: { aberto: boolean; recolhido?: boolean; aoNavegar: () => void }) {
  const { estado, papelAtivo } = useSessao()
  const passo = useProximoPasso(papelAtivo)
  const [mensagens, setMensagens] = useState(0)
  useEffect(() => {
    requisitar<{ naoLidas: number }>('/api/v1/mensagens/contagem').then((r) => setMensagens(r.naoLidas)).catch(() => setMensagens(0))
  }, [papelAtivo])
  if (estado.status !== 'autenticado') return null
  const rotulo = recolhido ? 'lg:sr-only' : ''
  const classeDoItem = `relative flex items-center gap-4 rounded-xl px-3 py-2.5 font-medium text-fg hover:bg-surface-2 baixa:py-1.5 ${recolhido ? 'lg:justify-center' : ''}`
  const daEquipe = estado.usuario.papeis.some((p) => !ehPapelPublico(p))
  const itens = papelAtivo === 'INVESTIDOR' || papelAtivo === 'EMPREENDEDOR' ? ITENS[papelAtivo] : []
  return (
    <aside className={`${aberto ? 'flex' : 'hidden'} fixed inset-y-0 left-0 z-30 w-60 shrink-0 flex-col gap-6 overflow-y-auto border-r border-line bg-surface px-3 py-5 [scrollbar-width:none] baixa:gap-3 baixa:py-3 lg:sticky lg:top-0 lg:flex lg:h-svh ${recolhido ? 'lg:w-20' : ''}`}>
      <Link to="/painel" className={`flex items-center gap-2 px-1 ${recolhido ? 'lg:justify-center' : ''}`} onClick={aoNavegar}>
        <Grafico className="h-10 w-10 shrink-0" />
        <span className={`flex flex-col leading-tight ${rotulo}`}>
          <span className="font-display text-2xl font-bold tracking-tight">Orbit Hub</span>
          <span className="text-xs text-muted">Conectando ideias, impulsionando negócios</span>
        </span>
      </Link>
      <nav aria-label="Principal" className="flex flex-col gap-1 baixa:gap-0.5">
        {itens.map((i) => (
          <NavLink key={i.caminho} to={i.caminho} end={i.caminho === '/painel'} onClick={aoNavegar}
            title={recolhido ? i.rotulo : undefined}
            className={({ isActive }) => `${classeDoItem} ${isActive ? 'bg-primary-soft font-semibold' : ''}`}>
            <Icone nome={i.icone} /><span className={rotulo}>{i.rotulo}</span>
            {i.caminho === '/rede' && mensagens > 0 && (
              <span aria-label={`${mensagens} mensagens não lidas`} className={`rounded-full bg-crit px-2 text-xs font-bold text-white ${recolhido ? 'absolute right-1 top-1' : 'ml-auto'}`}>{mensagens}</span>
            )}
          </NavLink>
        ))}
        {daEquipe && <NavLink to="/admin" onClick={aoNavegar} title={recolhido ? 'Backoffice' : undefined} className={classeDoItem}>
          <Icone nome="equipe" /><span className={rotulo}>Backoffice</span></NavLink>}
      </nav>
      {passo && (
        <section aria-label="Comece agora" className={`flex flex-col items-center gap-2 rounded-2xl border border-line bg-surface-2 p-4 text-center baixa:gap-1.5 baixa:p-3 ${recolhido ? 'lg:hidden' : ''}`}>
          <Foguete className="h-12 w-12 baixa:hidden" />
          <h2 className="font-semibold">Comece agora!</h2>
          <p className="text-sm text-muted baixa:leading-snug">{passo.texto}</p>
          <Link to={passo.caminho} onClick={aoNavegar} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary">{passo.botao} →</Link>
        </section>
      )}
    </aside>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 22:40
 * Cartão Jira: KAN-167
 * Título: Busca global
 * Objetivo: Buscar startups, organizações e artigos enquanto a pessoa digita, com os resultados agrupados.
 * Decisões: Espera 300 ms entre teclas; a partir de 2 caracteres.
 */
export function BuscaGlobal() {
  const [q, setQ] = useState('')
  const [r, setR] = useState<ResultadoDaBusca | null>(null)
  const navegar = useNavigate()
  const espera = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => {
    if (espera.current) clearTimeout(espera.current)
    if (q.trim().length < 2) { setR(null); return }
    espera.current = setTimeout(() => { buscar(q.trim()).then(setR).catch(() => setR(null)) }, 300)
    return () => { if (espera.current) clearTimeout(espera.current) }
  }, [q])

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 25/11/2026
   * Hora: 22:40
   * Cartão Jira: KAN-167
   * Título: Ir ao resultado
   * Objetivo: Abrir o resultado e limpar a busca.
   * Decisões: Navegação interna.
   */
  function ir(caminho: string) {
    setQ('')
    setR(null)
    navegar(caminho)
  }

  const vazio = r && r.startups.length + r.organizacoes.length + r.artigos.length === 0
  return (
    <div className="relative min-w-0 flex-1 xl:max-w-4xl">
      <label className="flex items-center gap-2 rounded-full border border-line bg-surface-2 px-4 py-2.5 focus-within:border-accent">
        <Icone nome="busca" className="h-5 w-5" />
        <input type="search" aria-label="Buscar" placeholder="Buscar empresas, investidores, conteúdos…" value={q} onChange={(e) => setQ(e.target.value)}
          className="w-full min-w-0 bg-transparent outline-none" />
        <Link to="/catalogo" aria-label="Filtros do catálogo"><Icone nome="filtros" className="h-5 w-5" /></Link>
      </label>
      {r && (
        <div role="listbox" aria-label="Resultados da busca" className="absolute z-40 mt-2 w-full rounded-xl border border-line bg-surface p-2 shadow-lg">
          {vazio && <p className="p-2 text-sm text-muted">Nada encontrado.</p>}
          {([['Empresas', r.startups, (id: string) => `/catalogo/startups/${id}`], ['Investidores', r.organizacoes, () => '/catalogo'],
            ['Ajuda', r.artigos, () => '/ajuda']] as const).map(([titulo, lista, destino]) => lista.length > 0 && (
            <div key={titulo}>
              <p className="px-2 pt-1 text-xs font-semibold uppercase text-muted">{titulo}</p>
              {lista.map((a) => (
                <button key={a.id} type="button" role="option" aria-selected="false" onClick={() => ir(destino(a.id))}
                  className="flex w-full justify-between rounded-lg px-2 py-1.5 text-left hover:bg-surface-2">
                  <span>{a.nome}</span>{a.detalhe && <span className="text-sm text-muted">{a.detalhe}</span>}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-165, KAN-167
 * Título: Botão de tema
 * Objetivo: Alternar entre o tema claro e o escuro.
 * Decisões: Claro por padrão; a escolha fica no navegador.
 */
function BotaoDeTema() {
  const [tema, setTema] = useState<Tema>(temaSalvo)
  const outro: Tema = tema === 'dark' ? 'light' : 'dark'
  return (
    <button type="button" onClick={() => { aplicarTema(outro); setTema(outro) }} className="flex items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-surface-2">
      <Icone nome={outro === 'dark' ? 'lua' : 'sol'} className="h-5 w-5" />{outro === 'dark' ? 'Usar tema escuro' : 'Usar tema claro'}
    </button>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 02/12/2026
 * Hora: 00:32
 * Cartão Jira: KAN-166, KAN-167
 * Título: Barra superior
 * Objetivo: Mostrar a busca, a criação rápida, o papel ativo, o sino e o menu da conta.
 * Decisões: Uma linha só. Sair, tema, conta e atuação por organização ficam no menu da conta. Em telas largas o botão
 *           recolhe o menu lateral, com um ícone para cada estado; no celular, abre como gaveta.
 */
export function BarraSuperior({ aoAbrirMenu, recolhido, aoRecolher }: { aoAbrirMenu: () => void; recolhido: boolean; aoRecolher: () => void }) {
  const { estado, papelAtivo, escolherPapel, sair } = useSessao()
  if (estado.status !== 'autenticado') return null
  const papeis = estado.usuario.papeis.filter(ehPapelPublico)
  const criacao = papelAtivo === 'INVESTIDOR' || papelAtivo === 'EMPREENDEDOR' ? CRIACAO[papelAtivo] : []
  const redondo = 'h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-surface-2'
  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 bg-bg px-3 py-3 lg:px-6">
      <button type="button" aria-label="Abrir menu" onClick={aoAbrirMenu} className={`${redondo} flex lg:hidden`}><Icone nome="menu" /></button>
      <button type="button" aria-label={recolhido ? 'Expandir menu lateral' : 'Recolher menu lateral'} aria-expanded={!recolhido} onClick={aoRecolher}
        title={recolhido ? 'Expandir menu' : 'Recolher menu'} className={`${redondo} hidden lg:flex`}>
        <Icone nome={recolhido ? 'menuExpandir' : 'menuRecolher'} />
      </button>
      <BuscaGlobal />
      <div className="ml-auto flex shrink-0 items-center gap-1 text-sm sm:gap-2">
        {criacao.length > 0 && (
          <details className="relative hidden sm:block">
            <summary aria-label="Criar" className={`${redondo} flex cursor-pointer list-none border border-line`}><Icone nome="mais" className="h-5 w-5" /></summary>
            <div className="absolute right-0 z-40 mt-2 flex w-48 flex-col rounded-xl border border-line bg-surface p-2 shadow-lg">
              {criacao.map((c) => <Link key={c.caminho + c.rotulo} to={c.caminho} className="rounded-lg px-2 py-1.5 hover:bg-surface-2">{c.rotulo}</Link>)}
            </div>
          </details>
        )}
        {papeis.length > 1 && (
          <div role="group" aria-label="Atuando como" className="hidden items-center gap-1 rounded-full bg-surface-2 p-1 md:flex">
            {papeis.map((p) => (
              <button key={p} type="button" aria-pressed={p === papelAtivo} onClick={() => escolherPapel(p)}
                className={`rounded-full px-3 py-1 font-semibold ${p === papelAtivo ? 'bg-primary text-on-primary' : ''}`}>
                {NOMES_DOS_PAPEIS[p]}
              </button>
            ))}
          </div>
        )}
        <Sino />
        <details className="relative">
          <summary aria-label="Conta" className="flex cursor-pointer list-none items-center gap-1 rounded-full">
            <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-accent font-bold text-on-accent">
              {estado.usuario.nome.slice(0, 1).toUpperCase()}</span>
            <Icone nome="baixo" className="hidden h-4 w-4 sm:block" />
          </summary>
          <div className="absolute right-0 z-40 mt-2 flex w-72 flex-col gap-1 rounded-xl border border-line bg-surface p-3 shadow-lg">
            <p className="px-2 font-semibold">{estado.usuario.nome}</p>
            {papelAtivo && <p className="px-2 pb-2 text-muted">{NOMES_DOS_PAPEIS[papelAtivo]}</p>}
            {papeis.length > 1 && (
              <div className="flex flex-wrap gap-2 px-2 pb-2 md:hidden">
                {papeis.filter((p) => p !== papelAtivo).map((p) => (
                  <button key={p} type="button" onClick={() => escolherPapel(p)} className="rounded-full border border-line px-3 py-1 font-semibold">
                    Atuar como {NOMES_DOS_PAPEIS[p].toLowerCase()}
                  </button>
                ))}
              </div>
            )}
            {papelAtivo === 'INVESTIDOR' && <div className="px-2"><SeletorDeAtuacao usuario={estado.usuario.id} /></div>}
            <Link to="/conta" className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-surface-2"><Icone nome="perfil" className="h-5 w-5" />Minha conta</Link>
            <BotaoDeTema />
            <button type="button" onClick={() => void sair()} className="rounded-lg border border-line px-2 py-2 font-semibold hover:bg-surface-2">Sair</button>
          </div>
        </details>
      </div>
    </header>
  )
}
