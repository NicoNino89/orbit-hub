import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axe from 'axe-core'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Rotas } from '../App'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-181
 * Título: Testes da página da Texu-Go
 * Objetivo: Verificar o conteúdo, os links e a acessibilidade da página.
 * Decisões: Aberta pela rota pública, sem sessão; fetch nunca responde.
 */
describe('PaginaTexuGo', () => {
  afterEach(() => vi.unstubAllGlobals())

  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 30/11/2026
   * Hora: 23:45
   * Cartão Jira: KAN-181
   * Título: Página pública
   * Objetivo: Ver as seções, o Orbit Hub, as tecnologias e o contato; abrir "Saiba mais"; o título da aba volta ao sair.
   * Decisões: Contraste conferido nas capturas, porque o jsdom não calcula cores.
   */
  it('apresenta a Texu-Go e o Orbit Hub sem exigir login', async () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    vi.stubGlobal('scrollTo', vi.fn())
    document.title = 'Orbit Hub'
    const { container, unmount } = render(<MemoryRouter initialEntries={['/texu-go']}><Rotas /></MemoryRouter>)

    expect(screen.getByRole('heading', { level: 1, name: 'Desenvolvimento de software e inovação digital.' })).toBeInTheDocument()
    expect(document.title).toContain('Texu-Go')
    const menu = screen.getByRole('navigation', { name: 'Texu-Go' })
    for (const link of within(menu).getAllByRole('link')) expect(container.querySelector(link.getAttribute('href') ?? '')).not.toBeNull()
    expect(screen.getByRole('link', { name: 'Conhecer o Orbit Hub' })).toHaveAttribute('href', '/')
    for (const link of screen.getAllByRole('link', { name: 'Fale conosco' })) expect(link.getAttribute('href')).toContain('mailto:contato@texu-go.com.br')
    expect(screen.getByRole('img', { name: 'PostgreSQL' })).toBeInTheDocument()
    expect(screen.queryByText('Faro')).not.toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Saiba mais sobre nós' }))
    expect(screen.getByText('Faro')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Mostrar menos' })).toHaveAttribute('aria-expanded', 'true')

    const r = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } })
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([])
    unmount()
    expect(document.title).toBe('Orbit Hub')
  })
})
