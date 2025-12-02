import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Book, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";

export default function Biblia() {
  const navigate = useNavigate();
  const [buscaLivro, setBuscaLivro] = useState("");

  const { data: livros = [], isLoading } = useQuery({
    queryKey: ['bible_books'],
    queryFn: () => base44.entities.BibleBook.list('order')
  });

  const livrosFiltrados = livros.filter(livro =>
    livro.name.toLowerCase().includes(buscaLivro.toLowerCase()) ||
    livro.abbreviation?.toLowerCase().includes(buscaLivro.toLowerCase())
  );

  const handleSelecionarLivro = (livro) => {
    navigate(createPageUrl("TelaCapitulos") + `?bookId=${livro.bookId}&bookName=${encodeURIComponent(livro.name)}`);
  };

  return (
    <div 
      className="min-h-screen py-6 px-4"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="ghost"
            onClick={() => navigate(createPageUrl("Dashboard"))}
            style={{ color: "#2E2622" }}
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Voltar
          </Button>
        </div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-6"
        >
          <div className="flex items-center gap-3 mb-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: "#E66959" }}
            >
              <Book className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: "#2E2622" }}>
                Bíblia Sagrada
              </h1>
            </div>
          </div>
        </motion.div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto" style={{ borderColor: "#E66959" }} />
          </div>
        ) : (
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: "#2E2622" }}>
                <Book className="w-5 h-5" style={{ color: "#E66959" }} />
                Selecione um Livro
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: "#2E2622", opacity: 0.4 }} />
                <Input
                  value={buscaLivro}
                  onChange={(e) => setBuscaLivro(e.target.value)}
                  placeholder="Buscar livro..."
                  className="pl-10 h-12 rounded-full"
                />
              </div>

              <div className="space-y-6">
                {["AT", "NT"].map(testamento => {
                  const livrosTestamento = livrosFiltrados.filter(l => l.testament === testamento);
                  if (livrosTestamento.length === 0) return null;

                  return (
                    <div key={testamento}>
                      <h3 className="font-semibold mb-3 flex items-center gap-2" style={{ color: "#2E2622" }}>
                        <Badge 
                          variant="outline"
                          style={{ 
                            backgroundColor: testamento === "AT" ? "#4169E1" + "20" : "#E66959" + "20",
                            color: testamento === "AT" ? "#4169E1" : "#E66959",
                            borderColor: "transparent"
                          }}
                        >
                          {testamento === "AT" ? "Antigo Testamento" : "Novo Testamento"}
                        </Badge>
                        <span className="text-sm opacity-60">({livrosTestamento.length})</span>
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {livrosTestamento.map((livro) => (
                          <button
                            key={livro.id}
                            onClick={() => handleSelecionarLivro(livro)}
                            className="p-3 rounded-xl text-left transition-all hover:scale-105 hover:shadow-lg group"
                            style={{ backgroundColor: "#2E2622" + "05" }}
                          >
                            <p className="font-medium text-sm" style={{ color: "#2E2622" }}>
                              {livro.name}
                            </p>
                            {livro.chaptersCount && (
                              <p className="text-xs mt-1" style={{ color: "#2E2622", opacity: 0.5 }}>
                                {livro.chaptersCount} capítulos
                              </p>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {livrosFiltrados.length === 0 && (
                <div className="text-center py-8">
                  <p style={{ color: "#2E2622", opacity: 0.6 }}>
                    Nenhum livro encontrado
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}