import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Mail, Book, Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";

const faqItems = [
  {
    pergunta: "Como funciona o pareamento do casal?",
    resposta: "Após criar sua conta, você receberá um código único (CASEI-XXXXXX). Compartilhe esse código com seu parceiro(a) para que vocês possam se conectar no app."
  },
  {
    pergunta: "A assinatura é individual ou por casal?",
    resposta: "A assinatura é por casal! Quando um dos parceiros assina, ambos têm acesso completo a todos os recursos Premium."
  },
  {
    pergunta: "Como funcionam as notificações diárias?",
    resposta: "Você pode configurar o horário preferido para receber lembretes diários. As notificações alternam entre devocionais, desafios, emoções e agenda conforme o dia da semana."
  },
  {
    pergunta: "Posso cancelar minha assinatura a qualquer momento?",
    resposta: "Sim! Você pode cancelar sua assinatura a qualquer momento através da tela de Gerenciar Assinatura. O acesso Premium continua até o fim do período pago."
  },
  {
    pergunta: "O que acontece se meu parceiro ainda não tem conta?",
    resposta: "Você pode usar alguns recursos básicos enquanto aguarda seu parceiro criar a conta e inserir seu código de pareamento."
  },
  {
    pergunta: "Como alterar o horário das notificações?",
    resposta: "Vá em Perfil → Preferências de Notificações e escolha o horário que preferir. O sistema respeitará sua escolha para enviar os lembretes diários."
  }
];

const contatoOpcoes = [
  {
    titulo: "Email",
    descricao: "suporte@caseiapp.com",
    icon: Mail,
    acao: () => window.open("mailto:suporte@caseiapp.com")
  }
];

export default function Suporte() {
  const navigate = useNavigate();
  const [expandido, setExpandido] = React.useState(null);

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

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2" style={{ color: "#2E2622" }}>
              Central de Ajuda
            </h1>
            <p style={{ color: "#2E2622", opacity: 0.7 }}>
              Estamos aqui para ajudar você
            </p>
          </div>

          {/* FAQ */}
          <Card className="border-none shadow-xl mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: "#2E2622" }}>
                <Book className="w-5 h-5" style={{ color: "#E66959" }} />
                Perguntas Frequentes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {faqItems.map((item, index) => (
                <div key={index}>
                  <button
                    onClick={() => setExpandido(expandido === index ? null : index)}
                    className="w-full text-left p-4 rounded-xl transition-all hover:bg-gray-50"
                  >
                    <p className="font-semibold" style={{ color: "#2E2622" }}>
                      {item.pergunta}
                    </p>
                    {expandido === index && (
                      <p className="mt-2 text-sm" style={{ color: "#2E2622", opacity: 0.7 }}>
                        {item.resposta}
                      </p>
                    )}
                  </button>
                  {index < faqItems.length - 1 && (
                    <div className="border-b" style={{ borderColor: "#E66959" + "20" }} />
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Sistema de Notificações - Informação */}
          <Card className="border-none shadow-xl mb-6" style={{ backgroundColor: "#E66959" + "10" }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: "#2E2622" }}>
                <Bell className="w-5 h-5" style={{ color: "#E66959" }} />
                Sobre as Notificações Diárias
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm" style={{ color: "#2E2622" }}>
              <p>
                O Casei envia notificações diárias personalizadas para fortalecer seu relacionamento:
              </p>
              <ul className="space-y-2 ml-4">
                <li>📖 <strong>Segunda e Quinta:</strong> Devocionais para o casal</li>
                <li>💕 <strong>Terça e Sábado:</strong> Registro de emoções</li>
                <li>🎯 <strong>Quarta e Domingo:</strong> Desafios do casal</li>
                <li>📅 <strong>Sexta:</strong> Organização da agenda</li>
              </ul>
              <p className="mt-3">
                <strong>Horário personalizado:</strong> Configure seu horário preferido em Perfil → Notificações.
                O padrão é 08:00, mas você pode ajustar conforme sua rotina.
              </p>
              <p className="text-xs mt-2" style={{ opacity: 0.8 }}>
                <strong>Nota técnica:</strong> As notificações push requerem integração com Firebase FCM ou OneSignal.
                Se você ainda não as recebe, entre em contato com o suporte.
              </p>
            </CardContent>
          </Card>

          {/* Contato */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle style={{ color: "#2E2622" }}>
                Precisa de mais ajuda?
              </CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-1 gap-4">
              {contatoOpcoes.map((opcao, index) => (
                <motion.div
                  key={index}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <button
                    onClick={opcao.acao}
                    className="w-full p-6 rounded-xl transition-all hover:shadow-lg border-2"
                    style={{ borderColor: "#E66959" + "30" }}
                  >
                    <opcao.icon className="w-8 h-8 mx-auto mb-3" style={{ color: "#E66959" }} />
                    <p className="font-semibold mb-1" style={{ color: "#2E2622" }}>
                      {opcao.titulo}
                    </p>
                    <p className="text-sm" style={{ color: "#2E2622", opacity: 0.6 }}>
                      {opcao.descricao}
                    </p>
                  </button>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}