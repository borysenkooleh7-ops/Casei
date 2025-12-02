import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Heart, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function VerificandoAssinatura() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mensagem, setMensagem] = useState("Verificando seu perfil...");

  useEffect(() => {
    const verificarUsuario = async () => {
      try {
        // Verificar se tem pendingRedirect
        const pendingRedirect = localStorage.getItem('casei_pending_redirect');
        if (pendingRedirect) {
          localStorage.removeItem('casei_pending_redirect');
          navigate(pendingRedirect);
          return;
        }

        const me = await base44.auth.me();
        if (!me?.id) {
          navigate(createPageUrl("HomePage"));
          return;
        }
        
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const temPremium = (
          me?.isPremium === true ||
          me?.subscription?.status === 'active'
        );
        const estaPareado = !!me.coupleId;
        const isAdmin = me.role === "admin";
        
        // CORREÇÃO: Se hasSeenWelcome não existe (undefined) OU é false, é novo usuário
        const isNovoUsuario = !me.hasSeenWelcome || me.hasSeenWelcome === false;

        console.log('[VerificandoAssinatura] Status:', {
          temPremium,
          estaPareado,
          isNovoUsuario,
          isAdmin,
          hasSeenWelcome: me.hasSeenWelcome
        });

        // REGRA 1: Admin sempre vai para Dashboard
        if (isAdmin) {
          setMensagem("Entrando no app...");
          await new Promise(resolve => setTimeout(resolve, 500));
          navigate(createPageUrl("Dashboard"), { replace: true });
          return;
        }

        // REGRA 2: Usuário já viu boas-vindas → Dashboard
        if (me.hasSeenWelcome === true) {
          setMensagem("Entrando no app...");
          await new Promise(resolve => setTimeout(resolve, 500));
          navigate(createPageUrl("Dashboard"), { replace: true });
          return;
        }

        // REGRA 3: Novo usuário (hasSeenWelcome é undefined ou false) → Boas-vindas
        setMensagem("Preparando sua experiência...");
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Marcar como visto as boas-vindas
        await base44.auth.updateMe({ hasSeenWelcome: true });
        
        navigate(createPageUrl("TelaBoasVindas"), { replace: true });

      } catch (error) {
        console.error("[VerificandoAssinatura] Erro:", error);
        navigate(createPageUrl("HomePage"));
      }
    };

    verificarUsuario();
  }, [navigate, location]);

  return (
    <div 
      className="min-h-screen flex flex-col items-center justify-center px-6"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center"
      >
        <div 
          className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
          style={{ backgroundColor: "#E66959" }}
        >
          <Loader2 className="w-10 h-10 text-white animate-spin" />
        </div>
        
        <h2 
          className="text-2xl font-bold mb-3"
          style={{ color: "#2E2622" }}
        >
          {mensagem}
        </h2>
        
        <p 
          className="text-base"
          style={{ color: "#2E2622", opacity: 0.7 }}
        >
          Aguarde um momento...
        </p>
      </motion.div>
    </div>
  );
}