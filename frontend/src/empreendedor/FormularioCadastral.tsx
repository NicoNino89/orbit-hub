import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { opcoesDaLista } from '../api/organizacoes'
import { type CadastroDaStartup, NOMES_DAS_REDES, type RedeSocial } from '../api/startups'
import { Campo } from '../ui/Campo'
import { CLASSE_BOTAO_CONTORNO, CLASSE_BOTAO_DESTAQUE } from '../ui/estilos'
import { primeiroInvalido } from '../ui/formulario'
import { Icone } from '../ui/Icones'
import { Selecao } from '../ui/Selecao'
import { Abas, Paginador } from '../ui/Navegacao'

type Opcao = { codigo: string; rotulo: string; grupo?: string | null }
type Etapa = 'empresa' | 'presenca' | 'fundadores'

const REDES = Object.keys(NOMES_DAS_REDES) as RedeSocial[]
const FUNDADORES_POR_PAGINA = 3
const ETAPAS: { id: Etapa; icone: 'startup' | 'explorar' | 'rede'; titulo: string }[] = [
  { id: 'empresa', icone: 'startup', titulo: 'Empresa' },
  { id: 'presenca', icone: 'explorar', titulo: 'Presença digital' },
  { id: 'fundadores', icone: 'rede', titulo: 'Fundadores' },
]

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-21, KAN-169
 * Título: Formulário dos dados cadastrais
 * Objetivo: Coletar nome, nome fantasia, razão social, CNPJ, segmento, localização, site, redes e fundadores.
 * Decisões: Três etapas, para caber na janela sem rolagem; dá para salvar em qualquer uma, porque só nome, segmento e
 *           localização são obrigatórios. Se algo estiver inválido em outra etapa, o formulário abre essa etapa e mostra
 *           o campo. CNPJ opcional, com a explicação de que sem ele não se abre rodada. A participação dos fundadores é
 *           confidencial (Nível 2) e a tela diz isso. Segmento e localização vêm das listas.
 */
export function FormularioCadastral({ inicial, rotuloDoBotao, bloqueado = false, aoSalvar }: {
  inicial: CadastroDaStartup
  rotuloDoBotao: string
  bloqueado?: boolean
  aoSalvar: (dados: CadastroDaStartup) => Promise<void>
}) {
  const [dados, setDados] = useState<CadastroDaStartup>(inicial)
  const [segmentos, setSegmentos] = useState<Opcao[]>([])
  const [localizacoes, setLocalizacoes] = useState<Opcao[]>([])
  const [salvando, setSalvando] = useState(false)
  const [etapa, setEtapa] = useState<Etapa>('empresa')
  const [pagina, setPagina] = useState(0)

  useEffect(() => {
    opcoesDaLista('SEGMENTO').then(setSegmentos).catch(() => setSegmentos([]))
    opcoesDaLista('LOCALIZACAO').then(setLocalizacoes).catch(() => setLocalizacoes([]))
  }, [])

  const posicao = ETAPAS.findIndex((e) => e.id === etapa)
  const paginas = Math.max(1, Math.ceil(dados.fundadores.length / FUNDADORES_POR_PAGINA))
  const paginaAtual = Math.min(pagina, paginas - 1)
  const texto = (campo: 'nome' | 'nomeFantasia' | 'razaoSocial' | 'cnpj' | 'site') => (e: ChangeEvent<HTMLInputElement>) =>
    setDados({ ...dados, [campo]: e.target.value })
  const mudarFundador = (i: number, parte: Partial<CadastroDaStartup['fundadores'][number]>) =>
    setDados({ ...dados, fundadores: dados.fundadores.map((f, j) => (j === i ? { ...f, ...parte } : f)) })

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 30/11/2026
   * Hora: 23:45
   * Cartão Jira: KAN-21, KAN-183
   * Título: Enviar
   * Objetivo: Conferir todas as etapas e salvar.
   * Decisões: O navegador não consegue mostrar o erro de um campo escondido; por isso a etapa do primeiro campo inválido
   *           é aberta antes de mostrar a mensagem.
   */
  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const invalido = primeiroInvalido(e.currentTarget)
    if (invalido) {
      const fundador = invalido.campo.closest<HTMLElement>('[data-fundador]')?.dataset.fundador
      flushSync(() => {
        if (invalido.etapa) setEtapa(invalido.etapa as Etapa)
        if (fundador) setPagina(Math.floor(Number(fundador) / FUNDADORES_POR_PAGINA))
      })
      invalido.campo.reportValidity()
      return
    }
    setSalvando(true)
    void aoSalvar(dados).finally(() => setSalvando(false))
  }

  return (
    <form aria-label="Dados cadastrais" noValidate onSubmit={enviar} className="flex flex-col gap-5 lg:flex-1 baixa:gap-3">
      <Abas rotulo="Etapas dos dados" itens={ETAPAS} atual={etapa} aoMudar={setEtapa} />
      <fieldset disabled={bloqueado} className="min-w-0 lg:flex-1">
        <div data-etapa="empresa" hidden={etapa !== 'empresa'}>
          <div className="grid gap-4 sm:grid-cols-2 baixa:gap-x-4 baixa:gap-y-2">
            <Campo icone="foguete" rotulo="Nome da startup" value={dados.nome} onChange={texto('nome')} required maxLength={120} placeholder="Como ela é conhecida" />
            <Campo icone="startup" rotulo="Nome fantasia" value={dados.nomeFantasia ?? ''} onChange={texto('nomeFantasia')} maxLength={120} />
            <Selecao icone="explorar" rotulo="Segmento" value={dados.segmento} required opcoes={segmentos}
              onChange={(e) => setDados({ ...dados, segmento: e.target.value })} />
            <Selecao icone="local" rotulo="Localização" value={dados.localizacao} required opcoes={localizacoes}
              onChange={(e) => setDados({ ...dados, localizacao: e.target.value })} />
            <Campo icone="documento" rotulo="Razão social" value={dados.razaoSocial ?? ''} onChange={texto('razaoSocial')} maxLength={200} />
            <Campo icone="equipe" rotulo="CNPJ" value={dados.cnpj ?? ''} onChange={texto('cnpj')} inputMode="numeric" placeholder="00.000.000/0000-00" />
          </div>
          <p className="mt-3 flex items-start gap-2 text-sm text-muted baixa:mt-2 baixa:leading-snug">
            <Icone nome="ajuda" className="mt-0.5 h-5 w-5 text-accent" />
            <span>O CNPJ é opcional enquanto a empresa não estiver constituída. Sem ele, a startup aparece como “empresa ainda não constituída” e não pode abrir rodada.</span>
          </p>
        </div>

        <div data-etapa="presenca" hidden={etapa !== 'presenca'}>
          <div className="flex flex-col gap-4 baixa:gap-2">
            <Campo icone="explorar" rotulo="Site" type="url" value={dados.site ?? ''} onChange={texto('site')} placeholder="https://" />
            <fieldset>
              <legend className="mb-2 text-lg font-semibold baixa:mb-1 baixa:text-base">Redes sociais</legend>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 baixa:gap-x-4 baixa:gap-y-2">
                {REDES.map((r) => (
                  <Campo key={r} icone="conexoes" rotulo={NOMES_DAS_REDES[r]} type="url" placeholder="https://" value={dados.redes[r] ?? ''}
                    onChange={(e) => setDados({ ...dados, redes: { ...dados.redes, [r]: e.target.value } })} />
                ))}
              </div>
            </fieldset>
          </div>
        </div>

        <div data-etapa="fundadores" hidden={etapa !== 'fundadores'}>
          <fieldset className="flex flex-col gap-3 baixa:gap-2">
            <legend className="sr-only">Fundadores e composição societária</legend>
            <p className="flex items-start gap-2 text-sm text-muted">
              <Icone nome="cadeado" className="h-5 w-5 text-accent" />A participação de cada fundador é confidencial (Nível 2): só a equipe da startup vê.
            </p>
            {dados.fundadores.map((f, i) => (
              <div key={i} role="group" aria-label={`Fundador ${i + 1}`} data-fundador={i} hidden={Math.floor(i / FUNDADORES_POR_PAGINA) !== paginaAtual}>
                <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1.500fr)_minmax(0,1.200fr)_auto]">
                  <Campo rotulo="Nome" value={f.nome} required maxLength={120} onChange={(e) => mudarFundador(i, { nome: e.target.value })} />
                  <Campo rotulo="Cargo" value={f.cargo ?? ''} maxLength={80} onChange={(e) => mudarFundador(i, { cargo: e.target.value })} />
                  <Campo rotulo="Participação (%)" type="number" min={0} max={100} step="0.01" value={f.participacao ?? ''}
                    onChange={(e) => mudarFundador(i, { participacao: e.target.value === '' ? null : Number(e.target.value) })} />
                  <button type="button" aria-label={`Remover fundador ${i + 1}`} title="Remover"
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-line hover:border-accent baixa:h-10 baixa:w-10"
                    onClick={() => setDados({ ...dados, fundadores: dados.fundadores.filter((_, j) => j !== i) })}>
                    <Icone nome="fechar" className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button type="button" className={CLASSE_BOTAO_CONTORNO}
                onClick={() => {
                  setPagina(Math.floor(dados.fundadores.length / FUNDADORES_POR_PAGINA))
                  setDados({ ...dados, fundadores: [...dados.fundadores, { nome: '', cargo: null, participacao: null }] })
                }}>
                <Icone nome="mais" className="h-5 w-5" />Adicionar fundador
              </button>
              <Paginador rotulo="Páginas de fundadores" pagina={paginaAtual} total={paginas} aoMudar={setPagina} />
            </div>
          </fieldset>
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 baixa:pt-2">
        <div className="flex gap-2">
          <button type="button" disabled={posicao === 0} className={CLASSE_BOTAO_CONTORNO} onClick={() => setEtapa(ETAPAS[posicao - 1].id)}>Voltar</button>
          <button type="button" disabled={posicao === ETAPAS.length - 1} className={CLASSE_BOTAO_CONTORNO} onClick={() => setEtapa(ETAPAS[posicao + 1].id)}>
            Continuar<Icone nome="seta" className="h-5 w-5" />
          </button>
        </div>
        {!bloqueado && (
          <button type="submit" disabled={salvando} className={CLASSE_BOTAO_DESTAQUE}>{salvando ? 'Salvando…' : rotuloDoBotao}</button>
        )}
      </div>
    </form>
  )
}
