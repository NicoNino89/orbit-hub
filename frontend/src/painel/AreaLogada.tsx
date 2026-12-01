import { useState } from 'react'
import { Link, Outlet } from 'react-router'
import { ehPapelPublico } from '../api/contas'
import { PaginaInicialDoInvestidor } from '../inicio/Inicio'
import { PaginaInicialDoEmpreendedor } from '../inicio/InicioEmpreendedor'
import { useSessao } from '../sessao/contexto'
import { BarraSuperior, MenuLateral } from './Moldura'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 22:40
 * Cartão Jira: KAN-166, KAN-167, KAN-165
 * Título: Área logada
 * Objetivo: Montar a moldura da área logada: menu lateral, barra superior e o conteúdo.
 * Decisões: Menu fixo em telas largas; no celular abre como gaveta sobre o conteúdo.
 */
export function AreaLogada() {
  const { estado } = useSessao()
  const [menu, setMenu] = useState(false)
  const [recolhido, setRecolhido] = useState(() => localStorage.getItem('orbit_menu_recolhido') === '1')
  const alternar = () => {
    localStorage.setItem('orbit_menu_recolhido', recolhido ? '0' : '1')
    setRecolhido(!recolhido)
  }
  if (estado.status !== 'autenticado') return null
  return (
    <div className="flex min-h-svh bg-bg">
      <MenuLateral aberto={menu} recolhido={recolhido} aoNavegar={() => setMenu(false)} />
      {menu && <button type="button" aria-label="Fechar menu" onClick={() => setMenu(false)} className="fixed inset-0 z-20 bg-ink/60 lg:hidden" />}
      <div className="flex min-w-0 flex-1 flex-col">
        <BarraSuperior aoAbrirMenu={() => setMenu(true)} recolhido={recolhido} aoRecolher={alternar} />
        <main className="mx-auto w-full max-w-[1760px] px-4 pb-10 pt-2 lg:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 25/11/2026
 * Hora: 22:40
 * Cartão Jira: KAN-168, KAN-169, KAN-18
 * Título: Página inicial
 * Objetivo: Mostrar a página inicial do papel ativo.
 * Decisões: Investidor (KAN-168) e empreendedor (KAN-169) têm a página própria. Conta só da equipe é levada ao
 *           backoffice.
 */
export function Painel() {
  const { estado, papelAtivo } = useSessao()
  if (estado.status !== 'autenticado') return null
  if (papelAtivo === 'INVESTIDOR') return <PaginaInicialDoInvestidor />
  if (papelAtivo === 'EMPREENDEDOR') return <PaginaInicialDoEmpreendedor />
  const primeiroNome = estado.usuario.nome.split(' ')[0]
  return (
    <section className="flex flex-col gap-6">
      <h1 className="font-display text-3xl font-bold tracking-tight">Olá, {primeiroNome}</h1>
      <div className="rounded-xl border border-line bg-surface p-5">
        <h2 className="mb-1 font-semibold">Próximo passo</h2>
        {papelAtivo === null && (
          <p className="text-muted">
            Sua conta não tem papel público.{' '}
            {estado.usuario.papeis.some((p) => !ehPapelPublico(p)) && (
              <Link to="/admin" className="font-semibold text-primary">Abrir o backoffice</Link>
            )}
          </p>
        )}
      </div>
    </section>
  )
}
