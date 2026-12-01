import { render, screen, within } from '@testing-library/react'
import axe from 'axe-core'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Rotas } from '../App'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-181
 * Título: Testes da página "Como funciona"
 * Objetivo: Verificar os passos, as vantagens, os links e a acessibilidade.
 * Decisões: Aberta pela rota pública, sem sessão; fetch nunca responde.
 */
describe('PaginaComoFunciona', () => {
  afterEach(() => vi.unstubAllGlobals())

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 30/11/2026
   * Hora: 23:45
   * Cartão Jira: KAN-181
   * Título: Página pública
   * Objetivo: Ver os quatro passos na ordem, as três vantagens e os caminhos para entrar e criar conta.
   * Decisões: Contraste conferido nas capturas, porque o jsdom não calcula cores.
   */
  it('explica o Orbit Hub em quatro passos, sem exigir login', async () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    const { container } = render(<MemoryRouter initialEntries={['/como-funciona']}><Rotas /></MemoryRouter>)

    expect(screen.getByRole('heading', { level: 1, name: 'Como funciona o Orbit Hub?' })).toBeInTheDocument()
    const passos = within(screen.getByRole('region', { name: 'Do cadastro ao crescimento' })).getAllByRole('heading', { level: 3 })
    expect(passos.map((p) => p.textContent)).toEqual(['1. Crie sua conta', '2. Explore a plataforma', '3. Conecte-se', '4. Faça seu negócio crescer'])
    expect(within(screen.getByRole('region', { name: /Tudo o que você precisa/ })).getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByRole('link', { name: 'Criar conta' })).toHaveAttribute('href', '/cadastro')
    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/entrar')
    expect(screen.getByRole('link', { name: 'Central de ajuda' })).toHaveAttribute('href', '/ajuda')

    const r = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } })
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([])
  })
})
