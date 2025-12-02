import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Book } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";

export default function TelaCapitulos() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const bookId = urlParams.get("bookId");
  const bookName = urlParams.get("bookName");

  const { data: capitulos = [], isLoading } = useQuery({
    queryKey: ['bible_chapters', bookId],
    queryFn: () => base44.entities.BibleChapter.filter({ bookId: bookId }, 'chapterNumber'),
    enabled: !!bookId
  });

  const handleCapituloClick = (chapterNumber) => {
    navigate(createPageUrl("TelaVersos") + `?bookId=${bookId}&chapterNumber=${chapterNumber}&bookName=${encodeURIComponent(bookName)}`);
  };

  return (
    <div 
      className="min-h-screen py-6 px-4"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate(createPageUrl("Biblia"))}
          style={{ color: "#2E2622" }}
          className="mb-4"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Voltar
        </Button>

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
                {bookName || "Carregando..."}
              </h1>
            </div>
          </div>
        </motion.div>

        {isLoading || capitulos.length === 0 ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto" style={{ borderColor: "#E66959" }} />
          </div>
        ) : (
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle style={{ color: "#2E2622" }}>
                Selecione o Capítulo
              </CardTitle>
            </CardHeader>
            <CardContent>
              {capitulos.length > 0 ? (
                <div className="grid grid-cols-5 md:grid-cols-8 gap-3">
                  {capitulos.map((cap) => (
                    <button
                      key={cap.id}
                      onClick={() => handleCapituloClick(cap.chapterNumber)}
                      className="h-14 rounded-xl font-semibold transition-all hover:scale-110 hover:shadow-lg"
                      style={{ 
                        backgroundColor: "#E66959" + "15",
                        color: "#E66959"
                      }}
                    >
                      {cap.chapterNumber}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p style={{ color: "#2E2622", opacity: 0.6 }}>
                    Nenhum capítulo disponível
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