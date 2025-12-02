import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Crown, Users, HelpCircle } from "lucide-react";
import { motion } from "framer-motion";
import { isInstalledApp } from "../components/utils/appDetector";

export default function TelaBoasVindas() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isApp, setIsApp] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Detectar ambiente
    setIsApp(isInstalledApp());

    const loadUser = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        setIsAuthenticated(isAuth);

        if (!isAuth) {
          // Não autenticado - permanecer na tela (para contexto público)
          return;
        }

        const me = await base44.auth.me();
        console.log('[TelaBoasVindas] 🔍 Usuário carregado:', {
          id: me.id?.slice(0, 8),
          email: me.email,
          isPremium: me.isPremium,
          subscription: me.subscription,
          hasSeenWelcome: me.hasSeenWelcome,
          coupleId: me.coupleId?.slice(0, 8) || 'null'
        });
        
        setUser(me);
      } catch (error) {
        console.error('[TelaBoasVindas] Erro ao carregar usuário:', error);
      }
    };
    loadUser();
  }, [navigate]);

  // Limpar flag isSubscribing ao entrar na tela de boas-vindas
  useEffect(() => {
    localStorage.setItem('casei_is_subscribing', 'false');
  }, []);

  // Verificar se Stripe está pronto (não bloqueante)
  useEffect(() => {
    (async () => {
      try {
        const resp = await base44.functions.invoke('preflightStripe', { dryRun: true });
        const ready = resp?.data?.ready === true && resp?.data?.mode === 'stripe';
        localStorage.setItem('casei_stripe_ready', ready ? 'true' : 'false');
        console.log('[TelaBoasVindas] Stripe preflight:', { ready, data: resp?.data });
      } catch (err) {
        console.log('[TelaBoasVindas] Stripe preflight falhou, usando fallback:', err);
        localStorage.setItem('casei_stripe_ready', 'false');
      }
    })();
  }, []);

  const handleTenhoCodigo = () => {
    localStorage.setItem('casei_is_subscribing', 'false');
    navigate(createPageUrl("ParearCodigo"));
  };

  const handleAssinarPremium = () => {
    localStorage.setItem('casei_is_subscribing', 'true');
    navigate(createPageUrl("AssinaturaPlano"));
  };

  const handleContinuarSemPremium = () => {
    localStorage.setItem('casei_is_subscribing', 'false');
    navigate(createPageUrl("Dashboard"));
  };

  // CORREÇÃO: Validar Premium de forma mais rigorosa
  const temPremium = user && (
    user?.subscription?.status === 'active' ||
    user?.isPremium === true
  );

  console.log('[TelaBoasVindas] 🎯 Verificação Premium:', {
    temPremium,
    isPremium: user?.isPremium,
    subscriptionStatus: user?.subscription?.status,
    shouldRedirect: !!temPremium
  });

  // Se já tem Premium VALIDADO, ir direto para Dashboard
  if (temPremium) {
    console.log('[TelaBoasVindas] ✅ Premium ativo - redirecionando para Dashboard');
    navigate(createPageUrl("Dashboard"), { replace: true });
    return null;
  }

  return (
    <div 
      className="min-h-screen flex flex-col items-center justify-center px-6 py-12"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-lg"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <img
            src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f94bcf95ef37c2f725785c/bea80ac70_Casei-5.png"
            alt="Casei"
            style={{ width: "180px", height: "auto" }}
            className="mx-auto mb-6 select-none"
          />
          
          <h1 className="text-3xl md:text-4xl font-bold mb-3" style={{ color: "#2E2622" }}>
            {user ? `Bem-vindo ao Casei! 💛` : `Bem-vindo! 💛`}
          </h1>
          <p className="text-lg" style={{ color: "#2E2622", opacity: 0.8 }}>
            {user ? "Escolha como deseja começar sua jornada" : "Entre para começar sua jornada"}
          </p>
        </div>

        {/* Link de contingência - APENAS se não autenticado E em app instalado */}
        {!isAuthenticated && isApp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-center mb-6"
          >
            <Button
              variant="ghost"
              onClick={() => navigate(createPageUrl("LoginAlternativo"))}
              className="text-sm gap-2"
              style={{ color: "#2E2622", opacity: 0.7 }}
            >
              <HelpCircle className="w-4 h-4" />
              Problemas para entrar? Tente o Login Alternativo
            </Button>
          </motion.div>
        )}

        {user ? (
          <>
            {/* Opção 1: Tenho Código */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-4"
            >
              <Card 
                className="border-none shadow-xl transition-all duration-300 hover:shadow-2xl hover:scale-105"
                style={{ backgroundColor: "#FFF" }}
              >
                <CardContent className="py-8 px-6">
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: "#E66959" + "20" }}
                    >
                      <Users className="w-8 h-8" style={{ color: "#E66959" }} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold mb-1" style={{ color: "#2E2622" }}>
                        Tenho código de pareamento
                      </h3>
                      <p className="text-sm" style={{ color: "#2E2622", opacity: 0.7 }}>
                        Meu parceiro(a) já tem Premium
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={handleTenhoCodigo}
                    className="w-full mt-4 rounded-full"
                    style={{ backgroundColor: "#E66959" }}
                  >
                    Inserir Código
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Opção 2: Assinar Premium */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mb-4"
            >
              <Card 
                className="border-none shadow-xl transition-all duration-300 hover:shadow-2xl hover:scale-105"
                style={{ 
                  background: "linear-gradient(135deg, #E66959 0%, #E4C188 100%)"
                }}
              >
                <CardContent className="py-8 px-6">
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: "rgba(255, 255, 255, 0.3)" }}
                    >
                      <Crown className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold mb-1 text-white">
                        Assinar Premium
                      </h3>
                      <p className="text-sm text-white opacity-90">
                        Acesso completo para você e seu parceiro(a)
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={handleAssinarPremium}
                    className="w-full mt-4 rounded-full bg-white hover:bg-white/90"
                    style={{ color: "#E66959" }}
                  >
                    Ver Planos
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Opção 3: Continuar sem Premium */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-center mt-6"
            >
              <Button
                variant="ghost"
                onClick={handleContinuarSemPremium}
                className="text-sm"
                style={{ color: "#2E2622", opacity: 0.7 }}
              >
                Continuar sem Premium (acesso limitado)
              </Button>
            </motion.div>

            {/* Benefícios */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-center mt-8"
            >
              <p className="text-sm mb-3" style={{ color: "#2E2622", opacity: 0.6 }}>
                ✨ O que você encontrará no Casei:
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs" style={{ backgroundColor: "#E66959" + "15", color: "#2E2622" }}>
                  📖 Devocionais
                </span>
                <span className="px-3 py-1 rounded-full text-xs" style={{ backgroundColor: "#E66959" + "15", color: "#2E2622" }}>
                  🎯 Desafios
                </span>
                <span className="px-3 py-1 rounded-full text-xs" style={{ backgroundColor: "#E66959" + "15", color: "#2E2622" }}>
                  📅 Agenda
                </span>
                <span className="px-3 py-1 rounded-full text-xs" style={{ backgroundColor: "#E66959" + "15", color: "#2E2622" }}>
                  💕 Emoções
                </span>
              </div>
            </motion.div>
          </>
        ) : (
          // Usuário não autenticado - mostrar CTA para login
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="border-none shadow-xl">
              <CardContent className="py-8 px-6 text-center">
                <Heart className="w-16 h-16 mx-auto mb-4" style={{ color: "#E66959" }} />
                <h3 className="text-xl font-bold mb-3" style={{ color: "#2E2622" }}>
                  Fortaleça seu relacionamento em Cristo
                </h3>
                <p className="text-sm mb-6" style={{ color: "#2E2622", opacity: 0.7 }}>
                  Acesse devocionais, desafios, agenda compartilhada e muito mais!
                </p>
                <Button
                  onClick={() => {
                    localStorage.setItem('casei_pending_redirect', createPageUrl("TelaBoasVindas"));
                    base44.auth.redirectToLogin();
                  }}
                  className="w-full h-12 rounded-full font-semibold"
                  style={{ backgroundColor: "#E66959" }}
                >
                  Entrar ou Criar Conta
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}