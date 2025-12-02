import Layout from "./Layout.jsx";

import TelaSplash from "./TelaSplash";

import HomePage from "./HomePage";

import ContaAssinatura from "./ContaAssinatura";

import VerificandoAssinatura from "./VerificandoAssinatura";

import AssinaturaPlano from "./AssinaturaPlano";

import Dashboard from "./Dashboard";

import DevocionalScreen from "./DevocionalScreen";

import EmocoesdoCasal from "./EmocoesdoCasal";

import Desafio from "./Desafio";

import AgendaCompartilhada from "./AgendaCompartilhada";

import Biblia from "./Biblia";

import PerfilUsuario from "./PerfilUsuario";

import GerenciarAssinatura from "./GerenciarAssinatura";

import Termoseuso from "./Termoseuso";

import PareamentoScreen from "./PareamentoScreen";

import DevotionalScreen from "./DevotionalScreen";

import EsqueceuSenha from "./EsqueceuSenha";

import Suporte from "./Suporte";

import DADOS_TESTE_README from "./DADOS_TESTE_README";

import DebugTools from "./DebugTools";

import Conquistas from "./Conquistas";

import PontuacaoAmor from "./PontuacaoAmor";

import TelaArtigosCasal from "./TelaArtigosCasal";

import TelaCapitulos from "./TelaCapitulos";

import TelaVersos from "./TelaVersos";

import MigrarBibleVerse from "./MigrarBibleVerse";

import AssinaturaSucesso from "./AssinaturaSucesso";

import ativar-premium from "./ativar-premium";

import AdminAssinaturas from "./AdminAssinaturas";

import BoasVindasPremium from "./BoasVindasPremium";

import AlvosDoCasal from "./AlvosDoCasal";

import TelaBoasVindas from "./TelaBoasVindas";

import Checkout from "./Checkout";

import ParearCodigo from "./ParearCodigo";

import AtivarPremium from "./AtivarPremium";

import Notificacoes from "./Notificacoes";

import PoliticaPrivacidade from "./PoliticaPrivacidade";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    TelaSplash: TelaSplash,
    
    HomePage: HomePage,
    
    ContaAssinatura: ContaAssinatura,
    
    VerificandoAssinatura: VerificandoAssinatura,
    
    AssinaturaPlano: AssinaturaPlano,
    
    Dashboard: Dashboard,
    
    DevocionalScreen: DevocionalScreen,
    
    EmocoesdoCasal: EmocoesdoCasal,
    
    Desafio: Desafio,
    
    AgendaCompartilhada: AgendaCompartilhada,
    
    Biblia: Biblia,
    
    PerfilUsuario: PerfilUsuario,
    
    GerenciarAssinatura: GerenciarAssinatura,
    
    Termoseuso: Termoseuso,
    
    PareamentoScreen: PareamentoScreen,
    
    DevotionalScreen: DevotionalScreen,
    
    EsqueceuSenha: EsqueceuSenha,
    
    Suporte: Suporte,
    
    DADOS_TESTE_README: DADOS_TESTE_README,
    
    DebugTools: DebugTools,
    
    Conquistas: Conquistas,
    
    PontuacaoAmor: PontuacaoAmor,
    
    TelaArtigosCasal: TelaArtigosCasal,
    
    TelaCapitulos: TelaCapitulos,
    
    TelaVersos: TelaVersos,
    
    MigrarBibleVerse: MigrarBibleVerse,
    
    AssinaturaSucesso: AssinaturaSucesso,
    
    ativar-premium: ativar-premium,
    
    AdminAssinaturas: AdminAssinaturas,
    
    BoasVindasPremium: BoasVindasPremium,
    
    AlvosDoCasal: AlvosDoCasal,
    
    TelaBoasVindas: TelaBoasVindas,
    
    Checkout: Checkout,
    
    ParearCodigo: ParearCodigo,
    
    AtivarPremium: AtivarPremium,
    
    Notificacoes: Notificacoes,
    
    PoliticaPrivacidade: PoliticaPrivacidade,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<TelaSplash />} />
                
                
                <Route path="/TelaSplash" element={<TelaSplash />} />
                
                <Route path="/HomePage" element={<HomePage />} />
                
                <Route path="/ContaAssinatura" element={<ContaAssinatura />} />
                
                <Route path="/VerificandoAssinatura" element={<VerificandoAssinatura />} />
                
                <Route path="/AssinaturaPlano" element={<AssinaturaPlano />} />
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/DevocionalScreen" element={<DevocionalScreen />} />
                
                <Route path="/EmocoesdoCasal" element={<EmocoesdoCasal />} />
                
                <Route path="/Desafio" element={<Desafio />} />
                
                <Route path="/AgendaCompartilhada" element={<AgendaCompartilhada />} />
                
                <Route path="/Biblia" element={<Biblia />} />
                
                <Route path="/PerfilUsuario" element={<PerfilUsuario />} />
                
                <Route path="/GerenciarAssinatura" element={<GerenciarAssinatura />} />
                
                <Route path="/Termoseuso" element={<Termoseuso />} />
                
                <Route path="/PareamentoScreen" element={<PareamentoScreen />} />
                
                <Route path="/DevotionalScreen" element={<DevotionalScreen />} />
                
                <Route path="/EsqueceuSenha" element={<EsqueceuSenha />} />
                
                <Route path="/Suporte" element={<Suporte />} />
                
                <Route path="/DADOS_TESTE_README" element={<DADOS_TESTE_README />} />
                
                <Route path="/DebugTools" element={<DebugTools />} />
                
                <Route path="/Conquistas" element={<Conquistas />} />
                
                <Route path="/PontuacaoAmor" element={<PontuacaoAmor />} />
                
                <Route path="/TelaArtigosCasal" element={<TelaArtigosCasal />} />
                
                <Route path="/TelaCapitulos" element={<TelaCapitulos />} />
                
                <Route path="/TelaVersos" element={<TelaVersos />} />
                
                <Route path="/MigrarBibleVerse" element={<MigrarBibleVerse />} />
                
                <Route path="/AssinaturaSucesso" element={<AssinaturaSucesso />} />
                
                <Route path="/ativar-premium" element={<ativar-premium />} />
                
                <Route path="/AdminAssinaturas" element={<AdminAssinaturas />} />
                
                <Route path="/BoasVindasPremium" element={<BoasVindasPremium />} />
                
                <Route path="/AlvosDoCasal" element={<AlvosDoCasal />} />
                
                <Route path="/TelaBoasVindas" element={<TelaBoasVindas />} />
                
                <Route path="/Checkout" element={<Checkout />} />
                
                <Route path="/ParearCodigo" element={<ParearCodigo />} />
                
                <Route path="/AtivarPremium" element={<AtivarPremium />} />
                
                <Route path="/Notificacoes" element={<Notificacoes />} />
                
                <Route path="/PoliticaPrivacidade" element={<PoliticaPrivacidade />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}