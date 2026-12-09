import Link from "next/link";
import type { ReactNode } from "react";
import { Crown } from "lucide-react";

type LegalPageProps = {
  title: string;
  children: ReactNode;
};

export default function LegalPage({ title, children }: LegalPageProps) {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-stone-200/80 bg-white/95">
        <div className="mx-auto flex h-[68px] max-w-[960px] items-center justify-between px-4 sm:px-7">
          <Link href="/" className="flex items-center gap-2.5 text-[19px] font-extrabold tracking-tight text-ink">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-500 text-white"><Crown size={20} /></span>
            chess<span className="-ml-2 font-medium text-stone-500">verse</span>
          </Link>
          <Link href="/" className="text-xs font-medium text-stone-500 hover:text-orange-700">Zur Startseite</Link>
        </div>
      </header>
      <main className="mx-auto max-w-[800px] px-4 py-8 sm:px-7 sm:py-12">
        <article className="rounded-2xl border border-stone-200 bg-white p-5 shadow-soft sm:p-8">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[.13em] text-orange-700">ChessVerse · Stand Dezember 2026</p>
          <h1 className="mb-7 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          <div className="space-y-6 text-sm leading-6 text-stone-600">{children}</div>
        </article>
      </main>
      <footer className="mx-auto flex max-w-[800px] justify-between px-4 pb-8 text-[10px] text-stone-400 sm:px-7">
        <span>ChessVerse</span>
        <Link href="/" className="hover:text-stone-600">Zur Startseite</Link>
      </footer>
    </div>
  );
}
