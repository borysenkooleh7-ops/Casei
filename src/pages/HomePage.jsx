import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { isInstalledApp } from "../components/utils/appDetector";

export default function HomePage() {
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuthAndRedirect = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        const isApp = isInstalledApp();

        // APP INSTALADO - usar LoginAlternativo
        if (isApp) {
          if (isAuth) {
            // Autenticado no app → TelaBoasVindas
            navigate(createPageUrl("TelaBoasVindas"), { replace: true });
          } else {
            // Não autenticado no app → LoginAlternativo
            navigate(createPageUrl("LoginAlternativo"), { replace: true });
          }
          return;
        }

        // NAVEGADOR NORMAL - manter comportamento atual
        if (isAuth) {
          const pendingRedirect = localStorage.getItem('casei_pending_redirect');
          if (pendingRedirect) {
            localStorage.removeItem('casei_pending_redirect');
            navigate(pendingRedirect);
          } else {
            navigate(createPageUrl("VerificandoAssinatura"));
          }
        } else {
          navigate(createPageUrl("TelaBoasVindas"));
        }
      } catch (error) {
        console.error('[HomePage] Erro:', error);
        navigate(createPageUrl("TelaBoasVindas"));
      }
    };

    checkAuthAndRedirect();
  }, [navigate]);

  return (
    <div 
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: "#E66959" }} />
    </div>
  );
}