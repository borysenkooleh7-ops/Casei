import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, Zap, CheckCircle2, Users, Crown, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";

export default function DebugTools() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [sucesso, setSucesso] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
      } catch (error) {
        navigate(createPageUrl("HomePage"));
      }
    };
    loadUser();
  }, [navigate]);

  const configurarTesteCompleto = async () => {
    setLoading(true);
    setMensagem("");
    setSucesso(false);

    try {
      // 1. Garantir que tem coupleCode
      let coupleCode = user.coupleCode;
      if (!coupleCode) {
        coupleCode = `CASEI-${Math.floor(100000 + Math.random() * 900000)}`;
        await base44.auth.updateMe({ coupleCode });
        setMensagem("✅ Código gerado: " + coupleCode + "\n");
      }

      // 2. Criar ou atualizar Couple com Premium
      let couple;
      if (user.coupleId) {
        const couples = await base44.entities.Couple.list();
        couple = couples.find(c => c.id === user.coupleId);
        
        if (couple) {
          await base44.entities.Couple.update(couple.id, {
            premiumActive: true,
            activePlan: "annual",
            renewalDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
          });
          setMensagem(prev => prev + "✅ Casal atualizado com Premium\n");
        }
      } else {
        couple = await base44.entities.Couple.create({
          uids: [user.id],
          startedAt: new Date().toISOString(),
          premiumActive: true,
          activePlan: "annual",
          renewalDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
        });
        setMensagem(prev => prev + "✅ Casal criado com Premium\n");
      }

      // 3. Atualizar usuário com subscription ativa
      await base44.auth.updateMe({
        coupleId: couple.id,
        coupleCode: coupleCode,
        subscription: {
          status: "active",
          plan: "annual",
          renewsAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
        },
        prefs: {
          notifications: {
            enabled: true,
            hour: "08:00",
            pushEnabled: false
          }
        }
      });

      // 4. Recarregar dados
      const updatedUser = await base44.auth.me();
      setUser(updatedUser);

      setSucesso(true);
      setMensagem(prev => prev + "\n🎉 TUDO PRONTO!\n\n✓ Usuário pareado\n✓ Premium ativo (1 ano)\n✓ Código: " + coupleCode);
      
      setTimeout(() => {
        window.location.reload();
      }, 3000);

    } catch (error) {
      console.error("Erro:", error);
      setMensagem("❌ Erro ao configurar. Tente novamente.");
      setSucesso(false);
    } finally {
      setLoading(false);
    }
  };

  const desativarPremium = async () => {
    setLoading(true);
    setMensagem("");
    setSucesso(false);

    try {
      if (user.coupleId) {
        const couples = await base44.entities.Couple.list();
        const couple = couples.find(c => c.id === user.coupleId);
        
        if (couple) {
          await base44.entities.Couple.update(couple.id, {
            premiumActive: false,
            activePlan: null,
            renewalDate: null
          });
        }
      }

      await base44.auth.updateMe({
        subscription: {
          status: "inactive",
          plan: null,
          renewsAt: null
        }
      });

      const updatedUser = await base44.auth.me();
      setUser(updatedUser);

      setSucesso(true);
      setMensagem("✅ Premium desativado com sucesso!");
      
      setTimeout(() => {
        window.location.reload();
      }, 2000);

    } catch (error) {
      console.error("Erro:", error);
      setMensagem("❌ Erro ao desativar Premium.");
      setSucesso(false);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#F7EADF" }}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: "#E66959" }} />
      </div>
    );
  }

  const temPremium = user.subscription?.status === "active";

  return (
    <div 
      className="min-h-screen py-6 px-4"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <div className="max-w-2xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate(createPageUrl("Dashboard"))}
          className="mb-4"
          style={{ color: "#2E2622" }}
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Voltar
        </Button>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <Card className="border-none shadow-xl mb-6">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: "#E66959" }}
                >
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <CardTitle style={{ color: "#2E2622" }}>
                  Ferramentas de Debug
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Status Atual */}
              <div 
                className="p-4 rounded-xl space-y-2"
                style={{ backgroundColor: "#2E2622" + "05" }}
              >
                <h3 className="font-semibold mb-3" style={{ color: "#2E2622" }}>
                  Status Atual
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span style={{ color: "#2E2622", opacity: 0.7 }}>Email:</span>
                    <span className="font-medium" style={{ color: "#2E2622" }}>{user.email}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span style={{ color: "#2E2622", opacity: 0.7 }}>Código Casal:</span>
                    <span className="font-medium" style={{ color: "#2E2622" }}>
                      {user.coupleCode || "Não gerado"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span style={{ color: "#2E2622", opacity: 0.7 }}>Pareado:</span>
                    <span className="font-medium" style={{ color: user.coupleId ? "#32CD32" : "#DC143C" }}>
                      {user.coupleId ? "✅ Sim" : "❌ Não"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span style={{ color: "#2E2622", opacity: 0.7 }}>Premium:</span>
                    <span className="font-medium" style={{ color: temPremium ? "#32CD32" : "#DC143C" }}>
                      {temPremium ? "✅ Ativo" : "❌ Inativo"}
                    </span>
                  </div>
                </div>
              </div>

              {mensagem && (
                <Alert variant={sucesso ? "default" : "destructive"}>
                  <AlertDescription className="whitespace-pre-line">
                    {mensagem}
                  </AlertDescription>
                </Alert>
              )}

              {/* Ação Principal */}
              <div 
                className="p-6 rounded-xl text-center"
                style={{ backgroundColor: "#FFD700" + "20" }}
              >
                <Crown className="w-12 h-12 mx-auto mb-3" style={{ color: "#FFD700" }} />
                <h3 className="font-bold text-lg mb-2" style={{ color: "#2E2622" }}>
                  Configuração Rápida de Teste
                </h3>
                <p className="text-sm mb-4" style={{ color: "#2E2622", opacity: 0.7 }}>
                  Clique no botão abaixo para configurar tudo automaticamente:
                  pareamento + Premium ativo
                </p>
                
                <Button
                  onClick={configurarTesteCompleto}
                  disabled={loading}
                  className="w-full h-14 rounded-full text-base font-semibold mb-3"
                  style={{ backgroundColor: "#FFD700", color: "#2E2622" }}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Configurando...
                    </>
                  ) : (
                    <>
                      <Zap className="w-5 h-5 mr-2" />
                      Configurar Teste Completo
                    </>
                  )}
                </Button>

                {temPremium && (
                  <Button
                    onClick={desativarPremium}
                    disabled={loading}
                    variant="outline"
                    className="w-full rounded-full"
                  >
                    Desativar Premium
                  </Button>
                )}
              </div>

              <div 
                className="p-4 rounded-xl text-sm text-center"
                style={{ backgroundColor: "#E66959" + "10" }}
              >
                <p style={{ color: "#E66959" }}>
                  ⚠️ <strong>Apenas para desenvolvimento/teste</strong>
                  <br/>
                  Use para testar todas as funcionalidades sem pagamento
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}