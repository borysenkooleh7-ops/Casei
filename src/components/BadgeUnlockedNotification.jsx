import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { X, Trophy, Sparkles } from "lucide-react";

export default function BadgeUnlockedNotification({ badge, onClose }) {
  if (!badge) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.7)" }}
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.8, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.8, y: 50 }}
          transition={{ type: "spring", duration: 0.5 }}
          onClick={(e) => e.stopPropagation()}
          className="max-w-md w-full"
        >
          <Card 
            className="border-none shadow-2xl overflow-hidden"
            style={{ background: "linear-gradient(135deg, #E4C188 0%, #D4A574 100%)" }}
          >
            <CardContent className="p-8 text-center relative">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-white hover:bg-white/20 rounded-full p-2 transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              <motion.div
                initial={{ rotate: -180, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ delay: 0.2, type: "spring", duration: 0.8 }}
                className="mb-6"
              >
                <div 
                  className="w-24 h-24 rounded-full mx-auto flex items-center justify-center text-5xl"
                  style={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }}
                >
                  {badge.icon || "🏆"}
                </div>
              </motion.div>

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5 text-white" />
                  <h2 className="text-2xl font-bold text-white">
                    Parabéns!
                  </h2>
                  <Sparkles className="w-5 h-5 text-white" />
                </div>

                <p className="text-white text-lg mb-2">
                  Vocês alcançaram a conquista
                </p>

                <h3 className="text-3xl font-bold text-white mb-4">
                  {badge.badgeName}
                </h3>

                <div 
                  className="p-4 rounded-xl mb-6"
                  style={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }}
                >
                  <p className="text-white text-lg font-medium">
                    💛 {badge.message}
                  </p>
                </div>

                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.6, type: "spring" }}
                  className="flex items-center justify-center gap-2"
                >
                  <Trophy className="w-6 h-6 text-white" />
                  <span className="text-white font-semibold text-lg">
                    {badge.minPoints} pontos alcançados!
                  </span>
                </motion.div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="mt-6"
              >
                <button
                  onClick={onClose}
                  className="px-8 py-3 bg-white text-[#E4C188] rounded-full font-semibold hover:bg-white/90 transition-all"
                >
                  Continuar
                </button>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}