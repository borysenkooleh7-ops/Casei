import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function SolicitarNotificacoes() {
  const [mostrar, setMostrar] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const verificarNotificacoes = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
        
        // Verificar se já ativou push notifications
        const pushEnabled = userData.prefs?.notifications?.pushEnabled;
        if (pushEnabled) {
          return; // Não mostrar se já ativou
        }
        
        // Verificar a última data que o prompt foi mostrado
        const lastPromptDate = userData.prefs?.lastNotificationPromptDate;
        
        if (lastPromptDate) {
          const lastDate = new Date(lastPromptDate);
          const hoje = new Date();
          const diferencaDias = Math.floor((hoje - lastDate) / (1000 * 60 * 60 * 24));
          
          // Se não passaram 7 dias, não mostrar
          if (diferencaDias < 7) {
            return;
          }
        }
        
        // Verificar se notificações estão ativas
        const notificationsEnabled = userData.prefs?.notifications?.enabled !== false;
        
        if (notificationsEnabled) {
          setTimeout(() => setMostrar(true), 2000);
        }
      } catch (error) {
        console.error("Erro ao verificar notificações:", error);
      }
    };

    verificarNotificacoes();
  }, []);

  const salvarDataAtual = async () => {
    if (!user) return;
    
    try {
      await base44.auth.updateMe({
        prefs: {
          ...user.prefs,
          lastNotificationPromptDate: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error("Erro ao salvar data do prompt:", error);
    }
  };

  const handleAtivar = async () => {
    try {
      if ('Notification' in window) {
        const permission = await Notification.requestPermission();
        
        if (permission === 'granted') {
          await base44.auth.updateMe({
            prefs: {
              ...user.prefs,
              notifications: {
                ...user.prefs?.notifications,
                pushEnabled: true
              },
              lastNotificationPromptDate: new Date().toISOString()
            }
          });
        } else {
          // Mesmo se negou, salvar a data para não perguntar pelos próximos 7 dias
          await salvarDataAtual();
        }
      }
      setMostrar(false);
    } catch (error) {
      console.error("Erro ao ativar notificações:", error);
      setMostrar(false);
    }
  };

  const handleFechar = async () => {
    await salvarDataAtual();
    setMostrar(false);
  };

  return (
    <AnimatePresence>
      {mostrar && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          className="fixed top-4 left-4 right-4 z-50 max-w-md mx-auto"
        >
          <Card className="border-none shadow-2xl" style={{ backgroundColor: "#E66959" }}>
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }}
                >
                  <Bell className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-white mb-1">
                    Ative as Notificações
                  </h3>
                  <p className="text-sm text-white opacity-90 mb-3">
                    Receba lembretes diários de devocionais, desafios e muito mais!
                  </p>
                  <div className="flex gap-2">
                    <Button
                      onClick={handleAtivar}
                      size="sm"
                      className="bg-white text-gray-900 hover:bg-gray-100 rounded-full"
                    >
                      Ativar Agora
                    </Button>
                    <Button
                      onClick={handleFechar}
                      size="sm"
                      variant="ghost"
                      className="text-white hover:bg-white/20 rounded-full"
                    >
                      Mais tarde
                    </Button>
                  </div>
                </div>
                <button
                  onClick={handleFechar}
                  className="text-white hover:bg-white/20 rounded-full p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}