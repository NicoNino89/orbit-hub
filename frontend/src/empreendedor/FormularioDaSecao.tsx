import { useEffect, useId, useState } from 'react'
import { opcoesDaLista } from '../api/organizacoes'
import type { CampoDoCatalogo, ValoresDasSecoes } from '../api/secoes'
import { CLASSE_BOTAO_DESTAQUE } from '../ui/estilos'
import { Selecao } from '../ui/Selecao'
import { Paginador } from '../ui/Navegacao'

const CAMPOS_POR_PAGINA = 4

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 23:40
 * Cartão Jira: KAN-27
 * Título: Campo conforme o tipo
 * Objetivo: Escolher o componente do campo pelo tipo do catálogo.
 * Decisões: Texto é o padrão.
 */
function Campo(props: { campo: CampoDoCatalogo; valor: string; aoMudar: (v: string) => void }) {
  if (props.campo.tipo === 'SIM_NAO') return <SimOuNao {...props} />
  if (props.campo.tipo === 'LISTA') return <OpcaoDaLista {...props} />
  if (props.campo.tipo === 'PERCENTUAL' || props.campo.tipo === 'INTEIRO') return <Numero {...props} />
  if (props.campo.tipo === 'ESCALA') return <Escala {...props} />
  return <Texto {...props} />
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-22
 * Título: Dividir em páginas
 * Objetivo: Separar os campos da seção em páginas que cabem na janela.
 * Decisões: Texto ocupa um lugar, número 0,7 e escolha, meio; cada página tem até quatro lugares. A ordem não muda.
 */
function dividir(campos: CampoDoCatalogo[]) {
  const paginas: CampoDoCatalogo[][] = []
  let ocupado = CAMPOS_POR_PAGINA
  for (const c of campos) {
    const ehNumero = c.tipo === 'PERCENTUAL' || c.tipo === 'INTEIRO'
    const tamanho = c.tipo === 'TEXTO' || c.tipo === 'ESCALA' ? 1 : ehNumero ? 0.7 : 0.5
    if (ocupado + tamanho > CAMPOS_POR_PAGINA) {
      paginas.push([])
      ocupado = 0
    }
    paginas[paginas.length - 1].push(c)
    ocupado += tamanho
  }
  return paginas
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-22, KAN-25, KAN-26, KAN-27
 * Título: Formulário da seção
 * Objetivo: Montar o formulário de uma seção a partir do catálogo do servidor e salvar os valores.
 * Decisões: Os campos ficam em páginas, sem rolagem; trocar de página não perde o que foi digitado e "Salvar" grava todas.
 *           Mostra a soma das destinações e marca os campos exigidos para publicar.
 */
export function FormularioDaSecao({ titulo, campos, inicial, bloqueado, aoSalvar }: {
  titulo: string
  campos: CampoDoCatalogo[]
  inicial: ValoresDasSecoes
  bloqueado: boolean
  aoSalvar: (valores: ValoresDasSecoes) => Promise<void>
}) {
  const [valores, setValores] = useState<ValoresDasSecoes>(() =>
    Object.fromEntries(campos.map((c) => [c.campo, inicial[c.campo] ?? ''])))
  const [salvando, setSalvando] = useState(false)
  const [pagina, setPagina] = useState(0)
  const mudar = (campo: string, valor: string) => setValores({ ...valores, [campo]: valor })
  const percentuais = campos.filter((c) => c.tipo === 'PERCENTUAL')
  const soma = percentuais.reduce((total, c) => total + (Number((valores[c.campo] ?? '').replace(',', '.')) || 0), 0)
  const paginas = dividir(campos)
  const visiveis = paginas[Math.min(pagina, paginas.length - 1)] ?? []
  const numeros = visiveis.filter((c) => c.tipo === 'PERCENTUAL' || c.tipo === 'INTEIRO').length
  const textos = visiveis.filter((c) => c.tipo === 'TEXTO').length
  const largura = (c: CampoDoCatalogo) => {
    if (c.tipo === 'ESCALA' || (c.tipo === 'TEXTO' && textos === 1)) return 'sm:col-span-6'
    return (c.tipo === 'PERCENTUAL' || c.tipo === 'INTEIRO') && numeros > 1 ? 'sm:col-span-2' : 'sm:col-span-3'
  }

  return (
    <form aria-label={titulo} className="flex flex-col gap-4 lg:flex-1 baixa:gap-2"
      onSubmit={(e) => { e.preventDefault(); setSalvando(true); void aoSalvar(valores).finally(() => setSalvando(false)) }}>
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold tracking-tight baixa:text-xl">{titulo}</h2>
        <Paginador rotulo={`Páginas de ${titulo}`} pagina={pagina} total={paginas.length} aoMudar={setPagina} />
      </div>
      <fieldset disabled={bloqueado} className="min-w-0 lg:flex lg:flex-1 lg:flex-col">
        <div className="grid gap-x-5 gap-y-4 sm:grid-cols-6 lg:flex-1 baixa:gap-y-2">
          {visiveis.map((c) => (
            <div key={c.campo} className={`flex min-w-0 flex-col gap-1 ${largura(c)}`}>
              <Campo campo={c} valor={valores[c.campo]} aoMudar={(v: string) => mudar(c.campo, v)} />
              {c.obrigatorio && !c.ajuda?.includes('Obrigatório para publicar') && <span className="text-[13px] font-semibold text-warn">Obrigatório para publicar</span>}
            </div>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 baixa:pt-2">
        {percentuais.length > 0 ? (
          <p role="status" className={`text-sm ${soma > 100 ? 'font-semibold text-crit' : 'text-muted'}`}>
            Soma das destinações: {soma.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% de 100%
          </p>
        ) : <span />}
        {bloqueado
          ? <p className="text-sm text-muted">Você não tem autorização para editar esta seção. Peça a um fundador administrador.</p>
          : <button type="submit" disabled={salvando} className={CLASSE_BOTAO_DESTAQUE}>
              {salvando ? 'Salvando…' : `Salvar ${titulo.toLowerCase()}`}
            </button>}
      </div>
    </form>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 22:56
 * Cartão Jira: KAN-22
 * Título: Campo de texto
 * Objetivo: Mostrar a área de texto com a ajuda e o contador "usados de limite".
 * Decisões: O contador fica ligado ao campo por aria-describedby e avisa quando passa de 90%.
 */
function Texto({ campo, valor, aoMudar }: { campo: CampoDoCatalogo; valor: string; aoMudar: (v: string) => void }) {
  const id = useId()
  const limite = campo.limite ?? 1000
  const perto = valor.length > limite * 0.9
  return (
    <div className="flex flex-1 flex-col gap-1">
      <label htmlFor={id} className="font-semibold leading-snug">{campo.rotulo}</label>
      <textarea id={id} value={valor} maxLength={limite} rows={2} aria-describedby={`${id}-ajuda ${id}-contador`}
        onChange={(e) => aoMudar(e.target.value)} className="min-h-32 flex-1 resize-none rounded-md border border-line bg-surface px-4 py-2 outline-none [scrollbar-width:thin] focus:border-accent focus:ring-2 focus:ring-accent lg:min-h-16" />
      <div className="flex justify-between gap-3 text-[13px] leading-snug text-muted">
        <span id={`${id}-ajuda`}>{campo.ajuda}</span>
        <span id={`${id}-contador`} className={perto ? 'font-semibold text-warn' : undefined}>{valor.length}/{limite}</span>
      </div>
    </div>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 22:56
 * Cartão Jira: KAN-22
 * Título: Sim ou não
 * Objetivo: Mostrar a pergunta com as opções sim, não e sem resposta.
 * Decisões: "Sem resposta" apaga o valor.
 */
function SimOuNao({ campo, valor, aoMudar }: { campo: CampoDoCatalogo; valor: string; aoMudar: (v: string) => void }) {
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="font-semibold">{campo.rotulo}</legend>
      <div className="flex flex-wrap gap-2">
        {([['SIM', 'Sim'], ['NAO', 'Não'], ['', 'Sem resposta']] as const).map(([codigo, nome]) => (
          <label key={nome} className="flex cursor-pointer items-center gap-2 rounded-md border border-line px-4 py-2 has-checked:border-accent has-checked:ring-1 has-checked:ring-accent">
            <input type="radio" className="accent-accent" name={campo.campo} checked={valor === codigo} onChange={() => aoMudar(codigo)} />
            {nome}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 23:02
 * Cartão Jira: KAN-23
 * Título: Opção da lista
 * Objetivo: Mostrar a escolha entre as opções ativas da lista gerenciável do campo.
 * Decisões: "Escolha" deixa o campo vazio; a ajuda explica onde a classificação é usada.
 */
function OpcaoDaLista({ campo, valor, aoMudar }: { campo: CampoDoCatalogo; valor: string; aoMudar: (v: string) => void }) {
  const [opcoes, setOpcoes] = useState<{ codigo: string; rotulo: string }[]>([])
  useEffect(() => {
    if (campo.lista) opcoesDaLista(campo.lista).then(setOpcoes).catch(() => setOpcoes([]))
  }, [campo.lista])
  return <Selecao rotulo={campo.rotulo} dica={campo.ajuda} opcoes={opcoes} value={valor} onChange={(e) => aoMudar(e.target.value)} />
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 23:26
 * Cartão Jira: KAN-25
 * Título: Campo numérico
 * Objetivo: Mostrar o campo de percentual ou de número inteiro.
 * Decisões: Texto com teclado numérico, para aceitar vírgula; o servidor confere a faixa.
 */
function Numero({ campo, valor, aoMudar }: { campo: CampoDoCatalogo; valor: string; aoMudar: (v: string) => void }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-semibold leading-snug">{campo.rotulo}</label>
      <input id={id} value={valor} inputMode={campo.tipo === 'INTEIRO' ? 'numeric' : 'decimal'} onChange={(e) => aoMudar(e.target.value)}
        aria-describedby={campo.ajuda ? `${id}-ajuda` : undefined} className="w-full rounded-md border border-line bg-surface px-4 py-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent baixa:py-2" />
      {campo.ajuda && <p id={`${id}-ajuda`} className="text-[13px] leading-snug text-muted">{campo.ajuda}</p>}
    </div>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 23:30
 * Cartão Jira: KAN-26
 * Título: Escala
 * Objetivo: Mostrar os níveis da escala, cada um com a breve explicação, para a escolha de um só.
 * Decisões: A ajuda do campo lembra que o estágio é obrigatório para publicar.
 */
function Escala({ campo, valor, aoMudar }: { campo: CampoDoCatalogo; valor: string; aoMudar: (v: string) => void }) {
  return (
    <fieldset>
      <legend className="sr-only">{campo.rotulo}</legend>
      {campo.ajuda && <p className="mb-2 text-[13px] leading-snug text-muted baixa:mb-1">{campo.ajuda}</p>}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 baixa:gap-1.5">
        {(campo.opcoes ?? []).map((o) => (
          <label key={o.codigo} className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 baixa:gap-2 baixa:px-2 baixa:py-1 ${
            valor === o.codigo ? 'border-accent ring-1 ring-accent' : 'border-line hover:border-accent'}`}>
            <input type="radio" name={campo.campo} checked={valor === o.codigo} onChange={() => aoMudar(o.codigo)} className="mt-1 accent-accent" />
            <span className="leading-snug baixa:leading-tight"><span className="font-semibold">{o.rotulo}</span><span className="block text-[13px] text-muted minima:text-xs minima:leading-tight">{o.explicacao}</span></span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
