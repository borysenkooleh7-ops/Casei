import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function AtivarPremium() {
  const navigate = useNavigate();
  const [processando, setProcessando] = useState(true);
  const [erro, setErro] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [debugInfo, setDebugInfo] = useState(null);
  const [tentativas, setTentativas] = useState(0);

  const ativarPremium = async (forceSessionId = null) => {
    setProcessando(true);
    setErro(null);
    setTentativas(prev => prev + 1);

    console.log('[ativar-premium] 🚀 Iniciando tentativa', tentativas + 1);

    try {
      // Obter session_id ou t da URL
      const urlParams = new URLSearchParams(window.location.search);
      const sid = forceSessionId || urlParams.get('session_id') || urlParams.get('t') || null;
      const email = urlParams.get('email') || null;
      const plan = urlParams.get('plan') || null;

      console.log('[ativar-premium] 📋 Parâmetros:', {
        url: window.location.href,
        session_id: urlParams.get('session_id'),
        t: urlParams.get('t'),
        email,
        plan,
        forceSessionId
      });

      setDebugInfo({
        sid: sid?.slice(0, 30),
        hasEmail: !!email,
        plan,
        tentativa: tentativas + 1
      });

      // Salvar sessionId para retry
      if (!sessionId && sid) {
        setSessionId(sid);
        console.log('[ativar-premium] 💾 sessionId salvo:', sid.slice(0, 30));
      }

      // PASSO 1: Validar autenticação
      console.log('[ativar-premium] 🔐 Verificando autenticação...');
      let me;
      try {
        me = await base44.auth.me();
        console.log('[ativar-premium] ✅ Usuário autenticado:', {
          id: me.id?.slice(0, 8),
          email: me.email,
          isPremium: me.isPremium
        });
      } catch (authError) {
        console.log('[ativar-premium] ❌ Usuário não autenticado:', authError);
        const currentUrl = window.location.pathname + window.location.search;
        localStorage.setItem('casei_pending_redirect', currentUrl);
        navigate(createPageUrl("ContaAssinatura") + "?mode=login");
        return;
      }

      if (!me?.id) {
        console.log('[ativar-premium] ❌ me.id ausente');
        setErro('Usuário não autenticado. Faça login novamente.');
        setProcessando(false);
        return;
      }

      // PASSO 2: Validar session_id
      if (!sid) {
        console.log('[ativar-premium] ❌ sessionToken ausente');
        setErro('Link inválido. Faltando parâmetro session_id ou t na URL.');
        setProcessando(false);
        return;
      }

      console.log('[ativar-premium] 🎫 Token recebido:', sid.slice(0, 30) + '...');

      // PASSO 3: Chamar função de ativação
      console.log('[ativar-premium] 📞 Chamando activatePremiumForCurrentUser...');
      
      let result;
      try {
        result = await base44.functions.invoke('activatePremiumForCurrentUser', {
          userId: me.id,
          email: email || me.email || null,
          sessionToken: sid,
          plan: plan || 'mensal'
        });
        
        console.log('[ativar-premium] 📨 Resposta da função:', result);
      } catch (fnError) {
        console.error('[ativar-premium] ❌ Erro na função:', fnError);
        throw fnError;
      }

      if (!result?.data?.ok) {
        console.log('[ativar-premium] ❌ Função retornou ok=false');
        throw new Error('Função retornou erro: ' + JSON.stringify(result?.data));
      }

      console.log('[ativar-premium] ✅ Função retornou sucesso!');

      // PASSO 4: Atualizar usuário localmente
      console.log('[ativar-premium] 💾 Atualizando usuário localmente...');
      try {
        await base44.auth.updateMe({
          isPremium: true,
          subscription: {
            status: 'active',
            activatedAt: new Date().toISOString(),
            plan: plan || 'mensal',
            ...(email && { email })
          }
        });
        console.log('[ativar-premium] ✅ Usuário atualizado localmente');
      } catch (updateError) {
        console.log('[ativar-premium] ⚠️ Erro ao atualizar localmente (continuando):', updateError);
      }

      // PASSO 5: Gerar pairCode se não existir
      console.log('[ativar-premium] 🔢 Verificando pairCode...');
      const meRef = await base44.auth.me();
      if (!meRef.pairCode) {
        try {
          console.log('[ativar-premium] 📞 Gerando pairCode...');
          await base44.functions.invoke('generateUserPairCode', {
            userId: me.id
          });
          console.log('[ativar-premium] ✅ pairCode gerado');
        } catch (e) {
          console.log('[ativar-premium] ⚠️ generateUserPairCode falhou (continuando):', e);
        }
      } else {
        console.log('[ativar-premium] ℹ️ pairCode já existe:', meRef.pairCode);
      }

      // Limpar flags
      localStorage.setItem('casei_is_subscribing', 'false');
      localStorage.removeItem('casei_pending_redirect');

      console.log('[ativar-premium] ✅✅✅ PROCESSO CONCLUÍDO COM SUCESSO!');
      console.log('[ativar-premium] 🏠 Redirecionando para Dashboard...');

      // Redirecionar para Dashboard
      setTimeout(() => {
        navigate(createPageUrl("Dashboard"), { replace: true });
      }, 1000);

    } catch (error) {
      console.error('[ativar-premium] ❌❌❌ ERRO CAPTURADO:', error);
      console.error('[ativar-premium] Stack:', error?.stack);
      
      const errorMsg = error?.response?.data?.error || error?.message || String(error);
      const errorDetails = error?.response?.data?.details || '';
      
      console.log('[ativar-premium] Detalhes do erro:', {
        errorMsg,
        errorDetails,
        response: error?.response?.data
      });
      
      if (errorMsg.includes('MissingSession')) {
        setErro('Sessão de pagamento inválida ou ausente.');
      } else if (errorMsg.includes('Token')) {
        setErro('Token de sessão inválido: ' + errorMsg);
      } else if (errorMsg.includes('Usuário não encontrado')) {
        setErro('Usuário não encontrado no sistema.');
      } else {
        setErro('Falha ao ativar Premium: ' + errorMsg);
      }
      
      setProcessando(false);
    }
  };

  useEffect(() => {
    ativarPremium();
  }, []);

  const handleTentarNovamente = () => {
    console.log('[ativar-premium] 🔄 Usuário clicou em Tentar novamente');
    ativarPremium(sessionId);
  };

  const handleIrDashboard = () => {
    console.log('[ativar-premium] 🏠 Usuário clicou em Ir ao Dashboard');
    navigate(createPageUrl("Dashboard"), { replace: true });
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center px-6"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <Card className="border-none shadow-2xl">
          <CardContent className="pt-12 pb-12 text-center">
            <div 
              className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ 
                backgroundColor: erro 
                  ? "#DC143C20" 
                  : processando 
                    ? "#E6695920"
                    : "#32CD3220"
              }}
            >
              {processando ? (
                <Loader2 className="w-10 h-10 animate-spin" style={{ color: "#E66959" }} />
              ) : erro ? (
                <AlertCircle className="w-10 h-10" style={{ color: "#DC143C" }} />
              ) : (
                <CheckCircle2 className="w-10 h-10" style={{ color: "#32CD32" }} />
              )}
            </div>

            <h2 className="text-2xl font-bold mb-3" style={{ color: "#2E2622" }}>
              {processando ? "Ativando seu Premium..." : erro ? "Erro na Ativação" : "Premium Ativado!"}
            </h2>

            {processando && (
              <p className="text-sm" style={{ color: "#2E2622", opacity: 0.7 }}>
                Aguarde enquanto configuramos seu acesso Premium...
              </p>
            )}

            {erro && (
              <>
                <Alert 
                  className="mt-4 border-none text-left"
                  style={{ backgroundColor: "#DC143C10" }}
                >
                  <AlertCircle className="h-4 w-4" style={{ color: "#DC143C" }} />
                  <AlertDescription className="ml-2" style={{ color: "#2E2622" }}>
                    <strong>Erro:</strong> {erro}
                  </AlertDescription>
                </Alert>
                
                {debugInfo && (
                  <div className="mt-4 p-3 bg-gray-100 rounded-lg text-left">
                    <p className="text-xs font-mono text-gray-600">
                      <strong>🔍 Debug Info:</strong><br />
                      Token: {debugInfo.sid}...<br />
                      Email: {debugInfo.hasEmail ? 'Sim' : 'Não'}<br />
                      Plano: {debugInfo.plan || 'N/A'}<br />
                      Tentativa: {debugInfo.tentativa}
                    </p>
                    <p className="text-xs mt-2 text-gray-500">
                      💡 Abra o Console (F12) para ver logs detalhados
                    </p>
                  </div>
                )}
                
                <div className="flex gap-2 mt-4">
                  {sessionId && tentativas < 3 && (
                    <Button
                      onClick={handleTentarNovamente}
                      className="flex-1 rounded-full"
                      style={{ backgroundColor: "#E66959" }}
                    >
                      Tentar novamente ({tentativas}/3)
                    </Button>
                  )}
                  <Button
                    onClick={handleIrDashboard}
                    variant="outline"
                    className="flex-1 rounded-full"
                  >
                    Ir ao Dashboard
                  </Button>
                </div>
              </>
            )}

            {!processando && !erro && (
              <Alert 
                className="mt-4 border-none text-left"
                style={{ backgroundColor: "#32CD3210" }}
              >
                <CheckCircle2 className="h-4 w-4" style={{ color: "#32CD32" }} />
                <AlertDescription className="ml-2" style={{ color: "#2E2622" }}>
                  <strong>Sucesso!</strong> Seu acesso Premium foi ativado.
                  <br />
                  <span className="text-xs opacity-70">
                    Redirecionando para o Dashboard...
                  </span>
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}