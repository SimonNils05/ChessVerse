import type { Metadata } from "next";
import LegalPage from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Datenschutz — ChessVerse",
  description: "Datenschutzhinweise für ChessVerse.",
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Datenschutzhinweise">
      <div className="rounded-xl border border-orange-200 bg-orange-50 p-4 text-orange-900">
        <strong className="block">Entwurf – vor dem produktiven Einsatz vervollständigen und rechtlich prüfen lassen.</strong>
        <p className="mt-1 text-xs leading-5">
          Betreibername, ladungsfähige Anschrift, Kontakt, Hosting- und Backend-Anbieter, Speicherfristen sowie ein Löschprozess
          sind in diesem Projekt nicht vollständig festgelegt. Die folgenden Hinweise beschreiben den derzeit erkennbaren
          Funktionsumfang und sind keine Rechtsberatung oder Garantie rechtlicher Vollständigkeit.
        </p>
      </div>

      <section>
        <h2 className="mb-2 text-base font-bold text-stone-800">1. Verantwortlicher</h2>
        <p>
          Verantwortlich für die Verarbeitung personenbezogener Daten ist:
          <br /><strong>[Vollständiger Name oder Unternehmen des Betreibers]</strong>
          <br />[Ladungsfähige Anschrift]
          <br />E-Mail: [Kontaktadresse eintragen]
        </p>
        <p className="mt-2">Eine Datenschutzbeauftragte oder ein Datenschutzbeauftragter wird – sofern gesetzlich erforderlich – unter [Kontaktdaten ergänzen] erreicht.</p>
      </section>

      <section>
        <h2 className="mb-2 text-base font-bold text-stone-800">2. Welche Daten ChessVerse verarbeitet</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>Kontodaten:</strong> Benutzername, E-Mail-Adresse, Anzeigename, Passwort-Hash, Spielstärke und Erstellungszeitpunkt. Das Passwort wird im Backend mit BCrypt gehasht; es wird nicht im Klartext gespeichert.</li>
          <li><strong>Community:</strong> veröffentlichte Beiträge, Zeitpunkt, Benutzername und Anzeigename sowie Likes. Beiträge und Profildaten können anderen Besuchenden im Feed angezeigt werden.</li>
          <li><strong>Anmeldung:</strong> Nach erfolgreicher Anmeldung wird ein kurzlebiges Sitzungstoken im Session-Speicher des Browsers abgelegt und für geschützte API-Anfragen verwendet. Der Session-Speicher wird normalerweise beim Schließen des Browser-Tabs geleert.</li>
          <li><strong>Partien und Analysen:</strong> Wenn du die Engine nutzt, wird die Schachstellung (FEN) an das konfigurierte Backend zur Berechnung gesendet. Abgeschlossene Partien werden für angemeldete Konten mit Ergebnis, PGN-Zugliste und Zeitpunkt in der Spielhistorie gespeichert. Die aktuelle Zugfolge der Analyse wird während der Bearbeitung als persönlicher Zwischenstand im Konto aktualisiert; ein Neustart ersetzt diesen Zwischenstand.</li>
          <li><strong>Einstellungen:</strong> Hell-/Dunkelmodus und Zuglautstärke werden lokal im Speicher deines Browsers (localStorage) abgelegt und nicht als Kontodaten an ChessVerse übermittelt.</li>
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-base font-bold text-stone-800">3. Zwecke und Rechtsgrundlagen</h2>
        <p>
          Kontodaten werden zur Einrichtung und Bereitstellung des Kontos sowie zur Anmeldung verarbeitet. Als Rechtsgrundlage
          kommt insoweit insbesondere die Vertragserfüllung nach Art. 6 Abs. 1 lit. b DSGVO in Betracht. Beiträge und Likes
          werden zur Bereitstellung der Community-Funktionen verarbeitet und angezeigt; die konkrete Rechtsgrundlage und
          Interessenabwägung muss der Betreiber für den tatsächlichen Betrieb festlegen.
        </p>
        <p className="mt-2">
          Technische Verbindungsdaten können zur Auslieferung, Stabilität und Abwehr von Missbrauch erforderlich sein.
          Rechtsgrundlage, konkrete Datenfelder und Speicherdauer richten sich nach dem eingesetzten Hosting und Backend und
          müssen vom Betreiber ergänzt werden.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-base font-bold text-stone-800">4. Cookies, lokale Speicherung und technische Protokolle</h2>
        <p>
          Das ChessVerse-Frontend setzt derzeit keine eigenen Analyse- oder Werbe-Cookies ein. Es nutzt jedoch Session-Speicher
          für das Sitzungstoken und localStorage für deine Anzeige- und Lautstärkeeinstellungen. Diese Speicherzugriffe sind
          von Cookies zu unterscheiden, können aber ebenfalls gesetzlichen Anforderungen unterliegen. Eine Einwilligungs-
          und Widerrufslösung ist im aktuellen Projektstand nicht enthalten und muss vor dem Einsatz geprüft werden.
        </p>
        <p className="mt-2">
          Beim Aufruf einer Website können beim Hostinganbieter technische Verbindungsdaten (zum Beispiel IP-Adresse,
          Zeitpunkt und angeforderte Ressource) anfallen. Welche Daten tatsächlich protokolliert werden und wie lange sie
          gespeichert bleiben, hängt vom konkreten Anbieter und dessen Konfiguration ab.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-base font-bold text-stone-800">5. Empfänger und Übermittlungen</h2>
        <p>
          Für die statische Website ist eine Bereitstellung über GitHub Pages vorgesehen. Konten und Community-Inhalte werden,
          sofern ein Backend verbunden ist, an das separat betriebene ChessVerse-Backend und dessen Datenbank übermittelt.
          Der konkrete Backend-, Datenbank- und Hostinganbieter, dessen Standort, Auftragsverarbeitungsverträge sowie mögliche
          Übermittlungen in Drittländer müssen vom Betreiber hier ergänzt und geprüft werden. Ohne Backend-Verbindung sind
          Konten und Community-Inhalte nur lokal dargestellte Demo-Funktionen.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-base font-bold text-stone-800">6. Speicherdauer und Löschung</h2>
        <p>
          Kontodaten, Community-Inhalte, gespeicherte Partien und der persönliche Analyse-Zwischenstand werden in der konfigurierten Backend-Datenbank gespeichert. Das aktuelle Backend
          bietet keine Funktion zur Selbstbedienungs-Löschung und keine automatisierte Löschfrist. Der Betreiber muss ein
          konkretes Löschkonzept festlegen und umsetzen. Bis dahin kannst du eine Löschung oder Auskunft über die oben
          einzutragende Kontaktadresse anfragen; gesetzliche Aufbewahrungspflichten bleiben unberührt.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-base font-bold text-stone-800">7. Deine Rechte</h2>
        <p>
          Im Rahmen der gesetzlichen Voraussetzungen hast du Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung der
          Verarbeitung, Datenübertragbarkeit und Widerspruch. Eine erteilte Einwilligung kannst du mit Wirkung für die Zukunft
          widerrufen. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren, insbesondere an deinem
          Aufenthaltsort oder am Ort des vermuteten Verstoßes. Für Anfragen nutze die Kontaktadresse des Verantwortlichen.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-base font-bold text-stone-800">8. Änderungen</h2>
        <p>
          Diese Hinweise müssen angepasst werden, wenn sich Funktionen, Datenverarbeitung, Anbieter oder die rechtlichen
          Anforderungen ändern. Vor einer Veröffentlichung sind alle markierten Betreiberangaben auszufüllen und die
          tatsächliche Konfiguration zu überprüfen.
        </p>
      </section>
    </LegalPage>
  );
}
