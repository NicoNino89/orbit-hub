import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FaixaRolavel } from './FaixaRolavel'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 02/12/2026
 * Hora: 00:32
 * Cartão Jira: KAN-168
 * Título: Testes da faixa rolável
 * Objetivo: Conferir que as setas só aparecem do lado em que há conteúdo escondido e que rolam a faixa.
 * Decisões: Larguras simuladas, porque o jsdom não faz layout.
 */
describe('FaixaRolavel', () => {
  /**
   * Autor: Nicholas Bruno Pimentel
   * Data: 02/12/2026
   * Hora: 00:32
   * Cartão Jira: KAN-168
   * Título: Setas conforme a posição
   * Objetivo: Sem seta à esquerda no início, com as duas no meio e sem seta à direita no fim.
   * Decisões: scrollBy simulado.
   */
  it('mostra as setas conforme a posição e rola', async () => {
    const { container } = render(<FaixaRolavel><button type="button">A</button><button type="button">B</button></FaixaRolavel>)
    const trilho = container.querySelector('.overflow-x-auto') as HTMLDivElement
    const scrollBy = vi.fn()
    Object.defineProperties(trilho, { scrollWidth: { value: 1000 }, clientWidth: { value: 400 }, scrollBy: { value: scrollBy } })
    fireEvent.scroll(trilho)
    expect(screen.queryByRole('button', { name: 'Rolar para a esquerda' })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Rolar para a direita' }))
    expect(scrollBy).toHaveBeenCalledWith({ left: 280, behavior: 'smooth' })
    trilho.scrollLeft = 300
    fireEvent.scroll(trilho)
    expect(screen.getByRole('button', { name: 'Rolar para a esquerda' })).toBeInTheDocument()
    trilho.scrollLeft = 600
    fireEvent.scroll(trilho)
    expect(screen.queryByRole('button', { name: 'Rolar para a direita' })).toBeNull()
  })
})
