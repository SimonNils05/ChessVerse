"use client";

import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import { Chess, type Square } from "chess.js";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Crown, Grip, Home, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { API_BASE_URL, apiFetch } from "@/components/api";
import { useLanguage } from "@/components/language";
import { getSavedBoardTheme } from "./board-themes";
import ChessPiece from "@/components/chess-piece";
import { playChessMoveSound, readSavedMoveVolume } from "@/components/move-sound";
import PromotionDialog, { type PromotionPiece } from "./promotion-dialog";

type SavedAnalysisResponse = {
  pgn: string;
  updatedAt: string | null;
};

type OpeningExplorerMove = {
  uci: string;
  san: string;
  averageRating: number;
  white: number;
  draws: number;
  black: number;
};

type OpeningExplorerResponse = {
  white: number;
  draws: number;
  black: number;
  opening?: { eco: string; name: string };
  moves: OpeningExplorerMove[];
};

const germanPieceLetters: Record<string, string> = { K: "K", Q: "D", R: "T", B: "L", N: "S" };

function toGermanNotation(san: string) {
  return san
    .replace(/^([KQRBN])/, (_match, piece: string) => germanPieceLetters[piece])
    .replace(/=([QRBN])/g, (_match, piece: string) => `=${germanPieceLetters[piece]}`);
}

function formatExplorerPercent(value: number, total: number) {
  return total ? `${Math.round((value / total) * 100)}%` : "0%";
}

function copyGameWithHistory(source: Chess) {
  const copy = new Chess();
  for (const move of source.history({ verbose: true })) {
    copy.move({ from: move.from, to: move.to, promotion: move.promotion });
  }
  return copy;
}

export default function AnalysisBoard() {
  const { language, t } = useLanguage();
  const [game, setGame] = useState(() => new Chess());
  const [plyCursor, setPlyCursor] = useState(0);
  const [selected, setSelected] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{ from: Square; to: Square; color: "w" | "b" } | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [boardSize, setBoardSize] = useState(460);
  const boardResizeStart = useRef<{ pointerId: number; clientX: number; size: number } | null>(null);
  const [analysisReady, setAnalysisReady] = useState(false);
  const [saveStatus, setSaveStatus] = useState(API_BASE_URL ? "Analyse wird geladen …" : "");
  const [explorerData, setExplorerData] = useState<OpeningExplorerResponse | null>(null);
  const [explorerStatus, setExplorerStatus] = useState<"loading" | "ready" | "error" | "offline">("loading");
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    document.documentElement.dataset.theme = window.localStorage.getItem("chessverse-theme") === "dark" ? "dark" : "light";
    document.documentElement.dataset.boardTheme = getSavedBoardTheme();
  }, []);

  useEffect(() => {
    const token = window.sessionStorage.getItem("chessverse-token");
    if (!API_BASE_URL) {
      setSaveStatus("");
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
  const positionFen = position.fen();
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
      white: language === "de" ? toGermanNotation(whiteMove.san) : whiteMove.san,
      whitePly: index * 2 + 1,
      black: blackMove ? language === "de" ? toGermanNotation(blackMove.san) : blackMove.san : "",
      blackPly: blackMove ? index * 2 + 2 : null,
    };
  });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setExplorerData(null);

    if (!API_BASE_URL) {
      setExplorerStatus("offline");
      return () => controller.abort();
    }

    setExplorerStatus("loading");
    const timeout = window.setTimeout(() => {
      apiFetch(`/games/opening-explorer?fen=${encodeURIComponent(positionFen)}`, {
        signal: controller.signal,
        cache: "no-store",
      })
        .then(async (response) => {
          if (!response.ok) throw new Error("Lichess-Daten konnten nicht geladen werden.");
          const data: OpeningExplorerResponse = await response.json();
          if (active) {
            setExplorerData(data);
            setExplorerStatus("ready");
          }
        })
        .catch(() => {
          if (active && !controller.signal.aborted) setExplorerStatus("error");
        });
    }, 300);

    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [positionFen]);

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
      movePiece(selected, square);
      return;
    }
    if (position.get(square)?.color === position.turn()) setSelected(square);
    else setSelected(null);
  }

  function movePiece(from: Square, to: Square, promotion?: PromotionPiece) {
    const legalMove = position.moves({ square: from, verbose: true })
      .find((move) => move.to === to && (!promotion || move.promotion === promotion));
    if (!legalMove) return;
    const movingPiece = position.get(from);
    const reachesPromotionRank = movingPiece?.type === "p"
      && (movingPiece.color === "w" ? to[1] === "8" : to[1] === "1");
    if (reachesPromotionRank && !promotion) {
      setPendingPromotion({ from, to, color: movingPiece.color });
      setSelected(null);
      return;
    }
    const next = copyGameWithHistory(position);
    next.move({ from, to, promotion: promotion ?? "q" });
    playChessMoveSound(readSavedMoveVolume());
    setGame(next);
    setPlyCursor(next.history().length);
    setSelected(null);
  }

  function completePromotion(promotion: PromotionPiece) {
    if (!pendingPromotion) return;
    const { from, to } = pendingPromotion;
    setPendingPromotion(null);
    movePiece(from, to, promotion);
  }

  function startPieceDrag(event: DragEvent<HTMLButtonElement>, square: Square) {
    if (position.isGameOver() || position.get(square)?.color !== position.turn()) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", square);
    const piece = event.currentTarget.querySelector<SVGSVGElement>(".chess-piece");
    if (piece) {
      const bounds = piece.getBoundingClientRect();
      event.dataTransfer.setDragImage(piece, bounds.width / 2, bounds.height / 2);
    }
    setSelected(square);
  }

  function dropPiece(event: DragEvent<HTMLButtonElement>, square: Square) {
    event.preventDefault();
    const rawFrom = event.dataTransfer.getData("text/plain");
    if (/^[a-h][1-8]$/.test(rawFrom)) movePiece(rawFrom as Square, square);
    setSelected(null);
  }

  function playExplorerMove(move: OpeningExplorerMove) {
    const promotion = move.uci[4] as "q" | "r" | "b" | "n" | undefined;
    movePiece(move.uci.slice(0, 2) as Square, move.uci.slice(2, 4) as Square, promotion);
  }

  function resetAnalysis() {
    setGame(new Chess());
    setPlyCursor(0);
    setSelected(null);
    setPendingPromotion(null);
  }

  function startBoardResize(event: React.PointerEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    boardResizeStart.current = { pointerId: event.pointerId, clientX: event.clientX, size: boardSize };
  }

  function resizeBoard(event: React.PointerEvent<HTMLButtonElement>) {
    const start = boardResizeStart.current;
    if (!start || start.pointerId !== event.pointerId) return;
    setBoardSize(Math.max(360, Math.min(560, start.size + event.clientX - start.clientX)));
  }

  function stopBoardResize(event: React.PointerEvent<HTMLButtonElement>) {
    if (boardResizeStart.current?.pointerId === event.pointerId) boardResizeStart.current = null;
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <PromotionDialog
        open={pendingPromotion !== null}
        color={pendingPromotion?.color ?? "w"}
        onOpenChange={(open: boolean) => { if (!open) setPendingPromotion(null); }}
        onSelect={completePromotion}
      />
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-7">
          <Link href="/" className="flex items-center gap-2.5 text-[19px] font-extrabold tracking-tight text-ink">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-500 text-white"><Crown size={20} /></span>
            chess<span className="-ml-2 font-medium text-stone-500">verse</span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-orange-600">
            <Home size={14} /> {t("Startseite")}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8">
        <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-soft sm:p-6">
          <div className="mb-5">
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{t("Partieanalyse")}</h1>
            <p className="mt-1 text-sm text-stone-500">{t("Spiele Züge nach und springe durch die Zugfolge, ohne sie zu löschen.")}</p>
            {saveStatus && <p role="status" className="mt-2 text-xs text-stone-400">{t(saveStatus)}</p>}
          </div>

          <div className="mb-5 flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => setFlipped((current) => !current)}>
              <RotateCw size={15} /> {t("Brett drehen")}
            </Button>
            <Button size="sm" variant="outline" onClick={resetAnalysis}>
              {t("Neu starten")}
            </Button>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.8fr)]">
            <div className="min-w-0">
              <div
                className="mx-auto"
                style={{ width: `${boardSize}px`, maxWidth: "100%" }}
              >
                <div className="w-full overflow-hidden rounded-md border border-stone-200">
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
                          draggable={Boolean(piece && piece.color === position.turn() && !position.isGameOver())}
                          onDragStart={(event) => startPieceDrag(event, square)}
                          onDragEnd={() => setSelected(null)}
                          onDragOver={(event) => event.preventDefault()}
                          onDrop={(event) => dropPiece(event, square)}
                          aria-label={square}
                          className={`board-square ${isLight ? "light" : "dark"}${piece?.color === position.turn() && !position.isGameOver() ? " cursor-grab" : ""}${isSelected ? " selected" : ""}${isLast ? isLight ? " last-light" : " last-dark" : ""}${position.isCheck() && piece?.type === "k" && piece.color === position.turn() ? " checked" : ""}`}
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
                <div className="flex justify-end">
                  <button
                    type="button"
                    aria-label={t("Brettgröße durch Ziehen ändern")}
                    title={t("Ziehen, um die Brettgröße zu ändern")}
                    onPointerDown={startBoardResize}
                    onPointerMove={resizeBoard}
                    onPointerUp={stopBoardResize}
                    onPointerCancel={stopBoardResize}
                    onLostPointerCapture={stopBoardResize}
                    className="mt-1 grid h-8 w-8 touch-none cursor-nwse-resize place-items-center rounded-lg border border-stone-500 bg-stone-800 text-white shadow-md hover:bg-orange-600"
                  >
                    <Grip size={16} />
                  </button>
                </div>
              </div>
              <p className="mt-2 text-center text-xs text-stone-500">
                {position.isGameOver()
                  ? position.isCheckmate() ? t("Schachmatt") : t("Remis")
                  : position.turn() === "w" ? `${t("Weiß")} ${t("am Zug")}` : `${t("Schwarz")} ${t("am Zug")}`}
              </p>
              <p className="mt-1 text-center text-[10px] text-stone-400">{t("Brettgröße ändern.")}</p>
            </div>

            <section className="min-w-0">
              <div className="mb-2 flex items-center justify-between rounded-lg bg-stone-50 p-2">
                <Button
                  size="sm"
                  variant="outline"
                  aria-label={t("Vorheriger Zug")}
                  onClick={() => setPlyCursor((current) => Math.max(0, current - 1))}
                  disabled={plyCursor === 0}
                >
                  <ChevronLeft size={16} /> {t("Zurück")}
                </Button>
                <span className="text-xs text-stone-500">{plyCursor} / {history.length}</span>
                <Button
                  size="sm"
                  variant="outline"
                  aria-label={t("Nächster Zug")}
                  onClick={() => setPlyCursor((current) => Math.min(history.length, current + 1))}
                  disabled={plyCursor >= history.length}
                >
                  {t("Weiter")} <ChevronRight size={16} />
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
                            aria-label={`${t("Zug")} ${pair.number}: ${pair.white}`}
                            aria-current={plyCursor === pair.whitePly ? "step" : undefined}
                            className={`rounded px-1 text-left ${plyCursor === pair.whitePly ? "bg-orange-100 text-orange-700" : "hover:bg-stone-100"}`}
                          >
                            {pair.white}
                          </button>
                          {blackPly !== null
                            ? <button
                                onClick={() => { setPlyCursor(blackPly); setSelected(null); }}
                                aria-label={`${t("Zug")} ${pair.number} … ${pair.black}`}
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
                ) : <p className="p-2 text-xs text-stone-400">{t("Die Züge erscheinen hier.")}</p>}
              </div>
              <section className="mt-4 border-t border-stone-100 pt-4" aria-labelledby="opening-explorer-title">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h2 id="opening-explorer-title" className="text-[13px] font-bold">Lichess Opening Explorer</h2>
                  {explorerData?.opening && <span className="text-[10px] text-stone-500">{explorerData.opening.eco} · {explorerData.opening.name}</span>}
                </div>
                {explorerStatus === "offline" && <p className="text-xs leading-5 text-stone-500">{t("Verbinde das Backend und hinterlege dort einen Lichess-API-Token, um die Zugstatistik zu laden.")}</p>}
                {explorerStatus === "loading" && <p role="status" className="text-xs text-stone-500">{t("Lichess-Partien werden geladen …")}</p>}
                {explorerStatus === "error" && <p role="status" className="text-xs leading-5 text-stone-500">{t("Lichess-Daten sind gerade nicht verfügbar. Prüfe die Backend-Verbindung und den API-Token.")}</p>}
                {explorerStatus === "ready" && explorerData && (
                  <>
                    <p className="mb-2 text-[10px] text-stone-500">
                      {new Intl.NumberFormat(language === "en" ? "en-US" : "de-DE").format(explorerData.white + explorerData.draws + explorerData.black)} {t("Partien")} · {t("Weiß")} {formatExplorerPercent(explorerData.white, explorerData.white + explorerData.draws + explorerData.black)} · {t("Remis")} {formatExplorerPercent(explorerData.draws, explorerData.white + explorerData.draws + explorerData.black)} · {t("Schwarz")} {formatExplorerPercent(explorerData.black, explorerData.white + explorerData.draws + explorerData.black)}
                    </p>
                    {explorerData.moves.length ? (
                      <div className="space-y-1">
                        {explorerData.moves.slice(0, 8).map((move) => {
                          const total = move.white + move.draws + move.black;
                          return (
                            <button
                              key={move.uci}
                              type="button"
                              onClick={() => playExplorerMove(move)}
                              className="grid w-full grid-cols-[36px_1fr_auto] items-center gap-x-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-stone-100"
                              aria-label={`${t("Zug")} ${language === "de" ? toGermanNotation(move.san) : move.san} ${t("Spielen")}, ${new Intl.NumberFormat(language === "en" ? "en-US" : "de-DE").format(total)} ${t("Partien")}`}
                            >
                              <strong className="text-orange-700">{language === "de" ? toGermanNotation(move.san) : move.san}</strong>
                              <span className="truncate text-[10px] text-stone-500">
                                W {formatExplorerPercent(move.white, total)} · {language === "en" ? "D" : "R"} {formatExplorerPercent(move.draws, total)} · {language === "en" ? "B" : "S"} {formatExplorerPercent(move.black, total)}
                              </span>
                              <span className="text-[10px] text-stone-400">{new Intl.NumberFormat(language === "en" ? "en-US" : "de-DE").format(total)}</span>
                            </button>
                          );
                        })}
                      </div>
                    ) : <p className="text-xs text-stone-500">{t("Für diese Stellung wurden keine Partien gefunden.")}</p>}
                  </>
                )}
              </section>
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}
