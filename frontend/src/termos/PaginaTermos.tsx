import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ErroApi } from '../api/cliente'
import {
  ENDERECOS,
  listarVersoes,
  listarVigentes,
  tipoDoEndereco,
  type DocumentoLegal,
  type TipoDocumento,
} from '../api/documentos'
import { AberturaIlustrada, MolduraPublica } from '../publico/MolduraPublica'
import { useSessao } from '../sessao/contexto'
import { Icone, type NomeDoIcone } from '../ui/Icones'
import { lerDocumento, minutosDeLeitura } from './documento'
import { Leitor } from './Leitor'

const APRESENTACAO: Record<TipoDocumento, { icone: NomeDoIcone; descricao: string }> = {
  TERMOS_DE_USO: { icone: 'documento', descricao: 'Regras para usar a plataforma' },
  POLITICA_DE_PRIVACIDADE: { icone: 'equipe', descricao: 'Como cuidamos dos seus dados' },
  TERMO_DE_CONFIDENCIALIDADE: { icone: 'cadeado', descricao: 'Sigilo das informações do Nível 2' },
  POLITICA_DE_MODERACAO: { icone: 'balanca', descricao: 'Denúncias, sanções e recursos' },
  POLITICA_DE_PUBLICIDADE: { icone: 'megafone', descricao: 'Regras para anúncios e destaques' },
  AVISO_NAO_COMPROMISSO: { icone: 'aperto', descricao: 'O que um interesse não significa' },
  AVISO_DADOS_DECLARADOS: { icone: 'alerta', descricao: 'Quem responde pelas informações' },
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 00:40
 * Cartão Jira: KAN-92
 * Título: Data de vigência por extenso
 * Objetivo: Mostrar a data de vigência no formato brasileiro.
 * Decisões: Só a data (sem hora), no fuso de Brasília.
 */
function formatarData(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-92, KAN-181
 * Título: Página de termos, políticas e avisos
 * Objetivo: Exibir a versão vigente de cada documento e permitir consultar as versões anteriores.
 * Decisões: Pública (o visitante lê antes de se cadastrar) e com o visual das páginas públicas. O endereço
 *           /termos/:endereco escolhe o documento. Ao trocar de documento, a tela volta ao começo do texto. Na
 *           impressão, sai só o documento. No computador, a página inteira cabe na janela.
 */
export function PaginaTermos() {
  const { endereco } = useParams()
  const { estado } = useSessao()
  const [vigentes, setVigentes] = useState<DocumentoLegal[] | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const leitura = useRef<HTMLDivElement>(null)
  const lista = useRef<HTMLUListElement>(null)
  const enderecoAnterior = useRef(endereco)

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 24/11/2026
   * Hora: 00:40
   * Cartão Jira: KAN-92
   * Título: Carregar documentos vigentes
   * Objetivo: Buscar a lista de documentos ao abrir a página.
   * Decisões: Cancela a chamada ao sair da página.
   */
  useEffect(() => {
    const controle = new AbortController()
    listarVigentes(controle.signal)
      .then(setVigentes)
      .catch((e: unknown) => {
        if (!controle.signal.aborted) setErro(e instanceof ErroApi ? e.message : 'Não foi possível carregar os documentos.')
      })
    return () => controle.abort()
  }, [])

  useEffect(() => {
    if (enderecoAnterior.current === endereco) return
    enderecoAnterior.current = endereco
    leitura.current?.scrollIntoView?.()
  }, [endereco])

  const tipo = tipoDoEndereco(endereco)
  const atual = vigentes?.find((d) => d.tipo === tipo) ?? vigentes?.[0]
  const tipoAtual = atual?.tipo

  // No celular a lista rola para o lado: o documento aberto fica à vista.
  useEffect(() => {
    const item = lista.current?.querySelector('[aria-current="page"]')?.closest('li')
    if (lista.current && item) lista.current.scrollLeft = item.offsetLeft - lista.current.offsetLeft - 16
  }, [tipoAtual])

  return (
    <MolduraPublica umaTela logado={estado.status === 'autenticado'}>
      <div className="print:hidden">
        <AberturaIlustrada faixa titulo="Termos, políticas" destaque="e avisos" texto="As regras do Orbit Hub, os seus direitos e como cuidamos dos seus dados."
          cartoes={[{ icone: 'documento', cor: '#FFC04D' }, { icone: 'equipe', cor: '#FFFFFF' }, { icone: 'cadeado', cor: '#FFFFFF' }]} />
      </div>

      <div className="mx-auto w-full max-w-[1304px] px-4 py-8 sm:px-8 lg:flex lg:flex-1 lg:flex-col lg:py-4 xl:px-4 baixa:py-2">
        {erro && <p role="alert" className="rounded-md bg-crit-soft px-5 py-4 text-crit">{erro}</p>}
        {!erro && !vigentes && <p role="status" className="text-muted">Carregando…</p>}

        {vigentes && atual && (
          <div className="grid gap-6 lg:flex-1 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[290px_minmax(0,1fr)] print:block">
            <nav aria-label="Documentos" className="min-w-0 print:hidden">
              <ul ref={lista} className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 baixa:gap-1 baixa:py-0">
                {vigentes.map((d) => {
                  const { icone, descricao } = APRESENTACAO[d.tipo]
                  const aberto = d.tipo === atual.tipo
                  return (
                    <li key={d.tipo} className="w-64 shrink-0 snap-start scroll-ml-4 lg:w-auto">
                      <Link to={`/termos/${ENDERECOS[d.tipo]}`} aria-current={aberto ? 'page' : undefined}
                        aria-labelledby={`doc-${d.tipo}`} aria-describedby={`desc-${d.tipo}`}
                        className={`flex h-full items-center gap-3 rounded-md p-3 baixa:px-2 baixa:py-1.5 minima:py-1 ${aberto ? 'border border-accent ring-1 ring-accent' : 'border border-line lg:border-transparent lg:hover:bg-surface-2'}`}>
                        <span className="flex h-11 w-11 shrink-0 items-center baixa:h-9 baixa:w-9 justify-center rounded-sm bg-accent text-on-accent">
                          <Icone nome={icone} className="h-6 w-6" />
                        </span>
                        <span className="min-w-0 leading-snug">
                          <strong id={`doc-${d.tipo}`} className="block text-[15px] baixa:text-sm baixa:leading-tight">{d.titulo}</strong>
                          <span id={`desc-${d.tipo}`} className="block text-[13px] text-muted baixa:hidden">{descricao}</span>
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </nav>
            <div ref={leitura} className="min-w-0 scroll-mt-6 lg:flex"><Documento key={atual.tipo} vigente={atual} /></div>
          </div>
        )}
      </div>
    </MolduraPublica>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-92, KAN-181
 * Título: Documento com leitor e versões
 * Objetivo: Mostrar o texto da versão escolhida no leitor de páginas e a lista de versões publicadas.
 * Decisões: Começa na vigente; o histórico é buscado ao abrir o documento. Uma versão anterior aparece com um aviso de
 *           que não é a vigente. O leitor evita a rolagem no computador. O botão de imprimir
 *           também permite salvar em PDF pelo navegador.
 */
function Documento({ vigente }: { vigente: DocumentoLegal }) {
  const [versoes, setVersoes] = useState<DocumentoLegal[]>([vigente])
  const [exibida, setExibida] = useState<DocumentoLegal>(vigente)

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 24/11/2026
   * Hora: 00:40
   * Cartão Jira: KAN-92
   * Título: Carregar o histórico
   * Objetivo: Buscar as versões do documento exibido.
   * Decisões: Falha no histórico não esconde o texto vigente; a lista fica só com a vigente.
   */
  useEffect(() => {
    const controle = new AbortController()
    listarVersoes(vigente.tipo, controle.signal).then(setVersoes).catch(() => {})
    return () => controle.abort()
  }, [vigente.tipo])

  const ehAnterior = exibida.id !== vigente.id
  const minutos = minutosDeLeitura(exibida.conteudo)
  const { secoes } = useMemo(() => lerDocumento(exibida.conteudo), [exibida.conteudo])

  return (
    <article aria-labelledby="titulo-do-documento"
      className="w-full min-w-0 rounded-lg border border-line bg-surface p-5 sm:p-8 lg:flex lg:flex-col lg:px-8 lg:py-5 baixa:px-6 baixa:py-3 print:border-0 print:p-0">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5 lg:mb-4 lg:pb-3 baixa:mb-3 baixa:pb-2">
        <div className="min-w-0 flex-1 basis-72">
          <h2 id="titulo-do-documento" className="text-balance font-display text-3xl font-bold leading-tight tracking-tight lg:text-2xl baixa:text-xl">{exibida.titulo}</h2>
          <p className="mt-1 text-muted lg:text-sm baixa:mt-0">
            <span>Versão {exibida.versao} · em vigor desde {formatarData(exibida.vigenteDesde)}</span>
            <span className="print:hidden"> · <span>{minutos} {minutos === 1 ? 'minuto' : 'minutos'} de leitura</span></span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm print:hidden">
          <aside aria-label="Versões publicadas">
            <ul className="flex flex-wrap gap-2">
              {versoes.map((v) => (
                <li key={v.id}>
                  <button type="button" onClick={() => setExibida(v)} aria-pressed={v.id === exibida.id} title={`Em vigor desde ${formatarData(v.vigenteDesde)}`}
                    className={`rounded-full border px-4 py-2 baixa:py-1.5 ${v.id === exibida.id ? 'border-accent font-semibold ring-1 ring-accent' : 'border-line hover:border-accent'}`}>
                    Versão {v.versao}
                  </button>
                </li>
              ))}
            </ul>
          </aside>
          <button type="button" aria-label="Imprimir ou salvar" title="Imprimir ou salvar em PDF" onClick={() => window.print()}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line hover:border-accent baixa:h-9 baixa:w-9">
            <Icone nome="imprimir" className="h-5 w-5" />
          </button>
        </div>
      </header>
      {ehAnterior && (
        <p role="note" className="mb-4 rounded-md bg-warn-soft px-4 py-2 text-warn">
          Esta é uma versão anterior. A versão em vigor é a {vigente.versao}.
        </p>
      )}
      <Leitor key={exibida.id} conteudo={exibida.conteudo} secoes={secoes} />
    </article>
  )
}
