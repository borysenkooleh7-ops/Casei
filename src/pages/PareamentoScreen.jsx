import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Copy, Users, Heart, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function PareamentoScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [couple, setCouple] = useState(null);
  const [codigoParceiro, setCodigoParceiro] = useState("");
  const [copiado, setCopiado] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mostrarBanner, setMostrarBanner] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [pairCode, setPairCode] = useState(null);
  const [loadingCode, setLoadingCode] = useState(true);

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
        const me = await base44.auth.me();
        if (!me?.id) return;
        
        setUser(me);
        
        // Gerar pairCode
        setLoadingCode(true);
        try {
          const resp = await base44.functions.invoke('generateUserPairCode', {
            userId: me.id
          });
          setPairCode(resp?.data?.code || me.pairCode || null);
        } catch (e) {
          console.error('[PareamentoScreen] generateUserPairCode falhou:', e);
          setPairCode(me.pairCode || null);
        } finally {
          setLoadingCode(false);
        }
        
        // Mostrar banner se acabou de ativar Premium
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get("from") === "premium") {
          setMostrarBanner(true);
        }
        
        // Carregar couple se existir
        if (me.coupleId) {
          try {
            const couples = await base44.entities.Couple.list();
            const meuCasal = couples.find(c => c.id === me.coupleId);
            setCouple(meuCasal);
          } catch (e) {
            console.log('[PareamentoScreen] Erro ao carregar couple:', e);
          }
        }
      } catch (error) {
        console.error("Erro ao carregar usuário:", error);
        setLoadingCode(false);
      }
    };

    loadUser();
  }, [navigate, location]);

  const copiarCodigo = () => {
    if (pairCode) {
      navigator.clipboard.writeText(pairCode);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    }
  };

  const validarEParear = async () => {
    if (!codigoParceiro.trim()) {
      setError("Por favor, digite o código do seu parceiro.");
      return;
    }

    if (!user?.id) {
      setError("Usuário não autenticado");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Chamar função de pareamento
      await base44.functions.invoke('pairWithCode', {
        partnerUserId: user.id,
        code: codigoParceiro.trim().toUpperCase()
      });

      console.log("Pareamento concluído!");
      
      // Limpar flag de redirecionamento pendente
      localStorage.removeItem('casei_pending_redirect');
      
      // Redirecionar para Dashboard
      setTimeout(() => {
        navigate(createPageUrl("Dashboard"), { replace: true });
      }, 1000);
      
    } catch (error) {
      console.error("Erro ao parear:", error);
      
      const errorMsg = error?.response?.data?.error || error?.message || '';
      
      if (errorMsg === 'CodigoInvalido') {
        setError("Código inválido ou já utilizado.");
      } else if (errorMsg === 'CodigoDoMesmoUsuario') {
        setError("Você tentou usar o seu próprio código.");
      } else {
        setError("Não foi possível parear agora. Tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!user || loadingCode) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#F7EADF" }}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: "#E66959" }} />
      </div>
    );
  }

  const temPremium = (
    couple?.premium === true ||
    user?.isPremium === true ||
    user?.subscription === 'premium' ||
    user?.subscription?.status === 'active'
  );

  return (
    <div 
      className="min-h-screen flex flex-col py-8 px-4"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <div className="max-w-lg mx-auto w-full">
        {showDebug && (
          <Card className="mb-4 border-2 border-dashed border-yellow-500 bg-yellow-50">
            <CardContent className="py-3">
              <p className="text-xs font-mono mb-2"><strong>🔍 DEBUG:</strong></p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <Badge variant="outline">id: {user.id?.slice(0, 8)}</Badge>
                <Badge variant="outline">coupleId: {user.coupleId?.slice(0, 8) || "❌"}</Badge>
                <Badge variant="outline">pairCode: {pairCode || "❌"}</Badge>
                <Badge variant="outline">couple.premium: {couple?.premium ? "✅" : "❌"}</Badge>
                <Badge variant="outline">user.isPremium: {user.isPremium ? "✅" : "❌"}</Badge>
                <Badge variant="outline" className="col-span-2">
                  subscription: {user.subscription?.status || user.subscription || "none"}
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}

        {mostrarBanner && (
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="mb-6"
          >
            <Alert className="border-none" style={{ backgroundColor: "#32CD32" + "20" }}>
              <CheckCircle2 className="h-5 w-5" style={{ color: "#32CD32" }} />
              <AlertDescription className="ml-2" style={{ color: "#2E2622" }}>
                <strong>Premium ativado!</strong> Agora você pode parear com seu parceiro(a) para compartilhar o acesso.
              </AlertDescription>
            </Alert>
          </motion.div>
        )}

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-8"
        >
          <div 
            className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
            style={{ backgroundColor: "#E66959" }}
          >
            <Users className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: "#2E2622" }}>
            Conecte-se com seu Parceiro
          </h1>
          <p style={{ color: "#2E2622", opacity: 0.7 }}>
            Compartilhe seu código ou insira o código do seu parceiro
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="space-y-6"
        >
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: "#2E2622" }}>
                <Heart className="w-5 h-5" style={{ color: "#E66959" }} />
                Seu Código de Pareamento
              </CardTitle>
              <CardDescription>
                Compartilhe este código com seu parceiro(a)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div 
                className="p-6 rounded-xl text-center"
                style={{ backgroundColor: "#E66959" + "10" }}
              >
                <p className="text-sm mb-2" style={{ color: "#2E2622", opacity: 0.7 }}>
                  Seu código único:
                </p>
                <p className="text-3xl font-bold mb-4" style={{ color: "#E66959" }}>
                  {pairCode || "Gerando..."}
                </p>
                <Button
                  onClick={copiarCodigo}
                  variant="outline"
                  disabled={!pairCode}
                  className="rounded-full"
                  style={{ 
                    borderColor: "#E66959",
                    color: "#E66959"
                  }}
                >
                  {copiado ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copiar Código
                    </>
                  )}
                </Button>
              </div>

              <Alert className="border-none" style={{ backgroundColor: "#FFF8E7" }}>
                <AlertDescription style={{ color: "#2E2622" }}>
                  💡 <strong>Como funciona:</strong> Seu parceiro(a) deve inserir este código na seção abaixo para conectar os perfis.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: "#2E2622" }}>
                <Users className="w-5 h-5" style={{ color: "#E66959" }} />
                Tem o Código do seu Parceiro?
              </CardTitle>
              <CardDescription>
                Digite o código que seu parceiro(a) compartilhou
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                type="text"
                placeholder="Digite o código (ex: CASEI-123456)"
                value={codigoParceiro}
                onChange={(e) => setCodigoParceiro(e.target.value.toUpperCase())}
                className="text-center text-lg font-mono uppercase"
                disabled={loading}
                maxLength={12}
              />

              {error && (
                <Alert className="border-none" style={{ backgroundColor: "#DC143C" + "10" }}>
                  <AlertCircle className="h-4 w-4" style={{ color: "#DC143C" }} />
                  <AlertDescription className="ml-2" style={{ color: "#2E2622" }}>
                    {error}
                  </AlertDescription>
                </Alert>
              )}

              <Button
                onClick={validarEParear}
                disabled={loading || !codigoParceiro.trim()}
                className="w-full h-12 rounded-full text-base font-semibold"
                style={{ backgroundColor: "#E66959" }}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Conectando...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5 mr-2" />
                    Parear
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {temPremium && (
            <Alert className="border-none" style={{ backgroundColor: "#E66959" + "10" }}>
              <Heart className="h-5 w-5" style={{ color: "#E66959" }} />
              <AlertDescription className="ml-2" style={{ color: "#2E2622" }}>
                <strong>💎 Você tem Premium!</strong> Ao parear, seu parceiro(a) também terá acesso a todos os recursos Premium.
              </AlertDescription>
            </Alert>
          )}

          <div className="text-center pt-4">
            <Button
              variant="outline"
              onClick={() => {
                localStorage.removeItem('casei_pending_redirect');
                navigate(createPageUrl("Dashboard"));
              }}
              className="rounded-full"
            >
              Pular por enquanto
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}