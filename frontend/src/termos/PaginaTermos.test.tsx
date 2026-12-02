import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import axe from 'axe-core'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Rotas } from '../App'
import type { DocumentoLegal } from '../api/documentos'

const TERMOS_V2: DocumentoLegal = {
  id: 't2', tipo: 'TERMOS_DE_USO', versao: 2, titulo: 'Termos de Uso', conteudo: 'Texto da versão 2.',
  vigenteDesde: '2026-11-20T03:00:00Z', aceite: 'TODOS_NO_ACESSO',
}
const TERMOS_V1: DocumentoLegal = { ...TERMOS_V2, id: 't1', versao: 1, conteudo: 'Texto da versão 1.', vigenteDesde: '2026-10-01T03:00:00Z' }
const PRIVACIDADE: DocumentoLegal = {
  id: 'p1', tipo: 'POLITICA_DE_PRIVACIDADE', versao: 1, titulo: 'Política de Privacidade',
  conteudo: 'Como tratamos seus dados.', vigenteDesde: '2026-11-20T03:00:00Z', aceite: 'TODOS_NO_ACESSO',
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 00:40
 * Cartão Jira: KAN-92
 * Título: API simulada dos documentos
 * Objetivo: Responder às rotas de documentos vigentes e de versões.
 * Decisões: Responde pelo endereço chamado; qualquer outra rota falha com 500.
 */
function simularApi(falharVigentes = false) {
  const fetchSimulado = vi.fn(async (url: string) => {
    const json = (corpo: unknown, status = 200) =>
      new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } })
    if (url.endsWith('/api/v1/documentos-legais')) {
      return falharVigentes ? json({ detail: 'Serviço indisponível.' }, 503) : json([TERMOS_V2, PRIVACIDADE])
    }
    if (url.endsWith('/TERMOS_DE_USO/versoes')) return json([TERMOS_V2, TERMOS_V1])
    if (url.endsWith('/POLITICA_DE_PRIVACIDADE/versoes')) return json([PRIVACIDADE])
    return json({}, 500)
  })
  vi.stubGlobal('fetch', fetchSimulado)
  return fetchSimulado
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 00:40
 * Cartão Jira: KAN-92
 * Título: Montar a página
 * Objetivo: Renderizar as rotas no endereço informado.
 * Decisões: MemoryRouter, sem depender da URL do jsdom.
 */
function abrir(endereco: string) {
  return render(
    <MemoryRouter initialEntries={[endereco]}>
      <Rotas />
    </MemoryRouter>,
  )
}

describe('PaginaTermos', () => {
  afterEach(() => vi.unstubAllGlobals())

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 24/11/2026
   * Hora: 00:40
   * Cartão Jira: KAN-92
   * Título: Documento vigente por padrão
   * Objetivo: Garantir que /termos mostra o primeiro documento vigente com versão e data.
   * Decisões: Data no formato brasileiro.
   */
  it('mostra o primeiro documento vigente com versão e data', async () => {
    simularApi()
    abrir('/termos')
    expect(await screen.findByText('Texto da versão 2.')).toBeInTheDocument()
    expect(screen.getByText(/Versão 2 · em vigor desde 20\/11\/2026/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Termos de Uso' })).toHaveAttribute('aria-current', 'page')
  })

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 24/11/2026
   * Hora: 00:40
   * Cartão Jira: KAN-92
   * Título: Documento pelo endereço
   * Objetivo: Garantir que /termos/privacidade abre a Política de Privacidade.
   * Decisões: Confere o texto e o item marcado na navegação.
   */
  it('abre o documento indicado no endereço', async () => {
    simularApi()
    abrir('/termos/privacidade')
    expect(await screen.findByText('Como tratamos seus dados.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Política de Privacidade' })).toHaveAttribute('aria-current', 'page')
  })

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 24/11/2026
   * Hora: 00:40
   * Cartão Jira: KAN-92
   * Título: Versão anterior consultável
   * Objetivo: Garantir que a versão 1 pode ser lida, com aviso de que não é a vigente.
   * Decisões: Escolhe a versão na lista lateral.
   */
  it('permite ler uma versão anterior com aviso', async () => {
    simularApi()
    abrir('/termos/uso')
    const versao1 = await screen.findByRole('button', { name: /Versão 1/ })
    await userEvent.click(versao1)

    expect(screen.getByText('Texto da versão 1.')).toBeInTheDocument()
    expect(screen.getByRole('note')).toHaveTextContent('Esta é uma versão anterior. A versão em vigor é a 2.')
    expect(versao1).toHaveAttribute('aria-pressed', 'true')
  })

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 24/11/2026
   * Hora: 00:40
   * Cartão Jira: KAN-92
   * Título: API indisponível
   * Objetivo: Garantir que a falha aparece como alerta com a mensagem da API.
   * Decisões: Resposta 503 com Problem Details.
   */
  it('mostra o erro quando a API falha', async () => {
    simularApi(true)
    abrir('/termos')
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Serviço indisponível.'))
  })

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 30/11/2026
   * Hora: 23:45
   * Cartão Jira: KAN-92, KAN-181
   * Título: Documento formatado
   * Objetivo: Ver resumo, seções, índice, lista e tabela, imprimir e conferir a acessibilidade.
   * Decisões: Contraste conferido nas capturas, porque o jsdom não calcula cores.
   */
  it('formata o documento, monta o índice e permite imprimir', async () => {
    const conteudo = ['> Resumo simples.', '', '## 1. Dados', '1.1. Tratamos:', '- nome;', '- e-mail.', '', '## 2. Prazos', '| Dado | Prazo |', '| Conta | 60 meses |',
      '', 'Texto com <b>marcação</b>.'].join('\n')
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify([{ ...PRIVACIDADE, conteudo }]), { headers: { 'Content-Type': 'application/json' } })))
    const imprimir = vi.fn()
    vi.stubGlobal('print', imprimir)
    const { container } = abrir('/termos/privacidade')

    expect(await screen.findByRole('region', { name: 'Resumo' })).toHaveTextContent('Resumo simples.')
    const seletor = screen.getByRole('combobox', { name: 'Ir para a seção' })
    expect(within(seletor).getAllByRole('option').map((o) => o.textContent)).toEqual(['Escolha uma seção', '1. Dados', '2. Prazos'])
    expect(screen.queryByRole('navigation', { name: 'Páginas do documento' })).toBeNull()
    const dados = screen.getByRole('region', { name: '1 Dados' })
    expect(within(dados).getAllByRole('listitem')).toHaveLength(2)
    expect(within(dados).getByText('1.1.')).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Prazo' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '60 meses' })).toBeInTheDocument()
    expect(screen.getByText('Texto com <b>marcação</b>.')).toBeInTheDocument()
    expect(screen.getByText('1 minuto de leitura')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Imprimir ou salvar' }))
    expect(imprimir).toHaveBeenCalledOnce()

    const r = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } })
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([])
  })

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 30/11/2026
   * Hora: 23:45
   * Cartão Jira: KAN-92, KAN-181, KAN-183
   * Título: Leitor de páginas
   * Objetivo: Avançar, voltar, usar o teclado e chegar à página quando o navegador rola o texto.
   * Decisões: O jsdom não monta colunas; as larguras são simuladas (3 páginas).
   */
  it('divide o documento em páginas no computador', async () => {
    const largura = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(952)
    const total = vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(2952)
    try {
      simularApi()
      abrir('/termos/privacidade')
      expect(await screen.findByRole('button', { name: 'Anterior' })).toBeDisabled()
      expect(screen.getByText('Página 1 de 3')).toBeInTheDocument()
      await userEvent.click(screen.getByRole('button', { name: 'Próxima' }))
      expect(screen.getByText('Página 2 de 3')).toBeInTheDocument()
      const texto = screen.getByRole('region', { name: 'Texto do documento' })
      texto.focus()
      await userEvent.keyboard('{End}')
      expect(screen.getByRole('button', { name: 'Próxima' })).toBeDisabled()
      await userEvent.keyboard('{Home}{ArrowLeft}')
      expect(screen.getByText('Página 1 de 3')).toBeInTheDocument()
      texto.scrollLeft = 1000
      fireEvent.scroll(texto)
      expect(screen.getByText('Página 2 de 3')).toBeInTheDocument()
      expect(texto.scrollLeft).toBe(0)
    } finally {
      largura.mockRestore()
      total.mockRestore()
    }
  })
})
