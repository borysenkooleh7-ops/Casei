import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Sparkles, Heart, Crown } from "lucide-react";
import { motion } from "framer-motion";

export default function AssinaturaSucesso() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [verificando, setVerificando] = useState(true);

  useEffect(() => {
    const verificarAssinatura = async () => {
      try {
        // Aguardar alguns segundos para processar
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const userData = await base44.auth.me();
        setUser(userData);
        setVerificando(false);
      } catch (error) {
        console.error("Erro ao verificar assinatura:", error);
        setVerificando(false);
      }
    };

    verificarAssinatura();
  }, []);

  const handleContinuar = () => {
    navigate(createPageUrl("Dashboard"));
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center py-8 px-4"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl w-full"
      >
        <Card className="border-none shadow-xl text-center">
          <CardHeader className="pb-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ backgroundColor: "#32CD32" + "20" }}
            >
              <CheckCircle2 className="w-12 h-12" style={{ color: "#32CD32" }} />
            </motion.div>
            <CardTitle className="text-3xl mb-2" style={{ color: "#2E2622" }}>
              ✅ Assinatura Iniciada com Sucesso!
            </CardTitle>
            <p className="text-lg" style={{ color: "#2E2622", opacity: 0.7 }}>
              Obrigado por apoiar o Casei!
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {verificando ? (
              <div className="py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: "#E66959" }} />
                <p style={{ color: "#2E2622", opacity: 0.6 }}>
                  Verificando sua assinatura...
                </p>
              </div>
            ) : (
              <>
                <div 
                  className="p-6 rounded-xl"
                  style={{ backgroundColor: "#E66959" + "10" }}
                >
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Crown className="w-6 h-6" style={{ color: "#E66959" }} />
                    <h3 className="font-semibold text-lg" style={{ color: "#2E2622" }}>
                      Pagamento Processado
                    </h3>
                  </div>
                  <p className="text-sm mb-4" style={{ color: "#2E2622", opacity: 0.8 }}>
                    Seu pagamento foi processado com sucesso pelo <strong>Stripe</strong>.
                  </p>
                  <p className="text-sm" style={{ color: "#2E2622", opacity: 0.8 }}>
                    Caso ainda não veja o Premium ativo, aguarde alguns segundos e recarregue o app.
                    Seu acesso será liberado automaticamente!
                  </p>
                </div>

                <div 
                  className="p-6 rounded-xl"
                  style={{ backgroundColor: "#2E2622" + "05" }}
                >
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Sparkles className="w-5 h-5" style={{ color: "#E66959" }} />
                    <h3 className="font-semibold" style={{ color: "#2E2622" }}>
                      Recursos Desbloqueados
                    </h3>
                  </div>
                  <ul className="space-y-2 text-left max-w-md mx-auto">
                    <li className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4" style={{ color: "#32CD32" }} />
                      <span style={{ color: "#2E2622" }}>Devocionais diários personalizados</span>
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4" style={{ color: "#32CD32" }} />
                      <span style={{ color: "#2E2622" }}>Desafios semanais para casais</span>
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4" style={{ color: "#32CD32" }} />
                      <span style={{ color: "#2E2622" }}>Agenda compartilhada ilimitada</span>
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4" style={{ color: "#32CD32" }} />
                      <span style={{ color: "#2E2622" }}>Acompanhamento de emoções</span>
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4" style={{ color: "#32CD32" }} />
                      <span style={{ color: "#2E2622" }}>Acesso à Bíblia completa</span>
                    </li>
                  </ul>
                </div>

                <div 
                  className="p-4 rounded-xl"
                  style={{ backgroundColor: "#2E2622" + "05" }}
                >
                  <Heart className="w-8 h-8 mx-auto mb-2" style={{ color: "#E66959" }} />
                  <p className="text-sm" style={{ color: "#2E2622", opacity: 0.8 }}>
                    Se você está pareado, seu parceiro(a) também recebeu acesso Premium automaticamente!
                  </p>
                </div>

                <Button
                  onClick={handleContinuar}
                  className="w-full h-14 rounded-full text-lg font-semibold"
                  style={{ backgroundColor: "#E66959" }}
                >
                  Ir para o Dashboard
                </Button>

                <p className="text-xs" style={{ color: "#2E2622", opacity: 0.5 }}>
                  Você receberá um e-mail de confirmação do Stripe em instantes
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}