const FUNDO: [number, number, number][] = [[-10, 96, 150], [70, 84, 210], [150, 96, 270], [236, 88, 330], [318, 70, 400], [380, 90, 330]]
const FRENTE: [number, number, number][] = [[72, 84, 190], [154, 84, 258], [222, 88, 232], [276, 102, 368], [378, 90, 500]]

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-181, KAN-182
 * Título: Cidade vertical
 * Objetivo: Desenhar o fundo do painel das telas de conta: prédios ao anoitecer e a curva âmbar.
 * Decisões: Ilustração própria em SVG, conforme a referência do PO, só em azul-marinho e dourado. O escurecido à
 *           esquerda garante o contraste do texto. A curva fica presa à base do painel, para não passar por cima do texto, e some nas
 *           telas menores. Decorativa.
 */
export function CidadeVertical() {
  return (
    <>
    <svg viewBox="0 0 452 1046" preserveAspectRatio="xMaxYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="cidade-ceu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B1220" /><stop offset=".42" stopColor="#14213D" /><stop offset=".78" stopColor="#6A5A30" /><stop offset="1" stopColor="#B98524" />
        </linearGradient>
        <radialGradient id="cidade-brilho"><stop offset="0" stopColor="#F5A524" stopOpacity=".75" /><stop offset="1" stopColor="#F5A524" stopOpacity="0" /></radialGradient>
        <linearGradient id="cidade-predio" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#24344F" /><stop offset="1" stopColor="#0E1729" /></linearGradient>
        <linearGradient id="cidade-sombra" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0B1220" stopOpacity=".82" /><stop offset=".7" stopColor="#0B1220" stopOpacity=".5" /><stop offset="1" stopColor="#0B1220" stopOpacity=".08" />
        </linearGradient>
        <linearGradient id="cidade-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B1220" stopOpacity="0" /><stop offset="1" stopColor="#0B1220" stopOpacity=".85" />
        </linearGradient>
        <filter id="cidade-longe"><feGaussianBlur stdDeviation="4" /></filter>
      </defs>
      <rect width="452" height="1046" fill="url(#cidade-ceu)" />
      <ellipse cx="300" cy="730" rx="270" ry="250" fill="url(#cidade-brilho)" />
      <g filter="url(#cidade-longe)" fill="#2C3A52" opacity=".8">
        {FUNDO.map(([x, largura, altura]) => <rect key={x} x={x} y={1046 - altura - 60} width={largura} height={altura + 60} />)}
      </g>
      {FRENTE.map(([x, largura, altura]) => (
        <g key={x}>
          <rect x={x} y={1046 - altura} width={largura} height={altura} fill="url(#cidade-predio)" />
          <rect x={x} y={1046 - altura} width="2" height={altura} fill="#F5A524" opacity=".4" />
          {Array.from({ length: Math.floor((altura - 30) / 30) }, (_, n) => (
            <g key={n} fill="#FFC44D">
              {[0, 1, 2].map((j) => (
                <rect key={j} x={x + 11 + (j * (largura - 22)) / 3} y={1046 - altura + 20 + n * 30} width={(largura - 22) / 3 - 5} height="7"
                  opacity={(x + n * 5 + j * 3) % 7 < 2 ? 0.85 : 0.16} />
              ))}
            </g>
          ))}
        </g>
      ))}
      <rect y="640" width="452" height="406" fill="url(#cidade-base)" />
      <rect width="452" height="1046" fill="url(#cidade-sombra)" />
    </svg>
    <svg viewBox="0 0 452 170" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 hidden h-[170px] w-full lg:block baixa:h-[100px] [@media(max-height:720px)]:!hidden" aria-hidden="true">
      <defs>
        <linearGradient id="cidade-curva" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#F5A524" stopOpacity=".35" /><stop offset="1" stopColor="#FFC44D" /></linearGradient>
        <filter id="cidade-luz" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7" /></filter>
      </defs>
      {[10, 6].map((espessura) => (
        <path key={espessura} d="M48 176C170 92 300 34 458 14" fill="none" stroke="url(#cidade-curva)" strokeWidth={espessura}
          filter={espessura === 10 ? 'url(#cidade-luz)' : undefined} />
      ))}
    </svg>
    </>
  )
}
