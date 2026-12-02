/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 02/12/2026
 * Hora: 00:32
 * Cartão Jira: KAN-165, KAN-182, KAN-166, KAN-169
 * Título: Ícones da interface
 * Objetivo: Reunir os traços dos ícones do menu, da barra superior, dos cartões, do leitor e das páginas
 *           públicas.
 * Decisões: Desenhados para o projeto, em grade de 24 px e com a cor do texto (currentColor), sem biblioteca externa. Exceção: o
 *           aperto de mãos e o foguete vêm do Lucide (licença ISC), registrados em docs/design/imagens.md.
 *           Menu e painel de filtros têm um ícone para cada estado (expandido e recolhido), com a seta apontando
 *           para onde o painel vai.
 */
export const TRACOS = {
  inicio: 'M3 11 12 3l9 8M5 9.5V21h5v-6h4v6h5V9.5',
  explorar: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM15.5 8.5l-2 5-5 2 2-5 5-2Z',
  rede: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20v-1a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v1M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.3a5 5 0 0 1 3.5 4.7v1',
  carteira: 'M4 7h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h12v3M21 12h-5a1.8 1.8 0 0 0 0 3.6h5',
  agenda: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3 10h18M8 3v4M16 3v4',
  sino: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a2 2 0 0 0 3.4 0',
  perfil: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0',
  ajuda: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.9-1.1 1.8M12 16.8v.2',
  config: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  startup: 'M4 21V5l8-2v18M12 8h8v13M2 21h20M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2',
  equipe: 'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3ZM9 12l2 2 4-4',
  busca: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.5 15.5 21 21',
  filtros: 'M4 6h8M16 6h4M4 12h2M10 12h10M4 18h10M18 18h2M14 4v4M8 10v4M16 16v4',
  menu: 'M4 6h16M4 12h16M4 18h16',
  menuRecolher: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM9 4v16M16 9l-3 3 3 3',
  menuExpandir: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM9 4v16M13 9l3 3-3 3',
  painelExpandir: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM15 4v16M11 9l-3 3 3 3',
  painelRecolher: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM15 4v16M8 9l3 3-3 3',
  mais: 'M12 5v14M5 12h14',
  sol: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19',
  lua: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z',
  marcador: 'M6 3h12v18l-6-4.5L6 21V3Z',
  local: 'M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21ZM12 7.5a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Z',
  livro: 'M12 6C10 4.5 7 4 3 4v15c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2ZM12 6v15',
  telaCheia: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  fechar: 'M6 6l12 12M18 6 6 18',
  cadeado: 'M6 11h12v10H6V11ZM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11M12 15v2',
  seta: 'M5 12h14M13 6l6 6-6 6',
  baixo: 'M6 9l6 6 6-6',
  lampada: 'M9 18h6M10 21h4M8.500 15.500C6.600 14.200 5.500 12.200 5.500 9.800a6.500 6.500 0 0 1 13 0c0 2.400-1.100 4.400-3 5.700V18h-7v-2.500Z',
  aperto: 'm11 17 2 2a1 1 0 1 0 3-3m-2-2 2.500 2.500a1 1 0 1 0 3-3l-3.880-3.880a3 3 0 0 0-4.240 0l-.880.880a1 1 0 1 1-3-3l2.810-2.810a5.790 5.790 0 0 1 7.060-.870l.470.280a2 2 0 0 0 1.420.250L21 4m0-1 1 11h-2M3 3 2 14l6.500 6.500a1 1 0 1 0 3-3M3 4h8',
  barras: 'M3 15h4v6H3v-6ZM10 10h4v11h-4V10ZM17 3h4v18h-4V3Z',
  raio: 'M13 2 4 14h7l-1 8 10-13h-7V2Z',
  conexoes: 'M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7ZM12 8.500V5.500M15.300 10.900l2.900-1M14.100 14.800l1.800 2.500M9.900 14.800l-1.800 2.500M8.700 10.900l-2.900-1M12 1.500a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM20.100 7.300a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM17 16.900a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM7 16.900a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM3.900 7.300a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
  mensagem: 'M4 4h16a1.500 1.500 0 0 1 1.500 1.500v10A1.500 1.500 0 0 1 20 17h-9l-5 4v-4H4a1.500 1.500 0 0 1-1.500-1.500v-10A1.500 1.500 0 0 1 4 4ZM7 9h10M7 12.500h6',
  relogio: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3.500 2',
  balanca: 'M12 3v18M7 21h10M5 7h14M5 7l-3 7a3.300 3.300 0 0 0 6 0L5 7ZM19 7l-3 7a3.300 3.300 0 0 0 6 0l-3-7Z',
  bandeira: 'M5 21V4M5 4c5-3 8 3 14 0v10c-6 3-9-3-14 0',
  documento: 'M6 2h9l5 5v15H6V2ZM15 2v5h5M9.500 12h7M9.500 16h7',
  imprimir: 'M7 8V3h10v5M7 17H3V8h18v9h-4M7 13h10v8H7v-8Z',
  megafone: 'M3 10v4h3l2 6h3l-2-6 8 4V6L9 10H3ZM20 9.500a3.500 3.500 0 0 1 0 5',
  alerta: 'M12 3 2 20h20L12 3ZM12 10v4.500M12 17.300v.2',
  carta: 'M4 5h16a1.500 1.500 0 0 1 1.500 1.500v11A1.500 1.500 0 0 1 20 19H4a1.500 1.500 0 0 1-1.500-1.500v-11A1.500 1.500 0 0 1 4 5ZM3 6.500l9 7 9-7',
  olho: 'M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  olhoFechado: 'M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM4 3l16 18',
  maleta: 'M4.500 8h15A1.500 1.500 0 0 1 21 9.500v9a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 18.500v-9A1.500 1.500 0 0 1 4.500 8ZM8.500 8V5.500A1.500 1.500 0 0 1 10 4h4a1.500 1.500 0 0 1 1.500 1.500V8M3 13h7M14 13h7M10 11.500h4v3h-4v-3Z',
  foguete: 'M4.500 16.500c-1.500 1.260-2 5-2 5s3.740-.500 5-2c.710-.840.700-2.130-.090-2.910a2.180 2.180 0 0 0-2.910-.090ZM12 15l-3-3a22 22 0 0 1 2-3.950A12.880 12.880 0 0 1 22 2c0 2.720-.780 7.500-6 11a22.350 22.350 0 0 1-4 2ZM9 12H4s.550-3.030 2-4c1.620-1.080 5 0 5 0M12 15v5s3.030-.550 4-2c1.080-1.620 0-5 0-5',
  certo: 'M5 12.500l4.500 4.500L19 7.500',
} as const

export type NomeDoIcone = keyof typeof TRACOS
