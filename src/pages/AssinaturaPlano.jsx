import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Check, Crown, Sparkles, Info, CreditCard, ArrowLeft, CheckCircle2, Heart } from "lucide-react";
import { motion } from "framer-motion";

const planos = [
  {
    id: "mensal",
    nome: "Mensal",
    preco: "R$ 19,90",
    periodo: "/mês",
    descricao: "Renovação mensal automática",
    dias: 30,
    popular: false
  },
  {
    id: "anual",
    nome: "Anual",
    preco: "R$ 189,90",
    periodo: "/ano",
    descricao: "Economize R$ 48,90 por ano",
    economia: "2 meses grátis",
    dias: 365,
    popular: true
  }
];

const recursos = [
  "Devocionais diários personalizados",
  "Desafios semanais para casais",
  "Agenda compartilhada ilimitada",
  "Acompanhamento de emoções",
  "Acesso à Bíblia completa",
  "Suporte prioritário"
];

export default function AssinaturaPlano() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [couple, setCouple] = useState(null);
  const [parceiro, setParceiro] = useState(null);
  const [isAndroid, setIsAndroid] = useState(false);

  // Detectar Android
  useEffect(() => {
    const androidFlag = localStorage.getItem('casei_is_android');
    setIsAndroid(androidFlag === 'true');
  }, []);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);

        // Carregar dados do casal se existir, mas não redirecionar
        if (userData.coupleId) {
          const couples = await base44.entities.Couple.list();
          const meuCasal = couples.find(c => c.id === userData.coupleId);
          setCouple(meuCasal);

          if (meuCasal && meuCasal.uids && meuCasal.uids.length > 1) {
            const parceiroId = meuCasal.uids.find(uid => uid !== userData.id);
            if (parceiroId) {
              const todosUsuarios = await base44.entities.User.list();
              const parceiroData = todosUsuarios.find(u => u.id === parceiroId);
              setParceiro(parceiroData);
            }
          }
        }
      } catch (error) {
        console.error("Erro ao carregar usuário:", error);
      }
    };

    loadUser();
  }, [navigate]);

  const handleAssinar = (planoId) => {
    // Salvar plano escolhido
    localStorage.setItem('casei_temp_plan', planoId);

    console.log('[AssinaturaPlano] Plano:', planoId);

    // Sempre usar Checkout com Stripe
    navigate(createPageUrl("Checkout"));
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#F7EADF" }}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: "#E66959" }} />
      </div>
    );
  }

  const temPremium = (
    couple?.premium === true ||
    user?.isPremium === true ||
    user?.subscription === 'premium' ||
    user?.subscription?.status === 'active'
  );

  if (temPremium) {
    return (
      <div 
        className="min-h-screen py-8 px-4"
        style={{ backgroundColor: "#F7EADF" }}
      >
        <div className="max-w-2xl mx-auto">
          <Button
            variant="ghost"
            onClick={() => navigate(createPageUrl("Dashboard"))}
            className="mb-6"
            style={{ color: "#2E2622" }}
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Voltar ao Dashboard
          </Button>

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="border-none shadow-2xl overflow-hidden">
              <div 
                className="h-2"
                style={{ 
                  background: "linear-gradient(90deg, #E66959 0%, #E4C188 100%)" 
                }}
              />
              <CardHeader className="text-center pb-4">
                <div 
                  className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
                  style={{ backgroundColor: "#32CD32" + "20" }}
                >
                  <CheckCircle2 className="w-12 h-12" style={{ color: "#32CD32" }} />
                </div>
                <CardTitle className="text-3xl mb-2" style={{ color: "#2E2622" }}>
                  Acesso Premium Ativo! ✨
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-6 pb-8">
                <Alert className="border-none" style={{ backgroundColor: "#E66959" + "10" }}>
                  <Heart className="h-5 w-5" style={{ color: "#E66959" }} />
                  <AlertDescription className="ml-2" style={{ color: "#2E2622" }}>
                    <strong>✨ Você já possui acesso Premium{parceiro ? ` através do seu parceiro(a) ${parceiro.displayName || parceiro.full_name || ""}` : ""}! 💛</strong>
                    <br />
                    <span className="text-sm opacity-80">
                      Aproveite todos os recursos exclusivos do Casei sem custos adicionais.
                    </span>
                  </AlertDescription>
                </Alert>

                <div 
                  className="p-6 rounded-xl"
                  style={{ backgroundColor: "#2E2622" + "05" }}
                >
                  <h4 className="font-semibold mb-4 flex items-center gap-2" style={{ color: "#2E2622" }}>
                    <Sparkles className="w-5 h-5" style={{ color: "#E66959" }} />
                    Recursos que você tem acesso:
                  </h4>
                  <ul className="space-y-3">
                    {recursos.map((recurso, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <div 
                          className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                          style={{ backgroundColor: "#32CD32" + "20" }}
                        >
                          <Check className="w-3 h-3" style={{ color: "#32CD32" }} />
                        </div>
                        <span style={{ color: "#2E2622" }}>{recurso}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div 
                  className="p-4 rounded-xl text-center text-sm"
                  style={{ backgroundColor: "#FFF8E7" }}
                >
                  <p style={{ color: "#2E2622", opacity: 0.8 }}>
                    💡 <strong>Como funciona:</strong> Quando um parceiro do casal tem Premium ativo, 
                    o outro automaticamente herda todos os benefícios! É o Premium compartilhado do Casei.
                  </p>
                </div>

                <Button
                  onClick={() => navigate(createPageUrl("Dashboard"))}
                  className="w-full h-14 rounded-full text-lg font-semibold shadow-lg"
                  style={{ backgroundColor: "#E66959" }}
                >
                  <Crown className="w-6 h-6 mr-2" />
                  Ir para o App
                </Button>

                <p className="text-center text-sm" style={{ color: "#2E2622", opacity: 0.6 }}>
                  Aproveite sua jornada no Casei! ❤️
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen py-8 px-4"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => {
            // Limpar flag ao sair
            localStorage.setItem('casei_is_subscribing', 'false');
            navigate(createPageUrl("Dashboard"));
          }}
          className="mb-6"
          style={{ color: "#2E2622" }}
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Voltar ao Dashboard
        </Button>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-8"
        >
          <div 
            className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
            style={{ backgroundColor: "#E66959" }}
          >
            <Crown className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-3" style={{ color: "#2E2622" }}>
            Escolha seu Plano Premium
          </h1>
          <p className="text-lg" style={{ color: "#2E2622", opacity: 0.7 }}>
            Fortaleça seu casamento com recursos exclusivos
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Alert className="mb-8 border-none" style={{ backgroundColor: "#E66959" + "15" }}>
            <Info className="h-5 w-5" style={{ color: "#E66959" }} />
            <AlertDescription className="ml-2" style={{ color: "#2E2622" }}>
              <strong>A assinatura é única por casal.</strong> Se um pagar, os dois têm acesso total 
              a todos os recursos Premium do aplicativo.
            </AlertDescription>
          </Alert>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {planos.map((plano, index) => (
            <motion.div
              key={plano.id}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 + index * 0.1 }}
            >
              <Card 
                className="cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105 border-none overflow-hidden"
                style={{ backgroundColor: "#FFF" }}
              >
                <CardHeader className="text-center pb-4">
                  {plano.popular && (
                    <Badge 
                      className="mx-auto mb-3 rounded-full px-4 py-1"
                      style={{ backgroundColor: "#E66959" }}
                    >
                      <Sparkles className="w-3 h-3 mr-1" />
                      Mais Popular
                    </Badge>
                  )}
                  <CardTitle className="text-xl mb-2" style={{ color: "#2E2622" }}>
                    {plano.nome}
                  </CardTitle>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold" style={{ color: "#E66959" }}>
                      {plano.preco}
                    </span>
                    <span className="text-sm" style={{ color: "#2E2622", opacity: 0.6 }}>
                      {plano.periodo}
                    </span>
                  </div>
                  {plano.economia && (
                    <p className="text-sm font-medium mt-2" style={{ color: "#E66959" }}>
                      {plano.economia}
                    </p>
                  )}
                  <p className="text-sm mt-2" style={{ color: "#2E2622", opacity: 0.6 }}>
                    {plano.descricao}
                  </p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    onClick={() => handleAssinar(plano.id)}
                    className="w-full rounded-full h-12 text-base font-semibold"
                    style={{ backgroundColor: "#E66959" }}
                  >
                    <CreditCard className="w-5 h-5 mr-2" />
                    Assinar {plano.nome}
                  </Button>
                  
                  {isAndroid && (
                    <p className="text-xs text-center" style={{ color: "#2E2622", opacity: 0.6 }}>
                      O pagamento é processado com segurança em nosso site parceiro (Stripe).
                    </p>
                  )}
                  
                  {!isAndroid && (
                    <p className="text-xs text-center" style={{ color: "#2E2622", opacity: 0.5 }}>
                      Pagamento seguro via Stripe
                    </p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="mb-8 border-none shadow-lg">
            <CardHeader>
              <CardTitle style={{ color: "#2E2622" }}>
                O que está incluído
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {recursos.map((recurso, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <div 
                      className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ backgroundColor: "#E66959" + "20" }}
                    >
                      <Check className="w-3 h-3" style={{ color: "#E66959" }} />
                    </div>
                    <span style={{ color: "#2E2622" }}>{recurso}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div 
            className="p-4 rounded-xl text-center mb-6"
            style={{ backgroundColor: "#FFF8E7" }}
          >
            <p className="text-sm" style={{ color: "#2E2622", opacity: 0.7 }}>
              💳 <strong>Fluxo simplificado:</strong> Após o pagamento no Stripe, você será 
              redirecionado automaticamente e seu Premium será ativado.
              <br />
              🔒 Seus dados estão protegidos
            </p>
          </div>

          <div className="text-center">
            <Button
              variant="outline"
              onClick={() => {
                // Limpar flag ao sair
                localStorage.setItem('casei_is_subscribing', 'false');
                navigate(createPageUrl("Dashboard"));
              }}
              className="rounded-full"
            >
              Voltar ao Dashboard
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}