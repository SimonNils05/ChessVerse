import type { Metadata } from "next";
import { Instagram, MessageCircle, Youtube } from "lucide-react";
import LegalPage from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Über uns — ChessVerse",
  description: "Lerne ChessVerse und unsere Idee dahinter kennen.",
};

const contactEmail = "";
const socialProfiles = [
  { name: "Instagram", href: "", icon: Instagram, placeholder: "Instagram-Profil-Link ergänzen" },
  { name: "YouTube", href: "", icon: Youtube, placeholder: "YouTube-Kanal-Link ergänzen" },
  { name: "Discord", href: "", icon: MessageCircle, placeholder: "Discord-Einladungslink ergänzen" },
];

export default function AboutPage() {
  return (
    <LegalPage title="Über ChessVerse">
      <p className="text-base leading-7 text-stone-700">
        ChessVerse ist ein digitaler Treffpunkt für Menschen, die Schach spielen, gemeinsam dazulernen und sich über das
        Spiel austauschen möchten – unabhängig von ihrer Spielstärke.
      </p>

      <section>
        <h2 className="mb-2 text-base font-bold text-stone-800">Unsere Idee</h2>
        <p>
          Wir möchten Schach zugänglich und gemeinschaftlich gestalten: Züge ausprobieren, Partien analysieren und
          Gedanken mit anderen teilen. Im Mittelpunkt stehen faires Spiel, respektvoller Austausch und Freude am Lernen.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-base font-bold text-stone-800">Was du hier findest</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Ein Schachbrett zum Spielen und Analysieren von Zügen.</li>
          <li>Eine Community für Beiträge und Gespräche rund ums Schach.</li>
          <li>Profile und eine Übersicht abgeschlossener Partien für angemeldete Konten.</li>
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-base font-bold text-stone-800">Kontakt</h2>
        <p>Fragen, Ideen oder Rückmeldungen? Schreib uns:</p>
        <p className="mt-2 font-semibold text-orange-700">
          {contactEmail
            ? <a href={`mailto:${contactEmail}`} className="hover:underline">{contactEmail}</a>
            : <span>[E-Mail-Adresse ergänzen]</span>}
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-base font-bold text-stone-800">Social Media</h2>
        <p className="mb-3">Folge ChessVerse und bleib auf dem Laufenden:</p>
        <div className="flex flex-wrap gap-2">
          {socialProfiles.map(({ name, href, icon: Icon, placeholder }) => (
            href
              ? <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-stone-200 px-3 py-2 text-xs font-medium text-stone-600 hover:border-orange-200 hover:text-orange-700"><Icon size={15} />{name}</a>
              : <span key={name} aria-disabled="true" title={placeholder} className="inline-flex items-center gap-2 rounded-lg border border-stone-200 px-3 py-2 text-xs text-stone-400"><Icon size={15} />{name}<span className="text-[10px]">· Link folgt</span></span>
          ))}
        </div>
      </section>
    </LegalPage>
  );
}
