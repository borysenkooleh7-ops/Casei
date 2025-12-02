import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Trophy, Calendar, Target, Smile, BookOpen, Hand, Star, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { getTotalPoints } from "../components/utils/lovePoints";

const actionIcons = {
  devotional: { icon: BookOpen, label: "Devocional", color: "#9370DB" },
  challenge: { icon: Target, label: "Desafio", color: "#E66959" },
  emotion: { icon: Smile, label: "Emoção", color: "#FFB6C1" },
  prayer: { icon: Hand, label: "Oração", color: "#4169E1" },
  moment: { icon: Heart, label: "Momento", color: "#FF69B4" },
  calendar: { icon: Calendar, label: "Agenda", color: "#32CD32" },
  bible: { icon: BookOpen, label: "Bíblia", color: "#8B4513" }
};

export default function PontuacaoAmor() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [couple, setCouple] = useState(null);
  const [totalPoints, setTotalPoints] = useState(0);
  const [currentLevel, setCurrentLevel] = useState({ name: "Semente do Amor 🌱", emoji: "🌱" });

  useEffect(() => {
    const loadData = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);

        if (userData.coupleId) {
          const couples = await base44.entities.Couple.list();
          const meuCasal = couples.find(c => c.id === userData.coupleId);
          setCouple(meuCasal);

          if (meuCasal && meuCasal.uids.length > 1) {
            const partnerId = meuCasal.uids.find(uid => uid !== userData.id);
            if (partnerId) {
              const points = await getTotalPoints(userData.id, partnerId);
              setTotalPoints(points);

              // Determinar nível atual
              if (points >= 600) {
                setCurrentLevel({ name: "Casal de Fé ✝️", emoji: "✝️" });
              } else if (points >= 300) {
                setCurrentLevel({ name: "Aliança Fortalecida 💍", emoji: "💍" });
              } else if (points >= 100) {
                setCurrentLevel({ name: "Aliança Fortalecida 💍", emoji: "💍" });
              } else {
                setCurrentLevel({ name: "Semente do Amor 🌱", emoji: "🌱" });
              }
            }
          }
        }
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      }
    };

    loadData();
  }, []);

  const { data: recentActions, isLoading } = useQuery({
    queryKey: ['love_points', user?.id],
    queryFn: async () => {
      if (!user || !couple || couple.uids.length < 2) return [];
      
      const partnerId = couple.uids.find(uid => uid !== user.id);
      const points = await base44.entities.LovePoints.filter({
        userId: [user.id, partnerId],
        partnerId: [user.id, partnerId]
      }, '-date');
      
      return points.slice(0, 20); // Últimas 20 ações
    },
    enabled: !!user && !!couple,
    initialData: []
  });

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#F7EADF" }}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: "#E66959" }} />
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen py-6 px-4"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <div className="max-w-3xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate(createPageUrl("Dashboard"))}
          className="mb-4"
          style={{ color: "#2E2622" }}
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Voltar ao Menu
        </Button>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <div 
              className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: "#E4C188" }}
            >
              <Heart className="w-7 h-7 text-white fill-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold" style={{ color: "#3F3F3F" }}>
                Pontuação do Amor
              </h1>
              <p style={{ color: "#3F3F3F", opacity: 0.7 }}>
                Acompanhe o progresso do casal
              </p>
            </div>
          </div>

          {/* Card Principal de Pontuação */}
          <Card 
            className="border-none shadow-xl mb-6"
            style={{ background: "linear-gradient(135deg, #E4C188 0%, #D4A574 100%)" }}
          >
            <CardContent className="py-8 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.5 }}
                className="mb-4"
              >
                <div className="text-6xl mb-3">{currentLevel.emoji}</div>
                <h2 className="text-2xl font-bold text-white mb-1">
                  {currentLevel.name}
                </h2>
              </motion.div>

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <p className="text-white text-lg mb-3">
                  Vocês têm
                </p>
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Star className="w-8 h-8 text-white fill-white" />
                  <span className="text-5xl font-bold text-white">
                    {totalPoints.toLocaleString()}
                  </span>
                  <Star className="w-8 h-8 text-white fill-white" />
                </div>
                <p className="text-white text-lg font-medium">
                  pontos acumulados
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-6"
              >
                <Button
                  onClick={() => navigate(createPageUrl("Conquistas"))}
                  variant="secondary"
                  className="rounded-full px-8 h-12 text-base font-semibold"
                  style={{ backgroundColor: "white", color: "#E4C188" }}
                >
                  <Trophy className="w-5 h-5 mr-2" />
                  Ver Conquistas
                </Button>
              </motion.div>
            </CardContent>
          </Card>

          {/* Histórico de Ações */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: "#3F3F3F" }}>
                <Calendar className="w-5 h-5" style={{ color: "#E4C188" }} />
                Histórico de Ações
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 mx-auto" style={{ borderColor: "#E4C188" }} />
                </div>
              ) : recentActions.length > 0 ? (
                <div className="space-y-3">
                  {recentActions.map((action, index) => {
                    const actionInfo = actionIcons[action.action] || actionIcons.moment;
                    const Icon = actionInfo.icon;

                    return (
                      <motion.div
                        key={action.id}
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-center justify-between p-4 rounded-xl"
                        style={{ backgroundColor: "#3F3F3F" + "05" }}
                      >
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: actionInfo.color + "20" }}
                          >
                            <Icon className="w-5 h-5" style={{ color: actionInfo.color }} />
                          </div>
                          <div>
                            <p className="font-medium" style={{ color: "#3F3F3F" }}>
                              {actionInfo.label}
                            </p>
                            <p className="text-xs" style={{ color: "#3F3F3F", opacity: 0.6 }}>
                              {format(new Date(action.date), "dd 'de' MMMM", { locale: ptBR })}
                            </p>
                          </div>
                        </div>
                        <Badge 
                          className="font-bold"
                          style={{ 
                            backgroundColor: "#E4C188" + "20",
                            color: "#E4C188",
                            border: "none"
                          }}
                        >
                          +{action.points} pts
                        </Badge>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Heart className="w-16 h-16 mx-auto mb-4" style={{ color: "#E4C188", opacity: 0.5 }} />
                  <p style={{ color: "#3F3F3F", opacity: 0.6 }}>
                    Ainda não há ações registradas
                  </p>
                  <p className="text-sm mt-2" style={{ color: "#3F3F3F", opacity: 0.5 }}>
                    Complete devocionais e desafios para ganhar pontos!
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Dicas para Ganhar Pontos */}
          <Card className="border-none shadow-lg mt-6" style={{ backgroundColor: "#FFF8E7" }}>
            <CardContent className="py-6">
              <h3 className="font-semibold mb-3 flex items-center gap-2" style={{ color: "#3F3F3F" }}>
                <Star className="w-5 h-5" style={{ color: "#E4C188" }} />
                Como ganhar pontos
              </h3>
              <ul className="space-y-2 text-sm" style={{ color: "#3F3F3F", opacity: 0.8 }}>
                <li className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" style={{ color: "#9370DB" }} />
                  <span><strong>+5 pontos</strong> - Ler devocional diário</span>
                </li>
                <li className="flex items-center gap-2">
                  <Target className="w-4 h-4" style={{ color: "#E66959" }} />
                  <span><strong>+10 pontos</strong> - Completar desafio</span>
                </li>
                <li className="flex items-center gap-2">
                  <Smile className="w-4 h-4" style={{ color: "#FFB6C1" }} />
                  <span><strong>+3 pontos</strong> - Registrar emoção positiva</span>
                </li>
                <li className="flex items-center gap-2">
                  <Hand className="w-4 h-4" style={{ color: "#4169E1" }} />
                  <span><strong>+8 pontos</strong> - Fazer uma oração conjunta</span>
                </li>
                <li className="flex items-center gap-2">
                  <Heart className="w-4 h-4" style={{ color: "#FF69B4" }} />
                  <span><strong>+8 pontos</strong> - Compartilhar momento especial</span>
                </li>
                <li className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" style={{ color: "#32CD32" }} />
                  <span><strong>+2 pontos</strong> - Adicionar evento na agenda</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}