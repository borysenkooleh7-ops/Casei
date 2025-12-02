import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Sparkles, Crown, Heart } from "lucide-react";
import { motion } from "framer-motion";

export default function BoasVindasPremium() {
  const navigate = useNavigate();

  useEffect(() => {
    const marcarComoVisto = async () => {
      try {
        const user = await base44.auth.me();
        
        // Marcar que o usuário já viu a tela de boas-vindas
        if (!user.hasSeenWelcome) {
          await base44.auth.updateMe({
            hasSeenWelcome: true
          });
        }
      } catch (error) {
        console.error("Erro ao marcar boas-vindas como visto:", error);
      }
    };

    marcarComoVisto();
  }, []);

  const handleContinuar = () => {
    navigate(createPageUrl("AssinaturaPlano"));
  };

  return (
    <div 
      className="min-h-screen flex flex-col items-center justify-center px-6 py-12"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="text-center max-w-2xl"
      >
        {/* Logo */}
        <img
          src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f94bcf95ef37c2f725785c/bea80ac70_Casei-5.png"
          alt="Casei"
          style={{ width: "200px", height: "auto" }}
          className="mx-auto mb-8 select-none"
        />

        {/* Ícones decorativos */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-center gap-3 mb-6"
        >
          <div 
            className="w-12 h-12 rounded-full flex items-center justify-center"
            style={{ backgroundColor: "#E66959" + "20" }}
          >
            <Heart className="w-6 h-6" style={{ color: "#E66959" }} />
          </div>
          <div 
            className="w-12 h-12 rounded-full flex items-center justify-center"
            style={{ backgroundColor: "#E66959" }}
          >
            <Crown className="w-6 h-6 text-white" />
          </div>
          <div 
            className="w-12 h-12 rounded-full flex items-center justify-center"
            style={{ backgroundColor: "#E66959" + "20" }}
          >
            <Sparkles className="w-6 h-6" style={{ color: "#E66959" }} />
          </div>
        </motion.div>

        {/* Título */}
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-4xl md:text-5xl font-bold mb-4"
          style={{ color: "#2E2622" }}
        >
          🎉 Bem-vindo ao Casei!
        </motion.h1>

        {/* Descrição */}
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-xl md:text-2xl mb-8 leading-relaxed"
          style={{ color: "#2E2622", opacity: 0.8 }}
        >
          O app cristão para fortalecer o relacionamento do casal.
        </motion.p>

        {/* Box de benefícios */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="p-8 rounded-2xl mb-8"
          style={{ backgroundColor: "#E66959" + "10" }}
        >
          <p className="text-lg font-semibold mb-4" style={{ color: "#2E2622" }}>
            Com o Premium você terá acesso completo a:
          </p>
          <ul className="space-y-3 text-left max-w-md mx-auto">
            {[
              "📖 Devocionais diários personalizados",
              "💕 Acompanhamento de emoções do casal",
              "🎯 Desafios semanais para fortalecer o relacionamento",
              "📅 Agenda compartilhada ilimitada",
              "📚 Bíblia completa e artigos cristãos",
              "⭐ Sistema de pontuação e conquistas"
            ].map((item, index) => (
              <motion.li
                key={index}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                className="text-base"
                style={{ color: "#2E2622", opacity: 0.9 }}
              >
                {item}
              </motion.li>
            ))}
          </ul>
        </motion.div>

        {/* Call to Action */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          <Button
            onClick={handleContinuar}
            className="h-14 px-8 text-lg font-semibold rounded-full shadow-xl"
            style={{ backgroundColor: "#E66959" }}
          >
            <Crown className="w-6 h-6 mr-2" />
            Escolher meu plano Premium
          </Button>

          <p className="text-sm mt-4" style={{ color: "#2E2622", opacity: 0.6 }}>
            A partir de R$ 19,90/mês
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}