import { render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Inicio } from './Inicio'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-181
 * Título: Testes da página pública
 * Objetivo: Verificar os acessos e o rodapé da página pública.
 * Decisões: fetch substituído por dublê, para garantir que a página não chama a API.
 */
describe('Inicio', () => {
  afterEach(() => vi.unstubAllGlobals())

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 30/11/2026
   * Hora: 23:45
   * Cartão Jira: KAN-181
   * Título: Sem dados técnicos
   * Objetivo: Garantir que o rodapé só tenha os links do produto e que a página não consulte nem mostre o status da API.
   * Decisões: Confere a lista completa de links do rodapé.
   */
  it('mostra os links do produto, sem dados técnicos da API', () => {
    const fetchFalso = vi.fn()
    vi.stubGlobal('fetch', fetchFalso)

    render(<Inicio />)

    const rodape = screen.getByRole('navigation', { name: 'Rodapé' })
    expect(within(rodape).getAllByRole('link').map((l) => l.getAttribute('href'))).toEqual(['/termos', '/ajuda'])
    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/entrar')
    expect(screen.getByRole('link', { name: 'Desenvolvido por Texu-Go' })).toHaveAttribute('href', '/texu-go')
    expect(screen.getByRole('link', { name: 'Como funciona' })).toHaveAttribute('href', '/como-funciona')
    expect(screen.queryByText('Status da API')).toBeNull()
    expect(fetchFalso).not.toHaveBeenCalled()
  })
})
