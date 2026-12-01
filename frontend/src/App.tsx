import { BrowserRouter, Route, Routes } from 'react-router'
import { AreaAdmin, InicioAdmin, RotaInterna } from './admin/AreaAdmin'
import { PaginaAprovacoes } from './admin/PaginaAprovacoes'
import { PaginaAuditoria } from './admin/PaginaAuditoria'
import { PaginaFilaDaCuradoria, PaginaRevisaoDaCuradoria } from './admin/PaginaCuradoria'
import { PaginaEdicao, PaginaEdicoes } from './admin/PaginaEdicoes'
import { PaginaEquipe } from './admin/PaginaEquipe'
import { PaginaListas } from './admin/PaginaListas'
import { PaginaParametros } from './admin/PaginaParametros'
import { PaginaRotinas } from './admin/PaginaRotinas'
import { PaginaFilaDeVerificacao, PaginaPedidoDeVerificacao } from './admin/PaginaVerificacaoAdmin'
import { PaginaVinculos } from './admin/PaginaVinculos'
import { PaginaCatalogo, PaginaMinhasDoCatalogo } from './catalogo/PaginaCatalogo'
import { PaginaConexoes } from './conexoes/Conexoes'
import { PaginaAgenda } from './agenda/Agenda'
import { PaginaAjuda, PaginaChamado, PaginaConfirmarChamado, PaginaMeusPedidos } from './ajuda/Ajuda'
import { PaginaAtendimento, PaginaChamadoDaEquipe } from './admin/PaginaAtendimento'
import { PaginaCasoDeModeracao, PaginaFilaDeModeracao, PaginaRecursos } from './admin/PaginaModeracao'
import { PaginaPrivacidade, PaginaTimes } from './admin/PaginaOperacao'
import { PaginaBanners } from './inicio/Vitrine'
import { PaginaCarteira, PaginaMinhaRede } from './rede/Rede'
import { PaginaEdicaoDoCatalogo, PaginaEdicoesDoCatalogo, PaginaStartupNoCatalogo } from './catalogo/PaginasDoCatalogo'
import { PaginaCadastro } from './conta/PaginaCadastro'
import { PaginaConfirmacao } from './conta/PaginaConfirmacao'
import { PaginaConta } from './conta/PaginaConta'
import { PaginaConviteEquipe } from './conta/PaginaConviteEquipe'
import { PaginaEntrar } from './conta/PaginaEntrar'
import { PaginaNovoEmail } from './conta/PaginaNovoEmail'
import { PaginaEsqueciSenha, PaginaRedefinirSenha } from './conta/PaginasSenha'
import { PaginaConviteStartup } from './empreendedor/PaginaConviteStartup'
import { PaginaNovaStartup, PaginaStartup } from './empreendedor/PaginasDaStartup'
import { Inicio } from './Inicio'
import { PaginaConviteOrganizacao } from './investidor/PaginaConviteOrganizacao'
import { PaginaOrganizacao } from './investidor/PaginaOrganizacao'
import { PaginaOrganizacoes } from './investidor/PaginaOrganizacoes'
import { PaginaPerfilDeInvestimento } from './investidor/PaginaPerfilDeInvestimento'
import { PaginaVerificacao } from './investidor/PaginaVerificacao'
import { PaginaNotificacoes } from './notificacoes/PaginaNotificacoes'
import { AreaLogada, Painel } from './painel/AreaLogada'
import { AreaEmpreendedor, AreaInvestidor, RotaDePapel } from './painel/AreasDePapel'
import { RotaProtegida } from './sessao/RotaProtegida'
import { SessaoProvider } from './sessao/SessaoProvider'
import { PaginaTermos } from './termos/PaginaTermos'
import { PaginaComoFunciona } from './publico/PaginaComoFunciona'
import { PaginaTexuGo } from './texugo/PaginaTexuGo'

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 22:33
 * Cartão Jira: KAN-21
 * Título: Rotas da aplicação
 * Objetivo: Associar cada endereço à sua tela, separando as públicas das que exigem login.
 * Decisões: Roteador definitivo (React Router) desde o KAN-92; o nginx devolve o index.html para qualquer
 *           rota (SPA). A sessão envolve todas as rotas; as da área logada passam pela RotaProtegida e
 *           pela moldura com o cabeçalho. As rotas podem ser montadas sem o BrowserRouter nos testes. O
 *           backoffice fica em /admin, atrás da RotaInterna, e cada tela confere o papel exigido (KAN-80). O
 *           aceite do convite da equipe é público, protegido pelo token do link (KAN-75). A fila de segunda
 *           aprovação é de toda a equipe (KAN-81); parâmetros, listas e rotinas são do administrador (KAN-78, KAN-79, KAN-104).
 *           A central de notificações é de qualquer conta logada (KAN-146). As organizações ficam na área do
 *           investidor; o aceite do convite só exige login, para explicar a quem ainda não é investidor (KAN-60). O
 *           perfil de investimento também fica na área do investidor (KAN-61), e o onboarding da tese usa a mesma
 *           tela (KAN-18). A verificação de identidade do investidor também (KAN-62). A fila de verificação é do
 *           analista de verificação e do administrador (KAN-83). "Meus vínculos" é de toda a equipe (KAN-87).
 *           O cadastro da startup fica na área do empreendedor (KAN-21).
 */
export function Rotas() {
  return (
    <SessaoProvider>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/cadastro" element={<PaginaCadastro />} />
        <Route path="/confirmar-email" element={<PaginaConfirmacao />} />
        <Route path="/entrar" element={<PaginaEntrar />} />
        <Route path="/esqueci-senha" element={<PaginaEsqueciSenha />} />
        <Route path="/redefinir-senha" element={<PaginaRedefinirSenha />} />
        <Route path="/confirmar-novo-email" element={<PaginaNovoEmail />} />
        <Route path="/equipe/convite" element={<PaginaConviteEquipe />} />
        <Route path="/como-funciona" element={<PaginaComoFunciona />} />
        <Route path="/texu-go" element={<PaginaTexuGo />} />
        <Route path="/termos" element={<PaginaTermos />} />
        <Route path="/termos/:endereco" element={<PaginaTermos />} />
        <Route path="/ajuda" element={<PaginaAjuda />} />
        <Route path="/ajuda/confirmar" element={<PaginaConfirmarChamado />} />
        <Route element={<RotaProtegida />}>
          <Route element={<AreaLogada />}>
            <Route path="/painel" element={<Painel />} />
            <Route path="/conta" element={<PaginaConta />} />
            <Route path="/notificacoes" element={<PaginaNotificacoes />} />
            <Route path="/organizacoes/convite" element={<PaginaConviteOrganizacao />} />
            <Route path="/startups/convite" element={<PaginaConviteStartup />} />
            <Route path="/catalogo" element={<PaginaCatalogo />} />
            <Route path="/agenda" element={<PaginaAgenda />} />
            <Route path="/rede" element={<PaginaMinhaRede />} />
            <Route path="/ajuda/chamados" element={<PaginaMeusPedidos />} />
            <Route path="/ajuda/chamados/:id" element={<PaginaChamado />} />
            <Route path="/ajuda/denuncias" element={<PaginaMeusPedidos />} />
            <Route path="/ajuda/sancoes" element={<PaginaMeusPedidos />} />
            <Route path="/ajuda/recursos" element={<PaginaMeusPedidos />} />
            <Route path="/catalogo/minhas" element={<PaginaMinhasDoCatalogo />} />
            <Route path="/catalogo/edicoes" element={<PaginaEdicoesDoCatalogo />} />
            <Route path="/catalogo/edicoes/:id" element={<PaginaEdicaoDoCatalogo />} />
            <Route path="/catalogo/startups/:id" element={<PaginaStartupNoCatalogo />} />
            <Route element={<RotaDePapel papel="INVESTIDOR" />}>
              <Route path="/investidor" element={<AreaInvestidor />} />
              <Route path="/conexoes" element={<PaginaConexoes />} />
              <Route path="/investidor/carteira" element={<PaginaCarteira />} />
              <Route path="/investidor/onboarding" element={<PaginaPerfilDeInvestimento onboarding />} />
              <Route path="/investidor/perfil" element={<PaginaPerfilDeInvestimento />} />
              <Route path="/investidor/verificacao" element={<PaginaVerificacao />} />
              <Route path="/investidor/organizacoes" element={<PaginaOrganizacoes />} />
              <Route path="/investidor/organizacoes/:id" element={<PaginaOrganizacao />} />
            </Route>
            <Route element={<RotaDePapel papel="EMPREENDEDOR" />}>
              <Route path="/empreendedor" element={<AreaEmpreendedor />} />
              <Route path="/empreendedor/startups/nova" element={<PaginaNovaStartup />} />
              <Route path="/empreendedor/startups/:id" element={<PaginaStartup />} />
            </Route>
            <Route element={<RotaInterna />}>
              <Route path="/admin" element={<AreaAdmin />}>
                <Route index element={<InicioAdmin />} />
                <Route path="aprovacoes" element={<PaginaAprovacoes />} />
                <Route path="vinculos" element={<PaginaVinculos />} />
                <Route path="times" element={<PaginaTimes />} />
                <Route element={<RotaInterna papeis={['ADMIN']} />}>
                  <Route path="equipe" element={<PaginaEquipe />} />
                  <Route path="parametros" element={<PaginaParametros />} />
                  <Route path="listas" element={<PaginaListas />} />
                  <Route path="rotinas" element={<PaginaRotinas />} />
                  <Route path="banners" element={<PaginaBanners />} />
                </Route>
                <Route element={<RotaInterna papeis={['ADMIN', 'ANALISTA_VERIFICACAO']} />}>
                  <Route path="verificacao" element={<PaginaFilaDeVerificacao />} />
                  <Route path="verificacao/:id" element={<PaginaPedidoDeVerificacao />} />
                </Route>
                <Route element={<RotaInterna papeis={['ADMIN', 'CURADOR']} />}>
                  <Route path="curadoria" element={<PaginaFilaDaCuradoria />} />
                  <Route path="curadoria/:id" element={<PaginaRevisaoDaCuradoria />} />
                  <Route path="edicoes" element={<PaginaEdicoes />} />
                  <Route path="edicoes/:id" element={<PaginaEdicao />} />
                </Route>
                <Route element={<RotaInterna papeis={['ADMIN', 'MODERADOR', 'JURIDICO']} />}>
                  <Route path="moderacao" element={<PaginaFilaDeModeracao />} />
                  <Route path="moderacao/:id" element={<PaginaCasoDeModeracao />} />
                </Route>
                <Route element={<RotaInterna papeis={['ADMIN', 'MODERADOR', 'CURADOR', 'ANALISTA_VERIFICACAO']} />}>
                  <Route path="recursos" element={<PaginaRecursos />} />
                </Route>
                <Route element={<RotaInterna papeis={['ADMIN', 'SUPORTE_N1', 'SUPORTE_N2', 'MODERADOR', 'ENCARREGADO_DADOS', 'JURIDICO']} />}>
                  <Route path="atendimento" element={<PaginaAtendimento />} />
                  <Route path="atendimento/:id" element={<PaginaChamadoDaEquipe />} />
                </Route>
                <Route element={<RotaInterna papeis={['ADMIN', 'ENCARREGADO_DADOS']} />}>
                  <Route path="privacidade" element={<PaginaPrivacidade />} />
                  <Route path="auditoria" element={<PaginaAuditoria />} />
                </Route>
              </Route>
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Inicio />} />
      </Routes>
    </SessaoProvider>
  )
}

/**
 * Autor: Nicholas Bruno Pimentel
 * Data: 24/11/2026
 * Hora: 00:40
 * Cartão Jira: KAN-92
 * Título: Aplicação
 * Objetivo: Montar o roteador do navegador com as rotas.
 * Decisões: BrowserRouter (URLs sem #).
 */
export default function App() {
  return (
    <BrowserRouter>
      <Rotas />
    </BrowserRouter>
  )
}
