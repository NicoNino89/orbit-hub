import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ConversaDaConexao } from '../rede/Rede'
import {
  agirNaConexao, bloquear, bloqueiosDaStartup, type ConexaoDoPainel, type ConexaoParaInvestidor, conexaoComAStartup, conexoesDaStartup,
  definirApenasVerificados, demonstrarInteresse, desbloquear, historicoDaConexao, minhasConexoes, type MudancaDaConexao,
  NOMES_DA_SITUACAO_DA_CONEXAO, NOMES_DO_PEDIDO, type PainelDeBloqueios, type PedidoDaConexao, type SituacaoDaConexao,
} from '../api/catalogo'
import { opcoesDaLista } from '../api/organizacoes'
import { ProporReuniao } from '../agenda/Agenda'
import { FORMATO_DATA_HORA } from '../admin/datas'
import { AvisoFlutuante } from '../ui/AvisoFlutuante'
import { AlertaErro, Campo } from '../ui/Campo'
import { usePaginas } from '../ui/formulario'
import { Icone, type NomeDoIcone } from '../ui/Icones'
import { Janela } from '../ui/Janela'
import { Abas, Paginador } from '../ui/Navegacao'
import { Selecao } from '../ui/Selecao'
import { CLASSE_BOTAO_CONTORNO, CLASSE_BOTAO_DESTAQUE, CLASSE_BOTAO_PRIMARIO, CLASSE_LINK, CLASSE_TELA_DE_TRABALHO } from '../ui/estilos'

const REAIS = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const SEM_COMPROMISSO = 'A manifestação de interesse e o Match não representam compromisso nem garantia de investimento.'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 11:25
 * Cartão Jira: KAN-45, KAN-49
 * Título: Executar com erro
 * Objetivo: Rodar uma ação e devolver a mensagem de erro, se houver.
 * Decisões: Usado pelos painéis.
 */
async function tentar(acao: () => Promise<unknown>): Promise<string | null> {
  try {
    await acao()
    return null
  } catch (e) {
    return e instanceof Error ? e.message : 'Não foi possível concluir.'
  }
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 11:25
 * Cartão Jira: KAN-45, KAN-46
 * Título: Demonstrar interesse
 * Objetivo: Na apresentação da startup, mostrar a conexão existente ou o formulário de interesse (valor e condições
 *           preliminares, pedido de informações ou apresentação, mensagem), com o aviso de que não há compromisso.
 * Decisões: Confirmação em dois passos. Não verificado, em startup que exige, vê o caminho para se verificar.
 */
export function PainelDeInteresse({ startupId }: { startupId: string }) {
  const [estado, setEstado] = useState<ConexaoParaInvestidor | null>(null)
  const [aberto, setAberto] = useState(false)
  const [confirmar, setConfirmar] = useState(false)
  const [valor, setValor] = useState('')
  const [condicoes, setCondicoes] = useState('')
  const [pedido, setPedido] = useState<PedidoDaConexao>('NENHUM')
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const ler = useCallback(() => { conexaoComAStartup(startupId).then(setEstado).catch(() => setEstado(null)) }, [startupId])
  useEffect(() => { ler() }, [ler])

  if (!estado) return null
  if (estado.conexao) {
    const c = estado.conexao
    return (
      <section aria-label="Sua conexão" className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface p-3 text-sm">
        <span>Sua conexão: <strong>{NOMES_DA_SITUACAO_DA_CONEXAO[c.situacao]}</strong></span>
        {c.situacao === 'PENDENTE' && (
          <button type="button" className={CLASSE_LINK} onClick={() => void tentar(() => agirNaConexao(c.id, 'retirada')).then((e) => { setErro(e); ler() })}>
            Retirar interesse
          </button>
        )}
        <Link to="/conexoes" className={CLASSE_LINK}>Ver em Conexões</Link>
        {erro && <AlertaErro>{erro}</AlertaErro>}
      </section>
    )
  }
  if (!estado.podeManifestar) {
    return (
      <p className="rounded-md bg-warn-soft px-3 py-2 text-sm text-warn">
        {estado.impedimento} {estado.precisaVerificar && <Link to="/investidor/verificacao" className={CLASSE_LINK}>Verificar agora</Link>}
      </p>
    )
  }
  if (!aberto) {
    return <button type="button" className={`${CLASSE_BOTAO_PRIMARIO} self-start`} onClick={() => setAberto(true)}>Demonstrar interesse</button>
  }
  return (
    <form aria-label="Demonstrar interesse" className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 text-sm"
      onSubmit={(e) => {
        e.preventDefault()
        if (!confirmar) { setConfirmar(true); return }
        void tentar(() => demonstrarInteresse(startupId, { valor: valor ? Number(valor) : null, condicoes, pedido, mensagem }))
          .then((falha) => { setErro(falha); if (!falha) ler() })
      }}>
      <Campo rotulo="Valor preliminar (R$, opcional)" type="number" min={1} value={valor} onChange={(e) => setValor(e.target.value)} />
      <Campo rotulo="Condições preliminares (opcional)" value={condicoes} maxLength={1000} onChange={(e) => setCondicoes(e.target.value)} />
      <label className="flex flex-col gap-1">
        Pedido
        <select value={pedido} onChange={(e) => setPedido(e.target.value as PedidoDaConexao)} className="rounded-md border border-line px-2 py-1">
          {(Object.keys(NOMES_DO_PEDIDO) as PedidoDaConexao[]).map((p) => <option key={p} value={p}>{NOMES_DO_PEDIDO[p]}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        Mensagem curta (opcional)
        <textarea rows={2} maxLength={1000} value={mensagem} onChange={(e) => setMensagem(e.target.value)} className="rounded-md border border-line px-2 py-1" />
      </label>
      {confirmar && <p role="alert" className="rounded-md bg-warn-soft px-3 py-2 text-warn">{SEM_COMPROMISSO} Confirme para enviar.</p>}
      {erro && <AlertaErro>{erro}</AlertaErro>}
      <div className="flex gap-3">
        <button type="submit" className={CLASSE_BOTAO_PRIMARIO}>{confirmar ? 'Confirmar interesse' : 'Continuar'}</button>
        <button type="button" className={CLASSE_LINK} onClick={() => { setAberto(false); setConfirmar(false) }}>Cancelar</button>
      </div>
    </form>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 11:25
 * Cartão Jira: KAN-49
 * Título: Ações de uma conexão
 * Objetivo: Mostrar o que a parte pode fazer agora: avançar, encerrar com motivo e ver o histórico.
 * Decisões: Aceitar e recusar ficam no painel da startup (fundador administrador).
 */
function AcoesDaConexao({ c, aoMudar }: { c: ConexaoDoPainel; aoMudar: (erro: string | null) => void }) {
  const [motivos, setMotivos] = useState<{ codigo: string; rotulo: string }[]>([])
  const [motivo, setMotivo] = useState('')
  const [historico, setHistorico] = useState<MudancaDaConexao[] | null>(null)
  const proxima: Partial<Record<SituacaoDaConexao, SituacaoDaConexao>> = { MATCH: 'EM_ANALISE', EM_ANALISE: 'EM_NEGOCIACAO' }
  const podeEncerrar = c.situacao === 'MATCH' || c.situacao === 'EM_ANALISE' || c.situacao === 'EM_NEGOCIACAO'
  useEffect(() => {
    if (!podeEncerrar) return
    opcoesDaLista('MOTIVO_ENCERRAMENTO').then(setMotivos).catch(() => undefined)
  }, [podeEncerrar])
  const para = proxima[c.situacao]
  const [conversa, setConversa] = useState(false)
  const temConversa = podeEncerrar || c.situacao === 'INVESTIU'
  if (conversa) {
    return (
      <div className="flex flex-col items-start gap-2">
        <button type="button" className={CLASSE_LINK} onClick={() => setConversa(false)}>Fechar conversa</button>
        <div className="w-full"><ConversaDaConexao conexaoId={c.id} /></div>
      </div>
    )
  }
  if (historico) {
    return (
      <div className="flex flex-col items-start gap-2">
        <button type="button" className={CLASSE_LINK} onClick={() => setHistorico(null)}>Fechar histórico</button>
        <ol aria-label="Histórico da conexão" className="flex w-full flex-col gap-2 border-l-2 border-accent pl-4 text-sm leading-snug baixa:gap-1">
          {historico.map((h) => (
            <li key={h.em + h.para}>
              <strong>{h.de ? `${NOMES_DA_SITUACAO_DA_CONEXAO[h.de]} → ` : ''}{NOMES_DA_SITUACAO_DA_CONEXAO[h.para]}</strong>{' '}
              <span className="block text-[13px] text-muted">{FORMATO_DATA_HORA.format(new Date(h.em))}{h.por ? ` por ${h.por}` : ' (plataforma)'}</span>
            </li>
          ))}
        </ol>
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-3 text-sm baixa:gap-2">
      {para && (
        <button type="button" className={CLASSE_BOTAO_DESTAQUE} onClick={() => void tentar(() => agirNaConexao(c.id, 'avanco', { para })).then(aoMudar)}>
          <Icone nome="seta" className="h-5 w-5" />Passar para {NOMES_DA_SITUACAO_DA_CONEXAO[para].toLowerCase()}
        </button>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        {temConversa && (
          <button type="button" className={CLASSE_BOTAO_CONTORNO} onClick={() => setConversa(true)}><Icone nome="mensagem" className="h-5 w-5" />Mensagens</button>
        )}
        {podeEncerrar && <ProporReuniao conexaoId={c.id} aoPropor={aoMudar} />}
        <button type="button" className={CLASSE_BOTAO_CONTORNO} onClick={() => void historicoDaConexao(c.id).then(setHistorico).catch(() => undefined)}>
          <Icone nome="relogio" className="h-5 w-5" />Histórico
        </button>
      </div>
      {podeEncerrar && (
        <div className="flex gap-2 border-t border-line pt-3 baixa:pt-2">
          <select aria-label={`Motivo do encerramento com ${c.startup}`} value={motivo} onChange={(e) => setMotivo(e.target.value)}
            className="min-w-0 flex-1 rounded-md border border-line bg-surface px-3 py-2">
            <option value="">Motivo do encerramento</option>
            {motivos.map((m) => <option key={m.codigo} value={m.codigo}>{m.rotulo}</option>)}
          </select>
          <button type="button" className={CLASSE_BOTAO_CONTORNO} disabled={!motivo}
            onClick={() => void tentar(() => agirNaConexao(c.id, 'encerramento', { motivo })).then(aoMudar)}>Encerrar</button>
        </div>
      )}
    </div>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-46, KAN-49
 * Título: Ler tudo
 * Objetivo: Abrir em uma janela o conteúdo que não cabe no painel.
 * Decisões: Condições e mensagem podem ter 1.000 caracteres cada; mostrar tudo no painel criaria rolagem.
 */
function LerTudo({ titulo, botao = 'Ler tudo', children }: { titulo: string; botao?: string; children: ReactNode }) {
  const [aberta, setAberta] = useState(false)
  return (
    <>
      <button type="button" aria-label={`${botao}: ${titulo}`} className={`${CLASSE_LINK} shrink-0 text-[13px]`} onClick={() => setAberta(true)}>{botao}</button>
      {aberta && (
        <Janela rotulo={titulo} aoFechar={() => setAberta(false)}>
          <div className="flex w-full max-w-3xl flex-col gap-4 rounded-xl border border-line bg-surface p-6 text-base shadow-lg">
            <h2 className="font-display text-2xl font-bold tracking-tight">{titulo}</h2>
            <div className="whitespace-pre-line wrap-anywhere">{children}</div>
            <button type="button" autoFocus className={`${CLASSE_BOTAO_DESTAQUE} self-end`} onClick={() => setAberta(false)}>Fechar</button>
          </div>
        </Janela>
      )}
    </>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 02/12/2026
 * Hora: 00:32
 * Cartão Jira: KAN-46, KAN-47, KAN-49, KAN-173
 * Título: Detalhes do interesse
 * Objetivo: Mostrar valor, pedido, condições, mensagem, motivo e contatos da conexão.
 * Decisões: Contatos só a partir do Match (servidor). Texto longo mostra o começo e "Ler tudo"; com mais de um contato, os
 *           outros ficam na janela. Em cartões, todos têm o mesmo tamanho e dividem a largura em partes iguais (pedido
 *           do PO): colunas iguais que se ajustam à largura e linhas da mesma altura.
 */
function DetalhesDoInteresse({ c, emCartoes = false }: { c: ConexaoDoPainel; emCartoes?: boolean }) {
  const textos: [string, NomeDoIcone, string | null][] = [['Condições', 'documento', c.condicoes], ['Mensagem', 'mensagem', c.mensagem], ['Seu motivo', 'bandeira', c.motivo]]
  const [contato] = c.contatos
  const item = `min-w-0 ${emCartoes ? 'rounded-md border border-line p-3 baixa:px-3 baixa:py-1.5' : ''}`
  const titulo = (icone: NomeDoIcone, rotulo: string) => (
    <dt className="flex items-center gap-2 text-[13px] text-muted">{emCartoes && <Icone nome={icone} className="h-5 w-5 text-fg" />}{rotulo}</dt>
  )
  return (
    <dl className={`grid gap-2 text-sm leading-snug baixa:gap-1 baixa:leading-tight ${emCartoes ? 'auto-rows-fr grid-cols-[repeat(auto-fit,minmax(min(15rem,100%),1fr))]' : 'sm:grid-cols-2'}`}>
      {c.valorPreliminar !== null && <div className={item}>{titulo('carteira', 'Valor preliminar')}<dd className="font-semibold">{REAIS.format(c.valorPreliminar)}</dd></div>}
      <div className={item}>{titulo('aperto', 'Pedido')}<dd className="font-semibold">{NOMES_DO_PEDIDO[c.pedido]}</dd></div>
      {textos.map(([rotulo, icone, texto]) => texto && (
        <div key={rotulo} className={`${item} ${emCartoes ? '' : 'sm:col-span-2'}`}>
          {titulo(icone, rotulo)}
          <dd className="flex items-end gap-2">
            <span className="line-clamp-2 min-w-0 flex-1 wrap-anywhere baixa:line-clamp-1">{texto}</span>
            {texto.length > 40 && <LerTudo titulo={rotulo}>{texto}</LerTudo>}
          </dd>
        </div>
      ))}
      {contato && (
        <div className={`${item} ${emCartoes ? '' : 'sm:col-span-2'}`}>
          {titulo('perfil', 'Contato')}
          <dd className="flex items-end gap-2">
            <span className="min-w-0 flex-1 truncate" title={`${contato.nome} · ${contato.email}`}>{contato.nome} · {contato.email}</span>
            {c.contatos.length > 1 && (
              <LerTudo titulo="Contatos" botao={`Ver os ${c.contatos.length}`}>
                <ul className="grid gap-2 sm:grid-cols-2">{c.contatos.map((k) => <li key={k.email ?? k.nome}><strong className="block">{k.nome}</strong>{k.email}</li>)}</ul>
              </LerTudo>
            )}
          </dd>
        </div>
      )}
    </dl>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-47, KAN-49
 * Título: Partes da conexão
 * Objetivo: Alternar entre os detalhes e o andamento da conexão.
 * Decisões: A mesma peça serve para a startup e para o investidor.
 */
function PartesDaConexao({ andamento, aoMudar }: { andamento: boolean; aoMudar: (andamento: boolean) => void }) {
  return (
    <div role="group" aria-label="Partes da manifestação" className="flex flex-wrap gap-2">
      {[false, true].map((v) => (
        <button key={String(v)} type="button" aria-pressed={v === andamento} onClick={() => aoMudar(v)}
          className={`rounded-full border px-4 py-1.5 font-semibold baixa:py-1 ${v === andamento ? 'border-ink bg-ink text-white ring-1 ring-accent' : 'border-line hover:border-accent'}`}>
          {v ? 'Andamento' : 'Detalhes'}
        </button>
      ))}
    </div>
  )
}

const CAMINHO: SituacaoDaConexao[] = ['PENDENTE', 'MATCH', 'EM_ANALISE', 'EM_NEGOCIACAO', 'INVESTIU']

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-49
 * Título: Caminho da conexão
 * Objetivo: Mostrar em que etapa a conexão está, do interesse ao investimento.
 * Decisões: Conexão recusada, retirada, expirada ou encerrada saiu do caminho e mostra só a situação.
 */
function CaminhoDaConexao({ situacao }: { situacao: SituacaoDaConexao }) {
  const posicao = CAMINHO.indexOf(situacao)
  if (posicao < 0) {
    return <p className="flex items-center gap-2 rounded-md bg-surface-2 px-3 py-2 font-semibold"><Icone nome="bandeira" className="h-5 w-5" />{NOMES_DA_SITUACAO_DA_CONEXAO[situacao]}</p>
  }
  return (
    <ol aria-label="Etapas da conexão" className="grid grid-cols-5 gap-1 text-center text-[11px] leading-tight sm:text-[13px] baixa:text-xs">
      {CAMINHO.map((s, i) => (
        <li key={s} aria-current={i === posicao ? 'step' : undefined} className={i === posicao ? 'font-semibold' : 'text-muted'}>
          <span aria-hidden="true" className={`mb-1 block h-2 rounded-full ${i <= posicao ? 'bg-accent' : 'bg-surface-2'}`} />
          {NOMES_DA_SITUACAO_DA_CONEXAO[s]}
        </li>
      ))}
    </ol>
  )
}

const FINAIS: SituacaoDaConexao[] = ['INVESTIU', 'RECUSADA', 'RETIRADA', 'EXPIRADA', 'ENCERRADA']
type GrupoDeConexoes = 'TODAS' | 'AGUARDAM' | 'ANDAMENTO' | 'FINALIZADAS'
const GRUPOS: { id: GrupoDeConexoes; icone: NomeDoIcone; titulo: string; tem: (c: ConexaoDoPainel) => boolean }[] = [
  { id: 'TODAS', icone: 'conexoes', titulo: 'Todas', tem: () => true },
  { id: 'AGUARDAM', icone: 'sino', titulo: 'Aguardam você', tem: (c) => c.aguardaVoce },
  { id: 'ANDAMENTO', icone: 'aperto', titulo: 'Em andamento', tem: (c) => !FINAIS.includes(c.situacao) },
  { id: 'FINALIZADAS', icone: 'bandeira', titulo: 'Finalizadas', tem: (c) => FINAIS.includes(c.situacao) },
]

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-49, KAN-183
 * Título: Painel de conexões do investidor
 * Objetivo: Ver as conexões da pessoa ou da organização, com pendências, contatos e ações.
 * Decisões: A faixa mostra os totais e filtra a lista; também dá para filtrar por situação. A lista fica em páginas, com o
 *           detalhe ao lado. Se a situação filtrada deixar de existir, a lista volta a mostrar todas.
 */
export function PaginaConexoes() {
  const [itens, setItens] = useState<ConexaoDoPainel[] | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [versao, setVersao] = useState(0)
  const [filtro, setFiltro] = useState<GrupoDeConexoes | SituacaoDaConexao>('TODAS')
  const [escolhida, setEscolhida] = useState<string | null>(null)
  const [andamento, setAndamento] = useState(false)
  useEffect(() => {
    let ativo = true
    minhasConexoes().then((i) => { if (ativo) setItens(i) })
      .catch((e: unknown) => { if (ativo) setErro(e instanceof Error ? e.message : 'Não foi possível carregar.') })
    return () => { ativo = false }
  }, [versao])
  const situacoes = [...new Set((itens ?? []).map((i) => i.situacao))]
  const grupo = GRUPOS.find((g) => g.id === filtro)
  const situacao = situacoes.find((s) => s === filtro)
  const filtradas = (itens ?? []).filter((i) => (situacao ? i.situacao === situacao : (grupo ?? GRUPOS[0]).tem(i)))
  const lista = usePaginas(filtradas, 4)
  const c = lista.visiveis.find((i) => i.id === escolhida) ?? lista.visiveis[0]
  const filtrar = (f: GrupoDeConexoes | SituacaoDaConexao) => { setFiltro(f); lista.setPagina(0); setAndamento(false) }

  return (
    <section className={`${CLASSE_TELA_DE_TRABALHO} text-sm`}>
      <AvisoFlutuante erro={erro} aoFechar={() => setErro(null)} />
      <header className="flex flex-col gap-4 rounded-xl bg-ink p-5 text-white lg:flex-row lg:items-center lg:justify-between baixa:px-5 baixa:py-3">
        <div className="shrink-0">
          <h1 className="font-display text-3xl font-bold tracking-tight baixa:text-2xl">Conexões</h1>
          <p className="text-white/75">Do interesse ao investimento</p>
        </div>
        <div role="group" aria-label="Filtrar conexões" className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {GRUPOS.map((g) => {
            const ativo = !situacao && (grupo ?? GRUPOS[0]).id === g.id
            return (
              <button key={g.id} type="button" aria-pressed={ativo} onClick={() => filtrar(g.id)}
                className={`flex items-center gap-3 rounded-md border px-3 py-2 text-left leading-tight focus-visible:outline-accent baixa:py-1.5 ${
                  ativo ? 'border-accent bg-accent text-on-accent' : 'border-white/25 hover:border-accent'}`}>
                <Icone nome={g.icone} className="h-6 w-6 lg:hidden xl:block" />
                <span><strong className="block text-xl leading-none tabular-nums">{(itens ?? []).filter(g.tem).length}</strong>{' '}{g.titulo}</span>
              </button>
            )
          })}
        </div>
      </header>

      {itens?.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-line bg-surface p-8 text-center text-base lg:flex-1">
          <span className="flex h-20 w-20 items-center justify-center rounded-lg bg-accent text-on-accent"><Icone nome="aperto" className="h-12 w-12" /></span>
          <h2 className="font-display text-2xl font-bold">Nenhuma conexão ainda</h2>
          <p className="max-w-md text-muted">Encontre uma startup do seu interesse e faça o primeiro contato.</p>
          <Link to="/catalogo" className={CLASSE_BOTAO_DESTAQUE}>Abrir o catálogo</Link>
        </div>
      ) : itens && (
        <div className="grid gap-4 lg:flex-1 lg:grid-cols-[minmax(0,0.420fr)_minmax(0,1fr)] baixa:gap-2">
          <div className="flex min-w-0 flex-col gap-3 rounded-xl border border-line bg-surface p-4 baixa:gap-2 baixa:p-3">
            <select aria-label="Situação" value={situacao ?? ''} onChange={(e) => filtrar((e.target.value || 'TODAS') as GrupoDeConexoes | SituacaoDaConexao)}
              className="rounded-md border border-line bg-surface px-3 py-2">
              <option value="">Filtrar por situação</option>
              {situacoes.map((s) => <option key={s} value={s}>{NOMES_DA_SITUACAO_DA_CONEXAO[s]}</option>)}
            </select>
            {filtradas.length === 0 && <p className="text-muted">Nenhuma conexão neste filtro.</p>}
            <ul aria-label="Minhas conexões" className="flex flex-col gap-2 lg:flex-1">
              {lista.visiveis.map((i) => (
                <li key={i.id}>
                  <button type="button" aria-pressed={i.id === c?.id} aria-controls="detalhe-da-conexao" onClick={() => { setEscolhida(i.id); setAndamento(false) }}
                    className={`flex w-full items-center gap-3 rounded-md border p-3 text-left leading-snug baixa:p-2 ${
                      i.id === c?.id ? 'border-accent ring-1 ring-accent' : 'border-line hover:border-accent'}`}>
                    <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-ink text-lg font-bold text-accent">{i.startup.slice(0, 1).toUpperCase()}</span>
                    <span className="min-w-0 flex-1">
                      <strong className="block truncate text-base" title={i.startup}>{i.startup}</strong>{' '}
                      <span className="block text-[13px] leading-tight text-muted">{NOMES_DA_SITUACAO_DA_CONEXAO[i.situacao]}{i.aguardaVoce && ' · aguarda você'}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="self-center"><Paginador rotulo="Páginas de conexões" pagina={lista.pagina} total={lista.total} aoMudar={lista.setPagina} /></div>
          </div>

          {c && (
            <section id="detalhe-da-conexao" aria-label="Detalhes da conexão" className="flex min-w-0 flex-col gap-4 rounded-xl border border-line bg-surface p-5 xl:px-7 baixa:gap-2 baixa:py-3">
              <header className="flex items-start justify-between gap-4 leading-snug">
                <div className="min-w-0">
                  <h2 title={c.startup} className="truncate font-display text-2xl font-bold leading-tight baixa:text-xl">{c.startup}</h2>
                  <p className="text-[13px] text-muted">
                    {c.aguardaVoce && <strong className="mr-2 text-fg">Aguarda você</strong>}
                    Atualizada em {FORMATO_DATA_HORA.format(new Date(c.atualizadaEm))}{c.feitaPor && ` · por ${c.feitaPor}`}
                  </p>
                </div>
                <Link to={`/catalogo/startups/${c.startupId}`} className={`${CLASSE_LINK} shrink-0`}>Ver startup</Link>
              </header>
              <CaminhoDaConexao situacao={c.situacao} />
              <PartesDaConexao andamento={andamento} aoMudar={setAndamento} />
              <div className="lg:flex-1">
                {andamento
                  ? <AcoesDaConexao key={c.id} c={c} aoMudar={(e) => { setErro(e); setVersao((v) => v + 1) }} />
                  : <DetalhesDoInteresse c={c} emCartoes />}
              </div>
              <p className="border-t border-line pt-3 text-[13px] leading-snug text-muted baixa:pt-2">{SEM_COMPROMISSO}</p>
            </section>
          )}
        </div>
      )}
    </section>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 11:25
 * Cartão Jira: KAN-47, KAN-48, KAN-49, KAN-67
 * Título: Conexões da startup
 * Objetivo: Mostrar à equipe as manifestações recebidas (com resumo do investidor e filtro por situação), deixar o
 *           fundador administrador aceitar ou recusar, avançar e encerrar, e gerenciar bloqueios e a exigência de
 *           investidor verificado.
 * Decisões: Recusa com motivo opcional, que o investidor não vê. Em 30/11/2026: lista em páginas com o detalhe ao lado, e
 *           bloqueios em outra aba, para caber na janela.
 */
export function ConexoesDaStartup({ startupId, admin }: { startupId: string; admin: boolean }) {
  const [filtro, setFiltro] = useState<SituacaoDaConexao | ''>('')
  const [itens, setItens] = useState<ConexaoDoPainel[] | null>(null)
  const [bloqueios, setBloqueios] = useState<PainelDeBloqueios | null>(null)
  const [motivosRecusa, setMotivosRecusa] = useState<{ codigo: string; rotulo: string }[]>([])
  const [recusa, setRecusa] = useState<Record<string, string>>({})
  const [tipoBloqueio, setTipoBloqueio] = useState<'PESSOA' | 'ORGANIZACAO'>('PESSOA')
  const [alvo, setAlvo] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [versao, setVersao] = useState(0)
  const [parte, setParte] = useState<'interesses' | 'regras'>('interesses')
  const [escolhida, setEscolhida] = useState<string | null>(null)
  const [andamento, setAndamento] = useState(false)
  const lista = usePaginas(itens ?? [], 4)
  const bloqueados = usePaginas(bloqueios?.ativos ?? [], 3)
  const historico = usePaginas(bloqueios?.historico ?? [], 3)
  const recarregar = (e: string | null) => { setErro(e); setVersao((v) => v + 1) }

  useEffect(() => {
    let ativo = true
    conexoesDaStartup(startupId, filtro).then((i) => { if (ativo) setItens(i) })
      .catch((e: unknown) => { if (ativo) setErro(e instanceof Error ? e.message : 'Não foi possível carregar.') })
    bloqueiosDaStartup(startupId).then((b) => { if (ativo) setBloqueios(b) }).catch(() => undefined)
    return () => { ativo = false }
  }, [startupId, filtro, versao])
  useEffect(() => { opcoesDaLista('MOTIVO_RECUSA').then(setMotivosRecusa).catch(() => undefined) }, [])

  const c = lista.visiveis.find((i) => i.id === escolhida) ?? lista.visiveis[0]
  const inv = c?.investidor
  const nomeDe = (i: ConexaoDoPainel) => (i.investidor?.organizacao ? `${i.investidor.organizacao} (por ${i.investidor.pessoa})` : i.investidor?.pessoa ?? 'Investidor')
  const noAndamento = andamento && c?.situacao !== 'PENDENTE'

  return (
    <section aria-label="Conexões" className="flex flex-col gap-4 text-sm lg:flex-1 baixa:gap-2">
      <AvisoFlutuante erro={erro} aoFechar={() => setErro(null)} />
      <Abas rotulo="Partes das conexões" atual={parte} aoMudar={setParte}
        itens={[{ id: 'interesses', icone: 'aperto', titulo: 'Interesses recebidos' }, { id: 'regras', icone: 'equipe', titulo: 'Quem pode se conectar' }]} />

      {parte === 'interesses' && (
        <div className="grid gap-4 lg:flex-1 lg:grid-cols-[170px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-2">
            <select aria-label="Situação" value={filtro} onChange={(e) => setFiltro(e.target.value as SituacaoDaConexao | '')}
              className="rounded-md border border-line bg-surface px-3 py-2">
              <option value="">Todas as situações</option>
              {(['PENDENTE', 'MATCH', 'RECUSADA'] as SituacaoDaConexao[]).map((s) => <option key={s} value={s}>{NOMES_DA_SITUACAO_DA_CONEXAO[s]}</option>)}
            </select>
            {itens && itens.length === 0 && <p className="text-muted">Nenhuma manifestação nesta situação.</p>}
            <ul aria-label="Manifestações recebidas" className="flex flex-col gap-2 lg:flex-1 baixa:gap-1.5">
              {lista.visiveis.map((i) => (
                <li key={i.id}>
                  <button type="button" aria-pressed={i.id === c?.id} aria-controls="detalhe-da-conexao" onClick={() => { setEscolhida(i.id); setAndamento(false) }}
                    className={`flex w-full flex-col rounded-md border px-3 py-2.5 text-left leading-snug baixa:py-1.5 ${
                      i.id === c?.id ? 'border-accent ring-1 ring-accent' : 'border-line hover:border-accent'}`}>
                    <strong className="w-full truncate" title={nomeDe(i)}>{nomeDe(i)}</strong>
                    <span className="text-[13px] text-muted">{NOMES_DA_SITUACAO_DA_CONEXAO[i.situacao]}{i.aguardaVoce && ' · aguarda você'}</span>
                  </button>
                </li>
              ))}
            </ul>
            <Paginador rotulo="Páginas de manifestações" pagina={lista.pagina} total={lista.total} aoMudar={lista.setPagina} />
          </div>

          {c ? (
            <section id="detalhe-da-conexao" aria-label="Detalhes da manifestação" className="flex min-w-0 flex-col gap-3 rounded-md border border-line p-4 baixa:gap-2 baixa:p-3">
              <header className="leading-snug">
                <h2 title={nomeDe(c)} className="line-clamp-2 font-display text-xl font-bold leading-tight baixa:line-clamp-1 baixa:text-lg">{nomeDe(c)}</h2>
                <p className="text-[13px] text-muted">{NOMES_DA_SITUACAO_DA_CONEXAO[c.situacao]} · {FORMATO_DATA_HORA.format(new Date(c.criadaEm))}</p>
              </header>
              {c.situacao !== 'PENDENTE' && (
                <PartesDaConexao andamento={noAndamento} aoMudar={setAndamento} />
              )}
              {!noAndamento && (
                <>
                  {inv && (
                    <p className="text-[13px] leading-snug text-muted">
                      {[inv.tipo, inv.selo === 'VERIFICADO' ? 'verificado' : 'não verificado',
                        inv.ticketMinimo !== null && inv.ticketMaximo !== null ? `ticket ${REAIS.format(inv.ticketMinimo)} a ${REAIS.format(inv.ticketMaximo)}` : null,
                        inv.lideranca === 'LIDERA' || inv.lideranca === 'AMBOS' ? 'lidera rodadas' : null].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  <div className="lg:flex-1"><DetalhesDoInteresse c={c} /></div>
                  {admin && c.situacao === 'PENDENTE' && (
                    <div className="flex flex-col gap-2 border-t border-line pt-3 baixa:pt-2">
                      <button type="button" className={CLASSE_BOTAO_DESTAQUE} onClick={() => void tentar(() => agirNaConexao(c.id, 'aceite')).then(recarregar)}>Aceitar (Match)</button>
                      <div className="flex gap-2">
                        <select aria-label="Motivo da recusa (só para a plataforma)" value={recusa[c.id] ?? ''} onChange={(e) => setRecusa({ ...recusa, [c.id]: e.target.value })}
                          className="min-w-0 flex-1 rounded-md border border-line bg-surface px-3 py-2">
                          <option value="">Motivo (opcional)</option>
                          {motivosRecusa.map((m) => <option key={m.codigo} value={m.codigo}>{m.rotulo}</option>)}
                        </select>
                        <button type="button" className={CLASSE_BOTAO_CONTORNO}
                          onClick={() => void tentar(() => agirNaConexao(c.id, 'recusa', { motivo: recusa[c.id] || null })).then(recarregar)}>Recusar</button>
                      </div>
                    </div>
                  )}
                </>
              )}
              {noAndamento && <AcoesDaConexao key={c.id} c={c} aoMudar={recarregar} />}
            </section>
          ) : itens && (
            <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-line p-6 text-center text-muted">
              <Icone nome="aperto" className="h-12 w-12 text-accent" />Os interesses dos investidores aparecem aqui.
            </div>
          )}
        </div>
      )}

      {parte === 'regras' && bloqueios && (
        <section aria-label="Bloqueios" className="flex flex-col gap-4 lg:flex-1 baixa:gap-2">
          <label className="flex cursor-pointer items-center gap-3 rounded-md border border-line p-4 text-base has-checked:border-accent has-checked:ring-1 has-checked:ring-accent baixa:p-2.5 baixa:text-sm">
            <input type="checkbox" className="h-5 w-5 shrink-0 accent-accent" checked={bloqueios.apenasVerificados} disabled={!admin}
              onChange={(e) => void tentar(() => definirApenasVerificados(startupId, e.target.checked)).then(recarregar)} />
            Aceitar interesse só de investidores verificados
          </label>
          {admin && (
            <form aria-label="Bloquear" className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.200fr)_auto]"
              onSubmit={(e) => { e.preventDefault(); void tentar(() => bloquear(startupId, tipoBloqueio, alvo)).then((f) => { recarregar(f); if (!f) setAlvo('') }) }}>
              <Selecao vazio={null} rotulo="Tipo do bloqueio" value={tipoBloqueio} onChange={(e) => setTipoBloqueio(e.target.value as 'PESSOA' | 'ORGANIZACAO')}
                opcoes={[{ codigo: 'PESSOA', rotulo: 'Pessoa (e-mail)' }, { codigo: 'ORGANIZACAO', rotulo: 'Organização (CNPJ)' }]} />
              <Campo rotulo={tipoBloqueio === 'PESSOA' ? 'E-mail' : 'CNPJ'} value={alvo} onChange={(e) => setAlvo(e.target.value)} />
              <button type="submit" className={CLASSE_BOTAO_DESTAQUE} disabled={!alvo.trim()}>Bloquear</button>
            </form>
          )}
          <p className="text-[13px] leading-snug text-muted">Quem for bloqueado deixa de ver a startup e não pode demonstrar interesse. A pessoa não é avisada.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-2 baixa:gap-1">
              <h2 className="font-semibold">Bloqueados</h2>
              {bloqueios.ativos.length === 0 && <p className="text-muted">Ninguém bloqueado.</p>}
              <ul aria-label="Bloqueados" className="flex flex-col gap-2 baixa:gap-1">
                {bloqueados.visiveis.map((b) => (
                  <li key={b.tipo + b.alvoId} className="flex items-center justify-between gap-2 rounded-md border border-line px-3 py-1.5">
                    <span className="truncate" title={b.rotulo}>{b.rotulo}</span>
                    {admin && <button type="button" className={CLASSE_LINK}
                      onClick={() => void tentar(() => desbloquear(startupId, b.tipo, b.alvoId)).then(recarregar)}>Desbloquear</button>}
                  </li>
                ))}
              </ul>
              <Paginador rotulo="Páginas de bloqueados" pagina={bloqueados.pagina} total={bloqueados.total} aoMudar={bloqueados.setPagina} />
            </div>
            {bloqueios.historico.length > 0 && (
              <div className="flex min-w-0 flex-col gap-2 baixa:gap-1">
                <h2 className="font-semibold">Histórico</h2>
                <ol className="flex flex-col gap-1 text-[13px] leading-snug text-muted">
                  {historico.visiveis.map((h) => <li key={h.em + h.rotulo}>{FORMATO_DATA_HORA.format(new Date(h.em))}: {h.acao.toLowerCase()} de {h.rotulo}{h.por && ` por ${h.por}`}</li>)}
                </ol>
                <Paginador rotulo="Páginas do histórico" pagina={historico.pagina} total={historico.total} aoMudar={historico.setPagina} />
              </div>
            )}
          </div>
        </section>
      )}
      <p className="text-[13px] leading-snug text-muted">
        {admin ? '' : 'Só o fundador administrador aceita, recusa e bloqueia. '}{SEM_COMPROMISSO} O Match não libera as informações confidenciais.
      </p>
    </section>
  )
}
