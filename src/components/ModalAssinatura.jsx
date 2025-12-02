import React from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Crown, Sparkles } from "lucide-react";

export default function ModalAssinatura({ open, onOpenChange }) {
  const navigate = useNavigate();

  const handleAssinar = () => {
    onOpenChange(false);
    navigate(createPageUrl("AssinaturaPlano"));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div 
            className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
            style={{ backgroundColor: "#E66959" }}
          >
            <Crown className="w-8 h-8 text-white" />
          </div>
          <DialogTitle className="text-center text-2xl" style={{ color: "#2E2622" }}>
            Recurso Premium
          </DialogTitle>
          <DialogDescription className="text-center pt-2">
            Este recurso está disponível apenas para casais com assinatura Premium ativa.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          <div 
            className="p-4 rounded-xl mb-4"
            style={{ backgroundColor: "#E66959" + "10" }}
          >
            <div className="flex items-start gap-3 mb-3">
              <Sparkles className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "#E66959" }} />
              <div>
                <p className="font-medium mb-1" style={{ color: "#2E2622" }}>
                  Benefícios Premium
                </p>
                <ul className="text-sm space-y-1" style={{ color: "#2E2622", opacity: 0.8 }}>
                  <li>• Devocionais diários personalizados</li>
                  <li>• Desafios semanais para casais</li>
                  <li>• Agenda compartilhada ilimitada</li>
                  <li>• Acompanhamento de emoções</li>
                  <li>• E muito mais...</li>
                </ul>
              </div>
            </div>
          </div>

          <p className="text-sm text-center" style={{ color: "#2E2622", opacity: 0.7 }}>
            A assinatura é única por casal - se um pagar, ambos têm acesso completo!
          </p>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="flex-1 rounded-full"
          >
            Agora não
          </Button>
          <Button
            onClick={handleAssinar}
            className="flex-1 rounded-full"
            style={{ backgroundColor: "#E66959" }}
          >
            Assinar Agora
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}