import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// Removed Switch import as notification preferences section is removed
import { Badge } from "@/components/ui/badge";
// Removed Calendar and Bell imports as notification preferences section is removed
import { ArrowLeft, User, Heart, LogOut, Crown, Copy, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { clearLocksOnLogout } from "../components/utils/coupleCode";

export default function PerfilUsuario() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [editando, setEditando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  // Removed salvandoPrefs and mensagemSucesso state as notification preferences section is removed
  const [dados, setDados] = useState({
    displayName: "",
    photoUrl: ""
  });
  // Removed prefs state as notification preferences section is removed

  // Verificar se deve mostrar debug
  useEffect(() => {
    const qp = new URLSearchParams(window.location.search);
    const byQuery = qp.get('debug') === '1';
    const byLS = localStorage.getItem('casei_debug') === 'true';
    setShowDebug(byQuery || byLS);
  }, []);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
        setDados({
          displayName: userData.displayName || "",
          photoUrl: userData.photoUrl || ""
        });
        // Removed setPrefs call as notification preferences section is removed
      } catch (error) {
        navigate(createPageUrl("HomePage"));
      }
    };
    loadUser();
  }, [navigate]);

  const handleSalvar = async () => {
    try {
      await base44.auth.updateMe({
        ...dados
      });
      setEditando(false);
      const updatedUser = await base44.auth.me();
      setUser(updatedUser);
    } catch (error) {
      console.error("Erro ao atualizar perfil:", error);
    }
  };

  // Removed handleSalvarPreferencias function as notification preferences section is removed

  const handleCopiarCodigo = () => {
    if (user?.pairCode) {
      navigator.clipboard.writeText(user.pairCode);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    }
  };

  const handleLogout = () => {
    clearLocksOnLogout(user?.id);
    base44.auth.logout();
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#F7EADF" }}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: "#E66959" }} />
      </div>
    );
  }

  const temPremium = (
    user?.isPremium === true ||
    user?.subscription === 'premium' ||
    user?.subscription?.status === 'active'
  );

  return (
    <div 
      className="min-h-screen py-6 px-4"
      style={{ backgroundColor: "#F7EADF" }}
    >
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

        {/* DEBUG INFO - Só aparece se ?debug=1 ou localStorage.casei_debug === 'true' */}
        {showDebug && (
          <Card className="mb-6 border-2 border-dashed border-yellow-500 bg-yellow-50">
            <CardContent className="py-4">
              <p className="text-xs font-mono mb-3"><strong>🔍 DEBUG INFO:</strong></p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <Badge variant="outline">coupleId: {user.coupleId?.slice(0, 8) || "❌"}</Badge>
                <Badge variant="outline">pairCode: {user.pairCode || "❌"}</Badge>
                <Badge variant="outline">user.isPremium: {user.isPremium ? "✅" : "❌"}</Badge>
                <Badge variant="outline" className="col-span-2">
                  subscription.status: {user.subscription?.status || user.subscription || "none"}
                </Badge>
                <Badge variant="outline" className="col-span-2">
                  subscription.plan: {user.subscription?.plan || "N/A"}
                </Badge>
                <Badge variant="outline" className="col-span-2">
                  temPremium (calc): {temPremium ? "✅" : "❌"}
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <Card className="border-none shadow-xl mb-6">
            <CardHeader className="text-center">
              <div 
                className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: "#E66959" }}
              >
                <User className="w-10 h-10 text-white" />
              </div>
              <CardTitle style={{ color: "#2E2622" }}>
                {user.displayName || user.full_name}
              </CardTitle>
              <p className="text-sm" style={{ color: "#2E2622", opacity: 0.6 }}>
                {user.email}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Nome de Exibição</Label>
                <Input
                  value={dados.displayName}
                  onChange={(e) => setDados({...dados, displayName: e.target.value})}
                  disabled={!editando}
                  className="mt-1"
                />
              </div>

              <div>
                <Label className="flex items-center gap-2">
                  <Heart className="w-4 h-4" style={{ color: "#E66959" }} />
                  Código do Casal
                </Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    value={user.pairCode || "Não gerado"}
                    disabled
                    className="flex-1"
                  />
                  <Button
                    onClick={handleCopiarCodigo}
                    variant="outline"
                    className="rounded-full"
                    disabled={!user.pairCode}
                  >
                    {copiado ? (
                      <CheckCircle2 className="w-4 h-4" style={{ color: "#32CD32" }} />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div 
                className="p-4 rounded-xl"
                style={{ backgroundColor: "#2E2622" + "05" }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Crown className="w-5 h-5" style={{ color: "#E66959" }} />
                    <span className="font-semibold" style={{ color: "#2E2622" }}>
                      Status da Assinatura
                    </span>
                  </div>
                  <Button
                    onClick={() => navigate(createPageUrl("GerenciarAssinatura"))}
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                  >
                    Gerenciar
                  </Button>
                </div>
                <p className="text-sm" style={{ color: "#2E2622", opacity: 0.7 }}>
                  {temPremium ? (
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      Plano {user.subscription?.plan === "monthly" || user.subscription?.plan === "mensal" ? "Mensal" : "Anual"} ativo
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-gray-400" />
                      Sem plano ativo
                    </span>
                  )}
                </p>
              </div>

              {editando ? (
                <div className="flex gap-3">
                  <Button
                    onClick={handleSalvar}
                    className="flex-1 rounded-full"
                    style={{ backgroundColor: "#E66959" }}
                  >
                    Salvar
                  </Button>
                  <Button
                    onClick={() => setEditando(false)}
                    variant="outline"
                    className="flex-1 rounded-full"
                  >
                    Cancelar
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={() => setEditando(true)}
                  className="w-full rounded-full"
                  style={{ backgroundColor: "#E66959" }}
                >
                  Editar Perfil
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Seção de Notificações REMOVIDA */}
          {/* The entire Card component for "Preferências de Notificação" was removed from here. */}

          <Card className="border-none shadow-xl">
            <CardContent className="pt-6 space-y-3">
              <Button
                onClick={() => navigate(createPageUrl("Termoseuso"))}
                variant="outline"
                className="w-full rounded-full"
              >
                Termos de Uso
              </Button>
              <Button
                onClick={() => navigate(createPageUrl("PoliticaPrivacidade"))}
                variant="outline"
                className="w-full rounded-full"
              >
                Política de Privacidade
              </Button>
              <Button
                onClick={handleLogout}
                variant="outline"
                className="w-full rounded-full border-red-200 text-red-600 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sair da Conta
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}