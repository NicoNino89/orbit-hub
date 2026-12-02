import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router'
import { FORMATO_DATA_HORA } from '../admin/datas'
import { opcoesDaLista } from '../api/organizacoes'
import {
  type DadosDoPerfil, type Lideranca, lerPerfil, type Maturidade, NOMES_DA_LIDERANCA, NOMES_DA_MATURIDADE, NOMES_DA_PARTICIPACAO,
  type ParticipacaoNaGestao, pularOnboarding, salvarPerfil, type SituacaoDoPerfil,
} from '../api/perfilDeInvestimento'
import { useSessao } from '../sessao/contexto'
import { useAtuacao } from '../sessao/atuacao'
import { CidadeVertical } from '../publico/CidadeVertical'
import { AvisoFlutuante } from '../ui/AvisoFlutuante'
import { AlertaErro, Campo } from '../ui/Campo'
import { CLASSE_BOTAO_CONTORNO, CLASSE_BOTAO_DESTAQUE, CLASSE_LINK, CLASSE_TELA_DE_TRABALHO } from '../ui/estilos'
import { primeiroInvalido } from '../ui/formulario'
import { Icone, type NomeDoIcone } from '../ui/Icones'
import { Opcoes } from '../ui/Opcoes'
import { Selecao } from '../ui/Selecao'
import { ResumoDoPerfil } from './ResumoDoPerfil'

type Opcao = { codigo: string; rotulo: string; grupo?: string | null }
type Etapa = 'resumo' | 'investidor' | 'atuacao' | 'segmentos' | 'momento' | 'localizacao' | 'negocios' | 'preferencias'

const ETAPAS: { id: Etapa; icone: NomeDoIcone; titulo: string; texto: string; opcional?: boolean }[] = [
  { id: 'investidor', icone: 'perfil', titulo: 'Investidor', texto: 'Quem investe e quanto costuma investir.' },
  { id: 'atuacao', icone: 'aperto', titulo: 'Forma de atuar', texto: 'Seu papel nas rodadas, na gestão e nos contratos.' },
  { id: 'segmentos', icone: 'explorar', titulo: 'Segmentos', texto: 'Os setores que fazem parte da sua tese.' },
  { id: 'momento', icone: 'raio', titulo: 'Momento', texto: 'Quando você entra na rodada e no negócio.' },
  { id: 'localizacao', icone: 'local', titulo: 'Localização', texto: 'Escolha uma região para ver os estados.' },
  { id: 'negocios', icone: 'maleta', titulo: 'Negócios', texto: 'Modelos e modalidades de que você mais gosta.', opcional: true },
  { id: 'preferencias', icone: 'filtros', titulo: 'Preferências', texto: 'Outros detalhes sobre como você investe.', opcional: true },
]
const RESUMO = { id: 'resumo', icone: 'documento', titulo: 'Resumo', texto: 'O catálogo usa este perfil na próxima vez que for aberto.', opcional: undefined } as const

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 17:04
 * Cartão Jira: KAN-19
 * Título: Completar o perfil recebido
 * Objetivo: Preencher com vazio o que o perfil recebido não trouxer, para o formulário nunca ler campo ausente.
 * Decisões: As preferências complementares também são completadas.
 */
function completar(perfil: DadosDoPerfil): DadosDoPerfil {
  return { ...VAZIO, ...perfil, complementares: { ...VAZIO.complementares, ...perfil.complementares } }
}

const REGIOES: Record<string, string> = {
  NORTE: 'Norte', NORDESTE: 'Nordeste', CENTRO_OESTE: 'Centro-Oeste', SUDESTE: 'Sudeste', SUL: 'Sul', EXTERIOR: 'Exterior',
}

const VAZIO: DadosDoPerfil = {
  tipo: '', tipoOutro: null, ticketMinimo: 0, ticketMaximo: 0, lideranca: 'AMBOS', followOn: false,
  participacaoNaGestao: 'NAO_PARTICIPA', instrumentos: [], segmentos: [], estagios: [], maturidades: [], localizacoes: [],
  complementares: { modelos: [], modalidades: [], horizonte: null, perfilRisco: null, experiencia: null, interesses: [] },
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 17:06
 * Cartão Jira: KAN-20
 * Título: Perfil de investimento
 * Objetivo: Informar o tipo de investidor, o ticket, a liderança, o follow-on, a participação na gestão e os
 *           instrumentos aceitos, da pessoa ou da organização em nome da qual ela atua.
 * Decisões: Recarrega quando a atuação muda. Na organização, o tipo é o dela (só exibido) e quem não é administrador vê
 *           o formulário bloqueado, com a explicação. Na pessoa física, o tipo é investidor-anjo ou outro. A tese
 *           (segmentos, estágios da rodada, maturidade do negócio e localização, KAN-18) faz parte do mesmo formulário.
 *           No modo onboarding, a pessoa pode pular por agora; salvar ou pular leva à área do investidor. As
 *           preferências complementares (KAN-19) ficam numa seção opcional, recolhida no onboarding. Fora do
 *           onboarding, o resumo do perfil salvo é a primeira tela (KAN-20). Em 30/11/2026, o formulário foi dividido em
 *           sete etapas, para mostrar poucas opções por vez e caber na janela. Dá para salvar em qualquer etapa; um
 *           campo inválido abre a etapa dele.
 */
export function PaginaPerfilDeInvestimento({ onboarding = false }: { onboarding?: boolean }) {
  const navegar = useNavigate()
  const { estado } = useSessao()
  const { atuacao, versao } = useAtuacao(estado.status === 'autenticado' ? estado.usuario.id : null)
  const [situacao, setSituacao] = useState<SituacaoDoPerfil | null>(null)
  const [dados, setDados] = useState<DadosDoPerfil>(VAZIO)
  const [tipos, setTipos] = useState<Opcao[]>([])
  const [instrumentos, setInstrumentos] = useState<Opcao[]>([])
  const [segmentos, setSegmentos] = useState<Opcao[]>([])
  const [estagios, setEstagios] = useState<Opcao[]>([])
  const [localizacoes, setLocalizacoes] = useState<Opcao[]>([])
  const [listasComplementares, setListasComplementares] = useState<Record<string, Opcao[]>>({})
  const [erro, setErro] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [etapa, setEtapa] = useState<Etapa>('investidor')
  const [regiao, setRegiao] = useState<string | null>(null)

  useEffect(() => {
    opcoesDaLista('TIPO_INVESTIDOR').then(setTipos).catch(() => setTipos([]))
    opcoesDaLista('INSTRUMENTO').then(setInstrumentos).catch(() => setInstrumentos([]))
    opcoesDaLista('SEGMENTO').then(setSegmentos).catch(() => setSegmentos([]))
    opcoesDaLista('ESTAGIO_RODADA').then(setEstagios).catch(() => setEstagios([]))
    opcoesDaLista('LOCALIZACAO').then(setLocalizacoes).catch(() => setLocalizacoes([]))
    for (const lista of ['MODELO_NEGOCIO', 'MODALIDADE_INVESTIMENTO', 'HORIZONTE_INVESTIMENTO', 'PERFIL_RISCO', 'EXPERIENCIA_INVESTIDOR', 'INTERESSE_ESTRATEGICO']) {
      opcoesDaLista(lista).then((r) => setListasComplementares((atual) => ({ ...atual, [lista]: r }))).catch(() => undefined)
    }
  }, [])

  useEffect(() => {
    let ativo = true
    lerPerfil()
      .then((s) => {
        if (!ativo) return
        setSituacao(s)
        setDados(s.perfil ? completar(s.perfil) : { ...VAZIO, tipo: s.tipoFixo ?? '' })
        setEtapa(s.perfil && !onboarding ? 'resumo' : 'investidor')
        setErro(null)
        setAviso(null)
      })
      .catch((e: unknown) => { if (ativo) setErro(e instanceof Error ? e.message : 'Não foi possível carregar.') })
    return () => { ativo = false }
  }, [versao, onboarding])

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 24/11/2026
   * Hora: 14:25
   * Cartão Jira: KAN-18
   * Título: Salvar
   * Objetivo: Enviar o perfil e mostrar a confirmação.
   * Decisões: A resposta do servidor substitui o formulário. No onboarding, segue para a área do investidor.
   */
  async function salvar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const invalido = primeiroInvalido(e.currentTarget)
    if (invalido) {
      flushSync(() => { if (invalido.etapa) setEtapa(invalido.etapa as Etapa) })
      invalido.campo.reportValidity()
      return
    }
    setSalvando(true)
    try {
      const s = await salvarPerfil(dados)
      setSituacao(s)
      if (s.perfil) setDados(completar(s.perfil))
      setErro(null)
      setAviso('Perfil salvo.')
      if (onboarding) void navegar('/investidor')
      else setEtapa('resumo')
    } catch (falha) {
      setAviso(null)
      setErro(falha instanceof Error ? falha.message : 'Não foi possível salvar.')
    } finally {
      setSalvando(false)
    }
  }

  if (!situacao) return erro ? <AlertaErro>{erro}</AlertaErro> : <p className="text-muted">Carregando…</p>
  const bloqueado = !situacao.podeEditar
  const rotuloDoTipo = (codigo: string) => tipos.find((t) => t.codigo === codigo)?.rotulo ?? codigo
  const comp = dados.complementares
  const mudarComp = (parte: Partial<typeof comp>) => setDados({ ...dados, complementares: { ...comp, ...parte } })
  const trocar = (lista: string[], codigo: string) => (lista.includes(codigo) ? lista.filter((c) => c !== codigo) : [...lista, codigo])
  const etapas = situacao.perfil && !onboarding ? [RESUMO, ...ETAPAS] : ETAPAS
  const posicao = Math.max(0, etapas.findIndex((e) => e.id === etapa))
  const atual = etapas[posicao]
  const prontas: Partial<Record<Etapa, boolean>> = {
    investidor: Boolean(dados.tipo || situacao.tipoFixo) && dados.ticketMinimo > 0 && dados.ticketMaximo > 0,
    atuacao: dados.instrumentos.length > 0, segmentos: dados.segmentos.length > 0, momento: dados.estagios.length > 0, localizacao: dados.localizacoes.length > 0,
  }
  const regioes = [...new Set(localizacoes.map((l) => l.grupo ?? 'EXTERIOR'))]
  const estadosDa = (regiao: string) => localizacoes.filter((l) => (l.grupo ?? 'EXTERIOR') === regiao).map((l) => l.codigo)
  const regiaoAberta = regiao ?? regioes[0]
  const marcarRegiao = (regiao: string) => {
    const daRegiao = estadosDa(regiao)
    const todos = daRegiao.every((c) => dados.localizacoes.includes(c))
    setDados({
      ...dados,
      localizacoes: todos ? dados.localizacoes.filter((c) => !daRegiao.includes(c)) : [...new Set([...dados.localizacoes, ...daRegiao])],
    })
  }

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 24/11/2026
   * Hora: 14:25
   * Cartão Jira: KAN-18
   * Título: Pular por agora
   * Objetivo: Registrar que a pessoa vai completar a tese depois e seguir para a área do investidor.
   * Decisões: Erro aparece no alerta.
   */
  async function pular() {
    try {
      await pularOnboarding()
      void navegar('/investidor')
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível pular.')
    }
  }

  return (
    <section className={CLASSE_TELA_DE_TRABALHO}>
      <AvisoFlutuante erro={erro} aviso={aviso} aoFechar={() => { setErro(null); setAviso(null) }} />
      <div className="grid gap-4 lg:flex-1 lg:grid-cols-[minmax(0,0.380fr)_minmax(0,1fr)]">
        <div className="relative overflow-hidden rounded-xl bg-ink text-white">
          <CidadeVertical />
          <div className="relative flex flex-col gap-5 p-5 xl:p-7 baixa:gap-3 baixa:p-5">
            <p className="font-display text-2xl font-bold leading-tight baixa:text-xl">Sua forma <span className="block text-3xl text-accent xl:text-4xl baixa:text-3xl">de investir</span></p>
            <nav aria-label="Etapas do perfil" className="grid grid-cols-2 gap-1 lg:grid-cols-1 baixa:gap-0.5">
              {etapas.map((x) => (
                <button key={x.id} type="button" aria-current={x.id === atual.id ? 'step' : undefined} onClick={() => setEtapa(x.id)}
                  className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-left font-semibold leading-tight focus-visible:outline-accent baixa:py-2 ${
                    x.id === atual.id ? 'bg-accent text-on-accent' : 'hover:bg-white/10'}`}>
                  <Icone nome={x.icone} className="h-5 w-5" /><span className="min-w-0 flex-1">{x.titulo}</span>
                  {prontas[x.id] && <Icone nome="certo" className="h-4 w-4" />}
                  {x.opcional && <span className="hidden text-xs font-normal xl:inline">opcional</span>}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <form noValidate onSubmit={(e) => void salvar(e)} aria-label="Perfil de investimento"
          className="flex min-w-0 flex-col gap-5 rounded-xl border border-line bg-surface p-5 shadow-lg shadow-ink/5 sm:p-7 baixa:gap-3 baixa:px-6 baixa:py-4">
          <header>
            <h1 className="text-sm font-semibold text-muted">{onboarding ? 'Sua tese de investimento' : 'Perfil de investimento'}</h1>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h2 className="font-display text-3xl font-bold tracking-tight baixa:text-2xl">{atual.titulo}</h2>
              <p className="text-sm text-muted">{situacao.daOrganizacao ? `Perfil de ${atuacao?.nome ?? 'organização'}` : 'Pessoa física'}</p>
            </div>
            <p className="text-muted baixa:text-[15px] baixa:leading-snug">{atual.texto}{atual.opcional && ' Esta etapa é opcional.'}</p>
            {bloqueado && <p role="note" className="mt-2 rounded-md bg-warn-soft px-3 py-1.5 text-sm text-warn">Só o administrador da organização altera este perfil.</p>}
          </header>

          <fieldset disabled={bloqueado} className="min-w-0 lg:flex-1">
            {situacao.perfil && (
              <section aria-label="Perfil atual" hidden={atual.id !== 'resumo'}>
                <ResumoDoPerfil perfil={completar(situacao.perfil)} />
              </section>
            )}

            <div data-etapa="investidor" hidden={atual.id !== 'investidor'}>
              <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2 baixa:gap-y-3">
                {situacao.daOrganizacao ? (
                  <p className="sm:col-span-2"><span className="font-semibold">Tipo de investidor:</span> {rotuloDoTipo(situacao.tipoFixo ?? '')}</p>
                ) : (
                  <>
                    <div className={dados.tipo === 'OUTROS' ? '' : 'sm:col-span-2'}>
                      <Selecao icone="perfil" rotulo="Tipo de investidor" required value={dados.tipo} dica="Fundos, redes de anjos e outras entidades atuam como organização."
                        opcoes={tipos.filter((t) => t.codigo === 'ANJO' || t.codigo === 'OUTROS')} onChange={(e) => setDados({ ...dados, tipo: e.target.value })} />
                    </div>
                    {dados.tipo === 'OUTROS' && (
                      <Campo icone="documento" rotulo="Descreva o seu tipo" value={dados.tipoOutro ?? ''} maxLength={120} required
                        onChange={(e) => setDados({ ...dados, tipoOutro: e.target.value })} />
                    )}
                  </>
                )}
                <Campo icone="carteira" rotulo="Ticket mínimo (R$)" type="number" min={1} step="0.01" required placeholder="Menor valor por empresa"
                  value={dados.ticketMinimo || ''} onChange={(e) => setDados({ ...dados, ticketMinimo: Number(e.target.value) })} />
                <Campo icone="barras" rotulo="Ticket máximo (R$)" type="number" min={1} step="0.01" required placeholder="Maior valor por empresa"
                  value={dados.ticketMaximo || ''} onChange={(e) => setDados({ ...dados, ticketMaximo: Number(e.target.value) })} />
                <label className="flex cursor-pointer items-center gap-4 rounded-md border border-line p-4 has-checked:border-accent has-checked:ring-1 has-checked:ring-accent sm:col-span-2 baixa:p-3">
                  <input type="checkbox" className="h-5 w-5 shrink-0 accent-accent" checked={dados.followOn} onChange={(e) => setDados({ ...dados, followOn: e.target.checked })} />
                  <span>Reservo capital para acompanhar as próximas rodadas da mesma empresa (follow-on)</span>
                </label>
              </div>
            </div>

            <div data-etapa="atuacao" hidden={atual.id !== 'atuacao'}>
              <div className="flex flex-col gap-5 baixa:gap-2.5">
                <Opcoes uma colunas={3} titulo="Liderança nas rodadas" escolhidos={[dados.lideranca]} aoEscolher={(c) => setDados({ ...dados, lideranca: c as Lideranca })}
                  opcoes={Object.entries(NOMES_DA_LIDERANCA).map(([codigo, rotulo]) => ({ codigo, rotulo }))} />
                <Opcoes uma colunas={3} titulo="Participação na gestão" escolhidos={[dados.participacaoNaGestao]}
                  aoEscolher={(c) => setDados({ ...dados, participacaoNaGestao: c as ParticipacaoNaGestao })}
                  opcoes={Object.entries(NOMES_DA_PARTICIPACAO).map(([codigo, rotulo]) => ({ codigo, rotulo }))} />
                <Opcoes titulo="Instrumentos aceitos" opcoes={instrumentos} escolhidos={dados.instrumentos}
                  aoEscolher={(c) => setDados({ ...dados, instrumentos: trocar(dados.instrumentos, c) })} />
              </div>
            </div>

            <div data-etapa="segmentos" hidden={atual.id !== 'segmentos'}>
              <Opcoes colunas={3} titulo="Segmentos de interesse" opcoes={segmentos} escolhidos={dados.segmentos}
                aoEscolher={(c) => setDados({ ...dados, segmentos: trocar(dados.segmentos, c) })} />
            </div>

            <div data-etapa="momento" hidden={atual.id !== 'momento'}>
              <div className="flex flex-col gap-6 baixa:gap-3">
                <Opcoes titulo="Estágio da rodada" dica="Em que momento da captação você costuma entrar." opcoes={estagios} escolhidos={dados.estagios}
                  aoEscolher={(c) => setDados({ ...dados, estagios: trocar(dados.estagios, c) })} />
                <Opcoes colunas={3} titulo="Maturidade do negócio (opcional)" dica="Em que ponto do negócio a startup está. Independe do estágio da rodada."
                  opcoes={Object.entries(NOMES_DA_MATURIDADE).map(([codigo, rotulo]) => ({ codigo, rotulo }))} escolhidos={dados.maturidades}
                  aoEscolher={(c) => setDados({ ...dados, maturidades: trocar(dados.maturidades, c) as Maturidade[] })} />
              </div>
            </div>

            <div data-etapa="localizacao" hidden={atual.id !== 'localizacao'}>
              <div className="flex flex-col gap-5 baixa:gap-3">
                <div role="group" aria-label="Regiões" className="grid grid-cols-2 gap-2 lg:grid-cols-3">
                  {regioes.map((r) => {
                    const marcados = estadosDa(r).filter((c) => dados.localizacoes.includes(c)).length
                    return (
                      <button key={r} type="button" aria-pressed={r === regiaoAberta} onClick={() => setRegiao(r)}
                        className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2.5 text-left font-semibold baixa:py-2 ${
                          r === regiaoAberta ? 'border-ink bg-ink text-white ring-1 ring-accent' : 'border-line hover:border-accent'}`}>
                        {REGIOES[r] ?? r}<span className="text-sm font-normal">{marcados} de {estadosDa(r).length}</span>
                      </button>
                    )
                  })}
                </div>
                {regiaoAberta && (
                  <div>
                    <Opcoes colunas={3} titulo={REGIOES[regiaoAberta] ?? regiaoAberta} escolhidos={dados.localizacoes}
                      opcoes={localizacoes.filter((l) => (l.grupo ?? 'EXTERIOR') === regiaoAberta)}
                      aoEscolher={(c) => setDados({ ...dados, localizacoes: trocar(dados.localizacoes, c) })} />
                    <button type="button" onClick={() => marcarRegiao(regiaoAberta)} className={`${CLASSE_LINK} mt-3 text-sm`}>
                      {estadosDa(regiaoAberta).every((c) => dados.localizacoes.includes(c)) ? 'Desmarcar' : 'Marcar'} {REGIOES[regiaoAberta] ?? regiaoAberta}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div data-etapa="negocios" hidden={atual.id !== 'negocios'}>
              <div className="flex flex-col gap-5 baixa:gap-2.5">
                <Opcoes colunas={3} titulo="Modelos de negócio preferidos" opcoes={listasComplementares.MODELO_NEGOCIO ?? []} escolhidos={comp.modelos}
                  aoEscolher={(c) => mudarComp({ modelos: trocar(comp.modelos, c) })} />
                <Opcoes titulo="Modalidade" opcoes={listasComplementares.MODALIDADE_INVESTIMENTO ?? []} escolhidos={comp.modalidades}
                  aoEscolher={(c) => mudarComp({ modalidades: trocar(comp.modalidades, c) })} />
              </div>
            </div>

            <div data-etapa="preferencias" hidden={atual.id !== 'preferencias'}>
              <div className="flex flex-col gap-5 baixa:gap-3">
                <div className="grid gap-4 sm:grid-cols-2 baixa:gap-y-2">
                  <Selecao icone="agenda" vazio="Sem preferência" rotulo="Horizonte de investimento" opcoes={listasComplementares.HORIZONTE_INVESTIMENTO ?? []}
                    value={comp.horizonte ?? ''} onChange={(e) => mudarComp({ horizonte: e.target.value || null })} />
                  <Selecao icone="balanca" vazio="Sem preferência" rotulo="Perfil de risco" opcoes={listasComplementares.PERFIL_RISCO ?? []}
                    value={comp.perfilRisco ?? ''} onChange={(e) => mudarComp({ perfilRisco: e.target.value || null })} />
                  <Selecao icone="barras" vazio="Sem preferência" rotulo="Experiência como investidor" opcoes={listasComplementares.EXPERIENCIA_INVESTIDOR ?? []}
                    value={comp.experiencia ?? ''} onChange={(e) => mudarComp({ experiencia: e.target.value || null })} />
                </div>
                <Opcoes titulo="Interesses estratégicos" opcoes={listasComplementares.INTERESSE_ESTRATEGICO ?? []} escolhidos={comp.interesses}
                  aoEscolher={(c) => mudarComp({ interesses: trocar(comp.interesses, c) })} />
              </div>
            </div>
          </fieldset>

          {situacao.atualizadoEm && atual.id === 'resumo' && (
            <p className="text-[13px] text-muted">
              Última alteração por {situacao.atualizadoPor ?? 'alguém da equipe'} em {FORMATO_DATA_HORA.format(new Date(situacao.atualizadoEm))}.
            </p>
          )}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 baixa:pt-2">
            <div className="flex gap-2">
              <button type="button" disabled={posicao === 0} className={CLASSE_BOTAO_CONTORNO} onClick={() => setEtapa(etapas[posicao - 1].id)}>Voltar</button>
              <button type="button" disabled={posicao === etapas.length - 1} className={CLASSE_BOTAO_CONTORNO} onClick={() => setEtapa(etapas[posicao + 1].id)}>
                {atual.id === 'resumo' ? 'Alterar' : 'Continuar'}<Icone nome="seta" className="h-5 w-5" />
              </button>
            </div>
            {!bloqueado && (
              <div className="flex flex-wrap items-center gap-4">
                {onboarding && <button type="button" onClick={() => void pular()} className={CLASSE_LINK}>Pular por agora</button>}
                <button type="submit" disabled={salvando} className={CLASSE_BOTAO_DESTAQUE}>
                  {salvando ? 'Salvando…' : onboarding ? 'Salvar e continuar' : 'Salvar perfil'}
                </button>
              </div>
            )}
          </footer>
        </form>
      </div>
    </section>
  )
}
