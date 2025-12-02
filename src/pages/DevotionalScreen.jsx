import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Book, Heart, ArrowLeft, CheckCircle2, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { registerLovePoints } from "../components/utils/lovePoints";
import BadgeUnlockedNotification from "../components/BadgeUnlockedNotification";

export default function DevotionalScreen() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [couple, setCouple] = useState(null);
  const [jaLeu, setJaLeu] = useState(false);
  const [badgeDesbloqueado, setBadgeDesbloqueado] = useState(null);
  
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

  const { data: devocionais = [], isLoading } = useQuery({
    queryKey: ['devocionais'],
    queryFn: () => base44.entities.Devotional.filter({ visible: true }, '-date'),
    staleTime: 30 * 60 * 1000 // 30 minutos
  });

  const { data: leituras = [] } = useQuery({
    queryKey: ['devotional_reads', user?.id],
    queryFn: () => base44.entities.DevotionalRead.filter({ userId: user.id }),
    enabled: !!user,
    staleTime: 2 * 60 * 1000 // 2 minutos
  });

  const marcarLidoMutation = useMutation({
    mutationFn: async (data) => {
      const read = await base44.entities.DevotionalRead.create(data);
      
      // Registrar pontos (+5 por devocional lido)
      if (user && couple && couple.uids && couple.uids.length > 1) {
        const partnerId = couple.uids.find(uid => uid !== user.id);
        if (partnerId) {
          const result = await registerLovePoints(user.id, partnerId, 'devotional');
          
          // Se desbloqueou badge, mostrar notificação
          if (result.unlockedBadges && result.unlockedBadges.length > 0) {
            setBadgeDesbloqueado(result.unlockedBadges[0]);
          }
        }
      }
      
      return read;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devotional_reads'] });
      setJaLeu(true);
    }
  });

  const hoje = format(new Date(), 'yyyy-MM-dd');
  const devocionalHoje = devocionais.find(d => d.date === hoje);
  const devocionalExibir = devocionalHoje || devocionais[0];
  const isDevocionalAntigo = !devocionalHoje && devocionalExibir;

  useEffect(() => {
    if (user && devocionalExibir && leituras) {
      const leituraHoje = leituras.find(
        l => l.devotionalId === devocionalExibir.id && l.date === hoje
      );
      setJaLeu(!!leituraHoje);
    }
  }, [user, devocionalExibir, leituras, hoje]);

  const handleMarcarLido = () => {
    if (!user || !devocionalExibir || jaLeu) return;

    marcarLidoMutation.mutate({
      userId: user.id,
      devotionalId: devocionalExibir.id,
      date: hoje,
      doneAt: new Date().toISOString()
    });
  };

  const handleLerNaBiblia = () => {
    if (devocionalExibir?.verseRef) {
      navigate(createPageUrl("Biblia") + `?ref=${encodeURIComponent(devocionalExibir.verseRef)}`);
    }
  };

  if (isLoading || !devocionalExibir) {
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

        {devocionalExibir ? (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
          >
            {isDevocionalAntigo && (
              <Card className="border-none shadow-lg mb-4" style={{ backgroundColor: "#FFE4B5" }}>
                <CardContent className="py-4">
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5" style={{ color: "#E66959" }} />
                    <p className="text-sm font-medium" style={{ color: "#2E2622" }}>
                      Novo devocional será publicado até 08h
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="border-none shadow-xl mb-6">
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Book className="w-5 h-5" style={{ color: "#E66959" }} />
                  <span className="text-sm font-medium" style={{ color: "#E66959" }}>
                    Devocional {isDevocionalAntigo ? 'Recente' : 'de Hoje'}
                  </span>
                </div>
                <CardTitle className="text-2xl" style={{ color: "#2E2622" }}>
                  {devocionalExibir.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold flex items-center gap-2" style={{ color: "#2E2622" }}>
                      <Heart className="w-4 h-4" style={{ color: "#E66959" }} />
                      Versículo
                    </h3>
                    <Button
                      onClick={handleLerNaBiblia}
                      variant="outline"
                      size="sm"
                      className="rounded-full text-xs"
                      style={{ borderColor: "#E66959", color: "#E66959" }}
                    >
                      <Book className="w-3 h-3 mr-1" />
                      Ler na Bíblia
                    </Button>
                  </div>
                  <div 
                    className="p-4 rounded-xl"
                    style={{ backgroundColor: "#E66959" + "10" }}
                  >
                    <p className="text-lg mb-2 leading-relaxed" style={{ color: "#2E2622" }}>
                      "{devocionalExibir.verse}"
                    </p>
                    <p className="text-sm font-medium" style={{ color: "#E66959" }}>
                      {devocionalExibir.verseRef}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3" style={{ color: "#2E2622" }}>
                    Reflexão para Hoje
                  </h3>
                  <div className="prose prose-lg max-w-none">
                    <p className="leading-relaxed whitespace-pre-line" style={{ color: "#2E2622", opacity: 0.85 }}>
                      {devocionalExibir.content}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t" style={{ borderColor: "#2E2622" + "10" }}>
                  {jaLeu ? (
                    <div 
                      className="flex items-center justify-center gap-2 p-4 rounded-full"
                      style={{ backgroundColor: "#32CD32" + "20" }}
                    >
                      <CheckCircle2 className="w-5 h-5" style={{ color: "#32CD32" }} />
                      <span className="font-medium" style={{ color: "#32CD32" }}>
                        Devocional concluído! +5 pontos ❤️
                      </span>
                    </div>
                  ) : (
                    <Button
                      onClick={handleMarcarLido}
                      disabled={marcarLidoMutation.isPending}
                      className="w-full h-12 rounded-full text-base font-semibold"
                      style={{ backgroundColor: "#E66959" }}
                    >
                      <CheckCircle2 className="w-5 h-5 mr-2" />
                      Marcar como Lido (+5 pontos)
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <Book className="w-16 h-16 mx-auto mb-4" style={{ color: "#E66959", opacity: 0.5 }} />
              <h3 className="text-xl font-semibold mb-2" style={{ color: "#2E2622" }}>
                Nenhum devocional disponível
              </h3>
              <p style={{ color: "#2E2622", opacity: 0.6 }}>
                Em breve novos devocionais estarão disponíveis
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}