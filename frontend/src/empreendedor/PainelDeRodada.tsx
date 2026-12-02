import { useCallback, useEffect, useState } from 'react'
import { ConducaoDaRodada } from '../rodada/Conducao'
import { opcoesDaLista } from '../api/organizacoes'
import {
  acaoNaRodada, criarRodada, editarRodada, encerrarRodada, NOMES_DA_SITUACAO_DA_RODADA, type ResultadoDaRodada, type Rodada,
  rodadasDaStartup, type TermoDoCatalogo, termosDasRodadas, termosDoInstrumento, type TermosDaRodada,
} from '../api/rodadas'
import { AvisoFlutuante } from '../ui/AvisoFlutuante'
import { AlertaErro, Campo } from '../ui/Campo'
import { diaBr, usePaginas } from '../ui/formulario'
import { Icone, type NomeDoIcone } from '../ui/Icones'
import { Abas, Paginador } from '../ui/Navegacao'
import { Selecao } from '../ui/Selecao'
import { CLASSE_BOTAO_CONTORNO, CLASSE_BOTAO_DESTAQUE, CLASSE_LINK } from '../ui/estilos'

type Opcao = { codigo: string; rotulo: string }
const VAZIA: TermosDaRodada = { estagio: null, instrumento: null, valorAlvo: null, valorMinimo: null, valorMaximo: null, prazo: null, especificos: {} }

type ParteDaRodada = 'termos' | 'instrumento' | 'conducao' | 'anteriores'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 23:51
 * Cartão Jira: KAN-59
 * Título: Painel da rodada
 * Objetivo: Mostrar a rodada em andamento com os termos, deixar o fundador administrador criar, editar, abrir, pôr em
 *           negociação e encerrar, e listar as rodadas anteriores.
 * Decisões: Sem CNPJ, explica que não há rodada. Avisa que valuation e termos específicos são Nível 2 e que a rodada não
 *           é compromisso de investimento. Participantes e líder chegam com o Match (S7): até lá, "sem líder definido".
 */
export function PainelDeRodada({ startupId, admin, constituida }: { startupId: string; admin: boolean; constituida: boolean }) {
  const [rodadas, setRodadas] = useState<Rodada[] | null>(null)
  const [catalogo, setCatalogo] = useState<TermoDoCatalogo[]>([])
  const [estagios, setEstagios] = useState<Opcao[]>([])
  const [instrumentos, setInstrumentos] = useState<Opcao[]>([])
  const [erro, setErro] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [versao, setVersao] = useState(0)
  const [parte, setParte] = useState<ParteDaRodada>('termos')
  const encerradas = usePaginas((rodadas ?? []).filter((r) => r.situacao === 'ENCERRADA'), 4)

  useEffect(() => {
    let ativo = true
    rodadasDaStartup(startupId).then((r) => { if (ativo) setRodadas(r) })
      .catch((e: unknown) => { if (ativo) setErro(e instanceof Error ? e.message : 'Não foi possível carregar.') })
    return () => { ativo = false }
  }, [startupId, versao])

  useEffect(() => {
    termosDasRodadas().then(setCatalogo).catch(() => setCatalogo([]))
    opcoesDaLista('ESTAGIO_RODADA').then(setEstagios).catch(() => setEstagios([]))
    opcoesDaLista('INSTRUMENTO').then(setInstrumentos).catch(() => setInstrumentos([]))
  }, [])

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 24/11/2026
   * Hora: 23:51
   * Cartão Jira: KAN-59
   * Título: Agir
   * Objetivo: Rodar uma ação, mostrar o aviso e recarregar as rodadas.
   * Decisões: Erro do servidor vai para o alerta.
   */
  const agir = useCallback(async (acao: () => Promise<unknown>, sucesso: string) => {
    try {
      await acao()
      setErro(null)
      setAviso(sucesso)
      setVersao((v) => v + 1)
    } catch (e) {
      setAviso(null)
      setErro(e instanceof Error ? e.message : 'Não foi possível concluir.')
    }
  }, [])

  if (!constituida) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 text-center lg:flex-1">
        <span className="flex h-20 w-20 items-center justify-center rounded-lg bg-accent text-on-accent"><Icone nome="aperto" className="h-12 w-12" /></span>
        <h2 className="font-display text-2xl font-bold">Falta o CNPJ</h2>
        <p className="max-w-lg text-muted">Cadastre o CNPJ da startup nos dados cadastrais para abrir uma rodada. Sem pessoa jurídica, nenhum instrumento de investimento funciona.</p>
      </div>
    )
  }
  if (!rodadas) return erro ? <AlertaErro>{erro}</AlertaErro> : <p className="text-muted">Carregando rodadas…</p>
  const atual = rodadas.find((r) => r.situacao !== 'ENCERRADA') ?? null
  const nome = (lista: Opcao[], codigo: string | null) => lista.find((o) => o.codigo === codigo)?.rotulo ?? codigo ?? '—'

  const temAnteriores = rodadas.some((r) => r.situacao === 'ENCERRADA')
  const podeEditar = admin && atual?.situacao !== 'EM_NEGOCIACAO'
  const emConducao = atual !== null && atual.situacao !== 'RASCUNHO'
  const abas: { id: ParteDaRodada; icone: NomeDoIcone; titulo: string }[] = [
    { id: 'termos', icone: 'carteira', titulo: 'Termos' },
    ...(atual || admin ? [{ id: 'instrumento', icone: 'cadeado', titulo: 'Instrumento' } as const] : []),
    ...(emConducao ? [{ id: 'conducao', icone: 'rede', titulo: 'Condução' } as const] : []),
    ...(temAnteriores ? [{ id: 'anteriores', icone: 'relogio', titulo: 'Anteriores' } as const] : []),
  ]
  const aberta = abas.some((a) => a.id === parte) ? parte : 'termos'
  const nosTermos = aberta === 'termos' || aberta === 'instrumento'

  return (
    <section aria-label="Rodada de investimento" className="flex flex-col gap-4 lg:flex-1 baixa:gap-2">
      <AvisoFlutuante erro={erro} aviso={aviso} aoFechar={() => { setErro(null); setAviso(null) }} />
      {atual && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="rounded-full bg-ink px-4 py-1.5 text-sm font-semibold text-white">{NOMES_DA_SITUACAO_DA_RODADA[atual.situacao]}</span>
            {emConducao && atual.semLider && <span className="text-sm text-muted">Rodada sem líder definido</span>}
          </p>
          {admin && <AcoesDaRodada key={atual.situacao} rodada={atual} agir={agir} />}
        </div>
      )}
      <Abas rotulo="Partes da rodada" itens={abas} atual={aberta} aoMudar={setParte} />
      {nosTermos && (
        <p className="text-[13px] leading-snug text-muted">
          {aberta === 'termos'
            ? 'Só investidores verificados veem os dados gerais. Rodada e intenções não representam compromisso de investimento.'
            : 'O valuation e os termos do instrumento são confidenciais (Nível 2).'}
        </p>
      )}

      {atual && !podeEditar && nosTermos && (
        <ResumoDaRodada parte={aberta} rodada={atual} catalogo={catalogo} estagio={nome(estagios, atual.estagio)} instrumento={nome(instrumentos, atual.instrumento)} />
      )}
      {atual && podeEditar && (
        <div hidden={!nosTermos} className={nosTermos ? 'lg:flex lg:flex-1' : ''}>
          <FormularioDaRodada key={atual.atualizadaEm} parte={aberta} inicial={atual} catalogo={catalogo} estagios={estagios} instrumentos={instrumentos}
            rotulo="Salvar termos" aoSalvar={(t) => agir(() => editarRodada(atual.id, t), 'Termos salvos.')} />
        </div>
      )}
      {!atual && admin && (
        <div hidden={!nosTermos} className={nosTermos ? 'lg:flex lg:flex-1' : ''}>
          <FormularioDaRodada parte={aberta} inicial={VAZIA} catalogo={catalogo} estagios={estagios} instrumentos={instrumentos}
            rotulo="Criar rascunho da rodada" aoSalvar={(t) => agir(() => criarRodada(startupId, t), 'Rascunho da rodada criado.')} />
        </div>
      )}
      {!atual && !admin && nosTermos && <p className="text-muted">Sem rodada em andamento.</p>}

      {aberta === 'conducao' && atual && <ConducaoDaRodada rodadaId={atual.id} startupId={startupId} admin={admin} />}

      {temAnteriores && (
        <section aria-label="Rodadas anteriores" hidden={aberta !== 'anteriores'}>
          <ul className="grid gap-3 sm:grid-cols-2 baixa:gap-2">
            {encerradas.visiveis.map((r) => (
              <li key={r.id} className="rounded-md border border-line p-4 leading-snug baixa:p-3">
                {nome(estagios, r.estagio)} · {nome(instrumentos, r.instrumento)} · {r.resultado === 'CONCLUIDA' ? 'Concluída' : 'Cancelada'}
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-end"><Paginador rotulo="Páginas de rodadas" pagina={encerradas.pagina} total={encerradas.total} aoMudar={encerradas.setPagina} /></div>
        </section>
      )}
    </section>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 23:51
 * Cartão Jira: KAN-59
 * Título: Formulário da rodada
 * Objetivo: Editar os termos comuns e os específicos do instrumento escolhido.
 * Decisões: Os termos específicos mudam com o instrumento; os de outro instrumento são descartados ao trocar.
 *           As duas partes são um formulário só: trocar de aba não perde o que foi digitado.
 */
function FormularioDaRodada({ parte, inicial, catalogo, estagios, instrumentos, rotulo, aoSalvar }: {
  parte: ParteDaRodada
  inicial: TermosDaRodada
  catalogo: TermoDoCatalogo[]
  estagios: Opcao[]
  instrumentos: Opcao[]
  rotulo: string
  aoSalvar: (t: TermosDaRodada) => Promise<void>
}) {
  const [t, setT] = useState<TermosDaRodada>({ ...inicial, especificos: { ...inicial.especificos } })
  const termos = termosDoInstrumento(catalogo, t.instrumento)
  const numero = (v: string) => (v.trim() === '' ? null : Number(v.replace(',', '.')))
  return (
    <form aria-label="Termos da rodada" className="flex min-w-0 flex-1 flex-col gap-4 baixa:gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        const especificos = Object.fromEntries(termos.map((x) => [x.termo, t.especificos[x.termo] ?? '']).filter(([, v]) => v !== ''))
        void aoSalvar({ ...t, especificos })
      }}>
      <div className="lg:flex-1">
        <div hidden={parte !== 'termos'}>
          <div className="grid gap-4 sm:grid-cols-2 baixa:gap-y-2">
            <Selecao icone="raio" rotulo="Estágio da rodada" opcoes={estagios} value={t.estagio ?? ''} onChange={(e) => setT({ ...t, estagio: e.target.value || null })} />
            <Selecao icone="documento" rotulo="Instrumento" opcoes={instrumentos} value={t.instrumento ?? ''}
              onChange={(e) => setT({ ...t, instrumento: e.target.value || null, especificos: {} })} />
            <Campo icone="carteira" rotulo="Valor alvo (R$)" inputMode="decimal" value={t.valorAlvo ?? ''} onChange={(e) => setT({ ...t, valorAlvo: numero(e.target.value) })} />
            <Campo icone="agenda" rotulo="Prazo da captação" type="date" value={t.prazo ?? ''} onChange={(e) => setT({ ...t, prazo: e.target.value || null })} />
            <Campo icone="barras" rotulo="Valor mínimo (R$)" inputMode="decimal" value={t.valorMinimo ?? ''} onChange={(e) => setT({ ...t, valorMinimo: numero(e.target.value) })} />
            <Campo icone="barras" rotulo="Valor máximo (R$)" inputMode="decimal" value={t.valorMaximo ?? ''} onChange={(e) => setT({ ...t, valorMaximo: numero(e.target.value) })} />
          </div>
        </div>
        <div hidden={parte !== 'instrumento'}>
          {termos.length === 0 && <p className="rounded-md border border-line p-5 text-muted">Escolha o instrumento em Termos para ver os campos dele.</p>}
          <div className="grid gap-4 sm:grid-cols-2 baixa:gap-y-2">
            {termos.map((x) => (
              <Campo key={x.termo} icone="cadeado" rotulo={x.rotulo} value={t.especificos[x.termo] ?? ''} inputMode={x.tipo === 'TEXTO' ? undefined : 'decimal'}
                onChange={(e) => setT({ ...t, especificos: { ...t.especificos, [x.termo]: e.target.value } })} />
            ))}
          </div>
        </div>
      </div>
      <div className="flex justify-end border-t border-line pt-4 baixa:pt-2">
        <button type="submit" className={CLASSE_BOTAO_DESTAQUE}>{rotulo}</button>
      </div>
    </form>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 23:51
 * Cartão Jira: KAN-59
 * Título: Resumo da rodada
 * Objetivo: Mostrar os termos da rodada para quem só acompanha (ou durante a negociação).
 * Decisões: Valores em reais.
 */
function ResumoDaRodada({ parte, rodada, catalogo, estagio, instrumento }: { parte: ParteDaRodada; rodada: Rodada; catalogo: TermoDoCatalogo[]; estagio: string; instrumento: string }) {
  const reais = (v: number | null) => (v == null ? '—' : v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }))
  const gerais = [
    ['Estágio', estagio], ['Instrumento', instrumento],
    ['Alvo, mínimo e máximo', `${reais(rodada.valorAlvo)} · ${reais(rodada.valorMinimo)} · ${reais(rodada.valorMaximo)}`], ['Prazo', diaBr(rodada.prazo)],
  ]
  const especificos = termosDoInstrumento(catalogo, rodada.instrumento).map((x) => [x.rotulo, rodada.especificos[x.termo] ?? '—'])
  return (
    <dl className="grid gap-3 sm:grid-cols-2 baixa:gap-2">
      {[...gerais.map((x) => [...x, 'termos']), ...especificos.map((x) => [...x, 'instrumento'])].map(([rotulo, valor, onde]) => (
        <div key={rotulo} hidden={onde !== parte} className={onde === parte ? 'rounded-md border border-line px-4 py-3 baixa:py-2' : ''}>
          <dt className="text-[13px] font-semibold text-muted">{rotulo}</dt><dd>{valor}</dd>
        </div>
      ))}
    </dl>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 23:51
 * Cartão Jira: KAN-59
 * Título: Ações da rodada
 * Objetivo: Abrir, marcar em negociação e encerrar a rodada (concluída ou cancelada, com motivo).
 * Decisões: Encerrar pede confirmação; rascunho só pode ser cancelado.
 */
function AcoesDaRodada({ rodada, agir }: { rodada: Rodada; agir: (acao: () => Promise<unknown>, sucesso: string) => Promise<void> }) {
  const [encerrando, setEncerrando] = useState(false)
  const [resultado, setResultado] = useState<ResultadoDaRodada>(rodada.situacao === 'RASCUNHO' ? 'CANCELADA' : 'CONCLUIDA')
  const [motivo, setMotivo] = useState('')
  return (
    <div className="relative flex flex-wrap items-center gap-2 text-sm">
      {rodada.situacao === 'RASCUNHO' && (
        <button type="button" className={CLASSE_BOTAO_DESTAQUE} onClick={() => void agir(() => acaoNaRodada(rodada.id, 'abertura'), 'Rodada aberta.')}>Abrir rodada</button>
      )}
      {rodada.situacao === 'ABERTA' && (
        <button type="button" className={CLASSE_BOTAO_CONTORNO} onClick={() => void agir(() => acaoNaRodada(rodada.id, 'negociacao'), 'Rodada em negociação.')}>Marcar em negociação</button>
      )}
      {!encerrando && <button type="button" className={CLASSE_BOTAO_CONTORNO} onClick={() => setEncerrando(true)}>Encerrar rodada</button>}
      {encerrando && (
        <div role="group" aria-label="Encerrar rodada" className="absolute right-0 top-0 z-20 flex w-72 flex-col gap-3 rounded-lg border border-line bg-surface p-4 shadow-lg sm:w-80">
          <Selecao vazio={null} rotulo="Resultado" value={resultado} onChange={(e) => setResultado(e.target.value as ResultadoDaRodada)}
            opcoes={[...(rodada.situacao !== 'RASCUNHO' ? [{ codigo: 'CONCLUIDA', rotulo: 'Concluída' }] : []), { codigo: 'CANCELADA', rotulo: 'Cancelada' }]} />
          <Campo rotulo="Motivo (opcional)" value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={250} />
          <div className="flex items-center gap-3">
            <button type="button" className="rounded-md bg-crit px-3 py-2 font-semibold text-white"
              onClick={() => void agir(() => encerrarRodada(rodada.id, resultado, motivo), 'Rodada encerrada.')}>Confirmar encerramento</button>
            <button type="button" className={CLASSE_LINK} onClick={() => setEncerrando(false)}>Cancelar</button>
          </div>
        </div>
      )}
    </div>
  )
}
