import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Target, ArrowLeft, Plus, Edit, Trash2, CheckCircle2, Plane, BookOpen, Heart, DollarSign, Cross, MoreHorizontal, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const categorias = [
  { valor: "viagem", label: "Viagem", icon: Plane, cor: "#4169E1" },
  { valor: "biblia", label: "Leitura Bíblica", icon: BookOpen, cor: "#9370DB" },
  { valor: "idioma", label: "Idioma", icon: BookOpen, cor: "#FFD700" },
  { valor: "saude", label: "Saúde", icon: Heart, cor: "#FF69B4" },
  { valor: "financeiro", label: "Financeiro", icon: DollarSign, cor: "#32CD32" },
  { valor: "espiritual", label: "Espiritual", icon: Cross, cor: "#E66959" },
  { valor: "outros", label: "Outros", icon: MoreHorizontal, cor: "#808080" }
];

export default function AlvosDoCasal() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [couple, setCouple] = useState(null);
  const [parceiro, setParceiro] = useState(null);
  const [dialogAberto, setDialogAberto] = useState(false);
  const [metaEditando, setMetaEditando] = useState(null);
  const [novaMeta, setNovaMeta] = useState({
    title: "",
    description: "",
    category: "viagem",
    targetDate: "",
    progress: 0,
    remindersEnabled: false,
    reminderFrequency: "weekly"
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
                console.log('[AlvosDoCasal] Erro ao buscar parceiro:', e);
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

  const { data: metas, isLoading } = useQuery({
    queryKey: ['couple_goals', user?.coupleId],
    queryFn: () => base44.entities.CoupleGoals.filter({ coupleId: user.coupleId }, '-created_date'),
    enabled: !!user && !!user.coupleId,
    initialData: []
  });

  const criarMetaMutation = useMutation({
    mutationFn: (data) => base44.entities.CoupleGoals.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['couple_goals'] });
      fecharDialog();
    }
  });

  const atualizarMetaMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CoupleGoals.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['couple_goals'] });
      fecharDialog();
    }
  });

  const deletarMetaMutation = useMutation({
    mutationFn: (id) => base44.entities.CoupleGoals.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['couple_goals'] });
    }
  });

  const fecharDialog = () => {
    setDialogAberto(false);
    setMetaEditando(null);
    setNovaMeta({
      title: "",
      description: "",
      category: "viagem",
      targetDate: "",
      progress: 0,
      remindersEnabled: false,
      reminderFrequency: "weekly"
    });
  };

  const abrirParaEditar = (meta) => {
    setMetaEditando(meta);
    setNovaMeta({
      title: meta.title,
      description: meta.description || "",
      category: meta.category,
      targetDate: meta.targetDate || "",
      progress: meta.progress || 0,
      remindersEnabled: meta.remindersEnabled || false,
      reminderFrequency: meta.reminderFrequency || "weekly"
    });
    setDialogAberto(true);
  };

  const handleSubmit = () => {
    if (!novaMeta.title || !user || !user.coupleId) return;

    const dados = {
      coupleId: user.coupleId,
      createdBy: user.id,
      lastUpdatedBy: user.id,
      title: novaMeta.title,
      description: novaMeta.description,
      category: novaMeta.category,
      targetDate: novaMeta.targetDate || null,
      progress: novaMeta.progress,
      status: novaMeta.progress === 100 ? "concluido" : "ativo",
      remindersEnabled: novaMeta.remindersEnabled,
      reminderFrequency: novaMeta.reminderFrequency,
      updatedAt: new Date().toISOString()
    };

    if (metaEditando) {
      if (novaMeta.progress === 100 && metaEditando.progress !== 100) {
        dados.completedAt = new Date().toISOString();
        dados.completedBy = user.id;
      }
      atualizarMetaMutation.mutate({ id: metaEditando.id, data: dados });
    } else {
      criarMetaMutation.mutate(dados);
    }
  };

  const handleDeletar = (metaId) => {
    if (confirm("Tem certeza que deseja excluir esta meta?")) {
      deletarMetaMutation.mutate(metaId);
    }
  };

  const handleMarcarConcluida = (meta) => {
    atualizarMetaMutation.mutate({
      id: meta.id,
      data: {
        progress: 100,
        status: "concluido",
        completedAt: new Date().toISOString(),
        completedBy: user.id,
        lastUpdatedBy: user.id,
        updatedAt: new Date().toISOString()
      }
    });
  };

  if (!user || (user.coupleId && !couple)) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#F7EADF" }}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: "#E66959" }} />
      </div>
    );
  }

  const metasAtivas = metas.filter(m => m.status !== "concluido");
  const metasConcluidas = metas.filter(m => m.status === "concluido");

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
                Nova Meta
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {metaEditando ? "Editar Meta" : "Adicionar Meta"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <Label>Título</Label>
                  <Input
                    value={novaMeta.title}
                    onChange={(e) => setNovaMeta({...novaMeta, title: e.target.value})}
                    placeholder="Ex: Aprender inglês juntos"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Descrição</Label>
                  <Textarea
                    value={novaMeta.description}
                    onChange={(e) => setNovaMeta({...novaMeta, description: e.target.value})}
                    placeholder="Detalhes da meta..."
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Categoria</Label>
                  <Select
                    value={novaMeta.category}
                    onValueChange={(value) => setNovaMeta({...novaMeta, category: value})}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categorias.map((cat) => (
                        <SelectItem key={cat.valor} value={cat.valor}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Data Alvo (opcional)</Label>
                  <Input
                    type="date"
                    value={novaMeta.targetDate}
                    onChange={(e) => setNovaMeta({...novaMeta, targetDate: e.target.value})}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Progresso: {novaMeta.progress}%</Label>
                  <Slider
                    value={[novaMeta.progress]}
                    onValueChange={([value]) => setNovaMeta({...novaMeta, progress: value})}
                    max={100}
                    step={5}
                    className="mt-2"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Ativar lembretes</Label>
                  <Switch
                    checked={novaMeta.remindersEnabled}
                    onCheckedChange={(checked) => setNovaMeta({...novaMeta, remindersEnabled: checked})}
                  />
                </div>
                {novaMeta.remindersEnabled && (
                  <div>
                    <Label>Frequência dos lembretes</Label>
                    <Select
                      value={novaMeta.reminderFrequency}
                      onValueChange={(value) => setNovaMeta({...novaMeta, reminderFrequency: value})}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Diário</SelectItem>
                        <SelectItem value="weekly">Semanal</SelectItem>
                        <SelectItem value="monthly">Mensal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <Button
                  onClick={handleSubmit}
                  disabled={!novaMeta.title}
                  className="w-full rounded-full"
                  style={{ backgroundColor: "#E66959" }}
                >
                  {metaEditando ? "Salvar Alterações" : "Adicionar Meta"}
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
            Alvos do Casal
          </h1>
          <p style={{ color: "#2E2622", opacity: 0.7 }}>
            Metas compartilhadas para fortalecer a jornada juntos
          </p>
        </motion.div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto" style={{ borderColor: "#E66959" }} />
          </div>
        ) : (
          <>
            {/* Metas Ativas */}
            {metasAtivas.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold mb-4" style={{ color: "#2E2622" }}>
                  Em Andamento ({metasAtivas.length})
                </h2>
                <div className="space-y-4">
                  {metasAtivas.map((meta, index) => {
                    const categoria = categorias.find(c => c.valor === meta.category);
                    const Icon = categoria?.icon || Target;
                    const podeEditar = meta.createdBy === user.id;
                    const criador = meta.createdBy === user.id
                      ? "Você"
                      : (parceiro?.displayName || parceiro?.full_name || "Parceiro(a)");

                    return (
                      <motion.div
                        key={meta.id}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <Card className="border-none shadow-lg">
                          <CardHeader>
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2 flex-wrap">
                                  <Badge
                                    style={{
                                      backgroundColor: categoria?.cor + "20",
                                      color: categoria?.cor
                                    }}
                                  >
                                    {categoria?.label}
                                  </Badge>
                                  <Badge variant="outline" className="flex items-center gap-1">
                                    <User className="w-3 h-3" />
                                    {criador}
                                  </Badge>
                                  {meta.remindersEnabled && (
                                    <Badge variant="outline">
                                      🔔 Lembretes {
                                        meta.reminderFrequency === "daily" ? "Diários" :
                                        meta.reminderFrequency === "weekly" ? "Semanais" : "Mensais"
                                      }
                                    </Badge>
                                  )}
                                </div>
                                <CardTitle className="text-xl mb-2" style={{ color: "#2E2622" }}>
                                  {meta.title}
                                </CardTitle>
                                {meta.targetDate && (
                                  <p className="text-sm mb-2" style={{ color: "#2E2622", opacity: 0.6 }}>
                                    🎯 Meta: {format(new Date(meta.targetDate), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                                  </p>
                                )}
                                <div className="mb-2">
                                  <div className="flex justify-between text-sm mb-1">
                                    <span style={{ color: "#2E2622", opacity: 0.7 }}>Progresso</span>
                                    <span className="font-semibold" style={{ color: categoria?.cor }}>{meta.progress}%</span>
                                  </div>
                                  <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div 
                                      className="h-2 rounded-full transition-all duration-500"
                                      style={{ 
                                        width: `${meta.progress}%`,
                                        backgroundColor: categoria?.cor
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>
                              <div 
                                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                                style={{ backgroundColor: (categoria?.cor || "#808080") + "20" }}
                              >
                                <Icon className="w-6 h-6" style={{ color: categoria?.cor || "#808080" }} />
                              </div>
                            </div>
                          </CardHeader>
                          {(meta.description || podeEditar) && (
                            <CardContent>
                              {meta.description && (
                                <p className="mb-3 whitespace-pre-line" style={{ color: "#2E2622", opacity: 0.8 }}>
                                  {meta.description}
                                </p>
                              )}
                              <div className="flex gap-2 flex-wrap">
                                {meta.progress < 100 && (
                                  <Button
                                    onClick={() => handleMarcarConcluida(meta)}
                                    size="sm"
                                    className="rounded-full"
                                    style={{ backgroundColor: "#32CD32" }}
                                  >
                                    <CheckCircle2 className="w-4 h-4 mr-1" />
                                    Marcar como Concluída
                                  </Button>
                                )}
                                {podeEditar && (
                                  <>
                                    <Button
                                      onClick={() => abrirParaEditar(meta)}
                                      variant="outline"
                                      size="sm"
                                      className="rounded-full"
                                    >
                                      <Edit className="w-4 h-4 mr-1" />
                                      Editar
                                    </Button>
                                    <Button
                                      onClick={() => handleDeletar(meta.id)}
                                      variant="outline"
                                      size="sm"
                                      className="rounded-full text-red-600 border-red-200 hover:bg-red-50"
                                    >
                                      <Trash2 className="w-4 h-4 mr-1" />
                                      Excluir
                                    </Button>
                                  </>
                                )}
                              </div>
                            </CardContent>
                          )}
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Metas Concluídas */}
            {metasConcluidas.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mb-4" style={{ color: "#2E2622" }}>
                  Concluídas ({metasConcluidas.length})
                </h2>
                <div className="space-y-4 opacity-75">
                  {metasConcluidas.map((meta, index) => {
                    const categoria = categorias.find(c => c.valor === meta.category);
                    const Icon = categoria?.icon || Target;

                    return (
                      <motion.div
                        key={meta.id}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <Card className="border-none shadow-lg">
                          <CardHeader>
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <Badge className="bg-green-100 text-green-700">
                                    <CheckCircle2 className="w-3 h-3 mr-1" />
                                    Concluída
                                  </Badge>
                                  <Badge
                                    style={{
                                      backgroundColor: categoria?.cor + "20",
                                      color: categoria?.cor
                                    }}
                                  >
                                    {categoria?.label}
                                  </Badge>
                                </div>
                                <CardTitle className="text-xl" style={{ color: "#2E2622" }}>
                                  {meta.title}
                                </CardTitle>
                                {meta.completedAt && (
                                  <p className="text-sm mt-1" style={{ color: "#2E2622", opacity: 0.6 }}>
                                    ✨ Concluída em {format(new Date(meta.completedAt), "dd/MM/yyyy")}
                                  </p>
                                )}
                              </div>
                              <div 
                                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                                style={{ backgroundColor: "#32CD32" + "20" }}
                              >
                                <CheckCircle2 className="w-6 h-6" style={{ color: "#32CD32" }} />
                              </div>
                            </div>
                          </CardHeader>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Empty State */}
            {metas.length === 0 && (
              <Card className="text-center py-12">
                <CardContent>
                  <Target className="w-16 h-16 mx-auto mb-4" style={{ color: "#E66959", opacity: 0.5 }} />
                  <h3 className="text-xl font-semibold mb-2" style={{ color: "#2E2622" }}>
                    Ainda não há metas criadas
                  </h3>
                  <p className="mb-4" style={{ color: "#2E2622", opacity: 0.6 }}>
                    Comece a traçar objetivos compartilhados
                  </p>
                  <Button
                    onClick={() => setDialogAberto(true)}
                    className="rounded-full"
                    style={{ backgroundColor: "#E66959" }}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar Primeira Meta
                  </Button>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
}