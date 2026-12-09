"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Chess, type Square } from "chess.js";
import Link from "next/link";
import { ArrowDown, ChevronLeft, ChevronRight, Crown, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { API_BASE_URL, apiFetch } from "@/components/api";

type SavedAnalysisResponse = {
  pgn: string;
  updatedAt: string | null;
};

const germanPieceLetters: Record<string, string> = { K: "K", Q: "D", R: "T", B: "L", N: "S" };

function toGermanNotation(san: string) {
  return san
    .replace(/^([KQRBN])/, (_match, piece: string) => germanPieceLetters[piece])
    .replace(/=([QRBN])/g, (_match, piece: string) => `=${germanPieceLetters[piece]}`);
}

function copyGameWithHistory(source: Chess) {
  const copy = new Chess();
  for (const move of source.history({ verbose: true })) {
    copy.move({ from: move.from, to: move.to, promotion: move.promotion });
  }
  return copy;
}

const pieceSymbols = {
  w: { k: "♔", q: "♕", r: "♖", b: "♗", n: "♘", p: "♙" },
  b: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" },
} as const;

function ChessPiece({ type, color }: { type: keyof typeof pieceSymbols.w; color: "w" | "b" }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none select-none text-[clamp(32px,7vw,52px)] leading-none"
      style={{ fontFamily: '"Segoe UI Symbol", "Arial Unicode MS", serif' }}
    >
      {pieceSymbols[color][type]}
    </span>
  );
}

export default function AnalysisBoard() {
  const [game, setGame] = useState(() => new Chess());
  const [plyCursor, setPlyCursor] = useState(0);
  const [selected, setSelected] = useState<Square | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [boardSize, setBoardSize] = useState(460);
  const [analysisReady, setAnalysisReady] = useState(false);
  const [saveStatus, setSaveStatus] = useState("Analyse wird geladen …");
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    document.documentElement.dataset.theme = window.localStorage.getItem("chessverse-theme") === "dark" ? "dark" : "light";
  }, []);

  useEffect(() => {
    const token = window.sessionStorage.getItem("chessverse-token");
    if (!API_BASE_URL) {
      setSaveStatus("Backend nicht konfiguriert – die Analyse wird nicht dauerhaft gespeichert.");
      return;
    }
    if (!token) {
      setSaveStatus("Melde dich an, damit deine Analyse im Konto gespeichert wird.");
      return;
    }

    let active = true;
    apiFetch("/games/analysis/me", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Die gespeicherte Analyse konnte nicht geladen werden.");
        const saved: SavedAnalysisResponse = await response.json();
        const restored = new Chess();
        if (saved.pgn) restored.loadPgn(saved.pgn);
        if (active) {
          setGame(restored);
          setPlyCursor(restored.history().length);
          setAnalysisReady(true);
          setSaveStatus(saved.pgn ? "Gespeicherte Analyse geladen." : "Züge werden im Backend gespeichert.");
        }
      })
      .catch((error) => {
        if (active) setSaveStatus(error instanceof Error ? error.message : "Die Analyse konnte nicht geladen werden.");
      });
    return () => { active = false; };
  }, []);

  const history = game.history({ verbose: true });
  const position = useMemo(() => {
    const currentPosition = new Chess();
    for (const move of game.history({ verbose: true }).slice(0, plyCursor)) {
      currentPosition.move({ from: move.from, to: move.to, promotion: move.promotion });
    }
    return currentPosition;
  }, [game, plyCursor]);
  const board = position.board();
  const lastMove = position.history({ verbose: true }).at(-1);
  const legalTargets = useMemo(
    () => selected ? position.moves({ square: selected, verbose: true }).map((move) => move.to) : [],
    [position, selected],
  );
  const movePairs = Array.from({ length: Math.ceil(history.length / 2) }, (_, index) => {
    const whiteMove = history[index * 2];
    const blackMove = history[index * 2 + 1];
    return {
      number: index + 1,
      white: toGermanNotation(whiteMove.san),
      whitePly: index * 2 + 1,
      black: blackMove ? toGermanNotation(blackMove.san) : "",
      blackPly: blackMove ? index * 2 + 2 : null,
    };
  });

  useEffect(() => {
    setSelected(null);
  }, [plyCursor]);

  useEffect(() => {
    function handleArrowKeys(event: KeyboardEvent) {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setPlyCursor((current) => Math.max(0, current - 1));
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setPlyCursor((current) => Math.min(history.length, current + 1));
      }
    }
    window.addEventListener("keydown", handleArrowKeys);
    return () => window.removeEventListener("keydown", handleArrowKeys);
  }, [history.length]);

  useEffect(() => {
    if (!analysisReady) return;
    let active = true;
    const pgn = game.pgn();
    setSaveStatus("Speichere Zugfolge …");
    saveQueue.current = saveQueue.current
      .catch(() => undefined)
      .then(async () => {
        const response = await apiFetch("/games/analysis/me", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pgn }),
        });
        if (!response.ok) throw new Error("Die Zugfolge konnte nicht gespeichert werden.");
      })
      .then(() => {
        if (active) setSaveStatus("Zugfolge gespeichert.");
      })
      .catch((error) => {
        if (active) setSaveStatus(error instanceof Error ? error.message : "Die Zugfolge konnte nicht gespeichert werden.");
      });
    return () => { active = false; };
  }, [analysisReady, game]);

  function chooseSquare(square: Square) {
    if (position.isGameOver()) return;
    if (selected && legalTargets.includes(square)) {
      const next = copyGameWithHistory(position);
      next.move({ from: selected, to: square, promotion: "q" });
      setGame(next);
      setPlyCursor(next.history().length);
      setSelected(null);
      return;
    }
    if (position.get(square)?.color === position.turn()) setSelected(square);
    else setSelected(null);
  }

  function resetAnalysis() {
    setGame(new Chess());
    setPlyCursor(0);
    setSelected(null);
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-7">
          <Link href="/" className="flex items-center gap-2.5 text-[19px] font-extrabold tracking-tight text-ink">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-500 text-white"><Crown size={20} /></span>
            chess<span className="-ml-2 font-medium text-stone-500">verse</span>
          </Link>
          <Link href="/" className="text-xs font-medium text-stone-500 hover:text-orange-700">Zur Startseite</Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8">
        <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-soft sm:p-6">
          <div className="mb-5">
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Partieanalyse</h1>
            <p className="mt-1 text-sm text-stone-500">Spiele Züge nach und springe durch die Zugfolge, ohne sie zu löschen.</p>
            <p role="status" className="mt-2 text-xs text-stone-400">{saveStatus}</p>
          </div>

          <div className="mb-5 flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => setFlipped((current) => !current)}>
              <RotateCw size={15} /> Brett drehen
            </Button>
            <Button size="sm" variant="outline" onClick={resetAnalysis}>
              <ArrowDown size={15} className="rotate-180" /> Neu starten
            </Button>
            <label className="ml-auto flex min-w-[190px] flex-1 items-center gap-3 text-xs text-stone-500 sm:max-w-[260px]">
              <span className="shrink-0">Brettgröße</span>
              <input
                type="range"
                min="360"
                max="560"
                step="20"
                value={boardSize}
                onChange={(event) => setBoardSize(Number(event.target.value))}
                aria-label="Brettgröße"
                className="min-w-0 flex-1 accent-orange-600"
              />
              <span className="w-10 text-right">{boardSize}px</span>
            </label>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.8fr)]">
            <div className="min-w-0">
              <div
                className="mx-auto overflow-hidden rounded-md border border-stone-200"
                style={{ width: `${boardSize}px`, maxWidth: "100%" }}
              >
                <div className="chess-board-grid">
                  {Array.from({ length: 64 }, (_, index) => {
                    const displayRow = Math.floor(index / 8);
                    const displayColumn = index % 8;
                    const rowIndex = flipped ? 7 - displayRow : displayRow;
                    const columnIndex = flipped ? 7 - displayColumn : displayColumn;
                    const square = `${"abcdefgh"[columnIndex]}${8 - rowIndex}` as Square;
                    const piece = board[rowIndex][columnIndex];
                    const isLight = (rowIndex + columnIndex) % 2 === 0;
                    const isSelected = selected === square;
                    const isLast = lastMove?.from === square || lastMove?.to === square;
                    const isLegal = legalTargets.includes(square);
                    return (
                      <button
                        key={square}
                        onClick={() => chooseSquare(square)}
                        aria-label={square}
                        className={`board-square ${isLight ? "light" : "dark"}${isSelected ? " selected" : ""}${isLast ? isLight ? " last-light" : " last-dark" : ""}${position.isCheck() && piece?.type === "k" && piece.color === position.turn() ? " checked" : ""}`}
                      >
                        {displayColumn === 0 && <span className="board-coord rank">{8 - rowIndex}</span>}
                        {displayRow === 7 && <span className="board-coord file">{"abcdefgh"[columnIndex]}</span>}
                        {piece && <ChessPiece type={piece.type} color={piece.color} />}
                        {isLegal && <span className={`legal-dot${piece ? " capture" : ""}`} />}
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="mt-2 text-center text-xs text-stone-500">
                {position.isGameOver()
                  ? position.isCheckmate() ? "Schachmatt" : "Remis"
                  : position.turn() === "w" ? "Weiß am Zug" : "Schwarz am Zug"}
              </p>
            </div>

            <section className="min-w-0">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold">Deutsche Zugnotation</h2>
                <span className="text-[10px] text-stone-400">K · D · T · L · S</span>
              </div>
              <div className="mb-2 flex items-center justify-between rounded-lg bg-stone-50 p-2">
                <Button
                  size="sm"
                  variant="outline"
                  aria-label="Vorheriger Zug"
                  onClick={() => setPlyCursor((current) => Math.max(0, current - 1))}
                  disabled={plyCursor === 0}
                >
                  <ChevronLeft size={16} /> Zurück
                </Button>
                <span className="text-xs text-stone-500">{plyCursor} / {history.length}</span>
                <Button
                  size="sm"
                  variant="outline"
                  aria-label="Nächster Zug"
                  onClick={() => setPlyCursor((current) => Math.min(history.length, current + 1))}
                  disabled={plyCursor >= history.length}
                >
                  Weiter <ChevronRight size={16} />
                </Button>
              </div>
              <div className="max-h-[520px] min-h-24 overflow-y-auto rounded-lg border border-stone-100 bg-stone-50 p-2">
                {movePairs.length ? (
                  <div className="space-y-1">
                    {movePairs.map((pair) => {
                      const blackPly = pair.blackPly;
                      return (
                        <div key={pair.number} className="grid grid-cols-[34px_1fr_1fr] rounded px-2 py-1.5 text-sm text-stone-700">
                          <span className="self-center text-xs text-stone-400">{pair.number}.</span>
                          <button
                            onClick={() => { setPlyCursor(pair.whitePly); setSelected(null); }}
                            aria-label={`Zug ${pair.number}: ${pair.white}`}
                            aria-current={plyCursor === pair.whitePly ? "step" : undefined}
                            className={`rounded px-1 text-left ${plyCursor === pair.whitePly ? "bg-orange-100 text-orange-700" : "hover:bg-stone-100"}`}
                          >
                            {pair.white}
                          </button>
                          {blackPly !== null
                            ? <button
                                onClick={() => { setPlyCursor(blackPly); setSelected(null); }}
                                aria-label={`Zug ${pair.number} … ${pair.black}`}
                                aria-current={plyCursor === blackPly ? "step" : undefined}
                                className={`rounded px-1 text-left ${plyCursor === blackPly ? "bg-orange-100 text-orange-700" : "hover:bg-stone-100"}`}
                              >
                                {pair.black}
                              </button>
                            : <span />}
                        </div>
                      );
                    })}
                  </div>
                ) : <p className="p-2 text-xs text-stone-400">Die Züge erscheinen hier.</p>}
              </div>
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}
