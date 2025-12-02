import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Book } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function DADOS_TESTE_README() {
  const navigate = useNavigate();

  return (
    <div 
      className="min-h-screen py-6 px-4"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <div className="max-w-3xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate(createPageUrl("Dashboard"))}
          className="mb-4"
          style={{ color: "#2E2622" }}
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Voltar
        </Button>

        <Card className="border-none shadow-xl">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: "#E66959" + "20" }}
              >
                <Book className="w-6 h-6" style={{ color: "#E66959" }} />
              </div>
              <CardTitle className="text-2xl" style={{ color: "#2E2622" }}>
                Dados de Teste - Casei
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-6" style={{ color: "#2E2622" }}>
            <section>
              <h3 className="text-lg font-semibold mb-3">📊 Dados Inseridos</h3>
              <ul className="space-y-2 ml-4">
                <li>✅ 7 devocionais (semana completa: 20-26/jan)</li>
                <li>✅ 8 desafios variados com categorias</li>
                <li>✅ 2 livros da Bíblia (Gênesis 1 e João 1)</li>
                <li>✅ 1 evento de agenda compartilhada</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">🎯 Como Testar</h3>
              <div className="space-y-3">
                <div className="p-4 rounded-xl" style={{ backgroundColor: "#2E2622" + "05" }}>
                  <h4 className="font-semibold mb-2">1. Criar Duas Contas</h4>
                  <p className="text-sm" style={{ opacity: 0.8 }}>
                    Crie duas contas de teste (pode usar emails temporários). 
                    Cada conta receberá um código único CASEI-XXXXXX.
                  </p>
                </div>

                <div className="p-4 rounded-xl" style={{ backgroundColor: "#2E2622" + "05" }}>
                  <h4 className="font-semibold mb-2">2. Parear os Usuários</h4>
                  <p className="text-sm" style={{ opacity: 0.8 }}>
                    Use o código de uma conta na outra para conectar o casal.
                  </p>
                </div>

                <div className="p-4 rounded-xl" style={{ backgroundColor: "#2E2622" + "05" }}>
                  <h4 className="font-semibold mb-2">3. Ativar Premium (Simulado)</h4>
                  <p className="text-sm" style={{ opacity: 0.8 }}>
                    Para testes, você pode simular ativação Premium manualmente 
                    atualizando o registro do Couple no dashboard.
                  </p>
                </div>

                <div className="p-4 rounded-xl" style={{ backgroundColor: "#2E2622" + "05" }}>
                  <h4 className="font-semibold mb-2">4. Explorar Funcionalidades</h4>
                  <p className="text-sm" style={{ opacity: 0.8 }}>
                    • Devocionais: Ver devocional do dia e ler na Bíblia<br/>
                    • Emoções: Registrar emoções e ver do parceiro<br/>
                    • Desafios: Completar desafios e ver streak<br/>
                    • Agenda: Criar e compartilhar eventos
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">🔐 Acessos de Teste Sugeridos</h3>
              <div className="p-4 rounded-xl" style={{ backgroundColor: "#E66959" + "10" }}>
                <p className="text-sm mb-2">
                  <strong>Usuário A:</strong> teste1@casei.app
                </p>
                <p className="text-sm">
                  <strong>Usuário B:</strong> teste2@casei.app
                </p>
                <p className="text-xs mt-3" style={{ opacity: 0.7 }}>
                  * Crie essas contas através da tela de cadastro normal
                </p>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">📱 Recursos Implementados</h3>
              <div className="grid gap-2">
                <div className="flex items-start gap-2">
                  <span style={{ color: "#32CD32" }}>✓</span>
                  <span className="text-sm">Sistema de autenticação completo</span>
                </div>
                <div className="flex items-start gap-2">
                  <span style={{ color: "#32CD32" }}>✓</span>
                  <span className="text-sm">Pareamento de casais com código único</span>
                </div>
                <div className="flex items-start gap-2">
                  <span style={{ color: "#32CD32" }}>✓</span>
                  <span className="text-sm">Sistema de assinatura Premium</span>
                </div>
                <div className="flex items-start gap-2">
                  <span style={{ color: "#32CD32" }}>✓</span>
                  <span className="text-sm">Devocionais diários com navegação bíblica</span>
                </div>
                <div className="flex items-start gap-2">
                  <span style={{ color: "#32CD32" }}>✓</span>
                  <span className="text-sm">Registro de emoções compartilhado</span>
                </div>
                <div className="flex items-start gap-2">
                  <span style={{ color: "#32CD32" }}>✓</span>
                  <span className="text-sm">Desafios com sistema de streak</span>
                </div>
                <div className="flex items-start gap-2">
                  <span style={{ color: "#32CD32" }}>✓</span>
                  <span className="text-sm">Agenda compartilhada com CRUD completo</span>
                </div>
                <div className="flex items-start gap-2">
                  <span style={{ color: "#32CD32" }}>✓</span>
                  <span className="text-sm">Bíblia com navegação e busca</span>
                </div>
                <div className="flex items-start gap-2">
                  <span style={{ color: "#32CD32" }}>✓</span>
                  <span className="text-sm">Perfil e preferências de notificações</span>
                </div>
                <div className="flex items-start gap-2">
                  <span style={{ color: "#32CD32" }}>✓</span>
                  <span className="text-sm">Sistema de suporte e FAQ</span>
                </div>
              </div>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}