import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, Mail, CheckCircle2, Heart } from "lucide-react";
import { motion } from "framer-motion";

export default function EsqueceuSenha() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      setEnviado(true);
    } catch (err) {
      setError("Erro ao enviar e-mail. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen flex flex-col py-8 px-4"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <div className="max-w-md mx-auto w-full">
        <Button
          variant="ghost"
          onClick={() => navigate(createPageUrl("ContaAssinatura") + "?mode=login")}
          className="mb-6"
          style={{ color: "#2E2622" }}
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Voltar
        </Button>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="border-none shadow-xl">
            <CardHeader className="text-center pb-4">
              <div 
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: "#E66959" }}
              >
                <Heart className="w-8 h-8 text-white fill-white" />
              </div>
              <CardTitle className="text-2xl" style={{ color: "#2E2622" }}>
                Recuperar Senha
              </CardTitle>
              <CardDescription>
                {enviado 
                  ? "E-mail enviado com sucesso!"
                  : "Enviaremos um link para redefinir sua senha"
                }
              </CardDescription>
            </CardHeader>

            <CardContent>
              {enviado ? (
                <div className="text-center space-y-4">
                  <div 
                    className="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
                    style={{ backgroundColor: "#32CD32" + "20" }}
                  >
                    <CheckCircle2 className="w-8 h-8" style={{ color: "#32CD32" }} />
                  </div>
                  <p style={{ color: "#2E2622", opacity: 0.8 }}>
                    Enviamos um e-mail para <strong>{email}</strong> com instruções 
                    para redefinir sua senha.
                  </p>
                  <p className="text-sm" style={{ color: "#2E2622", opacity: 0.6 }}>
                    Não recebeu? Verifique sua caixa de spam ou tente novamente em alguns minutos.
                  </p>
                  <Button
                    onClick={() => navigate(createPageUrl("ContaAssinatura") + "?mode=login")}
                    className="w-full h-12 rounded-full"
                    style={{ backgroundColor: "#E66959" }}
                  >
                    Voltar para Login
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" style={{ color: "#2E2622" }}>
                      E-mail
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: "#2E2622", opacity: 0.4 }} />
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="seu@email.com"
                        required
                        className="pl-10 h-12 rounded-full"
                      />
                    </div>
                  </div>

                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-full text-base font-semibold"
                    style={{ backgroundColor: "#E66959" }}
                  >
                    {loading ? "Enviando..." : "Enviar Link de Recuperação"}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}