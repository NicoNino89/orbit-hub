/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 22:40
 * Cartão Jira: KAN-182
 * Título: Ilustrações próprias
 * Objetivo: Desenhar em SVG as ilustrações da nova interface (capa padrão por segmento, foguete, alvo, troféu, gráfico
 *           de crescimento e o banner padrão), sem depender de imagens de terceiros.
 * Decisões: Feitas para o projeto (sem questão de licença; inventário em docs/design/imagens.md). Decorativas ficam
 *           ocultas do leitor de tela (aria-hidden).
 */
const PALETAS: [string, string][] = [
  ['#F5A524', '#B45309'], ['#10B981', '#065F46'], ['#3B82F6', '#1E3A8A'], ['#64748B', '#1E293B'], ['#2F5D8C', '#0B1220'], ['#14B8A6', '#134E4A'],
]

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 22:40
 * Cartão Jira: KAN-182
 * Título: Paleta do segmento
 * Objetivo: Escolher sempre a mesma cor para o mesmo segmento.
 * Decisões: Soma dos códigos dos caracteres.
 */
function paleta(chave: string) {
  let soma = 0
  for (const c of chave) soma += c.charCodeAt(0)
  return PALETAS[soma % PALETAS.length]
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 22:40
 * Cartão Jira: KAN-182, KAN-170
 * Título: Capa padrão
 * Objetivo: Mostrar uma capa com degradê e a inicial quando a startup não enviou capa.
 * Decisões: Cor pelo segmento.
 */
export function CapaPadrao({ segmento, nome }: { segmento: string; nome: string }) {
  const [a, b] = paleta(segmento)
  const id = `g-${segmento.replace(/\W/g, '')}`
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect width="320" height="180" fill={`url(#${id})`} />
      <circle cx="260" cy="40" r="70" fill="#fff" opacity=".08" />
      <circle cx="40" cy="170" r="90" fill="#fff" opacity=".06" />
      <text x="24" y="110" fill="#fff" opacity=".9" fontSize="64" fontWeight="700" fontFamily="Instrument Sans, sans-serif">{nome.slice(0, 1).toUpperCase()}</text>
    </svg>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 22:40
 * Cartão Jira: KAN-182
 * Título: Foguete
 * Objetivo: Ilustração do cartão "Comece agora".
 * Decisões: Decorativa.
 */
export function Foguete({ className = 'h-12 w-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M40 8c8 0 16 8 16 16-6 10-14 18-24 24l-8-8C30 30 38 18 40 8Z" fill="#F5A524" />
      <circle cx="42" cy="22" r="5" fill="#fff" />
      <path d="M24 40l-10 4 6-12 8-2M24 40l-4 10 12-6 2-8" fill="#E5631E" />
      <path d="M18 46c-4 2-6 6-6 10 4 0 8-2 10-6" fill="#FDBA4D" />
    </svg>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 22:40
 * Cartão Jira: KAN-182
 * Título: Alvo
 * Objetivo: Ilustração do cartão "Seu perfil, seu foco".
 * Decisões: Decorativa.
 */
export function Alvo({ className = 'h-12 w-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="30" cy="34" r="24" fill="#F5A524" /><circle cx="30" cy="34" r="16" fill="#fff" /><circle cx="30" cy="34" r="8" fill="#F5A524" />
      <path d="M30 34 54 10M48 8l6 2 2 6" stroke="#16181D" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 22:40
 * Cartão Jira: KAN-182
 * Título: Troféu
 * Objetivo: Ilustração da chamada "Participe!".
 * Decisões: Decorativa.
 */
export function Trofeu({ className = 'h-12 w-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M18 8h28v14a14 14 0 0 1-28 0Z" fill="#F5A524" />
      <path d="M18 12H8c0 10 6 14 12 14M46 12h10c0 10-6 14-12 14" stroke="#F5A524" strokeWidth="4" fill="none" />
      <rect x="28" y="36" width="8" height="10" fill="#E5631E" /><rect x="18" y="46" width="28" height="8" rx="2" fill="#F5A524" />
    </svg>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 22:40
 * Cartão Jira: KAN-182
 * Título: Gráfico de crescimento
 * Objetivo: Marca e ilustração de crescimento (barras em degraus).
 * Decisões: Decorativa.
 */
export function Grafico({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="2" y="24" width="8" height="14" rx="1.5" fill="#F5A524" /><rect x="14" y="16" width="8" height="22" rx="1.5" fill="#F5A524" />
      <rect x="26" y="6" width="8" height="32" rx="1.5" fill="#E5631E" />
    </svg>
  )
}

const PREDIOS: [number, number, number][] = [
  [380, 46, 120], [430, 34, 160], [468, 54, 96], [526, 30, 186], [560, 48, 138], [612, 36, 206], [652, 58, 112], [714, 40, 170], [758, 46, 128],
]

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-182, KAN-171
 * Título: Fundo padrão do banner
 * Objetivo: Desenhar o fundo do banner sem imagem: uma cidade ao entardecer com uma linha de crescimento.
 * Decisões: Ilustração própria em SVG, sem foto de terceiros. Quem usa define a área e o contraste.
 */
export function FundoDoBanner() {
  return (
    <svg viewBox="0 0 800 260" preserveAspectRatio="xMaxYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="fundo-ceu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1B2744" /><stop offset=".6" stopColor="#6A5A30" /><stop offset="1" stopColor="#F5A524" />
        </linearGradient>
        <radialGradient id="fundo-sol"><stop offset="0" stopColor="#FFE2A8" /><stop offset="1" stopColor="#F5A524" stopOpacity="0" /></radialGradient>
        <linearGradient id="fundo-sombra" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0B1220" /><stop offset=".45" stopColor="#0B1220" stopOpacity=".85" /><stop offset="1" stopColor="#0B1220" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="800" height="260" fill="url(#fundo-ceu)" />
      <circle cx="600" cy="190" r="130" fill="url(#fundo-sol)" />
      {PREDIOS.map(([x, largura, altura]) => (
        <rect key={`fundo-${x}`} x={x - 22} y={290 - altura} width={largura} height={altura} fill="#2C3A52" opacity=".55" />
      ))}
      {PREDIOS.map(([x, largura, altura]) => (
        <g key={x}>
          <rect x={x} y={260 - altura * 0.8} width={largura} height={altura * 0.8} fill="#131B2E" />
          {[14, 30, 46, 62].filter((y) => y < altura * 0.8 - 10).map((y) => (
            <rect key={y} x={x + 7} y={260 - altura * 0.8 + y} width={largura - 14} height="3" fill="#FFD27A" opacity={(x + y) % 3 === 0 ? 0.75 : 0.25} />
          ))}
        </g>
      ))}
      <polyline points="390,170 460,140 520,152 590,96 650,108 770,34" fill="none" stroke="#FDBA4D" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M748 34h24v24" fill="none" stroke="#FDBA4D" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <rect width="800" height="260" fill="url(#fundo-sombra)" />
    </svg>
  )
}
