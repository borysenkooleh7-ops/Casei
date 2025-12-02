import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Smile, ArrowLeft, Plus, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { format, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { registerLovePoints } from "../components/utils/lovePoints";

const emocoes = [
  { valor: "feliz", label: "Feliz", emoji: "😊", cor: "#FFD700" },
  { valor: "grato", label: "Grato", emoji: "🙏", cor: "#32CD32" },
  { valor: "ansioso", label: "Ansioso", emoji: "😰", cor: "#FFA500" },
  { valor: "triste", label: "Triste", emoji: "😢", cor: "#4682B4" },
  { valor: "irritado", label: "Irritado", emoji: "😠", cor: "#DC143C" },
  { valor: "apaixonado", label: "Apaixonado", emoji: "😍", cor: "#FF69B4" },
  { valor: "cansado", label: "Cansado", emoji: "😴", cor: "#708090" },
  { valor: "esperancoso", label: "Esperançoso", emoji: "🌟", cor: "#9370DB" }
];

export default function EmocoesdoCasal() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [couple, setCouple] = useState(null);
  const [parceiro, setParceiro] = useState(null);
  const [dialogAberto, setDialogAberto] = useState(false);
  const [novaEmocao, setNovaEmocao] = useState({
    emotion: "feliz",
    intensity: 3,
    note: ""
  });

  useEffect(() => {
    const loadUserAndCouple = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);

        // Carregar couple
        if (userData.coupleId) {
          const couples = await base44.entities.Couple.list();
          const meuCasal = couples.find(c => c.id === userData.coupleId);
          setCouple(meuCasal);

          // Verificar Premium
          const podeUsarPremium = (
            userData?.subscription?.status === 'active' ||
            userData?.isPremium === true ||
            meuCasal?.premium === true ||
            meuCasal?.premiumActive === true
          );

          if (!podeUsarPremium) {
            navigate(createPageUrl("AssinaturaPlano"));
            return;
          }

          // Buscar dados do parceiro usando função backend
          if (meuCasal && meuCasal.uids && meuCasal.uids.length > 1) {
            const parceiroId = meuCasal.uids.find(uid => uid !== userData.id);
            if (parceiroId) {
              try {
                const resp = await base44.functions.invoke('getUserById', {
                  userId: parceiroId
                });
                
                if (resp?.data?.user) {
                  setParceiro(resp.data.user);
                }
              } catch (e) {
                console.log('[EmocoesdoCasal] Erro ao buscar parceiro:', e);
              }
            }
          }
        } else {
          // Se não tem coupleId, verificar premium próprio
          const temPremiumProprio = (
            userData?.subscription?.status === 'active' ||
            userData?.isPremium === true
          );
          
          if (!temPremiumProprio) {
            navigate(createPageUrl("AssinaturaPlano"));
            return;
          }
        }
      } catch (error) {
        navigate(createPageUrl("HomePage"));
      }
    };
    loadUserAndCouple();
  }, [navigate]);

  const { data: emocoes_registradas = [], isLoading } = useQuery({
    queryKey: ['emotions', user?.coupleId],
    queryFn: () => base44.entities.Emotion.filter({ coupleId: user.coupleId }, '-date'),
    enabled: !!user && !!user.coupleId,
    staleTime: 2 * 60 * 1000 // 2 minutos
  });

  const registrarEmocaoMutation = useMutation({
    mutationFn: async (data) => {
      const emotion = await base44.entities.Emotion.create(data);
      
      // Registrar pontos se for emoção positiva
      const emocoesPositivas = ["feliz", "grato", "apaixonado", "esperancoso"];
      if (emocoesPositivas.includes(data.emotion) && couple && couple.uids.length > 1) {
        const partnerId = couple.uids.find(uid => uid !== user.id);
        if (partnerId) {
          await registerLovePoints(user.id, partnerId, 'emotion', data.emotion);
        }
      }
      
      return emotion;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emotions'] });
      fecharDialog();
    }
  });

  const fecharDialog = () => {
    setDialogAberto(false);
    setNovaEmocao({
      emotion: "feliz",
      intensity: 3,
      note: ""
    });
  };

  const handleRegistrar = () => {
    if (!user || !user.coupleId) return;

    registrarEmocaoMutation.mutate({
      userId: user.id,
      coupleId: user.coupleId,
      date: new Date().toISOString().split('T')[0],
      emotion: novaEmocao.emotion,
      intensity: novaEmocao.intensity,
      note: novaEmocao.note
    });
  };

  // Análise de tendência (últimos 7 dias)
  const calcularTendencia = () => {
    if (emocoes_registradas.length === 0) return { tipo: "neutral", texto: "Sem dados" };

    const ultimos7Dias = subDays(new Date(), 7);
    const emocoesRecentes = emocoes_registradas.filter(e => 
      new Date(e.date) >= ultimos7Dias
    );

    if (emocoesRecentes.length < 3) return { tipo: "neutral", texto: "Poucos dados" };

    const emocoesPositivas = ["feliz", "grato", "apaixonado", "esperancoso"];
    const emocoesNegativas = ["triste", "irritado", "ansioso"];

    const positivas = emocoesRecentes.filter(e => emocoesPositivas.includes(e.emotion)).length;
    const negativas = emocoesRecentes.filter(e => emocoesNegativas.includes(e.emotion)).length;

    if (positivas > negativas * 1.5) {
      return { tipo: "up", texto: "Sentimentos positivos aumentando" };
    } else if (negativas > positivas) {
      return { tipo: "down", texto: "Atenção: sentimentos negativos" };
    } else {
      return { tipo: "neutral", texto: "Emoções equilibradas" };
    }
  };

  const tendencia = calcularTendencia();

  if (!user || (user.coupleId && !couple)) {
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
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate(createPageUrl("Dashboard"))}
            style={{ color: "#2E2622" }}
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Voltar
          </Button>

          <Dialog open={dialogAberto} onOpenChange={setDialogAberto}>
            <DialogTrigger asChild>
              <Button className="rounded-full" style={{ backgroundColor: "#E66959" }}>
                <Plus className="w-5 h-5 mr-2" />
                Registrar Emoção
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Como você está se sentindo?</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <Label className="mb-3 block">Selecione a emoção que melhor descreve como você está</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {emocoes.map((emocao) => (
                      <button
                        key={emocao.valor}
                        onClick={() => setNovaEmocao({...novaEmocao, emotion: emocao.valor})}
                        className={`p-4 rounded-xl text-center transition-all ${
                          novaEmocao.emotion === emocao.valor
                            ? 'scale-105 shadow-lg'
                            : 'opacity-60 hover:opacity-100'
                        }`}
                        style={{ 
                          backgroundColor: novaEmocao.emotion === emocao.valor 
                            ? emocao.cor + "30" 
                            : "#F5F5F5"
                        }}
                      >
                        <div className="text-4xl mb-2">{emocao.emoji}</div>
                        <div className="font-medium" style={{ color: "#2E2622" }}>
                          {emocao.label}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Intensidade (1-5)</Label>
                  <div className="flex gap-2 mt-2">
                    {[1, 2, 3, 4, 5].map((nivel) => (
                      <button
                        key={nivel}
                        onClick={() => setNovaEmocao({...novaEmocao, intensity: nivel})}
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                          novaEmocao.intensity === nivel 
                            ? 'scale-110' 
                            : 'opacity-50 hover:opacity-75'
                        }`}
                        style={{ 
                          backgroundColor: novaEmocao.intensity === nivel 
                            ? emocoes.find(e => e.valor === novaEmocao.emotion)?.cor || "#E66959"
                            : "#E5E7EB"
                        }}
                      >
                        {nivel}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Nota (opcional)</Label>
                  <Textarea
                    value={novaEmocao.note}
                    onChange={(e) => setNovaEmocao({...novaEmocao, note: e.target.value})}
                    placeholder="O que aconteceu? Como você se sente?"
                    className="mt-1"
                  />
                </div>

                <Button
                  onClick={handleRegistrar}
                  disabled={registrarEmocaoMutation.isPending}
                  className="w-full rounded-full"
                  style={{ backgroundColor: "#E66959" }}
                >
                  Salvar Emoção
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-6"
        >
          <h1 className="text-3xl font-bold mb-2" style={{ color: "#2E2622" }}>
            Como vocês estão?
          </h1>
          <p style={{ color: "#2E2622", opacity: 0.7 }}>
            Acompanhe as emoções do casal
          </p>
        </motion.div>

        {/* Card de Tendência */}
        {emocoes_registradas.length > 0 && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="mb-6"
          >
            <Card className="border-none shadow-lg" style={{ 
              backgroundColor: tendencia.tipo === "up" 
                ? "#32CD32" + "15"
                : tendencia.tipo === "down"
                  ? "#DC143C" + "15"
                  : "#FFA500" + "15"
            }}>
              <CardContent className="py-6">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-12 h-12 rounded-full flex items-center justify-center"
                    style={{ 
                      backgroundColor: tendencia.tipo === "up" 
                        ? "#32CD32" + "30"
                        : tendencia.tipo === "down"
                          ? "#DC143C" + "30"
                          : "#FFA500" + "30"
                    }}
                  >
                    {tendencia.tipo === "up" && <TrendingUp className="w-6 h-6" style={{ color: "#32CD32" }} />}
                    {tendencia.tipo === "down" && <TrendingDown className="w-6 h-6" style={{ color: "#DC143C" }} />}
                    {tendencia.tipo === "neutral" && <Minus className="w-6 h-6" style={{ color: "#FFA500" }} />}
                  </div>
                  <div>
                    <p className="font-semibold" style={{ color: "#2E2622" }}>
                      Tendência dos últimos 7 dias
                    </p>
                    <p className="text-sm" style={{ color: "#2E2622", opacity: 0.7 }}>
                      {tendencia.texto}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Lista de Emoções */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto" style={{ borderColor: "#E66959" }} />
          </div>
        ) : emocoes_registradas.length > 0 ? (
          <div className="space-y-4">
            {emocoes_registradas.map((registro, index) => {
              const emocaoInfo = emocoes.find(e => e.valor === registro.emotion);
              const ehMeuRegistro = registro.userId === user.id;
              const nomeUsuario = ehMeuRegistro
                ? "Você"
                : (parceiro?.displayName || parceiro?.full_name || "Parceiro(a)");

              return (
                <motion.div
                  key={registro.id}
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
                                backgroundColor: emocaoInfo?.cor + "20",
                                color: emocaoInfo?.cor
                              }}
                            >
                              {emocaoInfo?.emoji} {emocaoInfo?.label}
                            </Badge>
                            <Badge variant="outline">
                              Intensidade: {registro.intensity}/5
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 text-sm" style={{ color: "#2E2622", opacity: 0.6 }}>
                            <span>{nomeUsuario}</span>
                            <span>•</span>
                            <span>{format(new Date(registro.date), "dd 'de' MMMM", { locale: ptBR })}</span>
                          </div>
                        </div>
                        <div 
                          className="text-4xl flex-shrink-0"
                        >
                          {emocaoInfo?.emoji}
                        </div>
                      </div>
                    </CardHeader>
                    {registro.note && (
                      <CardContent>
                        <p style={{ color: "#2E2622", opacity: 0.8 }}>
                          {registro.note}
                        </p>
                      </CardContent>
                    )}
                  </Card>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <Smile className="w-16 h-16 mx-auto mb-4" style={{ color: "#E66959", opacity: 0.5 }} />
              <h3 className="text-xl font-semibold mb-2" style={{ color: "#2E2622" }}>
                Ainda não há emoções registradas
              </h3>
              <p className="mb-4" style={{ color: "#2E2622", opacity: 0.6 }}>
                Comece a acompanhar como vocês estão se sentindo
              </p>
              <Button
                onClick={() => setDialogAberto(true)}
                className="rounded-full"
                style={{ backgroundColor: "#E66959" }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Registrar Primeira Emoção
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}