
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Heart, Mail, Lock, ArrowLeft, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { routeGuardOnce } from "../components/utils/coupleCode";

function gerarPairCode() {
  const numero = Math.floor(100000 + Math.random() * 900000);
  return `CASEI-${numero}`;
}

export default function ContaAssinatura() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const initialMode = urlParams.get("mode") || "criar";
  
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Verificar se já está logado e tem pendingRedirect
  useEffect(() => {
    const checkAuthAndRedirect = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (isAuth) {
          const pendingRedirect = localStorage.getItem('casei_pending_redirect');
          if (pendingRedirect) {
            localStorage.removeItem('casei_pending_redirect');
            navigate(pendingRedirect);
          } else {
            navigate(createPageUrl("VerificandoAssinatura"));
          }
        }
      } catch (error) {
        // Usuário não autenticado, continua na página
      }
    };

    checkAuthAndRedirect();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (mode === "criar") {
      if (senha !== confirmarSenha) {
        setError("As senhas não coincidem");
        return;
      }

      if (senha.length < 6) {
        setError("A senha deve ter pelo menos 6 caracteres");
        return;
      }

      if (!nomeCompleto.trim()) {
        setError("Por favor, informe seu nome completo");
        return;
      }
    }

    setLoading(true);

    try {
      if (mode === "criar") {
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const pairCode = gerarPairCode();
        
        await base44.auth.updateMe({
          displayName: nomeCompleto,
          pairCode: pairCode,
          coupleCode: pairCode, // Added coupleCode here
          coupleId: null,
          isPrimary: true,
          isPremium: false,
          subscription: {
            status: "inactive",
            plan: null,
            renewsAt: null
          },
          prefs: {
            notifications: {
              enabled: true,
              hour: "08:00"
            }
          }
        });
        
        setMode("login");
        setError("");
        setSenha("");
        setConfirmarSenha("");
        setNomeCompleto("");
      } else {
        // Login
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Verificar se tem pendingRedirect
        const pendingRedirect = localStorage.getItem('casei_pending_redirect');
        if (pendingRedirect) {
          localStorage.removeItem('casei_pending_redirect');
          navigate(pendingRedirect);
        } else {
          routeGuardOnce('login_to_verify', navigate, createPageUrl("VerificandoAssinatura"));
        }
      }
    } catch (err) {
      setError("Erro ao processar sua solicitação. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen flex flex-col py-8 px-4"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <div className="max-w-md mx-auto w-full">
        <Button
          variant="ghost"
          onClick={() => navigate(createPageUrl("HomePage"))}
          className="mb-6"
          style={{ color: "#2E2622" }}
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Voltar
        </Button>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="border-none shadow-xl">
            <CardHeader className="text-center pb-4">
              <div 
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: "#E66959" }}
              >
                <Heart className="w-8 h-8 text-white fill-white" />
              </div>
              <CardTitle className="text-2xl" style={{ color: "#2E2622" }}>
                {mode === "criar" ? "Criar Conta" : "Bem-vindo de volta"}
              </CardTitle>
              <CardDescription>
                {mode === "criar" 
                  ? "Comece sua jornada espiritual juntos"
                  : "Entre para continuar sua jornada"
                }
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "criar" && (
                  <div className="space-y-2">
                    <Label htmlFor="nome" style={{ color: "#2E2622" }}>
                      Nome Completo
                    </Label>
                    <Input
                      id="nome"
                      type="text"
                      value={nomeCompleto}
                      onChange={(e) => setNomeCompleto(e.target.value)}
                      placeholder="Seu nome completo"
                      required
                      className="h-12 rounded-full"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email" style={{ color: "#2E2622" }}>
                    E-mail
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: "#2E2622", opacity: 0.4 }} />
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seu@email.com"
                      required
                      className="pl-10 h-12 rounded-full"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="senha" style={{ color: "#2E2622" }}>
                    Senha
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: "#2E2622", opacity: 0.4 }} />
                    <Input
                      id="senha"
                      type="password"
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="pl-10 h-12 rounded-full"
                    />
                  </div>
                </div>

                {mode === "criar" && (
                  <div className="space-y-2">
                    <Label htmlFor="confirmar" style={{ color: "#2E2622" }}>
                      Confirmar Senha
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: "#2E2622", opacity: 0.4 }} />
                      <Input
                        id="confirmar"
                        type="password"
                        value={confirmarSenha}
                        onChange={(e) => setConfirmarSenha(e.target.value)}
                        placeholder="••••••••"
                        required
                        className="pl-10 h-12 rounded-full"
                      />
                    </div>
                  </div>
                )}

                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 rounded-full text-base font-semibold"
                  style={{ backgroundColor: "#E66959" }}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    mode === "criar" ? "Criar Conta" : "Entrar"
                  )}
                </Button>

                <div className="text-center pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setMode(mode === "criar" ? "login" : "criar");
                      setError("");
                      setSenha("");
                      setConfirmarSenha("");
                      setNomeCompleto("");
                    }}
                    className="text-sm font-medium"
                    style={{ color: "#E66959" }}
                  >
                    {mode === "criar" 
                      ? "Já tem conta? Faça login"
                      : "Não tem conta? Criar agora"
                    }
                  </button>
                  
                  {mode === "login" && (
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => navigate(createPageUrl("EsqueceuSenha"))}
                        className="text-sm"
                        style={{ color: "#2E2622", opacity: 0.6 }}
                      >
                        Esqueceu sua senha?
                      </button>
                    </div>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
