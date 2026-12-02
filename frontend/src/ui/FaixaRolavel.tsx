import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 02/12/2026
 * Hora: 00:32
 * Cartão Jira: KAN-168
 * Título: Faixa rolável
 * Objetivo: Rolar na horizontal uma fileira de botões (abas e segmentos) com uma seta em cada ponta, como nas
 *           plataformas de vídeo, para mostrar que há mais opções escondidas.
 * Decisões: Cada seta só aparece quando há conteúdo escondido daquele lado, com um esmaecido sobre a borda. Toque e
 *           roda do mouse continuam rolando. As setas ficam fora da ordem do teclado: o Tab já percorre os botões e
 *           traz cada um para a vista.
 */
export function FaixaRolavel({ className = '', children }: { className?: string; children: React.ReactNode }) {
  const trilho = useRef<HTMLDivElement>(null)
  const [lados, setLados] = useState({ esquerda: false, direita: false })

  const medir = useCallback(() => {
    const t = trilho.current
    if (!t) return
    const fim = t.scrollWidth - t.clientWidth
    setLados({ esquerda: t.scrollLeft > 1, direita: t.scrollLeft < fim - 1 })
  }, [])

  useEffect(() => {
    medir()
    const t = trilho.current
    if (!t || typeof ResizeObserver !== 'function') return
    const obs = new ResizeObserver(medir)
    obs.observe(t)
    Array.from(t.children).forEach((c) => obs.observe(c))
    return () => obs.disconnect()
  }, [medir, children])

  const rolar = (lado: number) => {
    const t = trilho.current
    t?.scrollBy?.({ left: lado * Math.max(200, t.clientWidth * 0.7), behavior: 'smooth' })
  }
  const seta = 'absolute top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-surface text-xl leading-none shadow-md hover:bg-surface-2'

  return (
    <div className={`relative ${className}`}>
      <div ref={trilho} onScroll={medir} className="flex items-center gap-2 overflow-x-auto py-2 [scrollbar-width:none]">{children}</div>
      {lados.esquerda && (
        <>
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-bg to-transparent" />
          <button type="button" tabIndex={-1} aria-label="Rolar para a esquerda" onClick={() => rolar(-1)} className={`${seta} left-0`}>‹</button>
        </>
      )}
      {lados.direita && (
        <>
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-bg to-transparent" />
          <button type="button" tabIndex={-1} aria-label="Rolar para a direita" onClick={() => rolar(1)} className={`${seta} right-0`}>›</button>
        </>
      )}
    </div>
  )
}
