import { useId, type SelectHTMLAttributes } from 'react'
import { Icone, type NomeDoIcone } from './Icones'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-21, KAN-165
 * Título: Campo de seleção
 * Objetivo: Escolher uma opção, com o mesmo visual do Campo (rótulo, ícone e destaque âmbar no foco).
 * Decisões: Usa o select do navegador, que funciona bem no celular e no leitor de tela. A primeira opção é "Escolha".
 */
export function Selecao({ rotulo, icone, opcoes, dica, vazio = 'Escolha', ...props }: Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'className'> & {
  rotulo: string
  icone?: NomeDoIcone
  dica?: string | null
  /** Texto da opção vazia; nulo tira essa opção. */
  vazio?: string | null
  opcoes: { codigo: string; rotulo: string }[]
}) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-semibold">{rotulo}</label>
      <div className="relative">
        {icone && <Icone nome={icone} className="pointer-events-none absolute left-4 top-1/2 h-6 w-6 -translate-y-1/2 text-muted" />}
        <select id={id} aria-describedby={dica ? `${id}-dica` : undefined} {...props}
          className={`w-full appearance-none truncate rounded-md border border-line bg-surface py-3 pr-12 outline-none focus:border-accent focus:ring-2 focus:ring-accent baixa:py-2 ${
            icone ? 'pl-14' : 'pl-4'}`}>
          {vazio !== null && <option value="">{vazio}</option>}
          {opcoes.map((o) => <option key={o.codigo} value={o.codigo}>{o.rotulo}</option>)}
        </select>
        <Icone nome="baixo" className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
      </div>
      {dica && <p id={`${id}-dica`} className="text-sm text-muted baixa:text-[13px] baixa:leading-snug">{dica}</p>}
    </div>
  )
}
