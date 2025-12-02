import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Crown, Calendar, CreditCard, Check, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function GerenciarAssinatura() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [couple, setCouple] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);

        if (userData.coupleId) {
          const couples = await base44.entities.Couple.list();
          const meuCasal = couples.find(c => c.id === userData.coupleId);
          setCouple(meuCasal);
        }
      } catch (error) {
        navigate(createPageUrl("HomePage"));
      }
    };
    loadUser();
  }, [navigate]);

  const handleGerenciarPagamento = () => {
    window.open("https://checkout.asaas.com/gerenciar-assinatura", '_blank');
  };

  const handleUpgrade = () => {
    navigate(createPageUrl("AssinaturaPlano"));
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#F7EADF" }}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: "#E66959" }} />
      </div>
    );
  }

  const temAssinatura = user.subscription?.status === "active" || couple?.premiumActive;
  const recursos = [
    "Devocionais diários personalizados",
    "Desafios semanais para casais",
    "Agenda compartilhada ilimitada",
    "Acompanhamento de emoções",
    "Acesso à Bíblia completa",
    "Suporte prioritário"
  ];

  return (
    <div 
      className="min-h-screen py-6 px-4"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <div className="max-w-2xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate(createPageUrl("PerfilUsuario"))}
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
            <CardHeader className="text-center">
              <div 
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: "#E66959" }}
              >
                <Crown className="w-8 h-8 text-white" />
              </div>
              <CardTitle style={{ color: "#2E2622" }}>
                Gerenciar Assinatura
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                {temAssinatura ? (
                  <>
                    <Badge 
                      className="mb-3 px-4 py-2"
                      style={{ backgroundColor: "#32CD32" }}
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Plano Ativo
                    </Badge>
                    <div className="space-y-2">
                      <div className="flex items-center justify-center gap-2">
                        <CreditCard className="w-5 h-5" style={{ color: "#E66959" }} />
                        <span className="text-lg font-semibold" style={{ color: "#2E2622" }}>
                          Plano {user.subscription?.plan === "monthly" ? "Mensal" : "Anual"}
                        </span>
                      </div>
                      {user.subscription?.renewsAt && (
                        <div className="flex items-center justify-center gap-2 text-sm" style={{ color: "#2E2622", opacity: 0.7 }}>
                          <Calendar className="w-4 h-4" />
                          Renovação em {format(new Date(user.subscription.renewsAt), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <Badge variant="outline" className="mb-3 px-4 py-2">
                      Sem Plano Ativo
                    </Badge>
                    <p className="text-sm" style={{ color: "#2E2622", opacity: 0.6 }}>
                      Assine agora para acessar todos os recursos
                    </p>
                  </>
                )}
              </div>

              <div 
                className="p-4 rounded-xl"
                style={{ backgroundColor: "#2E2622" + "05" }}
              >
                <h4 className="font-semibold mb-3" style={{ color: "#2E2622" }}>
                  Recursos Incluídos
                </h4>
                <ul className="space-y-2">
                  {recursos.map((recurso, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <Check className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "#E66959" }} />
                      <span style={{ color: "#2E2622", opacity: 0.8 }}>{recurso}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                {temAssinatura ? (
                  <>
                    <Button
                      onClick={handleGerenciarPagamento}
                      className="w-full h-12 rounded-full"
                      style={{ backgroundColor: "#E66959" }}
                    >
                      <ExternalLink className="w-5 h-5 mr-2" />
                      Gerenciar Pagamento
                    </Button>
                    {user.subscription?.plan === "monthly" && (
                      <Button
                        onClick={handleUpgrade}
                        variant="outline"
                        className="w-full h-12 rounded-full"
                      >
                        Fazer Upgrade para Anual
                      </Button>
                    )}
                  </>
                ) : (
                  <Button
                    onClick={() => navigate(createPageUrl("AssinaturaPlano"))}
                    className="w-full h-12 rounded-full text-lg font-semibold"
                    style={{ backgroundColor: "#E66959" }}
                  >
                    Assinar Agora
                  </Button>
                )}
              </div>

              <div className="text-center text-sm" style={{ color: "#2E2622", opacity: 0.6 }}>
                <p>Precisa de ajuda?</p>
                <Button
                  variant="link"
                  onClick={() => navigate(createPageUrl("Suporte"))}
                  style={{ color: "#E66959" }}
                >
                  Entre em contato com nosso suporte
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}