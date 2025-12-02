import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Target, ArrowLeft, CheckCircle2, Play, Flame } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { format, isWithinInterval, parseISO } from "date-fns";
import { registerLovePoints } from "../components/utils/lovePoints";
import BadgeUnlockedNotification from "../components/BadgeUnlockedNotification";

const categoriasCores = {
  comunicacao: { cor: "#4169E1", label: "Comunicação" },
  intimidade: { cor: "#FF69B4", label: "Intimidade" },
  espiritualidade: { cor: "#9370DB", label: "Espiritualidade" },
  diversao: { cor: "#FFD700", label: "Diversão" },
  servico: { cor: "#32CD32", label: "Serviço" }
};

export default function Desafio() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [couple, setCouple] = useState(null);
  const [badgeDesbloqueado, setBadgeDesbloqueado] = useState(null);

  useEffect(() => {
    const loadUserAndCouple = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);

        let currentCoupleData = null;

        // Carregar couple
        if (userData.coupleId) {
          const couples = await base44.entities.Couple.list();
          currentCoupleData = couples.find(c => c.id === userData.coupleId);
          setCouple(currentCoupleData);
        }

        // Verificar Premium
        const podeUsarPremium = (
          userData?.subscription?.status === 'active' ||
          userData?.isPremium === true ||
          currentCoupleData?.premium === true ||
          currentCoupleData?.premiumActive === true
        );

        if (!podeUsarPremium) {
          navigate(createPageUrl("AssinaturaPlano"));
          return;
        }
      } catch (error) {
        console.error("Failed to load user or couple data:", error);
        navigate(createPageUrl("HomePage"));
      }
    };
    loadUserAndCouple();
  }, [navigate]);

  const { data: desafios = [], isLoading } = useQuery({
    queryKey: ['desafios'],
    queryFn: () => base44.entities.Challenge.filter({ visible: true }),
    enabled: !!user,
    staleTime: 10 * 60 * 1000 // 10 minutos
  });

  const { data: concluidos = [] } = useQuery({
    queryKey: ['challenge_done', user?.id],
    queryFn: () => base44.entities.ChallengeDone.filter({ userId: user.id }),
    enabled: !!user,
    staleTime: 2 * 60 * 1000 // 2 minutos
  });

  const concluirDesafioMutation = useMutation({
    mutationFn: async (data) => {
      const done = await base44.entities.ChallengeDone.create(data);
      
      // Registrar pontos (+10 por desafio concluído)
      if (user && couple && couple.uids.length > 1) {
        const partnerId = couple.uids.find(uid => uid !== user.id);
        if (partnerId) {
          const result = await registerLovePoints(user.id, partnerId, 'challenge');
          
          // Se desbloqueou badge, mostrar notificação
          if (result.unlockedBadges && result.unlockedBadges.length > 0) {
            setBadgeDesbloqueado(result.unlockedBadges[0]);
          }
        }
      }
      
      return done;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenge_done'] });
    }
  });

  const hoje = new Date();
  const desafiosVigentes = desafios.filter(desafio => {
    if (!desafio.activeFrom || !desafio.activeTo) return true;
    
    try {
      const inicio = parseISO(desafio.activeFrom);
      const fim = parseISO(desafio.activeTo);
      return isWithinInterval(hoje, { start: inicio, end: fim });
    } catch {
      return true;
    }
  });

  const desafiosConcluidos = concluidos.map(c => c.challengeId);
  
  const calcularStreak = () => {
    if (concluidos.length === 0) return 0;
    
    const diasOrdenados = concluidos
      .map(c => format(parseISO(c.doneAt), 'yyyy-MM-dd'))
      .sort()
      .reverse();
    
    let streak = 0;
    let dataEsperada = format(hoje, 'yyyy-MM-dd');
    
    for (const dia of diasOrdenados) {
      if (dia === dataEsperada) {
        streak++;
        const data = parseISO(dia);
        data.setDate(data.getDate() - 1);
        dataEsperada = format(data, 'yyyy-MM-dd');
      } else {
        break;
      }
    }
    
    return streak;
  };

  const streak = calcularStreak();

  const handleConcluir = (desafioId) => {
    if (!user) return;

    concluirDesafioMutation.mutate({
      userId: user.id,
      challengeId: desafioId,
      coupleId: user.coupleId,
      doneAt: new Date().toISOString()
    });
  };

  if (!user || !couple) {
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
      {badgeDesbloqueado && (
        <BadgeUnlockedNotification
          badge={badgeDesbloqueado}
          onClose={() => setBadgeDesbloqueado(null)}
        />
      )}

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
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2" style={{ color: "#2E2622" }}>
                Desafios do Casal
              </h1>
              <p style={{ color: "#2E2622", opacity: 0.7 }}>
                Fortaleça seu relacionamento com desafios especiais
              </p>
            </div>
            {streak > 0 && (
              <div className="text-center">
                <div 
                  className="w-16 h-16 rounded-full flex items-center justify-center mb-1"
                  style={{ backgroundColor: "#FF6347" + "20" }}
                >
                  <Flame className="w-8 h-8" style={{ color: "#FF6347" }} />
                </div>
                <p className="text-2xl font-bold" style={{ color: "#FF6347" }}>
                  {streak}
                </p>
                <p className="text-xs" style={{ color: "#2E2622", opacity: 0.6 }}>
                  dias
                </p>
              </div>
            )}
          </div>
        </motion.div>

        {isLoading || desafiosVigentes.length === 0 && desafios.length === 0 ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto" style={{ borderColor: "#E66959" }} />
          </div>
        ) : desafiosVigentes.length > 0 ? (
          <div className="grid gap-4">
            {desafiosVigentes.map((desafio, index) => {
              const categoria = categoriasCores[desafio.category];
              const jaConcluido = desafiosConcluidos.includes(desafio.id);

              return (
                <motion.div
                  key={desafio.id}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="border-none shadow-lg">
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge 
                              style={{ 
                                backgroundColor: categoria?.cor + "20" || "#808080" + "20",
                                color: categoria?.cor || "#808080"
                              }}
                            >
                              {categoria?.label || desafio.category}
                            </Badge>
                            {jaConcluido && (
                              <Badge className="bg-green-100 text-green-700">
                                <CheckCircle2 className="w-3 h-3 mr-1" />
                                Concluído
                              </Badge>
                            )}
                            <Badge variant="outline">
                              {desafio.period === "daily" ? "Diário" : "Semanal"}
                            </Badge>
                          </div>
                          <CardTitle className="text-xl" style={{ color: "#2E2622" }}>
                            {desafio.title}
                          </CardTitle>
                        </div>
                        <div 
                          className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: (categoria?.cor || "#808080") + "20" }}
                        >
                          <Target className="w-6 h-6" style={{ color: categoria?.cor || "#808080" }} />
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="mb-4 whitespace-pre-line" style={{ color: "#2E2622", opacity: 0.8 }}>
                        {desafio.instructions}
                      </p>
                      {desafio.durationDays && (
                        <p className="text-sm mb-4" style={{ color: "#2E2622", opacity: 0.6 }}>
                          ⏱️ Duração sugerida: {desafio.durationDays} dias
                        </p>
                      )}
                      {!jaConcluido ? (
                        <Button
                          onClick={() => handleConcluir(desafio.id)}
                          disabled={concluirDesafioMutation.isPending}
                          className="rounded-full"
                          style={{ backgroundColor: categoria?.cor || "#E66959" }}
                        >
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          Marcar como Concluído
                        </Button>
                      ) : (
                        <div 
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-full"
                          style={{ backgroundColor: "#32CD32" + "20" }}
                        >
                          <CheckCircle2 className="w-4 h-4" style={{ color: "#32CD32" }} />
                          <span className="text-sm font-medium" style={{ color: "#32CD32" }}>
                            Desafio concluído hoje!
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <Target className="w-16 h-16 mx-auto mb-4" style={{ color: "#E66959", opacity: 0.5 }} />
              <h3 className="text-xl font-semibold mb-2" style={{ color: "#2E2622" }}>
                Nenhum desafio disponível
              </h3>
              <p style={{ color: "#2E2622", opacity: 0.6 }}>
                Em breve novos desafios estarão disponíveis
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}