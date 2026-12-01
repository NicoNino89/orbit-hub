import { TRACOS, type NomeDoIcone } from '../ui/tracos'

/** Cartão de vidro da cena: posição do canto, tamanho, giro e o ícone (cheio pinta o miolo). */
export interface CartaoDaCena { icone: NomeDoIcone; cor: string; cheio?: boolean }

const POSICOES = [
  { x: 712, y: 88, lado: 82, giro: -2 },
  { x: 911, y: 44, lado: 84, giro: -3 },
  { x: 1103, y: 100, lado: 90, giro: -3 },
]

const FUNDO: [number, number, number][] = [[560, 70, 96], [640, 58, 130], [760, 92, 108], [862, 70, 150], [946, 84, 122], [1040, 70, 168], [1200, 90, 190]]
const FRENTE: [number, number, number][] = [[606, 68, 112], [684, 48, 86], [1022, 66, 118], [1096, 44, 92], [1150, 88, 216], [1230, 60, 128]]

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-181, KAN-182
 * Título: Cena das páginas públicas
 * Objetivo: Desenhar a cidade ao entardecer, o notebook com a marca e três cartões de vidro ligados por uma linha âmbar.
 * Decisões: Ilustração própria em SVG, conforme a referência do PO. Os três ícones mudam de página para página.
 *           Decorativa; a sombra à esquerda garante o contraste do texto.
 */
export function CenaPublica({ cartoes }: { cartoes: [CartaoDaCena, CartaoDaCena, CartaoDaCena] }) {
  return (
    <svg viewBox="0 0 1274 292" preserveAspectRatio="xMaxYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="cena-ceu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#14213D" /><stop offset=".5" stopColor="#5A5138" /><stop offset="1" stopColor="#F5A524" />
        </linearGradient>
        <linearGradient id="cena-sombra" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0B1220" /><stop offset=".4" stopColor="#0B1220" /><stop offset=".62" stopColor="#0B1220" stopOpacity=".32" />
          <stop offset="1" stopColor="#0B1220" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="cena-brilho"><stop offset="0" stopColor="#FFB347" stopOpacity=".85" /><stop offset="1" stopColor="#FFB347" stopOpacity="0" /></radialGradient>
        <linearGradient id="cena-predio" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#16233D" /><stop offset="1" stopColor="#0E1729" /></linearGradient>
        <linearGradient id="cena-tela" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5B6B82" /><stop offset=".5" stopColor="#26344B" /><stop offset="1" stopColor="#172238" /></linearGradient>
        <linearGradient id="cena-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#445064" /><stop offset=".5" stopColor="#B4BFCC" /><stop offset="1" stopColor="#526074" /></linearGradient>
        <linearGradient id="cena-vidro" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity=".34" /><stop offset="1" stopColor="#FFFFFF" stopOpacity=".1" />
        </linearGradient>
        <linearGradient id="cena-barra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFC14D" /><stop offset="1" stopColor="#F07F23" /></linearGradient>
        <filter id="cena-longe"><feGaussianBlur stdDeviation="3" /></filter>
        <filter id="cena-perto"><feGaussianBlur stdDeviation=".8" /></filter>
        <filter id="cena-luz" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>

      <rect width="1274" height="292" fill="url(#cena-ceu)" />
      <ellipse cx="860" cy="262" rx="330" ry="150" fill="url(#cena-brilho)" />
      <g filter="url(#cena-longe)" fill="#2C3A52" opacity=".75">
        {FUNDO.map(([x, largura, altura]) => <rect key={x} x={x} y={292 - altura} width={largura} height={altura} />)}
      </g>
      <g filter="url(#cena-perto)">
        {FRENTE.map(([x, largura, altura]) => (
          <g key={x}>
            <rect x={x} y={280 - altura} width={largura} height={altura} fill="url(#cena-predio)" />
            {Array.from({ length: Math.floor((altura - 24) / 17) }, (_, n) => (
              <rect key={n} x={x + 9} y={280 - altura + 14 + n * 17} width={(largura - 18) * (n % 3 === 1 ? 0.6 : 1)} height="3"
                fill="#FFC44D" opacity={(x + n) % 2 === 0 ? 0.65 : 0.22} />
            ))}
          </g>
        ))}
      </g>
      <rect y="276" width="1274" height="16" fill="#0E1729" />
      <rect x="560" y="275" width="714" height="1.500" fill="#FFC44D" opacity=".45" />
      <rect width="1274" height="292" fill="url(#cena-sombra)" />

      <ellipse cx="880" cy="282" rx="205" ry="7" fill="#080A18" opacity=".7" />
      <path d="M870 148 1038 140Q1047 140 1044 149L1014 264Q1012 271 1004 271L842 275Q833 275 835 267L860 156Q862 149 870 148Z" fill="url(#cena-tela)"
        stroke="url(#cena-metal)" strokeWidth="3.500" />
      <path d="M871 154 1037 146 1008 264 842 268Z" fill="#1E2B44" opacity=".55" />
      <path d="M871 154 960 150 890 267 842 268Z" fill="#FFFFFF" opacity=".06" />
      <path d="M706 272 835 268 1012 269 1011 277Q1010 281 1003 281L722 281Q708 281 706 276Z" fill="url(#cena-metal)" />
      <path d="M736 272 832 270 1000 271 990 274 738 275Z" fill="#1B263C" />
      <ellipse cx="933" cy="212" rx="48" ry="40" fill="url(#cena-brilho)" opacity=".55" />
      <g transform="translate(912 188) skewX(-9)" fill="url(#cena-barra)">
        <rect y="28" width="11" height="13" rx="1.500" /><rect x="15" y="17" width="11" height="24" rx="1.500" /><rect x="30" y="1" width="12" height="40" rx="1.500" />
      </g>

      {[false, true].map((nitida) => (
        <path key={String(nitida)} d="M796 122C832 98 872 86 911 84M997 74C1052 66 1094 82 1126 114" fill="none" stroke="#FFA62B" strokeLinecap="round"
          strokeWidth={nitida ? 3.5 : 8} opacity={nitida ? 1 : 0.55} filter={nitida ? undefined : 'url(#cena-luz)'} />
      ))}
      {POSICOES.map(({ x, y, lado, giro }, n) => {
        const { icone, cor, cheio } = cartoes[n]
        return (
          <g key={x} transform={`rotate(${giro} ${x + lado / 2} ${y + lado / 2})`}>
            <rect x={x} y={y} width={lado} height={lado} rx="15" fill="#1E2B44" opacity=".72" />
            <rect x={x} y={y} width={lado} height={lado} rx="15" fill="url(#cena-vidro)" stroke="#FFFFFF" strokeOpacity=".42" strokeWidth="1.200" />
            <path d={TRACOS[icone]} transform={`translate(${x + lado * 0.2} ${y + lado * 0.2}) scale(${(lado * 0.6) / 24})`}
              fill={cheio ? cor : 'none'} stroke={cor} strokeWidth="1.700" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )
      })}
    </svg>
  )
}
