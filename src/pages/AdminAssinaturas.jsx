import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, Shield, CheckCircle2, XCircle, Calendar, RefreshCw, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function AdminAssinaturas() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);

        // Verificar se é admin
        if (userData.role !== 'admin') {
          navigate(createPageUrl("Dashboard"));
        }
      } catch (error) {
        navigate(createPageUrl("HomePage"));
      }
    };

    checkAdmin();
  }, [navigate]);

  const { data: usuarios, isLoading } = useQuery({
    queryKey: ['admin_users'],
    queryFn: () => base44.entities.User.list(),
    enabled: !!user && user.role === 'admin',
    initialData: []
  });

  const desativarMutation = useMutation({
    mutationFn: async (userId) => {
      await base44.entities.User.update(userId, {
        subscription: {
          status: "inactive",
          plan: null,
          renewsAt: null
        }
      });
      
      // Se tem casal, desativar lá também
      const userToUpdate = usuarios.find(u => u.id === userId);
      if (userToUpdate?.coupleId) {
        const couples = await base44.entities.Couple.list();
        const couple = couples.find(c => c.id === userToUpdate.coupleId);
        if (couple) {
          await base44.entities.Couple.update(couple.id, {
            premiumActive: false,
            activePlan: null,
            renewalDate: null
          });
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin_users'] });
    }
  });

  const reativarMutation = useMutation({
    mutationFn: async ({ userId, plano }) => {
      const dias = plano === "anual" ? 365 : 30;
      const renovaEm = new Date();
      renovaEm.setDate(renovaEm.getDate() + dias);

      await base44.entities.User.update(userId, {
        subscription: {
          status: "active",
          plan: plano,
          renewsAt: renovaEm.toISOString()
        }
      });

      // Se tem casal, ativar lá também
      const userToUpdate = usuarios.find(u => u.id === userId);
      if (userToUpdate?.coupleId) {
        const couples = await base44.entities.Couple.list();
        const couple = couples.find(c => c.id === userToUpdate.coupleId);
        if (couple) {
          await base44.entities.Couple.update(couple.id, {
            premiumActive: true,
            activePlan: plano,
            renewalDate: renovaEm.toISOString()
          });
        }
      }

      // Log de ativação manual
      await base44.entities.PremiumActivations.create({
        userId: userId,
        email: userToUpdate.email,
        plano: plano,
        origem: "manual-admin",
        at: new Date().toISOString()
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin_users'] });
    }
  });

  if (!user || user.role !== 'admin') {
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
      <div className="max-w-5xl mx-auto">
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
              className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: "#E66959" }}
            >
              <Shield className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold" style={{ color: "#2E2622" }}>
                Gerenciar Assinaturas
              </h1>
              <p style={{ color: "#2E2622", opacity: 0.7 }}>
                Administração manual de Premium
              </p>
            </div>
          </div>

          <Alert className="mb-6 border-none" style={{ backgroundColor: "#FFD700" + "20" }}>
            <Info className="h-5 w-5" style={{ color: "#E66959" }} />
            <AlertDescription className="ml-2" style={{ color: "#2E2622" }}>
              <strong>⚠️ Sem webhook configurado:</strong> Cancelamentos e renovações automáticas 
              do Stripe devem ser refletidos aqui manualmente. Confira sempre no Stripe Dashboard.
            </AlertDescription>
          </Alert>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto" style={{ borderColor: "#E66959" }} />
            </div>
          ) : (
            <div className="space-y-4">
              {usuarios.map((usuario, index) => {
                const temPremium = usuario.subscription?.status === "active";
                const plano = usuario.subscription?.plan;
                const renovaEm = usuario.subscription?.renewsAt;

                return (
                  <motion.div
                    key={usuario.id}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="border-none shadow-lg">
                      <CardContent className="py-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold text-lg" style={{ color: "#2E2622" }}>
                                {usuario.displayName || usuario.full_name}
                              </h3>
                              {temPremium ? (
                                <Badge style={{ backgroundColor: "#32CD32" + "20", color: "#32CD32", border: "none" }}>
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  Premium Ativo
                                </Badge>
                              ) : (
                                <Badge variant="outline">
                                  <XCircle className="w-3 h-3 mr-1" />
                                  Sem Premium
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm mb-1" style={{ color: "#2E2622", opacity: 0.7 }}>
                              📧 {usuario.email}
                            </p>
                            {temPremium && (
                              <div className="flex flex-wrap gap-3 text-sm" style={{ color: "#2E2622", opacity: 0.7 }}>
                                <span>
                                  💳 Plano: <strong>{plano === "mensal" ? "Mensal" : "Anual"}</strong>
                                </span>
                                {renovaEm && (
                                  <span className="flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    Renova: {format(new Date(renovaEm), "dd 'de' MMM 'de' yyyy", { locale: ptBR })}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {temPremium ? (
                              <Button
                                onClick={() => desativarMutation.mutate(usuario.id)}
                                disabled={desativarMutation.isPending}
                                variant="outline"
                                size="sm"
                                className="rounded-full border-red-200 text-red-600 hover:bg-red-50"
                              >
                                <XCircle className="w-4 h-4 mr-1" />
                                Desativar
                              </Button>
                            ) : (
                              <>
                                <Button
                                  onClick={() => reativarMutation.mutate({ userId: usuario.id, plano: "mensal" })}
                                  disabled={reativarMutation.isPending}
                                  size="sm"
                                  className="rounded-full"
                                  style={{ backgroundColor: "#E66959" }}
                                >
                                  <RefreshCw className="w-4 h-4 mr-1" />
                                  Ativar Mensal
                                </Button>
                                <Button
                                  onClick={() => reativarMutation.mutate({ userId: usuario.id, plano: "anual" })}
                                  disabled={reativarMutation.isPending}
                                  size="sm"
                                  className="rounded-full"
                                  style={{ backgroundColor: "#4169E1" }}
                                >
                                  <RefreshCw className="w-4 h-4 mr-1" />
                                  Ativar Anual
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}