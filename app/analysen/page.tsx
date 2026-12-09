import type { Metadata } from "next";
import AnalysisBoard from "@/components/analysis-board";

export const metadata: Metadata = {
  title: "Analysen — ChessVerse",
  description: "Analysiere Schachpartien auf dem ChessVerse-Brett.",
};

export default function AnalysisPage() {
  return <AnalysisBoard />;
}
