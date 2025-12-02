import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Book, Heart, ArrowLeft, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function DevocionalScreen() {
  const navigate = useNavigate();
  
  const { data: devocionais, isLoading } = useQuery({
    queryKey: ['devocionais'],
    queryFn: () => base44.entities.Devotional.list('-data_devocional'),
    initialData: []
  });

  const devocionalHoje = devocionais.find(d => {
    const hoje = format(new Date(), 'yyyy-MM-dd');
    return d.data_devocional === hoje;
  }) || devocionais[0];

  if (isLoading) {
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

        {devocionalHoje ? (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
          >
            <Card className="border-none shadow-xl mb-6 overflow-hidden">
              {devocionalHoje.imagem_url && (
                <div className="h-48 bg-gradient-to-br from-orange-100 to-pink-100 flex items-center justify-center">
                  <Sparkles className="w-16 h-16" style={{ color: "#E66959" }} />
                </div>
              )}
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Book className="w-5 h-5" style={{ color: "#E66959" }} />
                  <span className="text-sm font-medium" style={{ color: "#E66959" }}>
                    Devocional de Hoje
                  </span>
                </div>
                <CardTitle className="text-2xl" style={{ color: "#2E2622" }}>
                  {devocionalHoje.titulo}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2" style={{ color: "#2E2622" }}>
                    <Heart className="w-4 h-4" style={{ color: "#E66959" }} />
                    Versículo do Dia
                  </h3>
                  <div 
                    className="p-4 rounded-xl italic"
                    style={{ backgroundColor: "#E66959" + "10" }}
                  >
                    <p className="text-lg mb-2" style={{ color: "#2E2622" }}>
                      "{devocionalHoje.versiculo}"
                    </p>
                    <p className="text-sm font-medium" style={{ color: "#E66959" }}>
                      {devocionalHoje.referencia}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3" style={{ color: "#2E2622" }}>
                    Reflexão para o Casal
                  </h3>
                  <p className="leading-relaxed" style={{ color: "#2E2622", opacity: 0.8 }}>
                    {devocionalHoje.reflexao}
                  </p>
                </div>

                {devocionalHoje.oracao && (
                  <div>
                    <h3 className="font-semibold mb-3" style={{ color: "#2E2622" }}>
                      Oração
                    </h3>
                    <div 
                      className="p-4 rounded-xl"
                      style={{ backgroundColor: "#2E2622" + "05" }}
                    >
                      <p className="leading-relaxed italic" style={{ color: "#2E2622", opacity: 0.7 }}>
                        {devocionalHoje.oracao}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <Book className="w-16 h-16 mx-auto mb-4" style={{ color: "#E66959", opacity: 0.5 }} />
              <h3 className="text-xl font-semibold mb-2" style={{ color: "#2E2622" }}>
                Nenhum devocional disponível
              </h3>
              <p style={{ color: "#2E2622", opacity: 0.6 }}>
                Em breve novos devocionais estarão disponíveis
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}