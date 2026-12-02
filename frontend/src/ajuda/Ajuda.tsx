import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import {
  abrirChamado, abrirChamadoPublico, artigosDaAjuda, avaliarChamado, confirmarChamadoPublico, meuChamado, meusChamados, NOMES_DA_SITUACAO_DO_CHAMADO,
  responderChamado, servicosDaPlataforma, type Artigo, type Chamado, type ResumoDoChamado, type ServicoDaPlataforma,
} from '../api/atendimento'
import {
  meusRecursos, minhasDenuncias, minhasSancoes, NOMES_DA_ORIGEM, NOMES_DA_SANCAO, recorrer, type MinhaDenuncia, type MinhaSancao, type OrigemDoRecurso,
  type Recurso,
} from '../api/moderacao'
import { opcoesDaLista } from '../api/organizacoes'
import { AberturaIlustrada, MolduraPublica } from '../publico/MolduraPublica'
import { useSessao } from '../sessao/contexto'
import { AlertaErro, Campo, MolduraConta } from '../ui/Campo'
import { CLASSE_BOTAO_DESTAQUE, CLASSE_BOTAO_PRIMARIO, CLASSE_LINK } from '../ui/estilos'
import { Icone, type NomeDoIcone } from '../ui/Icones'

const CAIXA = 'rounded-md border border-line bg-surface px-3 py-2'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 16:19
 * Cartão Jira: KAN-88, KAN-89
 * Título: Data e hora
 * Objetivo: Mostrar datas no fuso de quem vê.
 * Decisões: Formato curto do português do Brasil.
 */
function quando(iso: string) {
  return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 16:19
 * Cartão Jira: KAN-89
 * Título: Mensagem de erro
 * Objetivo: Tirar o texto de um erro desconhecido.
 * Decisões: Texto padrão quando não há mensagem.
 */
function mensagemDe(e: unknown) {
  return e instanceof Error ? e.message : 'Não foi possível concluir. Tente de novo.'
}

type Aba = 'perguntas' | 'servicos' | 'atendimento'

const ABAS: { id: Aba; icone: NomeDoIcone; titulo: string; texto: string }[] = [
  { id: 'perguntas', icone: 'livro', titulo: 'Perguntas frequentes', texto: 'Respostas rápidas sobre a plataforma.' },
  { id: 'servicos', icone: 'equipe', titulo: 'Serviços', texto: 'Quem atende e em quanto tempo.' },
  { id: 'atendimento', icone: 'mensagem', titulo: 'Atendimento', texto: 'Conte o que aconteceu.' },
]

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-88
 * Título: Ícone do serviço
 * Objetivo: Escolher o ícone pelo nome do serviço.
 * Decisões: O catálogo vem da API; um serviço que não combina com nenhum termo usa o ícone de ajuda.
 */
function iconeDoServico(nome: string): NomeDoIcone {
  const termos: [RegExp, NomeDoIcone][] = [
    [/onboarding|orientação/i, 'explorar'], [/verificação/i, 'equipe'], [/curadoria/i, 'startup'], [/edições/i, 'livro'], [/cadastro/i, 'rede'],
    [/acesso/i, 'cadeado'], [/disputa/i, 'balanca'], [/denúncia/i, 'bandeira'], [/recurso/i, 'mensagem'], [/titular/i, 'perfil'],
  ]
  return termos.find(([termo]) => termo.test(nome))?.[1] ?? 'ajuda'
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-88, KAN-181
 * Título: Perguntas com resposta ao lado
 * Objetivo: Escolher uma pergunta na lista e ler a resposta.
 * Decisões: A resposta troca no mesmo lugar, então a página não cresce ao abrir uma pergunta.
 */
function Perguntas({ artigos }: { artigos: Artigo[] }) {
  const [escolhida, setEscolhida] = useState<string | null>(null)
  const atual = artigos.find((a) => a.id === escolhida) ?? artigos[0]
  if (!atual) return null
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.800fr)_minmax(0,1fr)]">
      <ul className="flex flex-col gap-2">
        {artigos.map((a) => (
          <li key={a.id}>
            <button type="button" aria-pressed={a.id === atual.id} aria-controls="resposta-da-ajuda" onClick={() => setEscolhida(a.id)}
              className={`flex w-full items-center justify-between gap-4 rounded-md border px-5 py-4 text-left font-semibold baixa:py-3 ${
                a.id === atual.id ? 'border-accent ring-1 ring-accent' : 'border-line hover:border-accent'}`}>
              {a.titulo}<Icone nome="seta" className="h-5 w-5" />
            </button>
          </li>
        ))}
      </ul>
      <section id="resposta-da-ajuda" aria-live="polite" aria-label="Resposta" className="rounded-lg border border-line bg-surface p-6 baixa:p-4">
        <p className="max-w-prose whitespace-pre-line text-lg leading-relaxed baixa:text-base">{atual.conteudo}</p>
      </section>
    </div>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-88, KAN-181
 * Título: Serviços com detalhe embaixo
 * Objetivo: Escolher um serviço e ver para quem é, quem presta, o canal e o prazo.
 * Decisões: Os dez serviços cabem em duas linhas no computador; os detalhes do escolhido aparecem numa faixa só.
 */
function Servicos({ servicos }: { servicos: ServicoDaPlataforma[] }) {
  const [escolhido, setEscolhido] = useState<string | null>(null)
  const atual = servicos.find((s) => s.codigo === escolhido) ?? servicos[0]
  if (!atual) return null
  const detalhes = [['Para quem', atual.publico], ['Quem presta', atual.prestador], ['Canal', atual.canal], ['Prazo', atual.prazo]]
  return (
    <div className="flex flex-col gap-3 baixa:gap-2">
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {servicos.map((s) => (
          <li key={s.codigo}>
            <button type="button" aria-pressed={s.codigo === atual.codigo} aria-controls="detalhe-do-servico" onClick={() => setEscolhido(s.codigo)}
              className={`flex h-full w-full items-center gap-3 rounded-md border p-3 text-left text-sm font-semibold leading-snug baixa:p-2 ${
                s.codigo === atual.codigo ? 'border-accent ring-1 ring-accent' : 'border-line hover:border-accent'}`}>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-accent text-on-accent lg:hidden xl:flex baixa:h-9 baixa:w-9">
                <Icone nome={iconeDoServico(s.nome)} className="h-6 w-6" />
              </span>
              {s.nome}
            </button>
          </li>
        ))}
      </ul>
      <section id="detalhe-do-servico" aria-live="polite" aria-label="Detalhes do serviço" className="rounded-lg bg-ink px-6 py-5 text-white baixa:px-5 baixa:py-3">
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {detalhes.map(([nome, valor]) => (
            <div key={nome}><dt className="text-sm font-semibold text-accent">{nome}</dt><dd className="leading-snug baixa:text-[15px]">{valor}</dd></div>
          ))}
        </dl>
      </section>
    </div>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-88, KAN-89, KAN-181
 * Título: Central de ajuda
 * Objetivo: Mostrar, com ou sem login, a busca, as perguntas, os serviços e o caminho para pedir ajuda (chamado com
 *           conta ou formulário público para quem não consegue entrar).
 * Decisões: Três abas (setas do teclado trocam de aba), para caber na janela do computador sem rolagem. A busca filtra
 *           perguntas e serviços, mostra quantos achou e abre a aba que tem resultado. Quem está logado vai para
 *           "Meus chamados"; quem não está preenche o formulário público. Sem tons pastel.
 */
export function PaginaAjuda() {
  const { estado } = useSessao()
  const [servicos, setServicos] = useState<ServicoDaPlataforma[]>([])
  const [artigos, setArtigos] = useState<Artigo[]>([])
  const [busca, setBusca] = useState('')
  const [aba, setAba] = useState<Aba>('perguntas')
  useEffect(() => {
    servicosDaPlataforma().then(setServicos).catch(() => setServicos([]))
    artigosDaAjuda().then(setArtigos).catch(() => setArtigos([]))
  }, [])
  const logado = estado.status === 'autenticado'
  const filtrar = (texto: string) => {
    const termo = texto.trim().toLocaleLowerCase('pt-BR')
    const combina = (...textos: string[]) => textos.join(' ').toLocaleLowerCase('pt-BR').includes(termo)
    return {
      perguntas: artigos.filter((a) => combina(a.titulo, a.conteudo)),
      servicos: servicos.filter((s) => combina(s.nome, s.publico, s.prestador, s.canal)),
    }
  }
  const achados = filtrar(busca)

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 30/11/2026
   * Hora: 23:45
   * Cartão Jira: KAN-181
   * Título: Buscar
   * Objetivo: Filtrar e abrir a aba que tem resultado.
   * Decisões: Só troca de aba se a atual ficar vazia e a outra tiver resultado.
   */
  function procurar(texto: string) {
    setBusca(texto)
    if (!texto.trim()) return
    const r = filtrar(texto)
    if (aba !== 'servicos' && r.perguntas.length === 0 && r.servicos.length > 0) setAba('servicos')
    if (aba !== 'perguntas' && r.servicos.length === 0 && r.perguntas.length > 0) setAba('perguntas')
    if (aba === 'atendimento' && r.perguntas.length > 0) setAba('perguntas')
  }

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 30/11/2026
   * Hora: 23:45
   * Cartão Jira: KAN-181, KAN-183
   * Título: Trocar de aba pelo teclado
   * Objetivo: Ir para a aba anterior ou para a próxima com as setas.
   * Decisões: O foco acompanha a aba aberta, como pede o padrão de abas acessíveis.
   */
  function aoTeclar(e: KeyboardEvent<HTMLButtonElement>) {
    const passo = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!passo) return
    e.preventDefault()
    const nova = ABAS[(ABAS.findIndex((x) => x.id === aba) + passo + ABAS.length) % ABAS.length].id
    setAba(nova)
    document.getElementById(`aba-${nova}`)?.focus()
  }

  const vazia = busca.trim() !== '' && aba !== 'atendimento' && achados[aba].length === 0
  return (
    <MolduraPublica umaTela logado={logado}>
      <AberturaIlustrada titulo="Central de" destaque="ajuda" texto="Encontre uma resposta ou fale com a nossa equipe."
        cartoes={[{ icone: 'ajuda', cor: '#FFC04D' }, { icone: 'mensagem', cor: '#FFFFFF' }, { icone: 'equipe', cor: '#FFFFFF' }]}>
        <label className="flex w-full max-w-md items-center gap-3 rounded-full bg-white px-5 py-3 text-ink lg:py-2">
          <Icone nome="busca" className="h-5 w-5" />
          <input type="search" aria-label="Buscar na ajuda" placeholder="O que você procura?" value={busca} onChange={(e) => procurar(e.target.value)}
            className="w-full min-w-0 bg-transparent" />
        </label>
      </AberturaIlustrada>

      <div className="mx-auto flex w-full max-w-[1304px] flex-col gap-5 px-4 py-6 sm:px-8 lg:flex-[2] xl:px-4 baixa:gap-3 baixa:py-3">
        <div role="tablist" aria-label="Seções da ajuda" className="grid gap-3 md:grid-cols-3">
          {ABAS.map((x) => {
            const total = x.id === 'atendimento' || !busca.trim() ? null : achados[x.id].length
            return (
              <button key={x.id} type="button" role="tab" id={`aba-${x.id}`} aria-selected={aba === x.id} aria-controls="painel-da-ajuda" tabIndex={aba === x.id ? 0 : -1}
                onClick={() => setAba(x.id)} onKeyDown={aoTeclar}
                className={`flex items-center gap-4 rounded-lg border px-5 py-4 text-left baixa:py-2 ${
                  aba === x.id ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface hover:border-accent'}`}>
                <Icone nome={x.icone} className="h-9 w-9 baixa:h-7 baixa:w-7" />
                <span className="leading-snug">
                  <strong className="block text-lg leading-snug baixa:text-base">{x.titulo}{total !== null && ` (${total})`}</strong>{' '}
                  <span className={`baixa:text-sm ${aba === x.id ? '' : 'text-muted'}`}>{x.texto}</span>
                </span>
              </button>
            )
          })}
        </div>
        <div role="tabpanel" id="painel-da-ajuda" aria-labelledby={`aba-${aba}`}>
          {vazia && <p role="status" className="rounded-lg border border-line bg-surface p-6">Nada encontrado para “{busca.trim()}”. Tente outra palavra ou abra Atendimento.</p>}
          {aba === 'perguntas' && <Perguntas artigos={achados.perguntas} />}
          {aba === 'servicos' && <Servicos servicos={achados.servicos} />}
          {aba === 'atendimento' && (logado ? (
            <div className="flex flex-col items-start gap-4 rounded-lg border border-line bg-surface p-6">
              <p className="text-lg">Seus pedidos e as respostas da equipe ficam em Meus chamados.</p>
              <Link to="/ajuda/chamados" className="rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">Meus chamados</Link>
            </div>
          ) : <FormularioPublico />)}
        </div>
      </div>
    </MolduraPublica>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 16:19
 * Cartão Jira: KAN-89
 * Título: Formulário sem conta
 * Objetivo: Receber o pedido de quem não consegue entrar e avisar que o link de confirmação foi enviado.
 * Decisões: A mesma resposta para qualquer e-mail.
 */
function FormularioPublico() {
  const [categorias, setCategorias] = useState<{ codigo: string; rotulo: string }[]>([])
  const [d, setD] = useState({ nome: '', email: '', categoria: 'ACESSO', descricao: '' })
  const [enviado, setEnviado] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  useEffect(() => {
    opcoesDaLista('CATEGORIA_CHAMADO').then((l) => setCategorias(l.filter((c) => c.codigo !== 'DISPUTA'))).catch(() => setCategorias([]))
  }, [])

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 25/11/2026
   * Hora: 16:19
   * Cartão Jira: KAN-89
   * Título: Enviar
   * Objetivo: Enviar o pedido sem conta.
   * Decisões: Mostra o erro de validação.
   */
  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    try {
      await abrirChamadoPublico(d)
      setEnviado(true)
    } catch (x) {
      setErro(mensagemDe(x))
    }
  }

  if (enviado) return <p role="status">Enviamos um link para {d.email}. Confirme o e-mail para o seu pedido entrar na fila.</p>
  return (
    <form aria-label="Pedir ajuda sem conta" onSubmit={(e) => void enviar(e)}
      className="grid gap-4 rounded-lg border border-line bg-surface p-5 lg:grid-cols-2 lg:gap-x-6 baixa:gap-y-2 baixa:p-4">
      <p className="text-muted lg:col-span-2 baixa:text-sm">Não consegue entrar? Conte o que aconteceu. Enviaremos um link para confirmar o seu e-mail antes do atendimento.</p>
      <div className="flex flex-col gap-4 baixa:gap-2">
        <Campo icone="perfil" rotulo="Seu nome" value={d.nome} onChange={(e) => setD({ ...d, nome: e.target.value })} />
        <Campo icone="carta" rotulo="E-mail para resposta" type="email" value={d.email} onChange={(e) => setD({ ...d, email: e.target.value })} />
      </div>
      <div className="flex flex-col gap-4 baixa:gap-2">
        <label className="flex flex-col gap-1 font-semibold">Assunto
          <select value={d.categoria} onChange={(e) => setD({ ...d, categoria: e.target.value })} className="rounded-md border border-line bg-surface px-4 py-3 font-normal baixa:py-2">
            {categorias.map((c) => <option key={c.codigo} value={c.codigo}>{c.rotulo}</option>)}
          </select>
        </label>
        <label className="flex flex-1 flex-col gap-1 font-semibold">O que aconteceu
          <textarea value={d.descricao} onChange={(e) => setD({ ...d, descricao: e.target.value })} rows={2}
            className="flex-1 resize-none rounded-md border border-line bg-surface px-4 py-2 font-normal" />
        </label>
      </div>
      {erro && <div className="lg:col-span-2"><AlertaErro>{erro}</AlertaErro></div>}
      <button type="submit" className={`${CLASSE_BOTAO_DESTAQUE} lg:col-span-2`}>Enviar pedido</button>
    </form>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 16:19
 * Cartão Jira: KAN-89
 * Título: Confirmar chamado sem conta
 * Objetivo: Confirmar o e-mail pelo link e mostrar o protocolo.
 * Decisões: Uma tentativa ao abrir a página.
 */
export function PaginaConfirmarChamado() {
  const [params] = useSearchParams()
  const [protocolo, setProtocolo] = useState<string | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  useEffect(() => {
    confirmarChamadoPublico(params.get('token') ?? '').then((r) => setProtocolo(r.protocolo)).catch((e: unknown) => setErro(mensagemDe(e)))
  }, [params])
  return (
    <MolduraConta titulo="Pedido de ajuda">
      {protocolo && <p role="status">Pedido confirmado. Protocolo {protocolo.slice(0, 8)}. Responderemos por e-mail.</p>}
      {erro && <AlertaErro>{erro}</AlertaErro>}
    </MolduraConta>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 16:19
 * Cartão Jira: KAN-89, KAN-99, KAN-101, KAN-86, KAN-103
 * Título: Meus pedidos
 * Objetivo: Reunir os chamados (com o formulário de novo chamado ou disputa), as denúncias feitas, as sanções
 *           recebidas (com o recurso) e os recursos apresentados.
 * Decisões: Uma página com seções; as notificações apontam para cada uma.
 */
export function PaginaMeusPedidos() {
  const [chamados, setChamados] = useState<ResumoDoChamado[]>([])
  const [denuncias, setDenuncias] = useState<MinhaDenuncia[]>([])
  const [sancoes, setSancoes] = useState<MinhaSancao[]>([])
  const [recursos, setRecursos] = useState<Recurso[]>([])
  const [versao, setVersao] = useState(0)
  useEffect(() => {
    meusChamados().then(setChamados).catch(() => setChamados([]))
    minhasDenuncias().then(setDenuncias).catch(() => setDenuncias([]))
    minhasSancoes().then(setSancoes).catch(() => setSancoes([]))
    meusRecursos().then(setRecursos).catch(() => setRecursos([]))
  }, [versao])
  return (
    <section className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Ajuda e atendimento</h1>
        <p className="text-sm text-muted">Veja também a <Link to="/ajuda" className={CLASSE_LINK}>central de ajuda</Link>.</p>
      </header>
      <section aria-label="Meus chamados" className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Meus chamados</h2>
        <NovoChamado aoAbrir={() => setVersao((v) => v + 1)} />
        <ul className="flex flex-col gap-2">
          {chamados.map((c) => (
            <li key={c.id} className={CAIXA}>
              <Link to={`/ajuda/chamados/${c.id}`} className={CLASSE_LINK}>{c.categoria}</Link>
              {' · '}{NOMES_DA_SITUACAO_DO_CHAMADO[c.situacao] ?? c.situacao}{c.souOutraParte ? ' · você é a outra parte' : ''}
              <span className="text-sm text-muted"> · {quando(c.criadoEm)}</span>
            </li>
          ))}
          {chamados.length === 0 && <li className="text-sm text-muted">Nenhum chamado.</li>}
        </ul>
      </section>
      <section aria-label="Minhas sanções" className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Decisões da moderação</h2>
        {sancoes.length === 0 && <p className="text-sm text-muted">Nenhuma decisão sobre você.</p>}
        {sancoes.map((s) => (
          <article key={s.sancao.id} className={CAIXA}>
            <p className="font-semibold">{NOMES_DA_SANCAO[s.sancao.tipo] ?? s.sancao.tipo}{s.sancao.dias ? ` de ${s.sancao.dias} dias` : ''}
              {s.sancao.alvoTipo === 'STARTUP' ? ' (startup)' : ''}</p>
            <p className="text-sm">Motivo: {s.motivo} · {quando(s.sancao.inicio)}{s.sancao.situacao === 'REVOGADA' ? ' · revogada no recurso' : ''}</p>
            {s.podeRecorrer && <RecorrerDaDecisao origemTipo="SANCAO" origemId={s.sancao.id} ate={s.recorrerAte} aoRecorrer={() => setVersao((v) => v + 1)} />}
          </article>
        ))}
      </section>
      <section aria-label="Meus recursos" className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Recursos</h2>
        {recursos.length === 0 && <p className="text-sm text-muted">Nenhum recurso.</p>}
        {recursos.map((r) => (
          <article key={r.id} className={CAIXA}>
            <p className="font-semibold">{NOMES_DA_ORIGEM[r.origemTipo]} · {r.situacao === 'PENDENTE' ? `em análise até ${quando(r.prazo)}`
              : r.situacao === 'DEFERIDO' ? 'aceito' : 'negado'}</p>
            {r.motivo && <p className="text-sm">Motivo: {r.motivo}</p>}
          </article>
        ))}
      </section>
      <section aria-label="Minhas denúncias" className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Denúncias que fiz</h2>
        {denuncias.length === 0 && <p className="text-sm text-muted">Nenhuma denúncia.</p>}
        <ul className="flex flex-col gap-1 text-sm">
          {denuncias.map((d) => (
            <li key={d.protocolo}>Protocolo {d.protocolo.slice(0, 8)} · {d.categoria} · {d.analisada ? 'analisada' : 'em análise'}</li>
          ))}
        </ul>
      </section>
    </section>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 16:19
 * Cartão Jira: KAN-89, KAN-103
 * Título: Novo chamado
 * Objetivo: Abrir um chamado com categoria e descrição; na disputa, pedir o e-mail da outra parte não é possível, então
 *           pede o identificador do registro em disputa.
 * Decisões: A disputa vem com a outra parte já preenchida a partir do registro (ver DisputaDoRegistro).
 */
function NovoChamado({ aoAbrir }: { aoAbrir: () => void }) {
  const [categorias, setCategorias] = useState<{ codigo: string; rotulo: string }[]>([])
  const [categoria, setCategoria] = useState('')
  const [descricao, setDescricao] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  useEffect(() => {
    opcoesDaLista('CATEGORIA_CHAMADO').then((l) => setCategorias(l.filter((c) => c.codigo !== 'DISPUTA'))).catch(() => setCategorias([]))
  }, [])

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 25/11/2026
   * Hora: 16:19
   * Cartão Jira: KAN-89
   * Título: Abrir
   * Objetivo: Enviar o chamado.
   * Decisões: Limpa o formulário depois.
   */
  async function abrir(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    try {
      await abrirChamado({ categoria, descricao })
      setDescricao('')
      setAviso('Chamado aberto. Você recebe a resposta nas notificações.')
      aoAbrir()
    } catch (x) {
      setErro(mensagemDe(x))
    }
  }

  return (
    <form aria-label="Novo chamado" onSubmit={(e) => void abrir(e)} className="flex flex-col gap-2">
      <label className="flex flex-col gap-1 text-sm font-semibold">Assunto
        <select value={categoria} onChange={(e) => setCategoria(e.target.value)} className={CAIXA}>
          <option value="">Escolha…</option>
          {categorias.map((c) => <option key={c.codigo} value={c.codigo}>{c.rotulo}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">Descrição
        <textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} rows={3} className={CAIXA} />
      </label>
      {erro && <AlertaErro>{erro}</AlertaErro>}
      {aviso && <p role="status" className="text-sm">{aviso}</p>}
      <button type="submit" className={CLASSE_BOTAO_PRIMARIO}>Abrir chamado</button>
    </form>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 16:19
 * Cartão Jira: KAN-86
 * Título: Recorrer da decisão
 * Objetivo: Apresentar o recurso com os argumentos e, se quiser, os anexos (links), até o prazo.
 * Decisões: Usado nas sanções, na verificação recusada e na curadoria recusada.
 */
export function RecorrerDaDecisao({ origemTipo, origemId, ate, aoRecorrer }: { origemTipo: OrigemDoRecurso; origemId: string; ate?: string
  aoRecorrer?: () => void }) {
  const [aberto, setAberto] = useState(false)
  const [argumentos, setArgumentos] = useState('')
  const [anexos, setAnexos] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [feito, setFeito] = useState(false)

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 25/11/2026
   * Hora: 16:19
   * Cartão Jira: KAN-86
   * Título: Enviar recurso
   * Objetivo: Enviar o recurso.
   * Decisões: Uma vez por decisão (a API recusa o segundo).
   */
  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    try {
      await recorrer({ origemTipo, origemId, argumentos, anexos: anexos || undefined })
      setFeito(true)
      aoRecorrer?.()
    } catch (x) {
      setErro(mensagemDe(x))
    }
  }

  if (feito) return <p role="status" className="text-sm">Recurso enviado. Outra pessoa do time vai analisar.</p>
  if (!aberto) {
    return <button type="button" onClick={() => setAberto(true)} className={CLASSE_LINK}>Recorrer{ate ? ` (até ${quando(ate)})` : ''}</button>
  }
  return (
    <form aria-label="Recorrer" onSubmit={(e) => void enviar(e)} className="mt-2 flex flex-col gap-2">
      <label className="flex flex-col gap-1 text-sm font-semibold">Seus argumentos
        <textarea value={argumentos} onChange={(e) => setArgumentos(e.target.value)} rows={3} className={CAIXA} />
      </label>
      <Campo rotulo="Novos documentos (links, opcional)" value={anexos} onChange={(e) => setAnexos(e.target.value)} />
      {erro && <AlertaErro>{erro}</AlertaErro>}
      <button type="submit" className={CLASSE_BOTAO_PRIMARIO}>Enviar recurso</button>
    </form>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 16:19
 * Cartão Jira: KAN-89, KAN-103
 * Título: Chamado
 * Objetivo: Mostrar as mensagens, responder e, depois de resolvido, avaliar o atendimento.
 * Decisões: A outra parte da disputa responde, mas não avalia.
 */
export function PaginaChamado() {
  const { id = '' } = useParams()
  const [c, setC] = useState<Chamado | null>(null)
  const [texto, setTexto] = useState('')
  const [nota, setNota] = useState(5)
  const [comentario, setComentario] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  useEffect(() => {
    meuChamado(id).then(setC).catch((e: unknown) => setErro(mensagemDe(e)))
  }, [id])

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 25/11/2026
   * Hora: 16:19
   * Cartão Jira: KAN-89
   * Título: Agir no chamado
   * Objetivo: Executar a resposta ou a avaliação e atualizar a tela.
   * Decisões: Mostra o erro da API.
   */
  async function agir(acao: () => Promise<Chamado>) {
    setErro(null)
    try {
      setC(await acao())
      setTexto('')
    } catch (x) {
      setErro(mensagemDe(x))
    }
  }

  if (!c) return erro ? <AlertaErro>{erro}</AlertaErro> : <p>Carregando…</p>
  const fechado = c.situacao === 'FECHADO'
  return (
    <section className="flex flex-col gap-4">
      <Link to="/ajuda/chamados" className={CLASSE_LINK}>← Meus chamados</Link>
      <h1 className="font-display text-2xl font-semibold">{c.categoria}</h1>
      <p className="text-sm">{NOMES_DA_SITUACAO_DO_CHAMADO[c.situacao] ?? c.situacao} · aberto em {quando(c.criadoEm)}
        {c.outraParte ? ` · outra parte: ${c.outraParte}` : ''}{c.resultadoDisputa ? ` · resultado: ${c.resultadoDisputa === 'ACORDO' ? 'acordo' : 'em disputa'}` : ''}</p>
      <p className={`${CAIXA} whitespace-pre-line`}>{c.descricao}</p>
      <ol aria-label="Mensagens" className="flex flex-col gap-2">
        {c.mensagens.map((m) => (
          <li key={m.em + m.texto} className={`${CAIXA} ${m.equipe ? 'bg-primary-soft' : ''}`}>
            <p className="text-xs text-muted">{m.autor ?? 'Você'} · {quando(m.em)}</p>
            <p className="whitespace-pre-line">{m.texto}</p>
          </li>
        ))}
      </ol>
      {erro && <AlertaErro>{erro}</AlertaErro>}
      {!fechado && (
        <form aria-label="Responder" onSubmit={(e) => { e.preventDefault(); void agir(() => responderChamado(id, texto)) }} className="flex flex-col gap-2">
          <label className="flex flex-col gap-1 text-sm font-semibold">Sua mensagem
            <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={3} className={CAIXA} />
          </label>
          <button type="submit" className={CLASSE_BOTAO_PRIMARIO}>Enviar</button>
        </form>
      )}
      {c.situacao === 'RESOLVIDO' && !c.souOutraParte && (
        <form aria-label="Avaliar atendimento" onSubmit={(e) => { e.preventDefault(); void agir(() => avaliarChamado(id, nota, comentario)) }}
          className="flex flex-col gap-2">
          <label className="flex flex-col gap-1 text-sm font-semibold">Nota (1 a 5)
            <select value={nota} onChange={(e) => setNota(Number(e.target.value))} className={CAIXA}>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <Campo rotulo="Comentário (opcional)" value={comentario} onChange={(e) => setComentario(e.target.value)} />
          <button type="submit" className={CLASSE_BOTAO_PRIMARIO}>Avaliar e fechar</button>
        </form>
      )}
      {c.nota && <p className="text-sm">Sua avaliação: {c.nota} de 5.</p>}
    </section>
  )
}
