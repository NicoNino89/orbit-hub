import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-170, KAN-173
 * Título: Imagem protegida sob demanda
 * Objetivo: Baixar uma imagem com o token só quando ela chega perto da tela e mostrar a reserva enquanto não houver imagem.
 * Decisões: IntersectionObserver evita baixar dezenas de capas de uma vez (na grade e nas páginas escondidas do
 *           folheador). Sem suporte do navegador, baixa na hora. Chave nula ou erro mantêm a reserva.
 */
export function ImagemProtegida({ chave, carregar, alt, className = 'h-full w-full object-cover', reserva }: {
  chave: string | null
  carregar: () => Promise<Blob>
  alt: string
  className?: string
  reserva: ReactNode
}) {
  const caixa = useRef<HTMLDivElement>(null)
  const carregarAtual = useRef(carregar)
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => { carregarAtual.current = carregar })

  useEffect(() => {
    setUrl(null)
    if (!chave) return
    let ativo = true
    let endereco: string | null = null
    const baixar = () => {
      carregarAtual.current().then((arquivo) => {
        if (!ativo || typeof URL.createObjectURL !== 'function') return
        endereco = URL.createObjectURL(arquivo)
        setUrl(endereco)
      }).catch(() => undefined)
    }
    let observador: IntersectionObserver | null = null
    if (typeof IntersectionObserver === 'function' && caixa.current) {
      observador = new IntersectionObserver((entradas) => {
        if (!entradas.some((e) => e.isIntersecting)) return
        observador?.disconnect()
        baixar()
      }, { rootMargin: '300px' })
      observador.observe(caixa.current)
    } else {
      baixar()
    }
    return () => {
      ativo = false
      observador?.disconnect()
      if (endereco) URL.revokeObjectURL(endereco)
    }
  }, [chave])

  return <div ref={caixa} className="h-full w-full">{url ? <img src={url} alt={alt} className={className} /> : reserva}</div>
}
