import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { FORMATO_DATA_HORA } from '../admin/datas'
import {
  cancelarConviteDaStartup, convidarParaStartup, type ConviteDaStartup, convitesDaStartup, equipeDaStartup,
  EXPLICACAO_DO_PAPEL_NA_STARTUP, type MembroDaStartup, NOMES_DAS_SECOES, NOMES_DO_PAPEL_NA_STARTUP, type PapelNaStartup,
  sairDaStartup, type SecaoDaStartup, trocarPapelNaStartup,
} from '../api/startups'
import { useSessao } from '../sessao/contexto'
import { AvisoFlutuante } from '../ui/AvisoFlutuante'
import { AlertaErro, Campo } from '../ui/Campo'
import { usePaginas } from '../ui/formulario'
import { Icone } from '../ui/Icones'
import { Abas, Paginador } from '../ui/Navegacao'
import { Opcoes } from '../ui/Opcoes'
import { Selecao } from '../ui/Selecao'
import { CLASSE_BOTAO_DESTAQUE, CLASSE_LINK } from '../ui/estilos'

const PAPEIS = Object.keys(NOMES_DO_PAPEL_NA_STARTUP) as PapelNaStartup[]
const SECOES = Object.keys(NOMES_DAS_SECOES) as SecaoDaStartup[]

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 22:48
 * Cartão Jira: KAN-65
 * Título: Equipe da startup
 * Objetivo: Mostrar os membros e, ao fundador administrador, convidar, trocar papel e seções e remover; a qualquer
 *           membro, sair da equipe.
 * Decisões: Mesmo desenho da página da organização (KAN-60). Sair pede confirmação, porque o acesso acaba na hora.
 *           Em 30/11/2026: abas de membros, convite e convites pendentes, com as listas em páginas. Ao mudar um papel, só
 *           o cartão daquela pessoa aparece.
 */
export function EquipeDaStartup({ startupId, admin }: { startupId: string; admin: boolean }) {
  const { estado } = useSessao()
  const navegar = useNavigate()
  const eu = estado.status === 'autenticado' ? estado.usuario.id : ''
  const [membros, setMembros] = useState<MembroDaStartup[] | null>(null)
  const [convites, setConvites] = useState<ConviteDaStartup[]>([])
  const [erro, setErro] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [versao, setVersao] = useState(0)
  const [editando, setEditando] = useState<string | null>(null)
  const [confirmarSaida, setConfirmarSaida] = useState(false)
  const [parte, setParte] = useState<'membros' | 'convidar' | 'pendentes'>('membros')
  const listaDeMembros = usePaginas(membros ?? [], 4)
  const listaDeConvites = usePaginas(convites, 4)

  useEffect(() => {
    let ativo = true
    equipeDaStartup(startupId).then((m) => { if (ativo) setMembros(m) })
      .catch((e: unknown) => { if (ativo) setErro(e instanceof Error ? e.message : 'Não foi possível carregar.') })
    if (admin) convitesDaStartup(startupId).then((c) => { if (ativo) setConvites(c) }).catch(() => undefined)
    return () => { ativo = false }
  }, [startupId, admin, versao])

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 24/11/2026
   * Hora: 22:48
   * Cartão Jira: KAN-65
   * Título: Executar e recarregar
   * Objetivo: Rodar uma ação, mostrar o aviso e recarregar a equipe.
   * Decisões: Erro do servidor vai para o alerta.
   */
  const agir = useCallback(async (acao: () => Promise<unknown>, sucesso: string) => {
    try {
      await acao()
      setErro(null)
      setAviso(sucesso)
      setEditando(null)
      setVersao((v) => v + 1)
      return true
    } catch (e) {
      setAviso(null)
      setErro(e instanceof Error ? e.message : 'Não foi possível concluir.')
      return false
    }
  }, [])

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 24/11/2026
   * Hora: 22:48
   * Cartão Jira: KAN-65
   * Título: Sair da equipe
   * Objetivo: Encerrar o próprio vínculo e voltar à área do empreendedor.
   * Decisões: O último administrador recebe a explicação do servidor.
   */
  async function sair() {
    try {
      await sairDaStartup(startupId, eu)
      void navegar('/empreendedor')
    } catch (e) {
      setConfirmarSaida(false)
      setErro(e instanceof Error ? e.message : 'Não foi possível sair.')
    }
  }

  if (!membros) return erro ? <AlertaErro>{erro}</AlertaErro> : <p className="text-muted">Carregando…</p>

  const emEdicao = membros.filter((m) => m.usuarioId === editando)
  const visiveis = emEdicao.length > 0 ? emEdicao : listaDeMembros.visiveis
  return (
    <section className="flex flex-col gap-4 lg:flex-1 baixa:gap-2.5" aria-label="Equipe">
      <AvisoFlutuante erro={erro} aviso={aviso} aoFechar={() => { setErro(null); setAviso(null) }} />
      {admin && !(parte === 'membros' && emEdicao.length > 0) && (
        <Abas rotulo="Partes da equipe" atual={parte} aoMudar={setParte}
          itens={[{ id: 'membros', icone: 'rede', titulo: `Membros (${membros.length})` }, { id: 'convidar', icone: 'carta', titulo: 'Convidar' },
            { id: 'pendentes', icone: 'relogio', titulo: `Convites (${convites.length})` }]} />
      )}

      {parte === 'membros' && (
        <>
          <ul className={`grid content-start gap-3 lg:flex-1 baixa:gap-2 ${emEdicao.length > 0 ? '' : 'xl:grid-cols-2'}`}>
            {visiveis.map((m) => (
              <li key={m.usuarioId} className="flex flex-col gap-3 rounded-md border border-line p-4 text-sm baixa:gap-1.5 baixa:p-2.5">
                <div className="flex items-start gap-3">
                  <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-lg font-bold text-on-accent baixa:h-9 baixa:w-9">
                    {m.nome.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="min-w-0 leading-snug">
                    <strong className="block text-base leading-tight">{m.nome}</strong>{m.usuarioId === eu && <span>Você · </span>}
                    <span>{NOMES_DO_PAPEL_NA_STARTUP[m.papel]}</span>
                    <span className="block text-[13px] text-muted" title={m.secoes.map((s) => NOMES_DAS_SECOES[s]).join(', ')}>
                      {m.papel === 'COLABORADOR'
                        ? `edita: ${m.secoes.slice(0, 2).map((s) => NOMES_DAS_SECOES[s]).join(', ')}${m.secoes.length > 2 ? ` e mais ${m.secoes.length - 2}` : ''}`
                        : `Desde ${FORMATO_DATA_HORA.format(new Date(m.entrouEm))}`}
                    </span>
                  </span>
                </div>
                {admin && (
                  <div className="flex gap-4">
                    <button type="button" className={CLASSE_LINK} onClick={() => setEditando(editando === m.usuarioId ? null : m.usuarioId)}>
                      {editando === m.usuarioId ? 'Voltar à lista' : 'Mudar papel'}
                    </button>
                    {m.usuarioId !== eu && editando !== m.usuarioId && (
                      <button type="button" className={CLASSE_LINK}
                        onClick={() => void agir(() => sairDaStartup(startupId, m.usuarioId), `${m.nome} foi removido(a) da equipe.`)}>
                        Remover
                      </button>
                    )}
                  </div>
                )}
                {editando === m.usuarioId && (
                  <EscolhaDePapel inicialPapel={m.papel} inicialSecoes={m.secoes} rotulo={`Salvar papel de ${m.nome}`}
                    aoEscolher={(papel, secoes) => agir(() => trocarPapelNaStartup(startupId, m.usuarioId, papel, secoes), 'Papel alterado.')} />
                )}
              </li>
            ))}
          </ul>
          {emEdicao.length === 0 && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 text-sm baixa:pt-2">
            {confirmarSaida ? (
              <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Confirmar saída">
                <span>Você perde na hora o acesso à startup. Confirmar?</span>
                <button type="button" onClick={() => void sair()} className="rounded-md bg-crit px-3 py-2 font-semibold text-white">Sair da equipe</button>
                <button type="button" onClick={() => setConfirmarSaida(false)} className={CLASSE_LINK}>Cancelar</button>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirmarSaida(true)} className={CLASSE_LINK}>Sair desta equipe</button>
            )}
            <Paginador rotulo="Páginas de membros" pagina={listaDeMembros.pagina} total={listaDeMembros.total} aoMudar={listaDeMembros.setPagina} />
          </div>}
        </>
      )}

      {admin && parte === 'convidar' && (
        <section className="flex flex-col gap-3 baixa:gap-2" aria-label="Convites">
          <p className="text-sm leading-snug text-muted">
            O convite vai por e-mail. Quem recebe precisa entrar ou criar a conta com esse e-mail e ter o papel de empreendedor.
          </p>
          <FormularioDeConvite aoConvidar={(email, papel, secoes) =>
            agir(() => convidarParaStartup(startupId, email, papel, secoes), `Convite enviado para ${email}.`)} />
        </section>
      )}

      {admin && parte === 'pendentes' && (
        <section className="flex flex-col gap-3 lg:flex-1" aria-label="Convites enviados">
          {convites.length === 0 && (
            <div className="flex items-center gap-3 rounded-md border border-line p-5 text-muted"><Icone nome="carta" className="h-7 w-7 text-accent" />Nenhum convite aguardando resposta.</div>
          )}
          {convites.length > 0 && (
            <ul className="grid content-start gap-3 text-sm lg:flex-1 xl:grid-cols-2 baixa:gap-2" aria-label="Convites pendentes">
              {listaDeConvites.visiveis.map((c) => (
                <li key={c.id} className="flex flex-col items-start gap-1 rounded-md border border-line p-4 leading-snug baixa:p-2.5">
                  <strong className="max-w-full truncate" title={c.email}>{c.email}</strong>
                  <span>{NOMES_DO_PAPEL_NA_STARTUP[c.papel]}</span>
                  <span className="text-[13px] text-muted">Vale até {FORMATO_DATA_HORA.format(new Date(c.expiraEm))}</span>
                  <button type="button" className={CLASSE_LINK}
                    onClick={() => void agir(() => cancelarConviteDaStartup(startupId, c.id), 'Convite cancelado.')}>
                    Cancelar convite
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="self-end"><Paginador rotulo="Páginas de convites" pagina={listaDeConvites.pagina} total={listaDeConvites.total} aoMudar={listaDeConvites.setPagina} /></div>
        </section>
      )}
    </section>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 22:48
 * Cartão Jira: KAN-65
 * Título: Formulário de convite
 * Objetivo: Pedir o e-mail, o papel e, para colaborador, as seções.
 * Decisões: Limpa o e-mail depois de enviar.
 */
function FormularioDeConvite({ aoConvidar }: {
  aoConvidar: (email: string, papel: PapelNaStartup, secoes: SecaoDaStartup[]) => Promise<boolean>
}) {
  const [email, setEmail] = useState('')
  return (
    <EscolhaDePapel inicialPapel="FUNDADOR" inicialSecoes={[]} rotulo="Enviar convite"
      aoEscolher={(papel, secoes) => aoConvidar(email, papel, secoes).then((ok) => { if (ok) setEmail(''); return ok })}>
      <Campo icone="carta" rotulo="E-mail" type="email" placeholder="nome@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
    </EscolhaDePapel>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 22:48
 * Cartão Jira: KAN-65
 * Título: Escolha de papel
 * Objetivo: Escolher o papel e, para colaborador, as seções que ele edita.
 * Decisões: As seções só aparecem para colaborador; o servidor exige pelo menos uma.
 */
function EscolhaDePapel({ inicialPapel, inicialSecoes, rotulo, aoEscolher, children }: {
  inicialPapel: PapelNaStartup
  inicialSecoes: SecaoDaStartup[]
  rotulo: string
  children?: ReactNode
  aoEscolher: (papel: PapelNaStartup, secoes: SecaoDaStartup[]) => Promise<boolean>
}) {
  const [papel, setPapel] = useState<PapelNaStartup>(inicialPapel)
  const [secoes, setSecoes] = useState<SecaoDaStartup[]>(inicialSecoes)
  return (
    <form className="flex flex-col gap-4 baixa:gap-2" aria-label={rotulo}
      onSubmit={(e) => { e.preventDefault(); void aoEscolher(papel, papel === 'COLABORADOR' ? secoes : []) }}>
      <div className="grid gap-4 sm:grid-cols-2 baixa:gap-2">
        {children}
        <Selecao icone="equipe" vazio={null} rotulo="Papel" value={papel} onChange={(e) => setPapel(e.target.value as PapelNaStartup)}
          opcoes={PAPEIS.map((p) => ({ codigo: p, rotulo: NOMES_DO_PAPEL_NA_STARTUP[p] }))} />
      </div>
      <p className="text-sm leading-snug text-muted">{EXPLICACAO_DO_PAPEL_NA_STARTUP[papel]}.</p>
      {papel === 'COLABORADOR' && (
        <Opcoes colunas={3} titulo="Seções que pode editar" escolhidos={secoes} opcoes={SECOES.map((s) => ({ codigo: s, rotulo: NOMES_DAS_SECOES[s] }))}
          aoEscolher={(c) => setSecoes(secoes.includes(c as SecaoDaStartup) ? secoes.filter((x) => x !== c) : [...secoes, c as SecaoDaStartup])} />
      )}
      <button type="submit" className={`${CLASSE_BOTAO_DESTAQUE} self-end`}>{rotulo.startsWith('Salvar') ? 'Salvar papel' : rotulo}</button>
    </form>
  )
}
