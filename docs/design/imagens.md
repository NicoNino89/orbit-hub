# Imagens e ilustrações da interface (KAN-182)

Inventário das imagens usadas no novo visual (KAN-164). Todas foram desenhadas em SVG para o projeto (`frontend/src/ui/Ilustracoes.tsx`), então não há direitos de terceiros envolvidos. As imagens do mockup do PO (geradas em outra ferramenta) **não** são usadas, porque a licença delas é desconhecida.

| Ilustração | Onde aparece | Tipo |
|---|---|---|
| Capa padrão por segmento (degradê, cor fixa por segmento, inicial da startup) | Cartão de startup sem capa | Decorativa (o cartão tem o nome em texto) |
| Fundo do banner (cidade ao entardecer com linha de crescimento) | Banner e edição temática sem imagem | Decorativa |
| Ícones da interface (`frontend/src/ui/tracos.ts`) | Menu, barra superior, cartões e leitor | Decorativos (o nome acessível fica no botão ou link) |
| Cena das páginas públicas (`frontend/src/publico/CenaPublica.tsx`): cidade, notebook e cartões de vidro | Abertura de "Como funciona" e da Central de ajuda | Decorativa |
| Cidade vertical (`frontend/src/publico/CidadeVertical.tsx`) | Painel das telas de conta | Decorativa |
| Foguete | Cartão "Comece agora" | Decorativa |
| Alvo | Cartão "Seu perfil, seu foco" | Decorativa |
| Troféu | Chamada "Participe!" | Decorativa |
| Gráfico em degraus | Marca no menu lateral | Decorativa |

**Exceção:** os ícones de aperto de mãos (`aperto`) e foguete (`foguete`) vêm do [Lucide](https://lucide.dev), licença ISC, © Lucide Contributors.

## Marca da empresa desenvolvedora

| Arquivo | Onde aparece | Origem |
|---|---|---|
| `frontend/src/assets/texugo-wordmark-preto.png` | Rodapé da página pública ("Desenvolvido por") | Wordmark oficial da Texu-Go, do [Manual de Marca v1.0](https://claude.ai/artifact/7MvPuKuFDhQezeEitsE1vw). Não redesenhar, distorcer nem trocar as cores. |
| `frontend/src/assets/texugo-simbolo-preto.png` e `texugo-wordmark-preto.png` | Página da Texu-Go (`/texu-go`) | Símbolo e wordmark oficiais, do mesmo manual. Lado a lado no topo e no rodapé, a pedido do PO. |
| `frontend/src/texugo/icones.ts` | Tecnologias e redes sociais da página da Texu-Go | [Simple Icons](https://simpleicons.org) 16.39.0, licença CC0. O do LinkedIn foi desenhado para o projeto. As marcas pertencem aos respectivos donos. |
| `frontend/src/assets/orbit-hub-inicio.webp` | Página da Texu-Go | Captura do próprio Orbit Hub, com empresas fictícias. |

Imagens enviadas por usuários (capa da startup) ou pela equipe (banner) passam pela checagem de formato pelos bytes e de tamanho. O texto alternativo é obrigatório no banner com imagem; a capa usa "Capa da <nome>".

Para incluir fotos de banco de imagens no futuro, registre aqui a fonte, a licença e o link.
