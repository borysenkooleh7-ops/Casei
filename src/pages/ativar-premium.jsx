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

  const ativarPremium = async (forceSessionId = null) => {
    setProcessando(true);
    setErro(null);

    try {
      // Obter session_id ou t da URL
      const urlParams = new URLSearchParams(window.location.search);
      const sid = forceSessionId || urlParams.get('session_id') || urlParams.get('t') || null;
      const email = urlParams.get('email') || null;

      // Salvar sessionId para retry
      if (!sessionId && sid) {
        setSessionId(sid);
      }

      // Validar autenticação
      let me;
      try {
        me = await base44.auth.me();
      } catch (authError) {
        console.log('[ativar-premium] Usuário não autenticado, redirecionando para login');
        // Preservar URL atual para voltar após login
        const currentUrl = window.location.pathname + window.location.search;
        localStorage.setItem('casei_pending_redirect', currentUrl);
        navigate(createPageUrl("ContaAssinatura") + "?mode=login");
        return;
      }

      if (!me?.id) {
        setErro('Usuário não autenticado.');
        setProcessando(false);
        return;
      }

      // Validar session_id
      if (!sid) {
        setErro('Link inválido. Por favor, acesse através do retorno do pagamento.');
        setProcessando(false);
        return;
      }

      console.log('[ativar-premium] Ativando Premium:', {
        userId: me.id,
        hasEmail: !!email,
        sessionId: sid.slice(0, 20) + '...'
      });

      // Chamar função de ativação
      await base44.functions.invoke('activatePremiumForCurrentUser', {
        userId: me.id,
        email: email || null,
        sessionToken: sid
      });

      console.log('[ativar-premium] Premium ativado com sucesso');

      // Atualizar usuário localmente
      await base44.auth.updateMe({
        isPremium: true,
        subscription: {
          status: 'active',
          activatedAt: new Date().toISOString(),
          ...(email && { email })
        }
      });

      // Gerar pairCode se não existir
      const meRef = await base44.auth.me();
      if (!meRef.pairCode) {
        try {
          console.log('[ativar-premium] Gerando pairCode...');
          await base44.functions.invoke('generateUserPairCode', {
            userId: me.id
          });
          console.log('[ativar-premium] pairCode gerado');
        } catch (e) {
          console.log('[ativar-premium] generateUserPairCode falhou:', e);
        }
      }

      // Limpar flag de assinatura
      localStorage.setItem('casei_is_subscribing', 'false');
      localStorage.removeItem('casei_pending_redirect');

      // Redirecionar para Dashboard com delay suave
      setTimeout(() => {
        navigate(createPageUrl("Dashboard"), { replace: true });
      }, 600);

    } catch (error) {
      console.error('[ativar-premium] Erro:', error);
      
      const errorMsg = error?.response?.data?.error || error?.message || '';
      
      if (errorMsg === 'MissingSession') {
        setErro('Sessão de pagamento inválida. Tente novamente pelo link do e-mail.');
      } else {
        setErro('Falha ao ativar Premium. Tente novamente.');
      }
      
      setProcessando(false);
    }
  };

  useEffect(() => {
    ativarPremium();
  }, []);

  const handleTentarNovamente = () => {
    ativarPremium(sessionId);
  };

  const handleIrDashboard = () => {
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
                
                <div className="flex gap-2 mt-4">
                  {sessionId && (
                    <Button
                      onClick={handleTentarNovamente}
                      className="flex-1 rounded-full"
                      style={{ backgroundColor: "#E66959" }}
                    >
                      Tentar novamente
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