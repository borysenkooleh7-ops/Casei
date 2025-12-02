import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Bell, BellOff, Calendar, Heart, Target, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Notificacoes() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState(false);
  const [prefs, setPrefs] = useState({
    notifications: {
      enabled: true,
      hour: "08:00",
      pushEnabled: false
    }
  });

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
        
        // Carregar preferências existentes
        if (userData.prefs?.notifications) {
          setPrefs({
            notifications: {
              enabled: userData.prefs.notifications.enabled ?? true,
              hour: userData.prefs.notifications.hour || "08:00",
              pushEnabled: userData.prefs.notifications.pushEnabled ?? false
            }
          });
        }
      } catch (error) {
        console.error("[Notificacoes] Erro ao carregar usuário:", error);
        navigate(createPageUrl("HomePage"));
      }
    };
    loadUser();
  }, [navigate]);

  const { data: notificacoes, isLoading } = useQuery({
    queryKey: ['notification_logs', user?.id],
    queryFn: () => base44.entities.NotificationLog.filter({ userId: user.id }, '-sentAt'),
    enabled: !!user,
    initialData: []
  });

  const handleSalvarPreferencias = async () => {
    if (!user) return;
    
    setSalvando(true);
    setMensagemSucesso(false);
    
    try {
      await base44.auth.updateMe({
        prefs: prefs
      });
      
      setMensagemSucesso(true);
      setTimeout(() => setMensagemSucesso(false), 3000);
      
      // Atualizar estado local
      const updatedUser = await base44.auth.me();
      setUser(updatedUser);
    } catch (error) {
      console.error("[Notificacoes] Erro ao salvar preferências:", error);
      alert("Erro ao salvar preferências. Tente novamente.");
    } finally {
      setSalvando(false);
    }
  };

  const getIconeNotificacao = (type) => {
    switch (type) {
      case "devotional":
        return <Heart className="w-5 h-5" style={{ color: "#E66959" }} />;
      case "challenge":
        return <Target className="w-5 h-5" style={{ color: "#4169E1" }} />;
      case "calendar":
        return <Calendar className="w-5 h-5" style={{ color: "#FFD700" }} />;
      default:
        return <Bell className="w-5 h-5" style={{ color: "#808080" }} />;
    }
  };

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
          <div className="flex items-center gap-3 mb-2">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: "#E66959" }}
            >
              <Bell className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold" style={{ color: "#2E2622" }}>
                Notificações
              </h1>
            </div>
          </div>
          <p style={{ color: "#2E2622", opacity: 0.7 }}>
            Gerencie suas preferências e histórico de notificações
          </p>
        </motion.div>

        {/* Preferências de Notificações */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-none shadow-xl mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: "#2E2622" }}>
                <Bell className="w-5 h-5" style={{ color: "#E66959" }} />
                Configurações de Notificações
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <Label className="text-base font-semibold" style={{ color: "#2E2622" }}>
                    Notificações Ativas
                  </Label>
                  <p className="text-sm mt-1" style={{ color: "#2E2622", opacity: 0.6 }}>
                    Receba lembretes diários de devocionais, desafios e eventos
                  </p>
                </div>
                <Switch
                  checked={prefs.notifications?.enabled}
                  onCheckedChange={(checked) => setPrefs({
                    ...prefs,
                    notifications: {
                      ...prefs.notifications,
                      enabled: checked
                    }
                  })}
                />
              </div>

              {prefs.notifications?.enabled && (
                <>
                  <div className="border-t pt-6" style={{ borderColor: "#E66959" + "20" }}>
                    <Label className="text-base font-semibold mb-3 block" style={{ color: "#2E2622" }}>
                      Horário dos Lembretes Diários
                    </Label>
                    <p className="text-sm mb-3" style={{ color: "#2E2622", opacity: 0.6 }}>
                      Escolha o melhor horário para receber suas notificações
                    </p>
                    <Input
                      type="time"
                      value={prefs.notifications?.hour || "08:00"}
                      onChange={(e) => setPrefs({
                        ...prefs,
                        notifications: {
                          ...prefs.notifications,
                          hour: e.target.value
                        }
                      })}
                      className="h-12"
                    />
                  </div>

                  <div 
                    className="p-4 rounded-xl"
                    style={{ backgroundColor: "#E66959" + "10" }}
                  >
                    <h4 className="font-semibold mb-2 flex items-center gap-2" style={{ color: "#2E2622" }}>
                      <Calendar className="w-4 h-4" style={{ color: "#E66959" }} />
                      Cronograma de Notificações
                    </h4>
                    <ul className="space-y-1 text-sm" style={{ color: "#2E2622", opacity: 0.8 }}>
                      <li>📖 <strong>Segunda e Quinta:</strong> Devocionais</li>
                      <li>💕 <strong>Terça e Sábado:</strong> Emoções do dia</li>
                      <li>🎯 <strong>Quarta e Domingo:</strong> Desafios</li>
                      <li>📅 <strong>Sexta:</strong> Agenda do casal</li>
                    </ul>
                  </div>
                </>
              )}

              {mensagemSucesso && (
                <div 
                  className="flex items-center gap-2 p-3 rounded-xl"
                  style={{ backgroundColor: "#32CD32" + "15" }}
                >
                  <CheckCircle2 className="w-5 h-5" style={{ color: "#32CD32" }} />
                  <span className="text-sm font-medium" style={{ color: "#32CD32" }}>
                    Preferências salvas com sucesso!
                  </span>
                </div>
              )}

              <Button
                onClick={handleSalvarPreferencias}
                disabled={salvando}
                className="w-full h-12 rounded-full"
                style={{ backgroundColor: "#E66959" }}
              >
                {salvando ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Salvando...
                  </>
                ) : (
                  "Salvar Preferências"
                )}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Histórico de Notificações */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: "#2E2622" }}>
                <Calendar className="w-5 h-5" style={{ color: "#E66959" }} />
                Histórico de Notificações
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 mx-auto" style={{ borderColor: "#E66959" }} />
                </div>
              ) : notificacoes.length > 0 ? (
                <div className="space-y-3">
                  {notificacoes.slice(0, 20).map((notif) => (
                    <div
                      key={notif.id}
                      className="p-4 rounded-xl transition-all hover:shadow-md"
                      style={{ backgroundColor: "#2E2622" + "05" }}
                    >
                      <div className="flex items-start gap-3">
                        <div 
                          className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: "#E66959" + "20" }}
                        >
                          {getIconeNotificacao(notif.type)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <p className="font-semibold" style={{ color: "#2E2622" }}>
                              {notif.title}
                            </p>
                            <Badge 
                              variant="outline"
                              className={
                                notif.status === "delivered" ? "bg-green-100 text-green-700" :
                                notif.status === "clicked" ? "bg-blue-100 text-blue-700" :
                                notif.status === "failed" ? "bg-red-100 text-red-700" :
                                ""
                              }
                            >
                              {notif.status === "delivered" ? "Entregue" :
                               notif.status === "clicked" ? "Visualizada" :
                               notif.status === "failed" ? "Falhou" :
                               notif.status}
                            </Badge>
                          </div>
                          <p className="text-sm mb-2" style={{ color: "#2E2622", opacity: 0.7 }}>
                            {notif.body}
                          </p>
                          <p className="text-xs" style={{ color: "#2E2622", opacity: 0.5 }}>
                            {format(new Date(notif.sentAt), "dd 'de' MMMM 'às' HH:mm", { locale: ptBR })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div 
                    className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                    style={{ backgroundColor: "#E66959" + "20" }}
                  >
                    <BellOff className="w-8 h-8" style={{ color: "#E66959", opacity: 0.5 }} />
                  </div>
                  <h3 className="text-lg font-semibold mb-2" style={{ color: "#2E2622" }}>
                    Nenhuma notificação ainda
                  </h3>
                  <p className="text-sm" style={{ color: "#2E2622", opacity: 0.6 }}>
                    Você receberá notificações quando houver novidades
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Informação sobre Notificações Push */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-6"
        >
          <div 
            className="p-4 rounded-xl text-sm"
            style={{ backgroundColor: "#FFF8E7" }}
          >
            <p style={{ color: "#2E2622", opacity: 0.8 }}>
              💡 <strong>Dica:</strong> Para receber notificações push no seu dispositivo, 
              certifique-se de que as notificações do Casei estão habilitadas nas 
              configurações do seu navegador ou sistema operacional.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}