import { useCallback, useEffect, useState } from 'react'
import { FORMATO_DATA_HORA } from '../admin/datas'
import { AbrirDisputa } from '../ajuda/Denunciar'
import {
  atualizarIntencao, cancelarRodada, concluirRodada, convidarCoInvestidor, convidarLider, decidirConvidado, definirPolitica, entrarNaRodada,
  NOMES_DA_POLITICA, NOMES_DA_SITUACAO_DA_RODADA, painelDaRodada, type PainelDaRodada, pedirEncerramento, type Politica, prorrogarRodada,
  responderInvestimento, responderLideranca, rodadaParaInvestidor, type RodadaParaInvestidor,
} from '../api/rodadas'
import { AlertaErro, Campo } from '../ui/Campo'
import { diaBr, usePaginas } from '../ui/formulario'
import { Paginador } from '../ui/Navegacao'
import { Selecao } from '../ui/Selecao'
import { CLASSE_BOTAO_DESTAQUE, CLASSE_BOTAO_PRIMARIO, CLASSE_LINK } from '../ui/estilos'

const REAIS = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const SEM_COMPROMISSO = 'Rodada, intenções e liderança não representam compromisso de investimento.'
const real = (v: number | null) => (v === null ? '—' : REAIS.format(v))

async function tentar(acao: () => Promise<unknown>): Promise<string | null> {
  try {
    await acao()
    return null
  } catch (e) {
    return e instanceof Error ? e.message : 'Não foi possível concluir.'
  }
}

type ParteDaConducao = 'resumo' | 'participantes' | 'investimentos' | 'prazo' | 'resultado'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 14:23
 * Cartão Jira: KAN-59, KAN-64, KAN-109
 * Título: Condução da rodada (startup)
 * Objetivo: Mostrar à equipe os participantes, o total das intenções frente aos valores, o excesso de demanda e o líder;
 *           e deixar o fundador administrador aprovar convidados, convidar o líder, mudar a política, prorrogar, cancelar
 *           e concluir registrando o resultado.
 * Decisões: Na conclusão, cada participante pode ser marcado como investidor, com valor opcional.
 */
export function ConducaoDaRodada({ rodadaId, admin }: { rodadaId: string; startupId: string; admin: boolean }) {
  const [p, setP] = useState<PainelDaRodada | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [prazo, setPrazo] = useState('')
  const [motivo, setMotivo] = useState('')
  const [captado, setCaptado] = useState('')
  const [instrumento, setInstrumento] = useState('')
  const [fechamento, setFechamento] = useState('')
  const [investiram, setInvestiram] = useState<Record<string, string>>({})
  const [versao, setVersao] = useState(0)
  const [parte, setParte] = useState<ParteDaConducao>('resumo')
  const participantes = usePaginas(p?.participantes ?? [], 3)
  const investimentos = usePaginas(p?.investimentos ?? [], 6)
  const pronto = (f: string | null) => { setErro(f); setVersao((v) => v + 1) }
  useEffect(() => {
    let ativo = true
    painelDaRodada(rodadaId).then((x) => { if (ativo) setP(x) }).catch((e: unknown) => { if (ativo) setErro(e instanceof Error ? e.message : 'Erro.') })
    return () => { ativo = false }
  }, [rodadaId, versao])
  if (!p) return erro ? <AlertaErro>{erro}</AlertaErro> : null
  const emCurso = p.situacao === 'ABERTA' || p.situacao === 'EM_NEGOCIACAO' || p.situacao === 'AGUARDANDO_RESULTADO'

  const partes: [ParteDaConducao, string][] = [
    ['resumo', 'Resumo'], ['participantes', `Participantes (${p.participantes.length})`],
    ...(p.investimentos.length > 0 ? [['investimentos', 'Investimentos'] as [ParteDaConducao, string]] : []),
    ...(admin && emCurso ? [['prazo', 'Prazo'], ['resultado', 'Resultado']] as [ParteDaConducao, string][] : []),
  ]
  const aberta = partes.some(([x]) => x === parte) ? parte : 'resumo'
  const resumo: [string, string][] = [
    ['Situação', NOMES_DA_SITUACAO_DA_RODADA[p.situacao]],
    ['Intenções', real(p.somaIntencoes)],
    ['Alvo, mínimo e máximo', `${real(p.valorAlvo)} · ${real(p.valorMinimo)} · ${real(p.valorMaximo)}`],
    ['Líder', `${p.lider ?? 'Rodada sem líder definido'}${p.liderConvidado ? ` · convite pendente: ${p.liderConvidado}` : ''}`],
    ['Prazo', `${diaBr(p.prazo)} · ${p.prorrogacoes} prorrogação(ões)${p.encerramentoPedido ? ' · o líder pediu o encerramento' : ''}`],
    ...(p.valorCaptado !== null ? [['Captado', `${real(p.valorCaptado)} · ${p.instrumentoUtilizado} · ${diaBr(p.dataFechamento)}`] as [string, string]] : []),
  ]

  return (
    <section aria-label="Condução da rodada" className="flex flex-col gap-3 text-sm lg:flex-1 baixa:gap-2">
      {erro && <AlertaErro>{erro}</AlertaErro>}
      <div role="group" aria-label="Partes da condução" className="flex flex-wrap gap-2">
        {partes.map(([id, titulo]) => (
          <button key={id} type="button" aria-pressed={id === aberta} onClick={() => setParte(id)}
            className={`rounded-full border px-4 py-1.5 font-semibold baixa:px-3 baixa:py-1 ${id === aberta ? 'border-ink bg-ink text-white ring-1 ring-accent' : 'border-line hover:border-accent'}`}>{titulo}</button>
        ))}
      </div>

      {aberta === 'resumo' && (
        <>
          {p.excessoDeDemanda && <strong className="text-warn">Excesso de demanda</strong>}
          <dl className="grid gap-2 sm:grid-cols-2">
            {resumo.map(([rotulo, valor]) => (
              <div key={rotulo} className="rounded-md border border-line px-3 py-2 leading-snug baixa:py-1">
                <dt className="text-[13px] font-semibold text-muted">{rotulo}</dt><dd>{valor}</dd>
              </div>
            ))}
          </dl>
          <div className="max-w-md">
            <Selecao vazio={null} rotulo="Política de alocação" value={p.politica} disabled={!admin}
              onChange={(e) => void tentar(() => definirPolitica(rodadaId, e.target.value as Politica)).then(pronto)}
              opcoes={(Object.keys(NOMES_DA_POLITICA) as Politica[]).map((x) => ({ codigo: x, rotulo: NOMES_DA_POLITICA[x] }))} />
          </div>
        </>
      )}

      {aberta === 'participantes' && (
        <>
          {p.participantes.length === 0 && <p className="rounded-md border border-line p-4 text-muted">Ninguém entrou na rodada ainda.</p>}
          <ul aria-label="Participantes da rodada" className="flex flex-col gap-2 lg:flex-1">
            {participantes.visiveis.map((x) => (
              <li key={x.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border border-line px-4 py-3 leading-snug baixa:px-3 baixa:py-2">
                <span className="min-w-40 flex-1">
                  <strong className="block">{x.investidor}</strong>
                  <span className="line-clamp-2 text-muted" title={x.condicoes ?? undefined}>
                    {x.situacao === 'AGUARDANDO_APROVACAO' ? 'convidado pelo líder' : real(x.intencao)}{x.condicoes && ` · ${x.condicoes}`}
                  </span>
                </span>
                {admin && x.situacao === 'AGUARDANDO_APROVACAO' && (
                  <>
                    <button type="button" className={CLASSE_LINK} onClick={() => void tentar(() => decidirConvidado(rodadaId, x.id, true)).then(pronto)}>Aprovar</button>
                    <button type="button" className={CLASSE_LINK} onClick={() => void tentar(() => decidirConvidado(rodadaId, x.id, false)).then(pronto)}>Recusar</button>
                  </>
                )}
                {admin && emCurso && x.situacao === 'ATIVO' && (
                  <>
                    <button type="button" className={CLASSE_LINK} onClick={() => void tentar(() => convidarLider(rodadaId, x.id)).then(pronto)}>Convidar para liderar</button>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" aria-label={`Investiu: ${x.investidor}`} checked={x.id in investiram} className="h-4 w-4 accent-accent"
                        onChange={(e) => { const n = { ...investiram }; if (e.target.checked) n[x.id] = ''; else delete n[x.id]; setInvestiram(n) }} />
                      Investiu
                      {x.id in investiram && <input type="number" aria-label={`Valor de ${x.investidor}`} value={investiram[x.id]} placeholder="Valor"
                        onChange={(e) => setInvestiram({ ...investiram, [x.id]: e.target.value })} className="w-28 rounded-md border border-line bg-surface px-2 py-1" />}
                    </label>
                  </>
                )}
              </li>
            ))}
          </ul>
          <div className="self-end"><Paginador rotulo="Páginas de participantes" pagina={participantes.pagina} total={participantes.total} aoMudar={participantes.setPagina} /></div>
        </>
      )}

      {aberta === 'investimentos' && (
        <>
          <ul aria-label="Investimentos registrados" className="grid content-start gap-2 sm:grid-cols-2 lg:flex-1">
            {investimentos.visiveis.map((i) => (
              <li key={i.id} className="rounded-md border border-line px-3 py-2">{i.investidor} · {real(i.valor)} · {i.situacao.toLowerCase().replace('_', ' ')}
                {i.situacao === 'CONTESTADO' && <> · <AbrirDisputa referenciaTipo="RODADA_INVESTIMENTO" referenciaId={i.id} /></>}</li>
            ))}
          </ul>
          <div className="self-end"><Paginador rotulo="Páginas de investimentos" pagina={investimentos.pagina} total={investimentos.total} aoMudar={investimentos.setPagina} /></div>
        </>
      )}

      {aberta === 'prazo' && (
        <div className="flex flex-col gap-4 baixa:gap-2">
          <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <Campo icone="agenda" rotulo="Novo prazo" type="date" value={prazo} onChange={(e) => setPrazo(e.target.value)} />
            <button type="button" className={CLASSE_BOTAO_DESTAQUE} disabled={!prazo} onClick={() => void tentar(() => prorrogarRodada(rodadaId, prazo)).then(pronto)}>Prorrogar</button>
          </div>
          <div className="grid items-end gap-3 border-t border-line pt-4 sm:grid-cols-[minmax(0,1fr)_auto] baixa:pt-2">
            <Campo icone="alerta" rotulo="Motivo do cancelamento" value={motivo} onChange={(e) => setMotivo(e.target.value)} />
            <button type="button" className="rounded-md bg-crit px-4 py-3 font-semibold text-white disabled:opacity-60 baixa:py-2.5" disabled={!motivo.trim()}
              onClick={() => void tentar(() => cancelarRodada(rodadaId, motivo)).then(pronto)}>
              Cancelar a rodada
            </button>
          </div>
        </div>
      )}

      {aberta === 'resultado' && (
        <form aria-label="Concluir rodada" className="grid gap-4 sm:grid-cols-2 baixa:gap-2" onSubmit={(e) => {
          e.preventDefault()
          void tentar(() => concluirRodada(rodadaId, { valorCaptado: Number(captado), instrumento, dataFechamento: fechamento,
            investidores: Object.entries(investiram).map(([participanteId, v]) => ({ participanteId, valor: v ? Number(v) : null })) })).then(pronto)
        }}>
          <p className="text-muted sm:col-span-2">Investidores marcados como “Investiu” em Participantes: <strong>{Object.keys(investiram).length}</strong>.</p>
          <Campo icone="carteira" rotulo="Valor captado (R$)" type="number" value={captado} onChange={(e) => setCaptado(e.target.value)} />
          <Campo icone="documento" rotulo="Instrumento utilizado" value={instrumento} onChange={(e) => setInstrumento(e.target.value)} />
          <Campo icone="agenda" rotulo="Data do fechamento" type="date" value={fechamento} onChange={(e) => setFechamento(e.target.value)} />
          <button type="submit" className={`${CLASSE_BOTAO_DESTAQUE} self-end`}>Concluir e registrar o resultado</button>
        </form>
      )}
      <p className="text-[13px] leading-snug text-muted">{SEM_COMPROMISSO}</p>
    </section>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 14:23
 * Cartão Jira: KAN-59, KAN-64, KAN-109
 * Título: Rodada para o investidor
 * Objetivo: Na página da startup, mostrar a rodada aberta: líder e política, entrar com intenção, atualizar, aceitar a
 *           liderança; ao líder, os participantes, a soma, convidar co-investidor e pedir o encerramento; e confirmar
 *           ou contestar o investimento registrado.
 * Decisões: Sem rodada aberta, nada aparece.
 */
export function RodadaDoInvestidor({ startupId }: { startupId: string }) {
  const [r, setR] = useState<RodadaParaInvestidor | null>(null)
  const [intencao, setIntencao] = useState('')
  const [condicoes, setCondicoes] = useState('')
  const [email, setEmail] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const ler = useCallback(() => { rodadaParaInvestidor(startupId).then(setR).catch(() => setR(null)) }, [startupId])
  useEffect(() => { ler() }, [ler])
  if (!r) return null
  const pronto = (f: string | null) => { setErro(f); ler() }
  const valor = intencao ? Number(intencao) : null

  return (
    <section aria-label="Rodada" className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-4 text-sm">
      <h2 className="font-semibold">Rodada · {NOMES_DA_SITUACAO_DA_RODADA[r.situacao]}</h2>
      <p className="text-xs text-muted">{SEM_COMPROMISSO}</p>
      <p>Líder: {r.lider ?? 'rodada sem líder definido'} · Alocação: {NOMES_DA_POLITICA[r.politica]}</p>
      {erro && <AlertaErro>{erro}</AlertaErro>}
      {r.convidadoParaLiderar && (
        <div className="flex gap-3">
          <span>A startup convidou você para liderar.</span>
          <button type="button" className={CLASSE_LINK} onClick={() => void tentar(() => responderLideranca(r.id, true)).then(pronto)}>Aceitar liderança</button>
          <button type="button" className={CLASSE_LINK} onClick={() => void tentar(() => responderLideranca(r.id, false)).then(pronto)}>Recusar</button>
        </div>
      )}
      {(r.podeEntrar || r.minhaParticipacao) && (
        <form aria-label="Minha intenção" className="flex flex-wrap items-end gap-2" onSubmit={(e) => {
          e.preventDefault()
          void tentar(() => (r.minhaParticipacao ? atualizarIntencao(r.id, valor, condicoes) : entrarNaRodada(r.id, valor, condicoes))).then(pronto)
        }}>
          {r.minhaParticipacao && <span>Sua intenção: {real(r.minhaParticipacao.intencao)}</span>}
          <Campo rotulo="Intenção (R$)" type="number" value={intencao} onChange={(e) => setIntencao(e.target.value)} />
          <Campo rotulo="Condições preliminares" value={condicoes} onChange={(e) => setCondicoes(e.target.value)} />
          <button type="submit" className={CLASSE_BOTAO_PRIMARIO}>{r.minhaParticipacao ? 'Atualizar intenção' : 'Entrar na rodada'}</button>
        </form>
      )}
      {r.souLider && (
        <div className="flex flex-col gap-2 rounded-md border border-line p-2">
          <p>Soma das intenções: {real(r.somaIntencoes)}</p>
          <ul aria-label="Participantes (líder)" className="text-xs">{r.participantes.map((x) => <li key={x.id}>{x.investidor}</li>)}</ul>
          <form aria-label="Convidar co-investidor" className="flex flex-wrap items-end gap-2"
            onSubmit={(e) => { e.preventDefault(); void tentar(() => convidarCoInvestidor(r.id, email)).then((f) => { pronto(f); if (!f) setEmail('') }) }}>
            <Campo rotulo="E-mail do co-investidor" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button type="submit" className={CLASSE_LINK} disabled={!email.trim()}>Convidar</button>
          </form>
          <button type="button" className={`${CLASSE_LINK} self-start`} onClick={() => void tentar(() => pedirEncerramento(r.id)).then(pronto)}>
            Pedir o encerramento da rodada
          </button>
        </div>
      )}
      {r.meusInvestimentos.map((i) => (
        <div key={i.id} className="flex flex-wrap items-center gap-3">
          <span>Investimento registrado: {real(i.valor)} · {i.situacao.toLowerCase().replace('_', ' ')} · {FORMATO_DATA_HORA.format(new Date(i.criadoEm))}</span>
          {i.situacao === 'PENDENTE' && (
            <>
              <button type="button" className={CLASSE_LINK} onClick={() => void tentar(() => responderInvestimento(i.id, true)).then(pronto)}>Confirmar</button>
              <button type="button" className={CLASSE_LINK} onClick={() => void tentar(() => responderInvestimento(i.id, false)).then(pronto)}>Contestar</button>
            </>
          )}
          {i.situacao === 'CONTESTADO' && <AbrirDisputa referenciaTipo="RODADA_INVESTIMENTO" referenciaId={i.id} />}
        </div>
      ))}
    </section>
  )
}
