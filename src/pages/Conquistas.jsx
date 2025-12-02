import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Trophy, Lock, Star, Heart, Flame, Award } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { getTotalPoints, getUnlockedBadges, getNextBadge } from "../components/utils/lovePoints";

export default function Conquistas() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [couple, setCouple] = useState(null);
  const [totalPoints, setTotalPoints] = useState(0);
  const [unlockedBadges, setUnlockedBadges] = useState([]);
  const [nextBadge, setNextBadge] = useState(null);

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
              
              const unlocked = await getUnlockedBadges(points);
              setUnlockedBadges(unlocked);
              
              const next = await getNextBadge(points);
              setNextBadge(next);
            }
          }
        }
      } catch (error) {
        console.error("Erro ao carregar conquistas:", error);
      }
    };

    loadData();
  }, []);

  const { data: allBadges } = useQuery({
    queryKey: ['all_badges'],
    queryFn: () => base44.entities.LoveBadges.list('minPoints'),
    initialData: []
  });

  const lockedBadges = allBadges.filter(badge => badge.minPoints > totalPoints);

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
          Voltar
        </Button>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <div 
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: "#E4C188" }}
            >
              <Trophy className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold" style={{ color: "#2E2622" }}>
                Conquistas do Casal
              </h1>
              <p style={{ color: "#2E2622", opacity: 0.7 }}>
                Continue fortalecendo seu amor
              </p>
            </div>
          </div>

          {/* Card de Pontuação Total */}
          <Card className="border-none shadow-xl mb-6" style={{ background: "linear-gradient(135deg, #E4C188 0%, #D4A574 100%)" }}>
            <CardContent className="py-8 text-center">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Heart className="w-8 h-8 text-white fill-white" />
                <Star className="w-6 h-6 text-white fill-white" />
                <Flame className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-5xl font-bold text-white mb-2">
                {totalPoints.toLocaleString()}
              </h2>
              <p className="text-white text-lg font-medium">
                Pontos de Amor Acumulados
              </p>
            </CardContent>
          </Card>

          {/* Próximo Badge */}
          {nextBadge && (
            <Card className="border-none shadow-lg mb-6" style={{ backgroundColor: "#FFF8E7" }}>
              <CardContent className="py-6">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-16 h-16 rounded-full flex items-center justify-center text-3xl flex-shrink-0"
                    style={{ backgroundColor: "#E4C188" + "30" }}
                  >
                    {nextBadge.icon || "🏆"}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium mb-1" style={{ color: "#E4C188" }}>
                      Próxima Conquista
                    </p>
                    <h3 className="font-bold text-lg mb-1" style={{ color: "#2E2622" }}>
                      {nextBadge.badgeName}
                    </h3>
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                      <div 
                        className="h-2 rounded-full transition-all duration-500"
                        style={{ 
                          width: `${Math.min((totalPoints / nextBadge.minPoints) * 100, 100)}%`,
                          backgroundColor: "#E4C188"
                        }}
                      />
                    </div>
                    <p className="text-sm" style={{ color: "#2E2622", opacity: 0.7 }}>
                      {nextBadge.minPoints - totalPoints} pontos restantes
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Badges Desbloqueados */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2" style={{ color: "#2E2622" }}>
              <Award className="w-6 h-6" style={{ color: "#E4C188" }} />
              Conquistas Desbloqueadas ({unlockedBadges.length})
            </h2>
            
            {unlockedBadges.length > 0 ? (
              <div className="grid gap-4">
                {unlockedBadges.map((badge, index) => (
                  <motion.div
                    key={badge.id}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="border-none shadow-lg">
                      <CardContent className="py-6">
                        <div className="flex items-center gap-4">
                          <div 
                            className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0"
                            style={{ background: "linear-gradient(135deg, #E4C188 0%, #D4A574 100%)" }}
                          >
                            {badge.icon || "🏆"}
                          </div>
                          <div className="flex-1">
                            <Badge className="mb-2" style={{ backgroundColor: "#32CD32" + "20", color: "#32CD32", border: "none" }}>
                              <Star className="w-3 h-3 mr-1 fill-current" />
                              Desbloqueado
                            </Badge>
                            <h3 className="font-bold text-xl mb-2" style={{ color: "#2E2622" }}>
                              {badge.badgeName}
                            </h3>
                            <p className="text-sm mb-2" style={{ color: "#2E2622", opacity: 0.7 }}>
                              {badge.message}
                            </p>
                            <p className="text-xs font-medium" style={{ color: "#E4C188" }}>
                              {badge.minPoints} pontos necessários
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <Card className="text-center py-12">
                <CardContent>
                  <Trophy className="w-16 h-16 mx-auto mb-4" style={{ color: "#E4C188", opacity: 0.5 }} />
                  <p style={{ color: "#2E2622", opacity: 0.6 }}>
                    Continue acumulando pontos para desbloquear conquistas!
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Badges Bloqueados */}
          {lockedBadges.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2" style={{ color: "#2E2622" }}>
                <Lock className="w-6 h-6" style={{ color: "#2E2622", opacity: 0.5 }} />
                Conquistas Bloqueadas ({lockedBadges.length})
              </h2>
              
              <div className="grid gap-4">
                {lockedBadges.map((badge, index) => (
                  <motion.div
                    key={badge.id}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="border-none shadow-lg" style={{ opacity: 0.7 }}>
                      <CardContent className="py-6">
                        <div className="flex items-center gap-4">
                          <div 
                            className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0 relative"
                            style={{ backgroundColor: "#2E2622" + "10" }}
                          >
                            <Lock className="w-8 h-8 absolute" style={{ color: "#2E2622", opacity: 0.3 }} />
                            <span style={{ filter: "grayscale(100%)", opacity: 0.4 }}>
                              {badge.icon || "🏆"}
                            </span>
                          </div>
                          <div className="flex-1">
                            <Badge variant="outline" className="mb-2">
                              Bloqueado
                            </Badge>
                            <h3 className="font-bold text-xl mb-2" style={{ color: "#2E2622", opacity: 0.6 }}>
                              {badge.badgeName}
                            </h3>
                            <p className="text-sm mb-2" style={{ color: "#2E2622", opacity: 0.5 }}>
                              ???
                            </p>
                            <p className="text-xs font-medium" style={{ color: "#E4C188" }}>
                              {badge.minPoints} pontos necessários
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}