import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function Termoseuso() {
  const navigate = useNavigate();

  return (
    <div 
      className="min-h-screen py-6 px-4"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <div className="max-w-3xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate(createPageUrl("PerfilUsuario"))}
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
                <FileText className="w-6 h-6" style={{ color: "#E66959" }} />
              </div>
              <CardTitle className="text-2xl" style={{ color: "#2E2622" }}>
                Termos de Uso
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-6" style={{ color: "#2E2622" }}>
            <section>
              <h3 className="text-lg font-semibold mb-3">1. Aceitação dos Termos</h3>
              <p className="leading-relaxed" style={{ opacity: 0.8 }}>
                Ao acessar e usar o aplicativo Casei, você concorda com estes Termos de Uso 
                e nossa Política de Privacidade. Se você não concordar com qualquer parte 
                destes termos, não deverá usar nosso aplicativo.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">2. Descrição do Serviço</h3>
              <p className="leading-relaxed" style={{ opacity: 0.8 }}>
                O Casei é um aplicativo destinado a casais cristãos que desejam fortalecer 
                seu relacionamento através de devocionais, desafios e ferramentas de 
                organização. O serviço é oferecido mediante assinatura Premium.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">3. Assinatura e Pagamento</h3>
              <p className="leading-relaxed mb-2" style={{ opacity: 0.8 }}>
                A assinatura Premium pode ser mensal (R$ 19,90) ou anual (R$ 189,90) e 
                é válida para o casal. Os planos são renovados automaticamente.
              </p>
              <p className="leading-relaxed" style={{ opacity: 0.8 }}>
                O cancelamento pode ser feito a qualquer momento, e você manterá acesso 
                até o final do período pago.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">4. Privacidade</h3>
              <p className="leading-relaxed" style={{ opacity: 0.8 }}>
                Respeitamos sua privacidade e protegemos seus dados pessoais de acordo 
                com a LGPD. Não compartilhamos suas informações com terceiros sem seu 
                consentimento.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">5. Uso Apropriado</h3>
              <p className="leading-relaxed" style={{ opacity: 0.8 }}>
                Você concorda em usar o aplicativo de forma respeitosa e de acordo com 
                valores cristãos. Qualquer uso inadequado pode resultar no cancelamento 
                de sua conta.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">6. Propriedade Intelectual</h3>
              <p className="leading-relaxed" style={{ opacity: 0.8 }}>
                Todo o conteúdo do aplicativo, incluindo devocionais, textos, imagens e 
                design, é protegido por direitos autorais e não pode ser reproduzido sem 
                autorização.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">7. Alterações nos Termos</h3>
              <p className="leading-relaxed" style={{ opacity: 0.8 }}>
                Reservamos o direito de modificar estes termos a qualquer momento. 
                Mudanças significativas serão comunicadas através do aplicativo ou por e-mail.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3">8. Contato</h3>
              <p className="leading-relaxed" style={{ opacity: 0.8 }}>
                Para dúvidas ou sugestões sobre estes Termos de Uso, entre em contato 
                através do suporte do aplicativo.
              </p>
            </section>

            <div 
              className="mt-8 p-4 rounded-xl text-sm text-center"
              style={{ backgroundColor: "#E66959" + "10" }}
            >
              <p style={{ color: "#E66959" }}>
                Última atualização: Janeiro de 2025
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}