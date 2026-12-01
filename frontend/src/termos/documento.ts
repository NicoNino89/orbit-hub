export interface SecaoDoDocumento { id: string; numero: string | null; titulo: string; texto: string }

export interface DocumentoLido { resumo: string | null; abertura: string; secoes: SecaoDoDocumento[] }

export type Bloco =
  | { tipo: 'paragrafo'; texto: string }
  | { tipo: 'lista'; itens: string[] }
  | { tipo: 'tabela'; linhas: string[][] }

const PALAVRAS_POR_MINUTO = 200

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-92
 * Título: Ler o documento
 * Objetivo: Separar o resumo ("> "), a abertura e as seções ("## ") do texto publicado.
 * Decisões: Marcação mínima, descrita na migração V38. Sem seções, o texto inteiro vira a abertura.
 */
export function lerDocumento(conteudo: string): DocumentoLido {
  const resumo: string[] = []
  const abertura: string[] = []
  const secoes: { titulo: string; linhas: string[] }[] = []
  for (const linha of conteudo.replace(/\r\n/g, '\n').split('\n')) {
    const atual = secoes.at(-1)
    if (linha.startsWith('## ')) secoes.push({ titulo: linha.slice(3).trim(), linhas: [] })
    else if (atual) atual.linhas.push(linha)
    else if (linha.startsWith('> ')) resumo.push(linha.slice(2).trim())
    else abertura.push(linha)
  }
  return {
    resumo: resumo.join(' ') || null,
    abertura: abertura.join('\n').trim(),
    secoes: secoes.map((s, n) => {
      const numerado = /^(\d+)\.\s+(.+)$/.exec(s.titulo)
      return { id: `secao-${n + 1}`, numero: numerado?.[1] ?? null, titulo: numerado?.[2] ?? s.titulo, texto: s.linhas.join('\n').trim() }
    }),
  }
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-92
 * Título: Separar em blocos
 * Objetivo: Transformar o texto de uma seção em parágrafos, listas e tabelas.
 * Decisões: Linha em branco encerra o bloco; linhas seguidas do mesmo tipo ficam juntas.
 */
export function blocosDe(texto: string): Bloco[] {
  const blocos: Bloco[] = []
  let aberto = false
  for (const linha of texto.split('\n')) {
    if (!linha.trim()) {
      aberto = false
      continue
    }
    const ultimo = aberto ? blocos.at(-1) : undefined
    if (linha.startsWith('- ')) {
      const item = linha.slice(2).trim()
      if (ultimo?.tipo === 'lista') ultimo.itens.push(item)
      else blocos.push({ tipo: 'lista', itens: [item] })
    } else if (linha.startsWith('|')) {
      const colunas = linha.split('|').slice(1, -1).map((c) => c.trim())
      if (ultimo?.tipo === 'tabela') ultimo.linhas.push(colunas)
      else blocos.push({ tipo: 'tabela', linhas: [colunas] })
    } else if (ultimo?.tipo === 'paragrafo') ultimo.texto += `\n${linha}`
    else blocos.push({ tipo: 'paragrafo', texto: linha })
    aberto = true
  }
  return blocos
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-92
 * Título: Tempo de leitura
 * Objetivo: Estimar em quantos minutos o documento é lido.
 * Decisões: 200 palavras por minuto, com no mínimo 1 minuto.
 */
export function minutosDeLeitura(conteudo: string) {
  return Math.max(1, Math.round(conteudo.split(/\s+/).filter(Boolean).length / PALAVRAS_POR_MINUTO))
}
