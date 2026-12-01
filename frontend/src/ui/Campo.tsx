import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { CidadeVertical } from '../publico/CidadeVertical'
import { MolduraPublica } from '../publico/MolduraPublica'
import { Icone, type NomeDoIcone } from './Icones'
import { Grafico } from './Ilustracoes'

interface CampoProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  rotulo: string
  erro?: string
  dica?: ReactNode
  icone?: NomeDoIcone
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 01:00
 * Cartão Jira: KAN-12
 * Título: Campo de formulário
 * Objetivo: Exibir rótulo, campo, dica e erro de um input de forma acessível e consistente.
 * Decisões: O rótulo é ligado ao campo por id gerado (useId); a dica e o erro ficam em
 *           aria-describedby, e o erro liga aria-invalid, para o leitor de tela anunciar o problema.
 */
export function Campo({ rotulo, erro, dica, icone, className, type, ...props }: CampoProps) {
  const id = useId()
  const [visivel, setVisivel] = useState(false)
  const ehSenha = type === 'password'
  const desenho = icone ?? (ehSenha ? 'cadeado' : undefined)
  const idDica = `${id}-dica`
  const idErro = `${id}-erro`
  const descricao = [dica ? idDica : null, erro ? idErro : null].filter(Boolean).join(' ') || undefined
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-semibold">{rotulo}</label>
      <div className="relative">
        {desenho && <Icone nome={desenho} className="pointer-events-none absolute left-4 top-1/2 h-6 w-6 -translate-y-1/2 text-muted" />}
        <input
          id={id}
          type={ehSenha && visivel ? 'text' : type}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descricao}
          className={`w-full rounded-md border bg-surface py-3 outline-none baixa:py-2 focus:border-accent focus:ring-2 focus:ring-accent ${desenho ? 'pl-14' : 'pl-4'} ${
            ehSenha ? 'pr-14' : 'pr-4'} ${erro ? 'border-crit' : 'border-line'} ${className ?? ''}`}
          {...props}
        />
        {ehSenha && (
          <button type="button" aria-pressed={visivel} aria-label="Mostrar o que foi digitado" onClick={() => setVisivel(!visivel)}
            className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-surface-2">
            <Icone nome={visivel ? 'olhoFechado' : 'olho'} className="h-6 w-6" />
          </button>
        )}
      </div>
      {dica && <p id={idDica} className="text-sm text-muted compacta:text-[13px]">{dica}</p>}
      {erro && <p id={idErro} className="text-sm text-crit">{erro}</p>}
    </div>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 01:00
 * Cartão Jira: KAN-12
 * Título: Mensagem de erro geral
 * Objetivo: Exibir um erro que não pertence a um campo (por exemplo, e-mail já cadastrado).
 * Decisões: role="alert" para ser anunciado ao aparecer.
 */
export function AlertaErro({ children }: { children: ReactNode }) {
  return <div role="alert" className="rounded-md bg-crit-soft px-3 py-2 text-sm text-crit">{children}</div>
}

const VANTAGENS: { icone: NomeDoIcone; titulo: string; texto: string }[] = [
  { icone: 'foguete', titulo: 'Compartilhe suas ideias', texto: 'Apresente seu projeto para a comunidade.' },
  { icone: 'rede', titulo: 'Conecte-se', texto: 'Encontre investidores e parceiros estratégicos.' },
  { icone: 'barras', titulo: 'Faça seu negócio crescer', texto: 'Acesse oportunidades e recursos exclusivos.' },
]

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-12, KAN-165, KAN-181
 * Título: Moldura das telas de conta
 * Objetivo: Mostrar as telas de login, cadastro, senha, convite e aceite com o painel de boas-vindas e o formulário.
 * Decisões: Layout da referência do PO, com o topo e o rodapé das páginas públicas. Nas telas menores, o painel fica
 *           curto e sem as vantagens, para o formulário aparecer logo. No computador, o conteúdo se ajusta à altura da
 *           janela, sem rolagem.
 */
export function MolduraConta({ titulo, texto, semAcesso = false, children }: { titulo: string; texto?: string; semAcesso?: boolean; children: ReactNode }) {
  return (
    <MolduraPublica umaTela semAcesso={semAcesso}>
      <div className="mx-auto mb-8 grid w-full max-w-[1304px] gap-5 px-4 sm:px-8 lg:mb-3 lg:flex-1 lg:grid-cols-[minmax(0,0.560fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,0.680fr)_minmax(0,1fr)] xl:gap-6 xl:px-4 baixa:mb-2">
        <div className="relative overflow-hidden rounded-xl bg-ink text-white">
          <CidadeVertical />
          <div className="relative flex flex-col px-6 py-7 sm:px-10 lg:px-8 lg:py-14 xl:px-14 baixa:py-7">
            <p className="font-display text-3xl font-bold leading-[1.120] tracking-tight xl:text-[44px] baixa:text-3xl">
              Bem-vindo ao <span className="block text-4xl text-accent xl:text-6xl baixa:text-[42px] baixa:leading-tight">Orbit Hub!</span>
            </p>
            <p className="mt-4 max-w-sm text-lg leading-snug lg:mt-6 xl:text-xl baixa:mt-2 baixa:text-base">Conecte-se a uma rede de investidores, empreendedores e oportunidades.</p>
            <span aria-hidden="true" className="my-9 hidden h-1 w-[72px] shrink-0 baixa:my-5 rounded-full bg-accent lg:block" />
            <ul className="hidden flex-col gap-7 lg:flex baixa:gap-3">
              {VANTAGENS.map((v) => (
                <li key={v.titulo} className="flex items-center gap-5">
                  <span className="flex h-16 w-16 shrink-0 items-center xl:h-[76px] xl:w-[76px] baixa:h-14 baixa:w-14 justify-center rounded-lg border border-white/20 bg-white/15 text-accent">
                    <Icone nome={v.icone} className="h-9 w-9 baixa:h-8 baixa:w-8" />
                  </span>
                  <span className="max-w-60 leading-snug baixa:text-[15px]"><strong className="block text-lg leading-snug baixa:text-base">{v.titulo}</strong>{v.texto}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <section aria-labelledby="titulo-da-conta" className="flex flex-col justify-center rounded-xl border border-line bg-surface px-5 py-8 shadow-lg shadow-ink/5 sm:px-10 sm:py-10 lg:px-6 compacta:py-6 xl:px-10 baixa:py-3">
          <div className="mx-auto flex w-full max-w-[540px] flex-col gap-6 compacta:max-w-[660px] compacta:gap-5 baixa:gap-3">
            <p className="flex items-center gap-4 text-xl font-bold tracking-tight baixa:hidden"><Grafico className="h-10 w-10" />Orbit Hub</p>
            <div>
              <h1 id="titulo-da-conta" className="text-balance font-display text-3xl font-bold leading-tight tracking-tight sm:text-[42px] baixa:text-3xl">{titulo}</h1>
              {texto && <p className="mt-2 text-lg text-muted baixa:mt-0 baixa:text-base">{texto}</p>}
            </div>
            {children}
          </div>
        </section>
      </div>
    </MolduraPublica>
  )
}
