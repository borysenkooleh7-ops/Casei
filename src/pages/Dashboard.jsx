import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User, Heart, LogOut, Calendar, Crown, Copy, CheckCircle2, RefreshCw, Loader2, HelpCircle } from "lucide-react";
import { motion } from "framer-motion";
import { clearLocksOnLogout } from "../components/utils/coupleCode";
import { useAuth } from "../components/utils/useAuth";

const dashboardCards = [
  {
    title: "Devocional do Dia",
    description: "Reflexão bíblica para casais",
    icon: Heart,
    color: "#E66959",
    page: "DevotionalScreen",
    premium: true
  },
  {
    title: "Pontuação do Amor",
    description: "Veja o progresso de vocês",
    icon: Heart,
    color: "#E4C188",
    page: "PontuacaoAmor",
    premium: true
  },
  {
    title: "Alvos do Casal",
    description: "Metas compartilhadas",
    icon: Calendar,
    color: "#E66959",
    page: "AlvosDoCasal",
    premium: true
  },
  {
    title: "Artigos para o Casal",
    description: "Conselhos e reflexões práticas",
    icon: Heart,
    color: "#E4C188",
    page: "TelaArtigosCasal",
    premium: true
  },
  {
    title: "Como você está?",
    description: "Registre suas emoções",
    icon: Heart,
    color: "#E66959",
    page: "EmocoesdoCasal",
    premium: true
  },
  {
    title: "Desafio do Casal",
    description: "Fortaleça seu relacionamento",
    icon: Calendar,
    color: "#E66959",
    page: "Desafio",
    premium: true
  },
  {
    title: "Agenda do Casal",
    description: "Organize momentos especiais",
    icon: Calendar,
    color: "#E66959",
    page: "AgendaCompartilhada",
    premium: true
  },
  {
    title: "Bíblia",
    description: "Palavra de Deus",
    icon: Heart,
    color: "#E66959",
    page: "Biblia",
    premium: true
  }
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, couple, partner: parceiro, hasPremium: podeUsarPremium, isPaired: estaPareado, isLoading: loadingAuth } = useAuth();
  const [desativando, setDesativando] = useState(false);
  const [totalPoints, setTotalPoints] = useState(0);
  const [currentBadge, setCurrentBadge] = useState(null);
  const [copiado, setCopiado] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [pairCode, setPairCode] = useState(null);
  const [loadingCode, setLoadingCode] = useState(true);
  const [errCode, setErrCode] = useState(null);

  // Verificar se deve mostrar debug
  useEffect(() => {
    const qp = new URLSearchParams(window.location.search);
    const byQuery = qp.get('debug') === '1';
    const byLS = localStorage.getItem('casei_debug') === 'true';
    setShowDebug(byQuery || byLS);
  }, []);

  // Gerenciar pairCode e pontuação
  useEffect(() => {
    if (!user?.id) return;

    console.log('[Dashboard] 👤 Usuário carregado:', {
      id: user.id.slice(0, 8),
      email: user.email,
      isPremium: user.isPremium,
      hasCoupleId: !!user.coupleId,
      hasPairCode: !!user.pairCode,
      pairCode: user.pairCode
    });

    // Gerenciar pairCode
    if (podeUsarPremium) {
      if (user.pairCode && user.pairCode.trim()) {
        setPairCode(user.pairCode);
        setLoadingCode(false);
      } else {
        setLoadingCode(true);
        setErrCode(null);
        
        base44.functions.invoke('generateUserPairCode', { userId: user.id })
          .then(resp => {
            const code = resp?.data?.code || null;
            if (code) {
              setPairCode(code);
            } else {
              setErrCode('Falha ao gerar código.');
            }
          })
          .catch(e => {
            console.error('[Dashboard] ❌ generateUserPairCode falhou:', e);
            setErrCode('Erro ao gerar código.');
          })
          .finally(() => setLoadingCode(false));
      }
    } else {
      setLoadingCode(false);
    }

    // Sincronizar premium (não bloqueante)
    base44.functions.invoke('syncCouplePremium', { userId: user.id, email: user.email }).catch(() => {});

    // Carregar pontuação se pareado
    if (estaPareado && parceiro?.id) {
      import("../components/utils/lovePoints").then(({ getTotalPoints, getUnlockedBadges }) => {
        getTotalPoints(user.id, parceiro.id).then(points => {
          setTotalPoints(points);
          getUnlockedBadges(points).then(badges => {
            if (badges.length > 0) {
              setCurrentBadge(badges[badges.length - 1]);
            }
          });
        }).catch(() => {});
      }).catch(() => {});
    }
  }, [user?.id, podeUsarPremium, estaPareado, parceiro?.id]);

  const tentarNovamente = async () => {
    if (!user?.id) return;
    
    console.log('[Dashboard] 🔄 Tentando gerar pairCode novamente...');
    
    setLoadingCode(true);
    setErrCode(null);
    
    try {
      const resp = await base44.functions.invoke('generateUserPairCode', {
        userId: user.id
      });
      
      const codeFromFunction = resp?.data?.code || null;
      
      if (codeFromFunction) {
        setPairCode(codeFromFunction);
        console.log('[Dashboard] ✅ pairCode gerado:', codeFromFunction);
        
        const meUpdated = await base44.auth.me();
        setUser(meUpdated);
      } else {
        setErrCode('Não foi possível gerar o código.');
      }
    } catch (e) {
      console.error('[Dashboard] ❌ Erro ao tentar novamente:', e);
      setErrCode('Não foi possível gerar o código.');
    } finally {
      setLoadingCode(false);
    }
  };

  const handleDesativarPremium = async () => {
    if (!confirm("Tem certeza que deseja desativar o Premium? Isso afetará seu parceiro(a) também.")) return;
    
    setDesativando(true);
    try {
      if (user.coupleId) {
        const couples = await base44.entities.Couple.list();
        const foundCouple = couples.find(c => c.id === user.coupleId);
        
        if (foundCouple) {
          await base44.entities.Couple.update(foundCouple.id, {
            premiumActive: false,
            premium: false,
            activePlan: null,
            renewalDate: null
          });
        }
      }

      await base44.auth.updateMe({
        isPremium: false,
        subscription: {
          status: "inactive",
          plan: null,
          renewsAt: null
        }
      });

      window.location.reload();
    } catch (error) {
      console.error("Erro ao desativar:", error);
      alert("Houve um erro ao desativar o Premium. Tente novamente.");
      setDesativando(false);
    }
  };

  const handleCardClick = (card) => {
    if (card.premium && !podeUsarPremium) {
      navigate(createPageUrl("AssinaturaPlano"));
      return;
    }
    
    navigate(createPageUrl(card.page));
  };

  const copiarCodigo = () => {
    if (pairCode) {
      navigator.clipboard.writeText(pairCode);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    }
  };

  const handleLogout = () => {
    clearLocksOnLogout(user?.id);
    base44.auth.logout();
  };

  if (loadingAuth || !user) {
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
      <div className="max-w-4xl mx-auto">
        {showDebug && (
          <Card className="mb-6 border-2 border-dashed border-yellow-500 bg-yellow-50">
            <CardContent className="py-4">
              <p className="text-xs font-mono mb-3"><strong>🔍 DEBUG INFO:</strong></p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <Badge variant="outline">coupleId: {user.coupleId?.slice(0, 8) || "❌"}</Badge>
                <Badge variant="outline">pairCode: {pairCode || "❌"}</Badge>
                <Badge variant="outline">user.isPremium: {user.isPremium ? "✅" : "❌"}</Badge>
                <Badge variant="outline">couple.premium: {couple?.premium ? "✅" : "❌"}</Badge>
                <Badge variant="outline" className="col-span-2">
                  subscription.status: {user.subscription?.status || user.subscription || "none"}
                </Badge>
                <Badge variant="outline" className="col-span-2">
                  podeUsarPremium: {podeUsarPremium ? "✅" : "❌"}
                </Badge>
                <Badge variant="outline" className="col-span-2">
                  estaPareado: {estaPareado ? "✅" : "❌"}
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}

        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold mb-1" style={{ color: "#2E2622" }}>
                Olá, {user.displayName || user.full_name || "Casal"}! 👋
              </h1>
              
              <div className="flex items-center gap-2 text-sm" style={{ color: "#2E2622", opacity: 0.7 }}>
                {estaPareado && parceiro ? (
                  <span className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    Conectado com {parceiro.displayName || parceiro.full_name || "seu parceiro"}
                  </span>
                ) : (
                  <span className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    Modo solo
                  </span>
                )}
              </div>
              {podeUsarPremium && (
                <p className="text-sm flex items-center gap-2 mt-1">
                  <Crown className="w-4 h-4" style={{ color: "#E66959" }} />
                  <span style={{ color: "#E66959" }}>
                    {estaPareado ? "Premium compartilhado ativo" : "Plano Premium ativo"}
                  </span>
                </p>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(createPageUrl("PerfilUsuario"))}
              className="rounded-full"
            >
              <User className="w-6 h-6" style={{ color: "#2E2622" }} />
            </Button>
          </div>

          {/* Card de Código de Pareamento - APENAS para usuário Premium não pareado */}
          {podeUsarPremium && !estaPareado && (
            <Card className="border-none shadow-lg mb-4" style={{ backgroundColor: "#E66959" + "15" }}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <p className="font-semibold text-sm mb-1" style={{ color: "#2E2622" }}>
                      Compartilhe seu código com seu parceiro(a)
                    </p>
                    {loadingCode ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" style={{ color: "#E66959" }} />
                        <p className="text-sm" style={{ color: "#2E2622", opacity: 0.7 }}>Gerando código...</p>
                      </div>
                    ) : pairCode ? (
                      <p className="text-xl font-bold" style={{ color: "#E66959" }}>{pairCode}</p>
                    ) : (
                      <div className="flex flex-col gap-2">
                        <p className="text-sm" style={{ color: "#DC143C" }}>
                          {errCode || 'Código indisponível.'}
                        </p>
                        <Button
                          onClick={tentarNovamente}
                          size="sm"
                          variant="outline"
                          className="rounded-full w-fit"
                        >
                          <RefreshCw className="w-3 h-3 mr-1" />
                          Tentar novamente
                        </Button>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={copiarCodigo}
                      size="sm"
                      variant="outline"
                      className="rounded-full"
                      disabled={!pairCode}
                    >
                      {copiado ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 mr-1" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 mr-1" />
                          Copiar
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Card de Pontuação do Amor */}
        {estaPareado && podeUsarPremium && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15 }}
          >
            <Card 
              className="border-none shadow-xl mb-6 cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105"
              style={{ background: "linear-gradient(135deg, #E4C188 0%, #D4A574 100%)" }}
              onClick={() => navigate(createPageUrl("Conquistas"))}
            >
              <CardContent className="py-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Heart className="w-6 h-6 text-white fill-white" />
                      <Crown className="w-5 h-5 text-white fill-white" /> 
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium mb-1">
                        Pontuação do Amor ❤️
                      </p>
                      <h3 className="text-3xl font-bold text-white mb-1">
                        {totalPoints.toLocaleString()} pontos
                      </h3>
                      {currentBadge && (
                        <p className="text-white text-sm">
                          {currentBadge.icon} {currentBadge.badgeName}
                        </p>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="rounded-full bg-white text-[#E4C188] hover:bg-white/90"
                  >
                    Ver Conquistas
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {dashboardCards.map((card, index) => (
            <motion.div
              key={card.title}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card 
                className="cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105 border-none overflow-hidden"
                onClick={() => handleCardClick(card)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div 
                      className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: card.color + "20" }}
                    >
                      <card.icon className="w-6 h-6" style={{ color: card.color }} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1" style={{ color: "#2E2622" }}>
                        {card.title}
                      </h3>
                      <p className="text-sm" style={{ color: "#2E2622", opacity: 0.6 }}>
                        {card.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Quick Links */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex gap-3 justify-center flex-wrap"
        >
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(createPageUrl("Suporte"))}
            className="rounded-full"
          >
            <HelpCircle className="w-4 h-4 mr-2" />
            Suporte
          </Button>
          {podeUsarPremium && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleDesativarPremium}
              disabled={desativando}
              className="rounded-full"
              style={{ borderColor: "#DC143C", color: "#DC143C" }}
            >
              {desativando ? "Desativando..." : "🔓 Desativar Premium"}
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="rounded-full"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </motion.div>
      </div>
    </div>
  );
}