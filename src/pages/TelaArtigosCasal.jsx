
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Heart, Bookmark, Share2, Book, MessageCircle, Users, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const temas = [
  { id: "perdao", nome: "Perdão", icone: "🕊️", cor: "#9370DB", icon: Heart },
  { id: "linguagens_amor", nome: "5 Linguagens do Amor", icone: "💌", cor: "#FF69B4", icon: Heart },
  { id: "temperamentos", nome: "Temperamentos", icone: "🔥", cor: "#E66959", icon: Users },
  { id: "casais_biblia", nome: "Casais da Bíblia", icone: "✝️", cor: "#4169E1", icon: Book },
  { id: "comunicacao", nome: "Comunicação", icone: "💬", cor: "#32CD32", icon: MessageCircle }
];

export default function TelaArtigosCasal() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [temaSelecionado, setTemaSelecionado] = useState(null);
  const [artigoSelecionado, setArtigoSelecionado] = useState(null);
  const [favoritado, setFavoritado] = useState(false);
  const [compartilhando, setCompartilhando] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
      } catch (error) {
        console.error("Erro ao carregar usuário:", error);
      }
    };
    loadUser();
  }, []);

  const { data: artigos, isLoading } = useQuery({
    queryKey: ['artigos_casal'],
    queryFn: () => base44.entities.ArtigosCasal.list('-dataPublicacao'),
    initialData: []
  });

  const { data: favoritos } = useQuery({
    queryKey: ['favoritos_artigos', user?.id],
    queryFn: () => base44.entities.FavoritosArtigos.filter({ userId: user.id }),
    enabled: !!user,
    initialData: []
  });

  // Verificar se o artigo atual está favoritado
  useEffect(() => {
    if (artigoSelecionado && favoritos) {
      const jaFavoritado = favoritos.some(f => f.articleId === artigoSelecionado.id);
      setFavoritado(jaFavoritado);
    }
  }, [artigoSelecionado, favoritos]);

  const favoritarMutation = useMutation({
    mutationFn: async () => {
      if (!user) {
        navigate(createPageUrl("ContaAssinatura") + "?mode=login");
        return;
      }

      const favoritoExistente = favoritos.find(f => f.articleId === artigoSelecionado.id);

      if (favoritoExistente) {
        // Remover dos favoritos
        await base44.entities.FavoritosArtigos.delete(favoritoExistente.id);
        return { action: 'removed' };
      } else {
        // Adicionar aos favoritos
        await base44.entities.FavoritosArtigos.create({
          userId: user.id,
          articleId: artigoSelecionado.id,
          title: artigoSelecionado.titulo,
          dateAdded: new Date().toISOString()
        });
        return { action: 'added' };
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['favoritos_artigos'] });
      
      if (data?.action === 'added') {
        alert("✅ Artigo adicionado aos favoritos!");
      } else if (data?.action === 'removed') {
        alert("❌ Artigo removido dos favoritos.");
      }
    },
    onError: (error) => {
      console.error("Erro ao favoritar:", error);
      alert("❌ Erro ao processar favorito. Tente novamente.");
    }
  });

  const handleFavoritar = () => {
    if (!user) {
      navigate(createPageUrl("ContaAssinatura") + "?mode=login");
      return;
    }
    favoritarMutation.mutate();
  };

  const handleCompartilhar = async () => {
    if (!user) {
      navigate(createPageUrl("ContaAssinatura") + "?mode=login");
      return;
    }

    setCompartilhando(true);

    const tema = temas.find(t => t.id === artigoSelecionado.tema);
    const textoCompartilhar = `Olha este artigo que me abençoou no app Casei 💕\n\n"${artigoSelecionado.titulo}"\n\n${tema?.icone} Categoria: ${tema?.nome}\n\nDisponível no app Casei 🙏`;

    try {
      // Verificar se o navegador suporta Web Share API
      if (navigator.share) {
        await navigator.share({
          title: artigoSelecionado.titulo,
          text: textoCompartilhar,
          url: window.location.href
        });
        // Compartilhamento concluído com sucesso
      } else {
        // Navegador não suporta compartilhamento nativo
        alert("❌ Compartilhamento não disponível neste dispositivo.");
      }
    } catch (error) {
      // Usuário cancelou o compartilhamento ou ocorreu erro
      if (error.name === 'AbortError') {
        // Usuário apenas cancelou, não fazer nada
        console.log("Compartilhamento cancelado pelo usuário");
      } else {
        console.error("Erro ao compartilhar:", error);
        alert("❌ Erro ao compartilhar. Tente novamente.");
      }
    } finally {
      setCompartilhando(false);
    }
  };

  const artigosFiltrados = temaSelecionado
    ? artigos.filter(a => a.tema === temaSelecionado)
    : artigos;

  const handleVoltarTemas = () => {
    setTemaSelecionado(null);
    setArtigoSelecionado(null);
  };

  const handleVoltarLista = () => {
    setArtigoSelecionado(null);
  };

  if (artigoSelecionado) {
    const tema = temas.find(t => t.id === artigoSelecionado.tema);
    
    return (
      <div className="min-h-screen py-6 px-4" style={{ backgroundColor: "#F7EADF" }}>
        <div className="max-w-3xl mx-auto">
          <Button
            variant="ghost"
            onClick={handleVoltarLista}
            className="mb-4 hover:bg-transparent"
            style={{ color: "#3F3F3F" }}
          >
            <ArrowLeft className="w-5 h-5 mr-2" style={{ color: "#E4C188" }} />
            Voltar
          </Button>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
          >
            {artigoSelecionado.imagem && (
              <div 
                className="w-full h-64 rounded-2xl mb-6 bg-cover bg-center"
                style={{ backgroundImage: `url(${artigoSelecionado.imagem})` }}
              />
            )}

            <Card className="border-none shadow-xl mb-6">
              <CardHeader>
                <Badge 
                  className="w-fit mb-3"
                  style={{ 
                    backgroundColor: tema?.cor + "20",
                    color: tema?.cor
                  }}
                >
                  {tema?.icone} {tema?.nome}
                </Badge>
                <CardTitle className="text-3xl leading-tight" style={{ color: "#3F3F3F" }}>
                  {artigoSelecionado.titulo}
                </CardTitle>
                <p className="text-sm" style={{ color: "#3F3F3F", opacity: 0.6 }}>
                  Por {artigoSelecionado.autor || "Equipe Casei"} • {format(new Date(artigoSelecionado.dataPublicacao), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                </p>
              </CardHeader>
              <CardContent>
                <div className="prose prose-lg max-w-none mb-6">
                  {artigoSelecionado.conteudo.split('\n\n').map((paragrafo, index) => (
                    <p 
                      key={index} 
                      className="mb-4 leading-relaxed text-justify"
                      style={{ color: "#3F3F3F" }}
                    >
                      {paragrafo}
                    </p>
                  ))}
                </div>

                {artigoSelecionado.versiculo && (
                  <div 
                    className="p-6 rounded-xl mb-6"
                    style={{ backgroundColor: "#E4C188" + "20", borderLeft: "4px solid #E4C188" }}
                  >
                    <p className="text-lg italic mb-2" style={{ color: "#3F3F3F" }}>
                      "{artigoSelecionado.versiculo.split('-')[0].trim()}"
                    </p>
                    <p className="text-sm font-semibold" style={{ color: "#E4C188" }}>
                      {artigoSelecionado.versiculo.split('-')[1]?.trim()}
                    </p>
                  </div>
                )}

                <div className="flex gap-3">
                  <Button
                    onClick={handleFavoritar}
                    disabled={favoritarMutation.isPending}
                    variant="outline"
                    className="flex-1 rounded-full"
                    style={{ borderColor: "#E4C188", color: "#E4C188" }}
                  >
                    <Bookmark 
                      className="w-4 h-4 mr-2" 
                      style={{ fill: favoritado ? "#E4C188" : "none" }}
                    />
                    {favoritado ? "Favoritado" : "Favoritar"}
                  </Button>
                  <Button
                    onClick={handleCompartilhar}
                    disabled={compartilhando}
                    variant="outline"
                    className="flex-1 rounded-full"
                    style={{ borderColor: "#E4C188", color: "#E4C188" }}
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    {compartilhando ? "Compartilhando..." : "Compartilhar"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  if (temaSelecionado) {
    const tema = temas.find(t => t.id === temaSelecionado);
    
    return (
      <div className="min-h-screen py-6 px-4" style={{ backgroundColor: "#F7EADF" }}>
        <div className="max-w-3xl mx-auto">
          <Button
            variant="ghost"
            onClick={handleVoltarTemas}
            className="mb-4 hover:bg-transparent"
            style={{ color: "#3F3F3F" }}
          >
            <ArrowLeft className="w-5 h-5 mr-2" style={{ color: "#E4C188" }} />
            Voltar
          </Button>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="mb-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <div 
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
                style={{ backgroundColor: tema?.cor }}
              >
                {tema?.icone}
              </div>
              <div>
                <h1 className="text-3xl font-bold" style={{ color: "#3F3F3F" }}>
                  {tema?.nome}
                </h1>
                <p style={{ color: "#3F3F3F", opacity: 0.7 }}>
                  {artigosFiltrados.length} artigos disponíveis
                </p>
              </div>
            </div>
          </motion.div>

          <div className="space-y-4">
            {artigosFiltrados.map((artigo, index) => (
              <motion.div
                key={artigo.id}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card 
                  className="border-none shadow-lg cursor-pointer transition-all hover:shadow-xl hover:scale-[1.02]"
                  onClick={() => setArtigoSelecionado(artigo)}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="font-bold text-lg mb-2" style={{ color: "#3F3F3F" }}>
                          {artigo.titulo}
                        </h3>
                        <p className="text-sm mb-3 line-clamp-2" style={{ color: "#3F3F3F", opacity: 0.7 }}>
                          {artigo.conteudo.substring(0, 150)}...
                        </p>
                        <p className="text-xs" style={{ color: "#3F3F3F", opacity: 0.5 }}>
                          {format(new Date(artigo.dataPublicacao), "dd 'de' MMMM", { locale: ptBR })}
                        </p>
                      </div>
                      <ChevronRight className="w-6 h-6 flex-shrink-0" style={{ color: tema?.cor }} />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-6 px-4" style={{ backgroundColor: "#F7EADF" }}>
      <div className="max-w-3xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate(createPageUrl("Dashboard"))}
          className="mb-4 hover:bg-transparent"
          style={{ color: "#3F3F3F" }}
        >
          <ArrowLeft className="w-5 h-5 mr-2" style={{ color: "#E4C188" }} />
          Voltar
        </Button>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-6"
        >
          <div className="flex items-center gap-3 mb-2">
            <div 
              className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: "#E4C188" }}
            >
              <Book className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold" style={{ color: "#3F3F3F" }}>
                Artigos para o Casal 💞
              </h1>
              <p style={{ color: "#3F3F3F", opacity: 0.7 }}>
                Sabedoria prática para o dia a dia
              </p>
            </div>
          </div>
        </motion.div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto" style={{ borderColor: "#E4C188" }} />
          </div>
        ) : (
          <div className="grid gap-4">
            {temas.map((tema, index) => {
              const artigosTema = artigos.filter(a => a.tema === tema.id);
              
              return (
                <motion.div
                  key={tema.id}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card 
                    className="border-none shadow-xl cursor-pointer transition-all hover:shadow-2xl hover:scale-[1.02]"
                    onClick={() => setTemaSelecionado(tema.id)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div 
                          className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
                          style={{ backgroundColor: tema.cor + "20" }}
                        >
                          {tema.icone}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-xl mb-1" style={{ color: "#3F3F3F" }}>
                            {tema.nome}
                          </h3>
                          <p className="text-sm" style={{ color: "#3F3F3F", opacity: 0.6 }}>
                            {artigosTema.length} artigos • Leitura leve e prática
                          </p>
                        </div>
                        <ChevronRight className="w-6 h-6" style={{ color: tema.cor }} />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
