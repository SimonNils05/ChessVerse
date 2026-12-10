"use client";

import ChessPiece from "@/components/chess-piece";
import { useLanguage } from "@/components/language";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export type PromotionPiece = "q" | "r" | "b" | "n";

const promotionOptions: Array<{ piece: PromotionPiece; label: string }> = [
  { piece: "q", label: "Dame" },
  { piece: "r", label: "Turm" },
  { piece: "b", label: "Läufer" },
  { piece: "n", label: "Springer" },
];

type PromotionDialogProps = {
  open: boolean;
  color: "w" | "b";
  onOpenChange: (open: boolean) => void;
  onSelect: (piece: PromotionPiece) => void;
};

export default function PromotionDialog({ open, color, onOpenChange, onSelect }: PromotionDialogProps) {
  const { t } = useLanguage();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm pt-12">
        <DialogTitle className="sr-only">{t("Figur für die Bauernumwandlung auswählen")}</DialogTitle>
        <div className="grid grid-cols-4 gap-2" role="group" aria-label={t("Figur auswählen")}>
          {promotionOptions.map(({ piece, label }) => (
            <button
              key={piece}
              type="button"
              onClick={() => onSelect(piece)}
              aria-label={t(`${label} auswählen`)}
              title={t(label)}
              className="grid aspect-square place-items-center rounded-lg border border-stone-200 bg-stone-50 p-2 transition hover:border-orange-300 hover:bg-orange-50"
            >
              <span className="h-12 w-12">
                <ChessPiece type={piece} color={color} />
              </span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}