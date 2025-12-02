import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";

export default function TelaVersos() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const bookId = urlParams.get("bookId");
  const chapterNumber = parseInt(urlParams.get("chapterNumber"));
  const bookName = urlParams.get("bookName");
  const [buscaVerso, setBuscaVerso] = useState("");

  const { data: versos = [], isLoading } = useQuery({
    queryKey: ['bible_verses', bookId, chapterNumber],
    queryFn: () => base44.entities.BibleVerse.filter({ 
      bookId: bookId, 
      chapterNumber: chapterNumber 
    }, 'verseNumber'),
    enabled: !!bookId && !!chapterNumber
  });

  const versosFiltrados = buscaVerso
    ? versos.filter(v => v.text.toLowerCase().includes(buscaVerso.toLowerCase()))
    : versos;

  return (
    <div 
      className="min-h-screen py-6 px-4"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate(createPageUrl("TelaCapitulos") + `?bookId=${bookId}&bookName=${encodeURIComponent(bookName)}`)}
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
          <h1 className="text-2xl font-bold mb-2" style={{ color: "#2E2622" }}>
            {bookName} {chapterNumber}
          </h1>
        </motion.div>

        {isLoading || versos.length === 0 ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto" style={{ borderColor: "#E66959" }} />
          </div>
        ) : (
          <Card className="border-none shadow-xl">
            <CardHeader>
              <div className="flex items-center justify-between gap-4 mb-4">
                <CardTitle style={{ color: "#2E2622" }}>
                  Versículos
                </CardTitle>
                <Badge 
                  style={{ 
                    backgroundColor: "#E66959" + "20",
                    color: "#E66959"
                  }}
                >
                  {versos.length} versículos
                </Badge>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: "#2E2622", opacity: 0.4 }} />
                <Input
                  value={buscaVerso}
                  onChange={(e) => setBuscaVerso(e.target.value)}
                  placeholder="Buscar palavra nos versículos..."
                  className="pl-10 h-12 rounded-full"
                />
              </div>
            </CardHeader>
            <CardContent>
              {versosFiltrados.length > 0 ? (
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                  {versosFiltrados.map((verso) => (
                    <div
                      key={verso.id}
                      className="p-4 rounded-xl transition-all hover:shadow-md"
                      style={{ 
                        backgroundColor: buscaVerso && verso.text.toLowerCase().includes(buscaVerso.toLowerCase())
                          ? "#FFD700" + "20"
                          : "#2E2622" + "05"
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <span 
                          className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                          style={{ 
                            backgroundColor: "#E66959" + "20",
                            color: "#E66959"
                          }}
                        >
                          {verso.verseNumber}
                        </span>
                        <p className="leading-relaxed flex-1" style={{ color: "#2E2622" }}>
                          {verso.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p style={{ color: "#2E2622", opacity: 0.6 }}>
                    {buscaVerso ? "Nenhum versículo encontrado com esta palavra" : "Nenhum versículo disponível"}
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