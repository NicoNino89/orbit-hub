import { useId } from 'react'
import { Icone } from './Icones'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-18, KAN-19, KAN-165
 * Título: Opções em botões
 * Objetivo: Escolher uma ou várias opções em botões que ficam em âmbar quando marcados.
 * Decisões: Por dentro são caixas de seleção ou botões de rádio do navegador, então o teclado e o leitor de tela
 *           funcionam como sempre. O sinal de marcado acompanha a cor, para não depender só dela.
 */
export function Opcoes({ titulo, dica, uma = false, colunas = 2, opcoes, escolhidos, aoEscolher }: {
  titulo: string
  dica?: string
  uma?: boolean
  colunas?: 2 | 3
  opcoes: { codigo: string; rotulo: string }[]
  escolhidos: string[]
  aoEscolher: (codigo: string) => void
}) {
  const nome = useId()
  return (
    <fieldset className="min-w-0">
      <legend className="font-semibold">{titulo}</legend>
      {dica && <p className="text-[13px] leading-snug text-muted">{dica}</p>}
      <div className={`mt-2 grid gap-2 baixa:mt-1 baixa:gap-1.5 ${colunas === 3 ? 'grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2'}`}>
        {opcoes.map((o) => {
          const marcada = escolhidos.includes(o.codigo)
          return (
            <label key={o.codigo} className={`relative flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm leading-tight has-focus-visible:ring-2 has-focus-visible:ring-fg has-disabled:cursor-default has-disabled:opacity-60 baixa:min-h-9 baixa:py-1 ${
              marcada ? 'border-accent bg-accent font-semibold text-on-accent' : 'border-line hover:border-accent'}`}>
              <input type={uma ? 'radio' : 'checkbox'} name={uma ? nome : undefined} checked={marcada} onChange={() => aoEscolher(o.codigo)} className="sr-only" />
              <span className="min-w-0 flex-1">{o.rotulo}</span>
              {marcada && <Icone nome="certo" className="h-4 w-4" />}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
