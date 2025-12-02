import React from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";

export default function PoliticaPrivacidade() {
  const navigate = useNavigate();

  return (
    <div 
      className="min-h-screen py-8 px-4"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate(createPageUrl("PerfilUsuario"))}
          className="mb-6"
          style={{ color: "#2E2622" }}
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Voltar
        </Button>

        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="text-3xl text-center" style={{ color: "#2E2622" }}>
              Política de Privacidade
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 text-base leading-relaxed" style={{ color: "#2E2622" }}>
            <section>
              <h2 className="text-2xl font-bold mb-3" style={{ color: "#E66959" }}>
                1. Introdução
              </h2>
              <p>
                Esta Política de Privacidade explica como coletamos, usamos, armazenamos e protegemos seus dados ao utilizar o aplicativo Casei. Ao usar o app, você concorda com as práticas descritas aqui.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3" style={{ color: "#E66959" }}>
                2. Dados que Coletamos
              </h2>
              <p className="mb-2">
                Coletamos apenas as informações necessárias para o funcionamento do aplicativo, como:
              </p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Nome do usuário</li>
                <li>E-mail</li>
                <li>Dados do perfil do casal</li>
                <li>Preferências e interações dentro do app</li>
                <li>Informações de assinatura (sem armazenar dados de cartão)</li>
              </ul>
              <p className="mt-2">
                Não coletamos dados sensíveis sem necessidade.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3" style={{ color: "#E66959" }}>
                3. Como Usamos os Dados
              </h2>
              <p className="mb-2">
                Usamos seus dados para:
              </p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Permitir o funcionamento do app</li>
                <li>Personalizar sua experiência</li>
                <li>Gerenciar a conta do casal</li>
                <li>Controlar a assinatura Premium</li>
                <li>Melhorar recursos e funcionalidades</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3" style={{ color: "#E66959" }}>
                4. Compartilhamento de Dados
              </h2>
              <p>
                Não vendemos ou compartilhamos seus dados com terceiros.
              </p>
              <p>
                Somente utilizamos serviços essenciais (como Firebase) que seguem rigorosos padrões de proteção e criptografia.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3" style={{ color: "#E66959" }}>
                5. Segurança das Informações
              </h2>
              <p>
                Seus dados são protegidos por padrões de segurança compatíveis com a LGPD.
              </p>
              <p>
                Utilizamos criptografia, controle de acesso e infraestrutura segura.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3" style={{ color: "#E66959" }}>
                6. Direitos do Usuário (LGPD)
              </h2>
              <p className="mb-2">
                Você pode, a qualquer momento:
              </p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Solicitar acesso aos seus dados</li>
                <li>Pedir correção</li>
                <li>Solicitar exclusão</li>
                <li>Revogar consentimento</li>
              </ul>
              <p className="mt-2">
                Envie uma solicitação pelo suporte do app.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3" style={{ color: "#E66959" }}>
                7. Dados de Menores
              </h2>
              <p>
                O Casei não é destinado a menores de 13 anos e não coleta dados desse público propositalmente.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3" style={{ color: "#E66959" }}>
                8. Alterações na Política
              </h2>
              <p>
                Podemos atualizar esta Política de Privacidade periodicamente.
              </p>
              <p>
                Qualquer alteração será comunicada no app.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3" style={{ color: "#E66959" }}>
                9. Contato
              </h2>
              <p>
                Para dúvidas sobre privacidade, entre em contato pelo suporte do aplicativo.
              </p>
            </section>

            <div className="text-center text-sm mt-8 pt-6 border-t" style={{ color: "#2E2622", opacity: 0.6 }}>
              <p>Última atualização: Janeiro de 2025</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}