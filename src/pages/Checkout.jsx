import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, CreditCard, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function Checkout() {
  const navigate = useNavigate();
  const [status, setStatus] = useState("processing");
  const [mensagem, setMensagem] = useState("Preparando checkout...");
  const [erro, setErro] = useState(null);
  const [isAndroid, setIsAndroid] = useState(false);

  // Detectar Android
  useEffect(() => {
    const androidFlag = localStorage.getItem('casei_is_android');
    setIsAndroid(androidFlag === 'true');
  }, []);

  useEffect(() => {
    const processCheckout = async () => {
      let user = null;
      
      try {
        // Obter usuário autenticado
        user = await base44.auth.me();
        if (!user || !user.email) {
          throw new Error("Usuário não autenticado ou email ausente.");
        }

        // Validar tempPlan - deve ser "mensal" ou "anual"
        const plan = localStorage.getItem('casei_temp_plan');
        if (!plan) {
          throw new Error('Nenhum plano selecionado (casei_temp_plan ausente).');
        }

        // Validar que o plano é "mensal" ou "anual" (não prod_...)
        if (plan !== 'mensal' && plan !== 'anual') {
          throw new Error('Plano inválido. Selecione novamente o tipo de plano.');
        }

        // Construir URLs
        const url = new URL(window.location.href);
        const appBaseUrl = `${url.protocol}//${url.host}`;

        // Montar payload para função
        const payload = {
          plan: plan, // "mensal" ou "anual"
          customerEmail: user.email,
          successUrl: `${appBaseUrl}/ativar-premium?email=${encodeURIComponent(user.email)}&plan=${plan}`,
          cancelUrl: `${appBaseUrl}/AssinaturaPlano`
        };

        console.log('[Checkout] Chamando createStripeCheckoutSession com payload:', payload);

        // Chamar backend
        const response = await base44.functions.invoke('createStripeCheckoutSession', payload);

        console.log('[Checkout] Resposta recebida:', response);

        // Validar resposta
        if (!response || !response.data || !response.data.checkoutUrl) {
          throw new Error('Resposta inválida da função createStripeCheckoutSession: checkoutUrl ausente.');
        }

        console.log('[Checkout] Redirecionando para:', response.data.checkoutUrl);

        // Redirecionar para Stripe
        window.location.href = response.data.checkoutUrl;

      } catch (err) {
        console.error('[Checkout] Erro capturado:', err);

        // Extrair mensagem de erro
        const errorMessage = err.response?.data?.error 
          || err.message 
          || JSON.stringify(err);

        console.error('[Checkout] Mensagem de erro:', errorMessage);

        // Atualizar UI
        setStatus("error");
        setMensagem("Erro ao iniciar pagamento");
        setErro(errorMessage);

        // Gravar log em CheckoutLogs para análise
        try {
          await base44.entities.CheckoutLogs.create({
            email: user?.email || null,
            plan: localStorage.getItem('casei_temp_plan') || null,
            errorMsg: errorMessage,
            errorDetails: err.response?.data?.details || null,
            page: '/Checkout',
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent
          });
          console.log('[Checkout] Log de erro salvo em CheckoutLogs');
        } catch (logErr) {
          console.error('[Checkout] Falha ao salvar log:', logErr);
        }

        // Redirecionar para planos após 4 segundos
        setTimeout(() => {
          navigate(createPageUrl("AssinaturaPlano"));
        }, 4000);
      }
    };

    processCheckout();
  }, [navigate]);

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
                backgroundColor: status === "error" ? "#DC143C" + "20" : "#E66959" + "20"
              }}
            >
              {status === "processing" ? (
                <Loader2 className="w-10 h-10 animate-spin" style={{ color: "#E66959" }} />
              ) : (
                <AlertCircle className="w-10 h-10" style={{ color: "#DC143C" }} />
              )}
            </div>

            <h2 className="text-2xl font-bold mb-3" style={{ color: "#2E2622" }}>
              {mensagem}
            </h2>

            {status === "processing" && (
              <>
                <p className="text-sm mb-4" style={{ color: "#2E2622", opacity: 0.7 }}>
                  Redirecionando para pagamento seguro...
                </p>
                
                {isAndroid && (
                  <p className="text-xs mt-4" style={{ color: "#2E2622", opacity: 0.6 }}>
                    O pagamento é processado com segurança em nosso site parceiro (Stripe).
                  </p>
                )}
              </>
            )}

            {status === "error" && erro && (
              <Alert 
                className="mt-4 border-none text-left"
                style={{ backgroundColor: "#DC143C" + "10" }}
              >
                <AlertCircle className="h-4 w-4" style={{ color: "#DC143C" }} />
                <AlertDescription className="ml-2" style={{ color: "#2E2622" }}>
                  <strong>Erro:</strong> {erro}
                  <br />
                  <span className="text-xs opacity-70">
                    Você será redirecionado para escolher o plano novamente...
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