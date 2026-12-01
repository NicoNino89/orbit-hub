import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  CADASTRO_VAZIO, criarStartup, lerLogotipo, lerStartup, NOMES_DA_SITUACAO_DA_STARTUP, NOMES_DO_PAPEL_NA_STARTUP,
  NOMES_DAS_SECOES, podeEditar, salvarCadastro, type SecaoDaStartup, type Startup, trocarLogotipo,
} from '../api/startups'
import { revisoesDaStartup, type RevisaoParaEquipe } from '../api/catalogo'
import { progressoDaStartup, type ProgressoDaStartup } from '../api/publicacao'
import { type CampoDoCatalogo, catalogoDeCampos, salvarSecao, type ValoresDasSecoes, valoresDasSecoes } from '../api/secoes'
import { CidadeVertical } from '../publico/CidadeVertical'
import { AvisoFlutuante } from '../ui/AvisoFlutuante'
import { AlertaErro } from '../ui/Campo'
import { CLASSE_TELA_DE_TRABALHO } from '../ui/estilos'
import { Icone, type NomeDoIcone } from '../ui/Icones'
import { EquipeDaStartup } from './EquipeDaStartup'
import { FormularioCadastral } from './FormularioCadastral'
import { FormularioDaSecao } from './FormularioDaSecao'
import { Abas } from '../ui/Navegacao'
import { PainelDeIndicadores } from './PainelDeIndicadores'
import { PainelDePublicacao } from './PainelDePublicacao'
import { PainelDeRodada } from './PainelDeRodada'
import { PainelDeVisibilidade } from './PainelDeVisibilidade'
import { SecaoVitrine } from '../inicio/Vitrine'
import { ConexoesDaStartup } from '../conexoes/Conexoes'
import { ConfidencialDaStartup } from '../dataroom/Nivel2'

type AbaDoEditor = 'cadastro' | 'equipe' | 'publicacao' | 'rodada' | 'visibilidade' | 'conexoes' | 'confidencial' | SecaoDaStartup

const DICAS: { icone: NomeDoIcone; titulo: string; texto: string }[] = [
  { icone: 'startup', titulo: 'Comece pelo básico', texto: 'Só nome, segmento e localização são obrigatórios.' },
  { icone: 'documento', titulo: 'Salve como rascunho', texto: 'Você vira fundador administrador e completa o resto depois.' },
  { icone: 'equipe', titulo: 'Publique com curadoria', texto: 'A equipe revisa a startup antes de ela ir ao catálogo.' },
]

const ICONES_DAS_ETAPAS: Partial<Record<AbaDoEditor, NomeDoIcone>> = {
  cadastro: 'startup', PROBLEMA_E_SOLUCAO: 'lampada', PRODUTO: 'foguete', MERCADO: 'explorar', MODELO_DE_NEGOCIO: 'maleta', TRACAO: 'barras',
  EQUIPE_E_ESTRUTURA: 'rede', PLANEJAMENTO: 'agenda', NECESSIDADE_DE_INVESTIMENTO: 'carteira', MATURIDADE: 'raio', equipe: 'perfil', rodada: 'aperto',
  visibilidade: 'olho', publicacao: 'megafone', conexoes: 'conexoes', confidencial: 'cadeado',
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-21, KAN-169
 * Título: Nova startup
 * Objetivo: Cadastrar a startup com os dados básicos e abrir o editor.
 * Decisões: Mesmo visual da tela "Criar conta", com o painel de boas-vindas e o formulário em etapas. No computador, cabe na
 *           janela. Só nome, segmento e localização são obrigatórios; o resto pode vir depois.
 */
export function PaginaNovaStartup() {
  const navegar = useNavigate()
  const [erro, setErro] = useState<string | null>(null)
  return (
    <section className={CLASSE_TELA_DE_TRABALHO}>
      <div className="grid gap-4 lg:flex-1 lg:grid-cols-[minmax(0,0.450fr)_minmax(0,1fr)]">
        <div className="relative overflow-hidden rounded-xl bg-ink text-white">
          <CidadeVertical />
          <div className="relative flex flex-col p-6 lg:p-7 xl:p-9 baixa:p-6">
            <p className="font-display text-2xl font-bold leading-tight xl:text-3xl baixa:text-2xl">Apresente sua <span className="block text-4xl text-accent xl:text-5xl baixa:text-4xl">startup!</span></p>
            <span aria-hidden="true" className="my-8 hidden h-1 w-[72px] shrink-0 rounded-full bg-accent lg:block baixa:my-5" />
            <ul className="hidden flex-col gap-6 lg:flex baixa:gap-4">
              {DICAS.map((d) => (
                <li key={d.titulo} className="flex items-center gap-4 lg:items-start">
                  <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/15 text-accent xl:flex"><Icone nome={d.icone} className="h-8 w-8" /></span>
                  <span className="leading-snug"><strong className="block">{d.titulo}</strong>{d.texto}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-5 rounded-xl border border-line bg-surface p-5 shadow-lg shadow-ink/5 sm:p-7 baixa:gap-3 baixa:px-6 baixa:py-4">
          <header>
            <h1 className="font-display text-3xl font-bold tracking-tight xl:text-4xl baixa:text-2xl">Cadastrar startup</h1>
            <p className="text-lg text-muted baixa:text-base baixa:leading-snug">Preencha o básico agora e complete as outras etapas quando quiser.</p>
          </header>
          {erro && <AlertaErro>{erro}</AlertaErro>}
          <FormularioCadastral inicial={CADASTRO_VAZIO} rotuloDoBotao="Criar startup"
            aoSalvar={async (dados) => {
              try {
                const criada = await criarStartup(dados)
                void navegar(`/empreendedor/startups/${criada.id}`)
              } catch (e) {
                setErro(e instanceof Error ? e.message : 'Não foi possível criar.')
              }
            }} />
        </div>
      </div>
    </section>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 23:51
 * Cartão Jira: KAN-59
 * Título: Editor da startup
 * Objetivo: Mostrar a startup com a situação, o selo de empresa não constituída, o logotipo e a etapa dos dados
 *           cadastrais.
 * Decisões: Navegação por etapas: dados cadastrais, as seções que o catálogo do servidor descreve (KAN-22 em diante),
 *           a equipe (KAN-65), a rodada (KAN-59) e a publicação, com a barra de progresso dos obrigatórios e a marca nas
 *           etapas completas (KAN-27).
 *           Colaborador vê bloqueadas as seções que não foram autorizadas a ele. Etapa Visibilidade com a pré-visualização
 *           (KAN-28/29) e os comentários da curadoria na seção devolvida (KAN-84), em 25/11/2026.
 *           Em 30/11/2026: faixa com a startup e o progresso, etapas num menu ao lado e avisos flutuantes, para os
 *           formulários caberem na janela.
 */
export function PaginaStartup() {
  const { id = '' } = useParams()
  const [startup, setStartup] = useState<Startup | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [logo, setLogo] = useState<string | null>(null)
  const [aba, setAba] = useState<AbaDoEditor>('cadastro')
  const [parteDaTracao, setParteDaTracao] = useState<'indicadores' | 'outros'>('indicadores')
  const [parteDaPublicacao, setParteDaPublicacao] = useState<'envio' | 'vitrine'>('envio')
  const [progresso, setProgresso] = useState<ProgressoDaStartup | null>(null)
  const [revisoes, setRevisoes] = useState<RevisaoParaEquipe[]>([])
  const [versao, setVersao] = useState(0)
  const recarregar = () => setVersao((v) => v + 1)

  useEffect(() => {
    let ativo = true
    progressoDaStartup(id).then((p) => { if (ativo) setProgresso(p) }).catch(() => undefined)
    revisoesDaStartup(id).then((r) => { if (ativo) setRevisoes(r) }).catch(() => undefined)
    return () => { ativo = false }
  }, [id, versao])
  const [catalogo, setCatalogo] = useState<CampoDoCatalogo[]>([])
  const [valores, setValores] = useState<ValoresDasSecoes | null>(null)

  useEffect(() => {
    let ativo = true
    catalogoDeCampos().then((c) => { if (ativo) setCatalogo(c) }).catch(() => undefined)
    valoresDasSecoes(id).then((v) => { if (ativo) setValores(v) }).catch(() => undefined)
    return () => { ativo = false }
  }, [id])

  useEffect(() => {
    let ativo = true
    lerStartup(id)
      .then((s) => { if (ativo) setStartup(s) })
      .catch((e: unknown) => { if (ativo) setErro(e instanceof Error ? e.message : 'Não foi possível carregar.') })
    return () => { ativo = false }
  }, [id])

  useEffect(() => {
    if (!startup?.temLogotipo) return
    let endereco: string | null = null
    let ativo = true
    lerLogotipo(id).then((arquivo) => {
      if (!ativo) return
      endereco = URL.createObjectURL(arquivo)
      setLogo(endereco)
    }).catch(() => undefined)
    return () => {
      ativo = false
      if (endereco) URL.revokeObjectURL(endereco)
    }
  }, [id, startup?.temLogotipo, startup?.atualizadaEm])

  if (!startup) return erro ? <AlertaErro>{erro}</AlertaErro> : <p className="text-muted">Carregando…</p>
  const bloqueado = !podeEditar(startup, 'CADASTRO')
  const secoesComCampos = [...new Set(catalogo.map((c) => c.secao))]
  const etapas: [AbaDoEditor, string][] = [
    ['cadastro', 'Dados cadastrais'],
    ...secoesComCampos.map((secao): [SecaoDaStartup, string] => [secao, NOMES_DAS_SECOES[secao]]),
    ['equipe', 'Equipe'],
    ['rodada', 'Rodada'],
    ['visibilidade', 'Visibilidade'],
    ['publicacao', 'Publicação'],
    ['conexoes', 'Conexões'],
    ['confidencial', 'Confidencial'],
  ]
  const secaoAberta = aba === 'cadastro' || aba === 'equipe' || aba === 'publicacao' || aba === 'rodada' || aba === 'visibilidade' || aba === 'conexoes' || aba === 'confidencial' ? null : aba
  const devolvida = revisoes[0]?.situacao === 'DEVOLVIDA' ? revisoes[0] : null
  const apontamentoDaSecao = (secao: string) => devolvida?.apontamentos.find((a) => a.tipo === 'SECAO' && a.codigo === secao)
  const completa = (chave: AbaDoEditor) => progresso?.secoes.find((s) => (chave === 'cadastro' ? s.secao === 'CADASTRO' : s.secao === chave))?.completa ?? false

  return (
    <section className={CLASSE_TELA_DE_TRABALHO}>
      <header className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl bg-ink px-5 py-4 text-white lg:flex-nowrap baixa:py-2">
        <Link to="/empreendedor" aria-label="Minhas startups" title="Minhas startups"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/40 hover:border-accent">
          <Icone nome="seta" className="h-5 w-5 rotate-180" />
        </Link>
        {logo ? <img src={logo} alt={`Logotipo de ${startup.nome}`} className="h-14 w-14 rounded-md bg-white object-contain baixa:h-11 baixa:w-11" />
          : <div aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-md bg-accent text-2xl font-bold text-on-accent baixa:h-11 baixa:w-11">{startup.nome[0]}</div>}
        <div className="min-w-0 flex-1 basis-60 lg:basis-40">
          <h1 className="truncate font-display text-2xl font-bold leading-tight tracking-tight baixa:text-xl">{startup.nome}</h1>
          <p className="flex flex-wrap items-center gap-x-3 text-sm leading-snug lg:text-[13px] xl:text-sm">
            <span className="font-semibold text-accent">{NOMES_DA_SITUACAO_DA_STARTUP[startup.situacao]}</span>
            {!startup.constituida && <span>Empresa ainda não constituída</span>}
            <span className="lg:hidden 2xl:inline">Você é {NOMES_DO_PAPEL_NA_STARTUP[startup.meuPapel].toLowerCase()}</span>
          </p>
        </div>
        {progresso && (
          <div className="w-full shrink-0 text-sm sm:w-52 lg:w-44 lg:text-xs xl:w-52 xl:text-sm">
            <div className="mb-1 flex justify-between gap-2"><span>Obrigatórios para publicar</span><strong>{progresso.percentual}%</strong></div>
            <div role="progressbar" aria-label="Progresso do cadastro" aria-valuenow={progresso.percentual} aria-valuemin={0} aria-valuemax={100}
              className="h-2 overflow-hidden rounded-full bg-white/20">
              <div className="h-full bg-accent" style={{ width: `${progresso.percentual}%` }} />
            </div>
          </div>
        )}
        <div className="flex shrink-0 items-center gap-2 text-sm font-semibold">
          {!bloqueado && (
            <label title="PNG, JPG ou WebP" className="cursor-pointer rounded-full border border-white/40 px-4 py-2 focus-within:border-accent hover:border-accent">
              {startup.temLogotipo ? 'Trocar logotipo' : 'Enviar logotipo'}
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" aria-label="Arquivo do logotipo"
                onChange={(e) => {
                  const arquivo = e.target.files?.[0]
                  e.target.value = ''
                  if (!arquivo) return
                  trocarLogotipo(id, arquivo).then((s) => { setStartup(s); setErro(null); setAviso('Logotipo atualizado.') })
                    .catch((falha: unknown) => { setAviso(null); setErro(falha instanceof Error ? falha.message : 'Não foi possível enviar.') })
                }} />
            </label>
          )}
        </div>
      </header>

      <AvisoFlutuante erro={erro} aviso={aviso} aoFechar={() => { setErro(null); setAviso(null) }} />

      <div className="grid gap-4 lg:flex-1 lg:grid-cols-[190px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)]">
        <nav aria-label="Etapas do cadastro" className="grid gap-1 self-start rounded-xl border border-line bg-surface p-2 text-sm sm:grid-cols-2 lg:grid-cols-1 baixa:gap-0 baixa:p-1.5">
          {etapas.map(([chave, nome]) => (
            <button key={chave} type="button" onClick={() => setAba(chave)} aria-current={aba === chave ? 'step' : undefined}
              className={`flex items-center gap-2 rounded-sm px-3 py-2 text-left leading-tight baixa:px-2 baixa:py-1.5 minima:py-[5px] minima:text-[13px] ${
                aba === chave ? 'bg-accent text-on-accent' : 'hover:bg-surface-2'}`}>
              <Icone nome={ICONES_DAS_ETAPAS[chave] ?? 'documento'} className="h-[18px] w-[18px] lg:hidden xl:block" />
              <span className="min-w-0 flex-1">{nome}</span>{completa(chave) && <span aria-hidden="true">✓</span>}
            </button>
          ))}
        </nav>
        <div className="flex min-w-0 flex-col gap-4 rounded-xl border border-line bg-surface p-5 sm:p-6 baixa:gap-2 baixa:px-5 baixa:py-3">

      {aba === 'rodada' && <PainelDeRodada startupId={id} admin={startup.meuPapel === 'FUNDADOR_ADMINISTRADOR'} constituida={startup.constituida} />}

      {aba === 'publicacao' && (
        <Abas rotulo="Partes da publicação" atual={parteDaPublicacao} aoMudar={setParteDaPublicacao}
          itens={[{ id: 'envio', icone: 'megafone', titulo: 'Enviar para publicação' }, { id: 'vitrine', icone: 'startup', titulo: 'Vitrine no catálogo' }]} />
      )}
      {aba === 'publicacao' && parteDaPublicacao === 'vitrine' && <SecaoVitrine startupId={id} podeEditar={startup.meuPapel !== 'COLABORADOR'} />}
      {aba === 'publicacao' && parteDaPublicacao === 'envio' && progresso && (
        <PainelDePublicacao startupId={id} admin={startup.meuPapel === 'FUNDADOR_ADMINISTRADOR'} progresso={progresso} revisoes={revisoes}
          aoMudar={() => { recarregar(); lerStartup(id).then(setStartup).catch(() => undefined) }} />
      )}

      {aba === 'confidencial' && <ConfidencialDaStartup startupId={id} admin={startup.meuPapel === 'FUNDADOR_ADMINISTRADOR'} />}

      {aba === 'conexoes' && <ConexoesDaStartup startupId={id} admin={startup.meuPapel === 'FUNDADOR_ADMINISTRADOR'} />}

      {aba === 'visibilidade' && <PainelDeVisibilidade startupId={id} admin={startup.meuPapel === 'FUNDADOR_ADMINISTRADOR'} />}

      {(secaoAberta ?? (aba === 'cadastro' ? 'CADASTRO' : null)) && apontamentoDaSecao(secaoAberta ?? 'CADASTRO') && (
        <p role="note" className="rounded-md border border-warn bg-warn-soft px-3 py-2 text-sm text-warn">
          <span className="font-semibold">Comentário da curadoria:</span> {apontamentoDaSecao(secaoAberta ?? 'CADASTRO')?.comentario}
        </p>
      )}

      {secaoAberta === 'TRACAO' && (
        <Abas rotulo="Partes da tração" atual={parteDaTracao} aoMudar={setParteDaTracao}
          itens={[{ id: 'indicadores', icone: 'barras', titulo: 'Indicadores' }, { id: 'outros', icone: 'documento', titulo: 'Outros resultados' }]} />
      )}
      {secaoAberta === 'TRACAO' && parteDaTracao === 'indicadores' && <PainelDeIndicadores startupId={id} podeEditar={podeEditar(startup, 'TRACAO')} />}

      {secaoAberta && valores && (secaoAberta !== 'TRACAO' || parteDaTracao === 'outros') && (
        <FormularioDaSecao key={secaoAberta} titulo={NOMES_DAS_SECOES[secaoAberta]} inicial={valores}
          campos={catalogo.filter((c) => c.secao === secaoAberta)} bloqueado={!podeEditar(startup, secaoAberta)}
          aoSalvar={async (dados) => {
            try {
              setValores(await salvarSecao(id, secaoAberta, dados))
              recarregar()
              setErro(null)
              setAviso(`${NOMES_DAS_SECOES[secaoAberta]}: salvo.`)
            } catch (e) {
              setAviso(null)
              setErro(e instanceof Error ? e.message : 'Não foi possível salvar.')
            }
          }} />
      )}

      {aba === 'equipe' && <EquipeDaStartup startupId={id} admin={startup.meuPapel === 'FUNDADOR_ADMINISTRADOR'} />}

      {aba === 'cadastro' && <FormularioCadastral key={startup.atualizadaEm} inicial={startup} rotuloDoBotao="Salvar dados cadastrais" bloqueado={bloqueado}
        aoSalvar={async (dados) => {
          try {
            setStartup(await salvarCadastro(id, dados))
            recarregar()
            setErro(null)
            setAviso('Dados cadastrais salvos.')
          } catch (e) {
            setAviso(null)
            setErro(e instanceof Error ? e.message : 'Não foi possível salvar.')
          }
        }} />}
        </div>
      </div>
    </section>
  )
}
