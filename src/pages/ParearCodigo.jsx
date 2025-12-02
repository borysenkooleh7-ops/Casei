import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Heart, Loader2, ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export default function ParearCodigo() {
  const navigate = useNavigate();
  const [codigo, setCodigo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [debugInfo, setDebugInfo] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const me = await base44.auth.me();
        if (!me?.id) {
          navigate(createPageUrl("HomePage"));
          return;
        }
        setUser(me);
        
        console.log('[ParearCodigo] 👤 Usuário carregado:', {
          id: me.id.slice(0, 8),
          email: me.email,
          hasCoupleId: !!me.coupleId
        });
      } catch (error) {
        console.error("[ParearCodigo] ❌ Erro ao carregar usuário:", error);
        navigate(createPageUrl("HomePage"));
      }
    };
    loadUser();
  }, [navigate]);

  const handleParear = async () => {
    setError("");
    setDebugInfo(null);

    if (!codigo.trim()) {
      setError("Por favor, insira o código do casal");
      return;
    }

    if (!user?.id) {
      setError("Usuário não autenticado");
      return;
    }

    setLoading(true);
    
    const codeUpper = codigo.trim().toUpperCase();
    
    console.log('[ParearCodigo] 🚀 Iniciando pareamento:', {
      userId: user.id.slice(0, 8),
      code: codeUpper
    });

    try {
      // Chamar função de pareamento
      const response = await base44.functions.invoke('pairWithCode', {
        partnerUserId: user.id,
        code: codeUpper
      });

      console.log('[ParearCodigo] 📨 Resposta:', response);

      if (!response?.data?.coupleId) {
        throw new Error('Resposta inválida da função');
      }

      console.log('[ParearCodigo] ✅ Pareamento concluído!');
      
      // Atualizar usuário local
      await base44.auth.updateMe({
        coupleId: response.data.coupleId
      });

      // Limpar flag de redirecionamento pendente
      localStorage.removeItem('casei_pending_redirect');
      
      // Redirecionar para Dashboard
      setTimeout(() => {
        navigate(createPageUrl("Dashboard"), { replace: true });
      }, 1000);
      
    } catch (err) {
      console.error('[ParearCodigo] ❌ Erro ao parear:', err);
      
      const errorMsg = err?.response?.data?.error || err?.message || '';
      
      console.log('[ParearCodigo] Detalhes do erro:', {
        errorMsg,
        response: err?.response?.data,
        status: err?.response?.status
      });
      
      setDebugInfo({
        code: codeUpper,
        userId: user.id.slice(0, 8),
        errorMsg
      });
      
      if (errorMsg === 'CodigoInvalido') {
        setError("Código inválido ou já utilizado. Verifique com seu parceiro(a).");
      } else if (errorMsg === 'CodigoDoMesmoUsuario') {
        setError("Você tentou usar o seu próprio código.");
      } else if (errorMsg.includes('Parceiro não encontrado')) {
        setError("Usuário não encontrado no sistema.");
      } else {
        setError("Não foi possível parear agora. Verifique o código e tente novamente.");
      }
      
      setLoading(false);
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
      className="min-h-screen flex flex-col py-8 px-4"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <div className="max-w-md mx-auto w-full">
        <Button
          variant="ghost"
          onClick={() => navigate(createPageUrl("TelaBoasVindas"))}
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
                Código do Casal
              </CardTitle>
              <p className="text-sm mt-2" style={{ color: "#2E2622", opacity: 0.7 }}>
                Insira o código que seu parceiro(a) compartilhou com você
              </p>
            </CardHeader>

            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="codigo" style={{ color: "#2E2622" }}>
                  Código de Pareamento
                </Label>
                <Input
                  id="codigo"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                  placeholder="CASEI-123456"
                  className="mt-2 h-12 rounded-full text-center text-lg font-mono uppercase"
                  maxLength={12}
                  disabled={loading}
                />
              </div>

              {error && (
                <>
                  <Alert className="border-none" style={{ backgroundColor: "#DC143C" + "10" }}>
                    <AlertCircle className="h-4 w-4" style={{ color: "#DC143C" }} />
                    <AlertDescription className="ml-2" style={{ color: "#2E2622" }}>
                      {error}
                    </AlertDescription>
                  </Alert>
                  
                  {debugInfo && (
                    <div className="mt-3 p-3 bg-gray-100 rounded-lg text-left">
                      <p className="text-xs font-mono text-gray-600">
                        <strong>🔍 Debug:</strong><br />
                        Código: {debugInfo.code}<br />
                        User ID: {debugInfo.userId}<br />
                        Erro: {debugInfo.errorMsg}
                      </p>
                      <p className="text-xs mt-2 text-gray-500">
                        💡 Abra o Console (F12) para ver logs detalhados
                      </p>
                    </div>
                  )}
                </>
              )}

              {loading && (
                <Alert className="border-none" style={{ backgroundColor: "#E66959" + "10" }}>
                  <Loader2 className="h-4 w-4 animate-spin" style={{ color: "#E66959" }} />
                  <AlertDescription className="ml-2" style={{ color: "#2E2622" }}>
                    Conectando com seu parceiro(a)...
                  </AlertDescription>
                </Alert>
              )}

              <Button
                onClick={handleParear}
                disabled={loading || !codigo.trim()}
                className="w-full h-12 rounded-full text-base font-semibold"
                style={{ backgroundColor: "#E66959" }}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Pareando...
                  </>
                ) : (
                  <>
                    <Heart className="w-5 h-5 mr-2" />
                    Parear Agora
                  </>
                )}
              </Button>

              <div 
                className="p-4 rounded-xl text-sm text-center"
                style={{ backgroundColor: "#2E2622" + "05" }}
              >
                <p style={{ color: "#2E2622", opacity: 0.8 }}>
                  💡 <strong>Dica:</strong> Peça para seu parceiro(a) acessar o perfil 
                  dele no app e compartilhar o código com você.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}