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
import { Calendar, ArrowLeft, Plus, Heart, Church, PartyPopper, Briefcase, Trash2, Edit, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

const categorias = [
  { valor: "encontro", label: "Encontro", icon: Heart, cor: "#FF69B4" },
  { valor: "compromisso", label: "Compromisso", icon: Briefcase, cor: "#4169E1" },
  { valor: "celebracao", label: "Celebração", icon: PartyPopper, cor: "#FFD700" },
  { valor: "igreja", label: "Igreja", cor: "#9370DB" },
  { valor: "outro", label: "Outro", icon: Calendar, cor: "#808080" }
];

// Função para formatar data corretamente sem conversão de timezone
const formatarData = (dataString) => {
  try {
    // Adiciona 'T00:00:00' para garantir que seja interpretado como data local
    const dataLocal = parseISO(dataString + 'T00:00:00');
    return format(dataLocal, "dd 'de' MMMM", { locale: ptBR });
  } catch (error) {
    console.error('Erro ao formatar data:', error);
    return dataString;
  }
};

export default function AgendaCompartilhada() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [couple, setCouple] = useState(null);
  const [parceiro, setParceiro] = useState(null);
  const [dialogAberto, setDialogAberto] = useState(false);
  const [eventoEditando, setEventoEditando] = useState(null);
  const [novoEvento, setNovoEvento] = useState({
    titulo: "",
    descricao: "",
    data: "",
    horario: "",
    location: "",
    categoria: "encontro"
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
                console.log('[AgendaCompartilhada] Erro ao buscar parceiro:', e);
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

  const { data: eventos = [], isLoading } = useQuery({
    queryKey: ['eventos', user?.coupleId],
    queryFn: () => base44.entities.CalendarEvent.filter({ coupleId: user.coupleId }, '-date'),
    enabled: !!user && !!user.coupleId,
    staleTime: 2 * 60 * 1000 // 2 minutos
  });

  const criarEventoMutation = useMutation({
    mutationFn: (data) => base44.entities.CalendarEvent.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['eventos'] });
      fecharDialog();
    }
  });

  const atualizarEventoMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CalendarEvent.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['eventos'] });
      fecharDialog();
    }
  });

  const deletarEventoMutation = useMutation({
    mutationFn: (id) => base44.entities.CalendarEvent.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['eventos'] });
    }
  });

  const fecharDialog = () => {
    setDialogAberto(false);
    setEventoEditando(null);
    setNovoEvento({
      titulo: "",
      descricao: "",
      data: "",
      horario: "",
      location: "",
      categoria: "encontro"
    });
  };

  const abrirParaEditar = (evento) => {
    setEventoEditando(evento);
    setNovoEvento({
      titulo: evento.title,
      descricao: evento.description || "",
      data: evento.date,
      horario: evento.time || "",
      location: evento.location || "",
      categoria: evento.category
    });
    setDialogAberto(true);
  };

  const handleSubmit = () => {
    if (!novoEvento.titulo || !novoEvento.data || !user || !user.coupleId) return;

    const dados = {
      coupleId: user.coupleId,
      title: novoEvento.titulo,
      description: novoEvento.descricao,
      date: novoEvento.data,
      time: novoEvento.horario,
      location: novoEvento.location,
      category: novoEvento.categoria,
      createdBy: user.id
    };

    if (eventoEditando) {
      atualizarEventoMutation.mutate({ id: eventoEditando.id, data: dados });
    } else {
      criarEventoMutation.mutate(dados);
    }
  };

  const handleDeletar = (eventoId) => {
    if (confirm("Tem certeza que deseja excluir este evento?")) {
      deletarEventoMutation.mutate(eventoId);
    }
  };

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
                Novo Evento
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {eventoEditando ? "Editar Evento" : "Adicionar Evento"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <Label>Título</Label>
                  <Input
                    value={novoEvento.titulo}
                    onChange={(e) => setNovoEvento({...novoEvento, titulo: e.target.value})}
                    placeholder="Ex: Jantar romântico"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Descrição</Label>
                  <Textarea
                    value={novoEvento.descricao}
                    onChange={(e) => setNovoEvento({...novoEvento, descricao: e.target.value})}
                    placeholder="Detalhes do evento..."
                    className="mt-1"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Data</Label>
                    <Input
                      type="date"
                      value={novoEvento.data}
                      onChange={(e) => setNovoEvento({...novoEvento, data: e.target.value})}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Horário</Label>
                    <Input
                      type="time"
                      value={novoEvento.horario}
                      onChange={(e) => setNovoEvento({...novoEvento, horario: e.target.value})}
                      className="mt-1"
                    />
                  </div>
                </div>
                <div>
                  <Label>Local (opcional)</Label>
                  <Input
                    value={novoEvento.location}
                    onChange={(e) => setNovoEvento({...novoEvento, location: e.target.value})}
                    placeholder="Ex: Restaurante XYZ"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Categoria</Label>
                  <Select
                    value={novoEvento.categoria}
                    onValueChange={(value) => setNovoEvento({...novoEvento, categoria: value})}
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
                <Button
                  onClick={handleSubmit}
                  disabled={!novoEvento.titulo || !novoEvento.data}
                  className="w-full rounded-full"
                  style={{ backgroundColor: "#E66959" }}
                >
                  {eventoEditando ? "Salvar Alterações" : "Adicionar Evento"}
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
            Agenda do Casal
          </h1>
          <p style={{ color: "#2E2622", opacity: 0.7 }}>
            Organize e compartilhe momentos especiais
          </p>
        </motion.div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto" style={{ borderColor: "#E66959" }} />
          </div>
        ) : eventos.length > 0 ? (
          <div className="space-y-4">
            {eventos.map((evento, index) => {
              const categoria = categorias.find(c => c.valor === evento.category);
              const Icon = categoria?.icon || Calendar;
              const podeEditar = evento.createdBy === user.id;
              const ehMeuEvento = evento.createdBy === user.id;
              const nomeCriador = ehMeuEvento
                ? "Você"
                : (parceiro?.displayName || parceiro?.full_name || "Parceiro(a)");

              return (
                <motion.div
                  key={evento.id}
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
                              {nomeCriador}
                            </Badge>
                          </div>
                          <CardTitle className="text-xl mb-2" style={{ color: "#2E2622" }}>
                            {evento.title}
                          </CardTitle>
                          <div className="flex flex-wrap gap-3 text-sm" style={{ color: "#2E2622", opacity: 0.7 }}>
                            <span>📅 {formatarData(evento.date)}</span>
                            {evento.time && <span>🕐 {evento.time}</span>}
                            {evento.location && <span>📍 {evento.location}</span>}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <div
                            className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: categoria?.cor + "20" }}
                          >
                            <Icon className="w-6 h-6" style={{ color: categoria?.cor }} />
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    {(evento.description || podeEditar) && (
                      <CardContent>
                        {evento.description && (
                          <p className="mb-3" style={{ color: "#2E2622", opacity: 0.8 }}>
                            {evento.description}
                          </p>
                        )}
                        {podeEditar && (
                          <div className="flex gap-2">
                            <Button
                              onClick={() => abrirParaEditar(evento)}
                              variant="outline"
                              size="sm"
                              className="rounded-full"
                            >
                              <Edit className="w-4 h-4 mr-1" />
                              Editar
                            </Button>
                            <Button
                              onClick={() => handleDeletar(evento.id)}
                              variant="outline"
                              size="sm"
                              className="rounded-full text-red-600 border-red-200 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4 mr-1" />
                              Excluir
                            </Button>
                          </div>
                        )}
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
              <Calendar className="w-16 h-16 mx-auto mb-4" style={{ color: "#E66959", opacity: 0.5 }} />
              <h3 className="text-xl font-semibold mb-2" style={{ color: "#2E2622" }}>
                Nenhum evento agendado
              </h3>
              <p className="mb-4" style={{ color: "#2E2622", opacity: 0.6 }}>
                Comece a organizar momentos especiais juntos
              </p>
              <Button
                onClick={() => setDialogAberto(true)}
                className="rounded-full"
                style={{ backgroundColor: "#E66959" }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Primeiro Evento
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}