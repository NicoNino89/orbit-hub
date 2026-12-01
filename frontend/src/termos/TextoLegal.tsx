import type { ReactNode } from 'react'
import { Icone } from '../ui/Icones'
import { blocosDe, lerDocumento } from './documento'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-92
 * Título: Tabela do documento
 * Objetivo: Mostrar as linhas de uma tabela em duas ou mais colunas.
 * Decisões: A primeira linha é o cabeçalho. Em telas estreitas, a tabela rola sem alargar a página.
 */
function Tabela({ linhas }: { linhas: string[][] }) {
  const [cabecalho, ...corpo] = linhas
  return (
    <div role="region" aria-label={`Tabela: ${cabecalho.join(' e ')}`} tabIndex={0} className="tabela-legal overflow-x-auto rounded-md border border-line">
      <table className="w-full min-w-[30rem] text-left text-[15px] lg:text-sm">
        <thead className="bg-surface-2">
          <tr>{cabecalho.map((c) => <th key={c} scope="col" className="px-5 py-3 lg:px-3 lg:py-2 font-bold">{c}</th>)}</tr>
        </thead>
        <tbody>
          {corpo.map((linha) => (
            <tr key={linha.join('|')} className="border-t border-line align-top">
              {linha.map((c, n) => (n === 0
                ? <th key={c} scope="row" className="w-2/5 px-5 py-3 lg:px-3 lg:py-2 font-semibold">{c}</th>
                : <td key={c} className="px-5 py-3 lg:px-3 lg:py-2 text-muted">{c}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-92
 * Título: Parágrafo do documento
 * Objetivo: Mostrar o parágrafo e destacar o número da cláusula (como 2.1.).
 * Decisões: Mantém as quebras de linha do texto publicado.
 */
function Paragrafo({ texto }: { texto: string }) {
  const clausula = /^(\d+\.\d+\.)\s+([\s\S]*)$/.exec(texto)
  if (!clausula) return <p className="whitespace-pre-line">{texto}</p>
  return <p className="whitespace-pre-line"><strong className="mr-1 tabular-nums">{clausula[1]}</strong> {clausula[2]}</p>
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-92
 * Título: Conteúdo do documento
 * Objetivo: Mostrar parágrafos, listas e tabelas na ordem do texto.
 * Decisões: Só monta elementos a partir do texto, sem interpretar HTML.
 */
function Conteudo({ texto }: { texto: string }): ReactNode {
  return blocosDe(texto).map((b, n) => {
    const chave = `${n}-${b.tipo}`
    if (b.tipo === 'tabela') return <Tabela key={chave} linhas={b.linhas} />
    if (b.tipo === 'paragrafo') return <Paragrafo key={chave} texto={b.texto} />
    return (
      <ul key={chave} className="space-y-2 baixa:space-y-1">
        {b.itens.map((i) => (
          <li key={i} className="flex gap-3"><span aria-hidden="true" className="mt-[0.65em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /><span>{i}</span></li>
        ))}
      </ul>
    )
  })
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-92
 * Título: Texto legal
 * Objetivo: Mostrar o resumo em destaque e cada seção com número, título e conteúdo.
 * Decisões: Texto sem marcação (versões antigas) aparece em parágrafos comuns.
 */
export function TextoLegal({ conteudo }: { conteudo: string }) {
  const { resumo, abertura, secoes } = lerDocumento(conteudo)
  return (
    <div className="space-y-8 text-[17px] leading-[1.75] lg:text-base lg:leading-[1.650] baixa:space-y-6">
      {resumo && (
        <section aria-label="Resumo" className="sem-quebra flex items-start gap-4 rounded-lg border-2 border-accent p-5 leading-relaxed sm:gap-5 sm:p-6 baixa:p-3">
          <Icone nome="lampada" className="h-9 w-9" />
          <div><h3 className="font-bold">Em resumo</h3><p>{resumo}</p></div>
        </section>
      )}
      {abertura && <div className="space-y-4"><Conteudo texto={abertura} /></div>}
      {secoes.map((s) => (
        <section key={s.id} id={s.id} aria-labelledby={`${s.id}-titulo`} className="scroll-mt-8">
          <h3 id={`${s.id}-titulo`} className="mb-4 flex items-center gap-4 font-display text-xl font-bold leading-tight tracking-tight sm:text-2xl lg:text-xl baixa:mb-2">
            {s.numero && <span className="flex h-10 min-w-10 items-center justify-center rounded-sm bg-accent text-on-accent px-2 text-lg tabular-nums">{s.numero}</span>}{' '}
            {s.titulo}
          </h3>
          <div className="space-y-4 sm:pl-14 lg:pl-0 baixa:space-y-3"><Conteudo texto={s.texto} /></div>
        </section>
      ))}
    </div>
  )
}
