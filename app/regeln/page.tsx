import type { Metadata } from "next";
import LegalPage from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Community-Regeln — ChessVerse",
  description: "Klare und faire Regeln für die ChessVerse-Community.",
};

export default function RulesPage() {
  return (
    <LegalPage title="Regeln für ChessVerse">
      <p className="text-stone-700">
        ChessVerse soll ein freundlicher Ort für Schachbegeisterte aller Spielstärken sein. Wenn du die Community nutzt,
        beachte bitte diese Regeln:
      </p>

      <section>
        <h2 className="mb-2 text-base font-bold text-stone-800">1. Respektvoll miteinander umgehen</h2>
        <p>
          Diskutiere über Züge und Ideen, nicht abwertend über Menschen. Beleidigungen, Belästigung, Hassrede,
          Diskriminierung, Drohungen und gezieltes Einschüchtern sind nicht erlaubt. Unterschiedliche Meinungen sind
          willkommen, solange der Umgang sachlich und respektvoll bleibt.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-base font-bold text-stone-800">2. Fair spielen</h2>
        <p>
          Nutze bei Partien gegen andere keine unerlaubten Schach-Engines, Bots, fremde Hilfe oder Absprachen. Verwende
          Automatisierung nicht, um Ergebnisse, Ranglisten oder andere Funktionen zu manipulieren. Ausdrücklich angebotene
          Analyse- und Trainingsfunktionen sind davon ausgenommen.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-base font-bold text-stone-800">3. Ehrlich und sicher bleiben</h2>
        <p>
          Gib dich nicht als eine andere Person aus, missbrauche keine Konten und versuche nicht, auf fremde Konten oder
          Daten zuzugreifen. Teile keine privaten Informationen anderer Personen und veröffentliche auch eigene sensible
          Daten nur mit Bedacht.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-base font-bold text-stone-800">4. Sinnvolle Beiträge veröffentlichen</h2>
        <p>
          Beiträge sollen zur Schach- oder Community-Unterhaltung passen. Spam, Betrugsversuche, unerwünschte Werbung,
          rechtswidrige Inhalte sowie Inhalte, die Rechte anderer verletzen, sind nicht erlaubt. Veröffentliche nur
          Inhalte, für die du die nötigen Rechte besitzt.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-base font-bold text-stone-800">5. Verstöße und Maßnahmen</h2>
        <p>
          Wenn du einen Verstoß bemerkst, wende dich an den Betreiber unter [Kontaktadresse ergänzen]. Je nach Schwere und
          Wiederholung können Inhalte entfernt oder Konten vorübergehend eingeschränkt beziehungsweise gesperrt werden.
          Betroffene sollen die Möglichkeit erhalten, eine Maßnahme über die Kontaktadresse überprüfen zu lassen.
        </p>
        <p className="mt-2">
          Hinweis: Ein Melde- und Moderationssystem ist im aktuellen Projektstand noch nicht vollständig umgesetzt.
          Betreiberkontakt und Verfahren müssen vor dem öffentlichen Community-Betrieb eingerichtet werden.
        </p>
      </section>

      <p className="rounded-xl bg-stone-50 p-4 text-xs leading-5 text-stone-500">
        Diese Regeln gelten ergänzend zu geltendem Recht. ChessVerse kann sie bei Bedarf aktualisieren; wesentliche
        Änderungen sollten den Nutzenden transparent mitgeteilt werden.
      </p>
    </LegalPage>
  );
}
