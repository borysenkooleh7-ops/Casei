import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";

export default function TelaSplash() {
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        
        setTimeout(() => {
          if (isAuth) {
            navigate(createPageUrl("VerificandoAssinatura"));
          } else {
            navigate(createPageUrl("TelaBoasVindas"));
          }
        }, 3000);
      } catch (error) {
        setTimeout(() => {
          navigate(createPageUrl("TelaBoasVindas"));
        }, 3000);
      }
    };

    checkAuth();
  }, [navigate]);

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-6"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex items-center justify-center"
      >
        <img
          src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f94bcf95ef37c2f725785c/05a69962a_Casei-5.png"
          alt="Casei Logo"
          style={{ width: "200px", height: "auto" }}
          className="select-none"
        />
      </motion.div>
    </div>
  );
}