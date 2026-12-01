import { Link } from 'react-router'
import { favoritar, type ItemDoCatalogo, logotipoNoCatalogo } from '../api/catalogo'
import { capaNoCatalogo } from '../api/inicio'
import { Icone } from '../ui/Icones'
import { CapaPadrao } from '../ui/Ilustracoes'
import { ImagemProtegida } from '../ui/ImagemProtegida'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-168, KAN-173, KAN-170
 * Título: Logotipo redondo da startup
 * Objetivo: Mostrar o logotipo como o "canal" do editorial.
 * Decisões: Sem logotipo, a inicial do nome. Decorativo: o nome aparece ao lado.
 */
export function LogotipoDaStartup({ id, nome, temLogotipo, className = 'h-10 w-10' }: {
  id: string
  nome: string
  temLogotipo: boolean
  className?: string
}) {
  return (
    <span aria-hidden="true" className={`block shrink-0 overflow-hidden rounded-full border border-line bg-white ${className}`}>
      <ImagemProtegida chave={temLogotipo ? `logo-${id}` : null} carregar={() => logotipoNoCatalogo(id)} alt=""
        reserva={<span className="flex h-full w-full items-center justify-center bg-ink font-bold text-white">{nome.slice(0, 1).toUpperCase()}</span>} />
    </span>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-41, KAN-168, KAN-173
 * Título: Botão de favorito sobre a capa
 * Objetivo: Salvar ou tirar a startup dos favoritos.
 * Decisões: Fundo escuro fixo e ícone branco (âmbar quando salvo), legível em qualquer capa e nos dois temas. Antes, no
 *           tema escuro, a estrela clara sumia no fundo branco.
 */
export function BotaoDeFavorito({ item, aoFavoritar }: { item: ItemDoCatalogo; aoFavoritar?: (favorito: boolean) => void }) {
  const { id, nome } = item.startup
  return (
    <button type="button" aria-pressed={item.favorito} aria-label={item.favorito ? `Tirar ${nome} dos favoritos` : `Salvar ${nome} nos favoritos`}
      onClick={() => { const novo = !item.favorito; void favoritar(id, novo).then(() => aoFavoritar?.(novo)).catch(() => undefined) }}
      className={`absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 hover:bg-black/80 ${item.favorito ? 'text-accent' : 'text-white'}`}>
      <Icone nome="marcador" className="h-5 w-5" cheio={item.favorito} />
    </button>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 30/11/2026
 * Hora: 23:45
 * Cartão Jira: KAN-168, KAN-173, KAN-39
 * Título: Cartão de editorial
 * Objetivo: Mostrar a startup no formato das plataformas de vídeo: miniatura 16:9, logotipo, chamada como título, nome,
 *           segmento e localização.
 * Decisões: Sem a chamada, o título é o nome. Mostra um critério atendido da tese, nunca percentual. Não mostra valores
 *           nem a situação da curadoria (KAN-28).
 */
export function CartaoEditorial({ item, aoFavoritar }: { item: ItemDoCatalogo; aoFavoritar?: (favorito: boolean) => void }) {
  const s = item.startup
  const destino = `/catalogo/startups/${s.id}`
  return (
    <article aria-label={s.nome} className="group flex flex-col gap-3">
      <div className="relative aspect-video overflow-hidden rounded-md bg-surface-2">
        <Link to={destino} aria-label={`Abrir o editorial de ${s.nome}`} className="block h-full w-full">
          <ImagemProtegida chave={s.temCapa ? `capa-${s.id}` : null} carregar={() => capaNoCatalogo(s.id)} alt=""
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            reserva={<CapaPadrao segmento={s.segmento} nome={s.nome} />} />
        </Link>
        {item.rodadaAberta && <span className="pointer-events-none absolute left-2 top-2 rounded-sm bg-accent px-2 py-0.5 text-xs font-semibold text-on-accent">Rodada aberta</span>}
        <span className="pointer-events-none absolute bottom-2 right-2 flex items-center gap-1 rounded-sm bg-black/80 px-1.5 py-0.5 text-xs font-medium text-white">
          <Icone nome="livro" className="h-3.5 w-3.5" />Editorial
        </span>
        <BotaoDeFavorito item={item} aoFavoritar={aoFavoritar} />
      </div>
      <div className="flex gap-3">
        <LogotipoDaStartup id={s.id} nome={s.nome} temLogotipo={s.temLogotipo} />
        <div className="min-w-0 text-sm">
          <Link to={destino} className="line-clamp-2 text-base font-semibold leading-snug">{s.chamada ?? s.nome}</Link>
          {s.chamada && <p className="mt-1 truncate text-muted">{s.nome}</p>}
          <p className="truncate text-muted">{[s.segmento, s.localizacao].filter(Boolean).join(' · ')}</p>
          {item.criterios[0] && <p className="truncate text-ok"><span aria-hidden="true">✓ </span><span>{item.criterios[0]}</span></p>}
        </div>
      </div>
    </article>
  )
}
