
import React, { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Book, Heart, Target, Calendar } from "lucide-react";

const BRAND_COLORS = {
  background: "#F7EADF",
  text: "#2E2622",
  accent: "#E66959"
};

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Detectar Android e salvar no localStorage
  useEffect(() => {
    try {
      const ua = (navigator && navigator.userAgent) ? navigator.userAgent.toLowerCase() : "";
      const isAndroid = ua.includes("android");
      localStorage.setItem('casei_is_android', isAndroid ? 'true' : 'false');
    } catch (e) {
      console.warn("[Layout] UA detection failed:", e);
    }
  }, []);
  
  // Adicionar PWA meta tags
  useEffect(() => {
    // Adicionar manifest
    let manifestLink = document.querySelector('link[rel="manifest"]');
    if (!manifestLink) {
      manifestLink = document.createElement('link');
      manifestLink.rel = 'manifest';
      manifestLink.href = '/manifest.json';
      document.head.appendChild(manifestLink);
    }
    
    // Adicionar theme-color
    let themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (!themeColorMeta) {
      themeColorMeta = document.createElement('meta');
      themeColorMeta.name = 'theme-color';
      themeColorMeta.content = '#F7EADF';
      document.head.appendChild(themeColorMeta);
    }
    
    // Adicionar apple-touch-icon
    let appleTouchIcon = document.querySelector('link[rel="apple-touch-icon"]');
    if (!appleTouchIcon) {
      appleTouchIcon = document.createElement('link');
      appleTouchIcon.rel = 'apple-touch-icon';
      appleTouchIcon.href = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f94bcf95ef37c2f725785c/8277c329f_icon-512.png';
      document.head.appendChild(appleTouchIcon);
    }
    
    // Adicionar viewport meta para PWA - CORRIGIDO
    let viewportMeta = document.querySelector('meta[name="viewport"]');
    if (viewportMeta) {
      viewportMeta.content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
    }
    
    // Adicionar apple-mobile-web-app-capable
    let appleMobileCapable = document.querySelector('meta[name="apple-mobile-web-app-capable"]');
    if (!appleMobileCapable) {
      appleMobileCapable = document.createElement('meta');
      appleMobileCapable.name = 'apple-mobile-web-app-capable';
      appleMobileCapable.content = 'yes';
      document.head.appendChild(appleMobileCapable);
    }
    
    // Adicionar apple-mobile-web-app-status-bar-style - CORRIGIDO
    let appleStatusBar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (!appleStatusBar) {
      appleStatusBar = document.createElement('meta');
      appleStatusBar.name = 'apple-mobile-web-app-status-bar-style';
      appleStatusBar.content = 'default';
      document.head.appendChild(appleStatusBar);
    } else {
      appleStatusBar.content = 'default';
    }
  }, []);
  
  // Normalizador de rotas (redirecionamentos 301)
  useEffect(() => {
    const path = location.pathname;
    const qs = location.search || "";
    
    // Redirecionamentos para /AtivarPremium
    if (path === "/ativar-premium" || path === "/Ativar-Premium" || path === "/ativarpremium") {
      navigate("/AtivarPremium" + qs, { replace: true });
      return;
    }
    
    // Redirecionamentos para /LoginAlternativo
    if (path === "/loginalternativo" || path === "/login-alternativo" || path === "/Login-Alternativo") {
      navigate("/LoginAlternativo" + qs, { replace: true });
      return;
    }
  }, [location, navigate]);
  
  const hideBottomNav = [
    "TelaSplash",
    "HomePage", 
    "ContaAssinatura",
    "VerificandoAssinatura",
    "PareamentoScreen",
    "AssinaturaPlano",
    "EsqueceuSenha",
    "AtivarPremium",
    "TelaBoasVindas",
    "Checkout",
    "LoginAlternativo"
  ].includes(currentPageName);

  const navItems = [
    { name: "DevotionalScreen", label: "Devocional", icon: Book, path: createPageUrl("DevotionalScreen") },
    { name: "PontuacaoAmor", label: "Pontuação", icon: Heart, path: createPageUrl("PontuacaoAmor") },
    { name: "Desafio", label: "Desafios", icon: Target, path: createPageUrl("Desafio") },
    { name: "TelaArtigosCasal", label: "Artigos", icon: Book, path: createPageUrl("TelaArtigosCasal") },
    { name: "AgendaCompartilhada", label: "Agenda", icon: Calendar, path: createPageUrl("AgendaCompartilhada") }
  ];

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: BRAND_COLORS.background }}>
      <style>{`
        :root {
          --brand-bg: ${BRAND_COLORS.background};
          --brand-text: ${BRAND_COLORS.text};
          --brand-accent: ${BRAND_COLORS.accent};
        }
        
        /* Correção para Safe Area em PWA */
        body {
          padding-top: env(safe-area-inset-top);
          padding-bottom: env(safe-area-inset-bottom);
        }
        
        * {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        }
        
        .smooth-transition {
          transition: all 0.3s ease;
        }
        
        .brand-button {
          background-color: ${BRAND_COLORS.accent};
          color: white;
          border-radius: 24px;
          padding: 12px 28px;
          font-weight: 500;
          transition: all 0.2s ease;
        }
        
        .brand-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(230, 105, 89, 0.3);
        }
        
        /* Garantir que o conteúdo principal respeite safe areas */
        main {
          padding-top: max(env(safe-area-inset-top), 0px);
        }
        
        /* Garantir que a navegação inferior respeite safe areas */
        nav {
          padding-bottom: env(safe-area-inset-bottom);
        }
      `}</style>

      <main className="flex-1 overflow-auto pb-20">
        {children}
      </main>

      {!hideBottomNav && (
        <nav 
          className="fixed bottom-0 left-0 right-0 border-t shadow-lg"
          style={{ 
            backgroundColor: 'white',
            borderTopColor: BRAND_COLORS.accent + '20',
            paddingBottom: 'env(safe-area-inset-bottom)'
          }}
        >
          <div className="max-w-md mx-auto px-4">
            <div className="flex items-center justify-around h-16">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    className="flex flex-col items-center justify-center flex-1 smooth-transition"
                  >
                    <item.icon 
                      className="w-6 h-6 mb-1"
                      style={{ 
                        color: isActive ? BRAND_COLORS.accent : BRAND_COLORS.text + '80',
                        strokeWidth: isActive ? 2.5 : 2,
                        fill: item.name === "PontuacaoAmor" && isActive ? BRAND_COLORS.accent : "none"
                      }}
                    />
                    <span 
                      className="text-xs font-medium"
                      style={{ 
                        color: isActive ? BRAND_COLORS.accent : BRAND_COLORS.text + '80'
                      }}
                    >
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
      )}
    </div>
  );
}
