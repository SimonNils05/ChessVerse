"use client";

import { useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent } from "react";
import { Chess, type Square } from "chess.js";
import Link from "next/link";
import {
  Activity, ArrowDown, ArrowLeftRight, Bell, Bookmark, Bot, Bug, ChevronDown, ChevronRight,
  CircleHelp, Compass, Crown, Gamepad2, Heart, Home, MessageCircle, MoreHorizontal,
  Moon, Plus, Search, Send, Settings, Share2, ShieldCheck, Sparkles, Sun, Swords,
  Trophy, UserRound, Users, Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { API_BASE_URL, apiFetch } from "@/components/api";
import { useLanguage } from "@/components/language";
import { boardThemes, getSavedBoardTheme, type BoardThemeId } from "./board-themes";
import ChessPiece from "@/components/chess-piece";
import { playChessMoveSound } from "@/components/move-sound";
import PromotionDialog, { type PromotionPiece } from "./promotion-dialog";
import packageJson from "../package.json";

type FeedPost = {
  id: number;
  name: string;
  handle: string;
  rating: string;
  time: string;
  avatar: string;
  color: string;
  text: string;
  likes: number;
  comments: number;
  tag?: string;
  liked?: boolean;
  persisted?: boolean;
};
type PlayedGame = {
  id: number;
  result: string;
  pgn: string;
  playedAt: string;
};

const initialPosts: FeedPost[] = [
  {
    id: 1, name: "Mara König", handle: "marakoenig", rating: "1842", time: "vor 12 Min.",
    avatar: "MK", color: "bg-[#f2d6c4]", text: "Manchmal ist der schönste Zug der, den man fast übersehen hätte. Heute endlich die erste Partie mit einem ruhigen Königsangriff beendet. ♔",
    likes: 24, comments: 6, tag: "PARTIE DES TAGES",
  },
  {
    id: 2, name: "Jonas Richter", handle: "jrichter", rating: "2106", time: "vor 38 Min.",
    avatar: "JR", color: "bg-[#d9e7dd]", text: "Kleiner Eröffnungstipp für alle Sizilianisch-Fans: Nicht jede ruhige Stellung ist wirklich ruhig. Welche Variante spielt ihr am liebsten?",
    likes: 18, comments: 11,
  },
  {
    id: 3, name: "Lena Fischer", handle: "lenaf", rating: "1560", time: "vor 1 Std.",
    avatar: "LF", color: "bg-[#e2ddf0]", text: "Unser Feierabend-Blitzturnier startet heute um 19 Uhr. Ganz entspannt, 5+3, alle Spielstärken willkommen. ♟",
    likes: 31, comments: 9, tag: "COMMUNITY",
  },
];

function Avatar({ initials, className = "" }: { initials: string; className?: string }) {
  return <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-xs font-bold text-stone-700 ${className}`}>{initials}</span>;
}

function SidebarLink({ icon: Icon, label, active = false, badge, onClick, href }: { icon: typeof Home; label: string; active?: boolean; badge?: string; onClick?: () => void; href?: string }) {
  const className = `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] transition ${active ? "bg-orange-50 font-semibold text-orange-700" : "text-stone-600 hover:bg-stone-100"}`;
  const content = <>
      <Icon size={17} strokeWidth={active ? 2.2 : 1.8} />
      <span className="flex-1">{label}</span>
      {badge && <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-semibold text-orange-700">{badge}</span>}
  </>;
  return href
    ? <Link href={href} className={className}>{content}</Link>
    : <button onClick={onClick} className={className}>{content}</button>;
}

export default function ChessVerseApp() {
  const [game, setGame] = useState(() => new Chess());
  const [selected, setSelected] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{ from: Square; to: Square; color: "w" | "b" } | null>(null);
  const [posts, setPosts] = useState(initialPosts);
  const [draft, setDraft] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [notice, setNotice] = useState("");
  const [username, setUsername] = useState("");
  const [accountUsername, setAccountUsername] = useState("");
  const [accountRating, setAccountRating] = useState(1200);
  const [busy, setBusy] = useState(false);
  const [engineThinking, setEngineThinking] = useState(false);
  const [feedNotice, setFeedNotice] = useState("");
  const [following, setFollowing] = useState<string[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const [playedGames, setPlayedGames] = useState<PlayedGame[]>([]);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileNotice, setProfileNotice] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [volume, setVolume] = useState(35);
  const [boardTheme, setBoardTheme] = useState<BoardThemeId>("classic");
  const [boardColorsOpen, setBoardColorsOpen] = useState(false);
  const [chessSectionOpen, setChessSectionOpen] = useState(true);
  const [clubsSectionOpen, setClubsSectionOpen] = useState(true);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const gameSequence = useRef(0);
  const savedGameSequence = useRef<number | null>(null);
  const { language, setLanguage, t } = useLanguage();

  function openSettings() {
    setNotificationsOpen(false);
    setBoardColorsOpen(false);
    setSettingsOpen(true);
  }

  useEffect(() => {
    if (!notificationsOpen) return;
    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !notificationsRef.current?.contains(event.target)) {
        setNotificationsOpen(false);
      }
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setNotificationsOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [notificationsOpen]);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("chessverse-theme");
    const savedVolume = window.localStorage.getItem("chessverse-volume");
    setDarkMode(savedTheme === "dark");
    setBoardTheme(getSavedBoardTheme());
    if (savedVolume !== null) {
      const parsedVolume = Number(savedVolume);
      if (Number.isFinite(parsedVolume) && parsedVolume >= 0 && parsedVolume <= 100) setVolume(parsedVolume);
    }
    setPreferencesLoaded(true);
  }, []);

  useEffect(() => {
    if (!preferencesLoaded) return;
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
    document.documentElement.dataset.boardTheme = boardTheme;
    window.localStorage.setItem("chessverse-theme", darkMode ? "dark" : "light");
    window.localStorage.setItem("chessverse-volume", String(volume));
    window.localStorage.setItem("chessverse-board-theme", boardTheme);
  }, [boardTheme, darkMode, preferencesLoaded, volume]);

  useEffect(() => {
    if (!API_BASE_URL) return;
    let active = true;
    if (window.sessionStorage.getItem("chessverse-token")) {
      apiFetch("/auth/me", { cache: "no-store" })
        .then(async (response) => {
          if (!response.ok) {
            window.sessionStorage.removeItem("chessverse-token");
            return;
          }
          const data = await response.json();
          const userLabel = data.displayName || data.username;
          if (active && typeof userLabel === "string") {
            setUsername(userLabel);
            setAccountUsername(data.username);
            setAccountRating(data.rating);
          }
        })
        .catch(() => {
          window.sessionStorage.removeItem("chessverse-token");
          if (active) setFeedNotice("Die Verbindung zum ChessVerse-Server ist gerade nicht verfügbar.");
        });
    }

    apiFetch("/posts", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Feed konnte nicht geladen werden.");
        const data: Array<{
          id: number;
          username: string;
          displayName: string;
          rating: number;
          body: string;
          createdAt: string;
          likes: number;
          likedByMe: boolean;
        }> = await response.json();
        if (!active || data.length === 0) return;
        setPosts(data.map((post) => ({
          id: post.id,
          name: post.displayName,
          handle: post.username,
          rating: String(post.rating),
          time: post.createdAt,
          avatar: post.displayName.slice(0, 2).toUpperCase(),
          color: "bg-orange-100",
          text: post.body,
          likes: post.likes,
          comments: 0,
          liked: post.likedByMe,
          persisted: true,
        })));
        setFeedNotice("");
      })
      .catch(() => {
        if (active) setFeedNotice("Der Community-Feed ist gerade nicht erreichbar. Beispielbeiträge werden angezeigt.");
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!profileOpen) return;
    if (!API_BASE_URL || !window.sessionStorage.getItem("chessverse-token")) {
      setPlayedGames([]);
      setProfileLoading(false);
      setProfileNotice(username
        ? "Die Spielhistorie benötigt ein verbundenes Backend."
        : "Melde dich an, um dein Profil und deine gespeicherten Partien zu sehen.");
      return;
    }

    let active = true;
    setProfileLoading(true);
    setProfileNotice("");
    apiFetch("/games/me", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Die Spielhistorie konnte nicht geladen werden.");
        const data: PlayedGame[] = await response.json();
        if (active) setPlayedGames(data);
      })
      .catch((error) => {
        if (active) setProfileNotice(error instanceof Error ? error.message : "Die Spielhistorie konnte nicht geladen werden.");
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });
    return () => { active = false; };
  }, [profileOpen, username]);

  const board = game.board();
  const history = game.history();
  const verboseHistory = game.history({ verbose: true });
  const lastMove = verboseHistory[verboseHistory.length - 1];
  const legalTargets = useMemo(
    () => selected ? game.moves({ square: selected, verbose: true }).map((move) => move.to) : [],
    [game, selected],
  );
  const isFinished = game.isGameOver();
  const currentPlayer = game.turn() === "w" ? "Weiß" : "Schwarz";
  function chooseSquare(square: Square) {
    if (isFinished || engineThinking) return;
    if (selected && legalTargets.includes(square)) {
      movePiece(selected, square);
      return;
    }
    if (game.get(square)?.color === game.turn()) setSelected(square);
    else setSelected(null);
  }

  function movePiece(from: Square, to: Square, promotion?: PromotionPiece) {
    if (isFinished || engineThinking) return;
    const legalMove = game.moves({ square: from, verbose: true })
      .find((move) => move.to === to && (!promotion || move.promotion === promotion));
    if (!legalMove) return;
    const movingPiece = game.get(from);
    const reachesPromotionRank = movingPiece?.type === "p"
      && (movingPiece.color === "w" ? to[1] === "8" : to[1] === "1");
    if (reachesPromotionRank && !promotion) {
      setPendingPromotion({ from, to, color: movingPiece.color });
      setSelected(null);
      return;
    }
    const next = new Chess(game.fen());
    next.move({ from, to, promotion: promotion ?? "q" });
    setGame(next);
    setSelected(null);
    playMoveSound();
    void saveCompletedGame(next);
  }

  function completePromotion(promotion: PromotionPiece) {
    if (!pendingPromotion) return;
    const { from, to } = pendingPromotion;
    setPendingPromotion(null);
    movePiece(from, to, promotion);
  }

  function startPieceDrag(event: DragEvent<HTMLButtonElement>, square: Square) {
    if (isFinished || engineThinking || game.get(square)?.color !== game.turn()) {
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

  async function saveCompletedGame(completedGame: Chess) {
    const sessionToken = window.sessionStorage.getItem("chessverse-token");
    if (!completedGame.isGameOver() || !API_BASE_URL || !sessionToken) return;
    if (savedGameSequence.current === gameSequence.current) return;
    savedGameSequence.current = gameSequence.current;
    const result = completedGame.isDraw()
      ? "1/2-1/2"
      : completedGame.turn() === "w" ? "0-1" : "1-0";
    try {
      const response = await apiFetch("/games", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ result, pgn: completedGame.pgn() }),
      });
      if (!response.ok) throw new Error("Die beendete Partie konnte nicht gespeichert werden.");
      const savedGame: PlayedGame = await response.json();
      if (window.sessionStorage.getItem("chessverse-token") === sessionToken) {
        setPlayedGames((current) => [savedGame, ...current].slice(0, 50));
      }
    } catch (error) {
      savedGameSequence.current = null;
      if (window.sessionStorage.getItem("chessverse-token") !== sessionToken) return;
      setNotice(error instanceof Error ? error.message : "Die beendete Partie konnte nicht gespeichert werden.");
    }
  }

  function playMoveSound() {
    playChessMoveSound(volume);
  }

  function resetGame() {
    gameSequence.current += 1;
    setGame(new Chess());
    setSelected(null);
    setPendingPromotion(null);
    setEngineThinking(false);
  }

  function undoMove() {
    if (!history.length) return;
    if (isFinished) gameSequence.current += 1;
    const next = new Chess(game.fen());
    next.undo();
    setGame(next);
    setSelected(null);
  }

  async function toggleLike(id: number) {
    const targetPost = posts.find((post) => post.id === id);
    if (!API_BASE_URL || (targetPost && !targetPost.persisted)) {
      setPosts((current) => current.map((post) => post.id === id
        ? { ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) }
        : post));
      return;
    }
    if (!username) {
      setAuthOpen(true);
      setNotice("Melde dich an, um Beiträge zu liken.");
      return;
    }
    try {
      const response = await apiFetch(`/posts/${id}/like`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Like konnte nicht gespeichert werden.");
      setPosts((current) => current.map((post) => post.id === id
        ? { ...post, liked: data.likedByMe, likes: data.likes }
        : post));
    } catch (error) {
      setFeedNotice(error instanceof Error ? error.message : "Like konnte nicht gespeichert werden.");
    }
  }

  async function publishPost() {
    const text = draft.trim();
    if (!text) return;
    if (!API_BASE_URL) {
      setPosts((current) => [{
        id: Date.now(), name: username || "Du", handle: username || "du", rating: "1200",
        time: "gerade eben", avatar: username.slice(0, 2).toUpperCase() || (language === "en" ? "YO" : "DU"), color: "bg-orange-100",
        text, likes: 0, comments: 0,
      }, ...current]);
      setDraft("");
      return;
    }
    if (!username) {
      setAuthOpen(true);
      setNotice("Melde dich an, um einen Beitrag zu veröffentlichen.");
      return;
    }
    try {
      const response = await apiFetch("/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: text }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Beitrag konnte nicht veröffentlicht werden.");
      setPosts((current) => [{
        id: data.id, name: data.displayName, handle: data.username, rating: String(data.rating),
        time: "gerade eben", avatar: data.displayName.slice(0, 2).toUpperCase(), color: "bg-orange-100",
        text: data.body, likes: 0, comments: 0, persisted: true,
      }, ...current]);
      setDraft("");
      setFeedNotice("");
    } catch (error) {
      setFeedNotice(error instanceof Error ? error.message : "Beitrag konnte nicht veröffentlicht werden.");
    }
  }

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!API_BASE_URL) {
      setNotice(authMode === "register"
        ? "Die Registrierung benötigt ein konfiguriertes Backend."
        : "Anmeldung benötigt ein konfiguriertes Backend. Die Demo bleibt ohne Konto spielbar.");
      return;
    }
    setBusy(true);
    setNotice("");
    const formData = new FormData(event.currentTarget);
    const payload = {
      username: String(formData.get("username") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
      ...(authMode === "register" ? { email: String(formData.get("email") ?? "").trim() } : {}),
    };
    try {
      const response = await apiFetch(authMode === "register" ? "/auth/register" : "/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || data.error || data.detail || "Anmeldung nicht möglich.");
      if (typeof data.token !== "string") throw new Error("Der Server hat kein Sitzungstoken zurückgegeben.");
      window.sessionStorage.setItem("chessverse-token", data.token);
      setUsername(data.displayName || data.username);
      setAccountUsername(data.username);
      setAccountRating(data.rating);
      setAuthOpen(false);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Verbindung zum Server fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  }

  async function askEngine() {
    if (!API_BASE_URL) {
      setNotice("Stockfish benötigt ein verbundenes Backend. Das lokale Schachbrett funktioniert weiterhin.");
      return;
    }
    setEngineThinking(true);
    setNotice("");
    try {
      const response = await apiFetch("/games/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fen: game.fen() }),
      });
      if (!response.ok) throw new Error("Die Engine ist gerade nicht erreichbar.");
      const data = await response.json();
      if (data.bestMove && data.bestMove !== "(none)") {
        const next = new Chess(game.fen());
        next.move({ from: data.bestMove.slice(0, 2), to: data.bestMove.slice(2, 4), promotion: data.bestMove[4] || "q" });
        setGame(next);
        void saveCompletedGame(next);
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Analyse fehlgeschlagen.");
    } finally {
      setEngineThinking(false);
    }
  }

  async function logout() {
    window.sessionStorage.removeItem("chessverse-token");
    setUsername("");
    setAccountUsername("");
    setAccountRating(1200);
    setPlayedGames([]);
  }

  function toggleFollow(name: string) {
    setFollowing((current) => current.includes(name)
      ? current.filter((entry) => entry !== name)
      : [...current, name]);
  }

  const movePairs = Array.from({ length: Math.ceil(history.length / 2) }, (_, index) => ({
    number: index + 1, white: history[index * 2], black: history[index * 2 + 1],
  }));
  const statusText = game.isCheckmate()
    ? `${t("Schachmatt")} · ${t(game.turn() === "w" ? "Schwarz" : "Weiß")} ${t("gewinnt")}`
    : game.isCheck() ? `${t(currentPlayer)} ${t("ist im Schach")}` : isFinished ? t("Remis") : `${t(currentPlayer)} ${t("am Zug")}`;

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-7">
          <a href="#" className="flex items-center gap-2.5 text-[19px] font-extrabold tracking-tight text-ink">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-500 text-white"><Crown size={20} /></span>
            chess<span className="-ml-2 font-medium text-stone-500">verse</span>
          </a>
          <div className="hidden w-full max-w-[420px] items-center gap-2 rounded-xl bg-stone-100 px-3 py-2 text-sm text-stone-400 md:flex">
            <Search size={16} /><span>{t("Spieler, Clubs und Beiträge suchen")}</span><kbd className="ml-auto rounded border border-stone-200 bg-white px-1.5 py-0.5 text-[10px]">⌘ K</kbd>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="relative" ref={notificationsRef}>
              <Button variant="ghost" size="icon" onClick={() => setNotificationsOpen((open) => !open)} aria-label={t("Benachrichtigungen öffnen")} aria-expanded={notificationsOpen} aria-controls="notifications-menu"><Bell size={18} /></Button>
              {notificationsOpen && <div id="notifications-menu" role="region" aria-label={t("Benachrichtigungen")} className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw_-_2rem)] overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xl">
                <div className="border-b border-stone-100 px-4 py-3">
                  <p className="text-sm font-bold">{t("Benachrichtigungen")}</p>
                  <p className="mt-1 text-xs text-stone-500">{t("Neuigkeiten rund um dein ChessVerse-Konto.")}</p>
                </div>
                <div className="flex items-center gap-3 px-4 py-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-orange-50 text-orange-700"><Bell size={18} /></span>
                  <div><p className="text-xs font-semibold">{t("Alles auf dem neuesten Stand")}</p><p className="mt-1 text-xs leading-5 text-stone-500">{t("Neue Benachrichtigungen erscheinen hier.")}</p></div>
                </div>
              </div>}
            </div>
            <Button variant="ghost" size="icon" onClick={openSettings} aria-label={t("Einstellungen")}><Settings size={18} /></Button>
            <Button variant="ghost" size="icon" onClick={() => setProfileOpen(true)} aria-label={t("Mein Profil")}><UserRound size={18} /></Button>
            {username ? (
              <button onClick={logout} className="flex items-center gap-2 rounded-full border border-stone-200 py-1 pl-1 pr-3 text-xs font-semibold hover:bg-stone-50">
                <Avatar initials={username.slice(0, 2).toUpperCase()} className="h-7 w-7 bg-orange-100" /><span className="hidden sm:inline">{username}</span><ChevronDown size={14} />
              </button>
            ) : <Button size="sm" onClick={() => setAuthOpen(true)}>{t("Anmelden")}</Button>}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-4 py-6 sm:px-7 lg:grid-cols-[190px_minmax(360px,1fr)_270px] xl:grid-cols-[210px_minmax(430px,1fr)_300px] xl:gap-8">
        <aside className="hidden lg:block">
          <div className="sticky top-[92px] space-y-6">
            <div className="space-y-1">
              <SidebarLink icon={Home} label={t("Startseite")} active />
              <SidebarLink icon={Gamepad2} label={t("Spielen")} />
              <SidebarLink icon={Compass} label={t("Entdecken")} />
              <SidebarLink icon={Users} label={t("Community")} badge="3" />
              <SidebarLink icon={UserRound} label={t("Profil")} onClick={() => setProfileOpen(true)} />
            </div>
            <div>
              <button
                type="button"
                aria-expanded={chessSectionOpen}
                aria-controls="sidebar-chess-links"
                onClick={() => setChessSectionOpen((open) => !open)}
                className="mb-2 flex w-full items-center justify-between px-3 text-left text-[10px] font-bold uppercase tracking-[.13em] text-stone-400"
              >
                {t("Dein Schach")}
                <ChevronDown size={13} className={`transition-transform ${chessSectionOpen ? "" : "-rotate-90"}`} />
              </button>
              <div id="sidebar-chess-links" className="space-y-1" hidden={!chessSectionOpen}>
                <SidebarLink icon={Swords} label={t("Partien")} />
                <SidebarLink icon={Sparkles} label={t("Taktiktraining")} />
                <SidebarLink icon={Activity} label={t("Analysen")} href="/analysen" />
              </div>
            </div>
            <div>
              <button
                type="button"
                aria-expanded={clubsSectionOpen}
                aria-controls="sidebar-clubs-content"
                onClick={() => setClubsSectionOpen((open) => !open)}
                className="mb-2 flex w-full items-center justify-between px-3 text-left text-[10px] font-bold uppercase tracking-[.13em] text-stone-400"
              >
                {t("Deine Clubs")}
                <ChevronDown size={13} className={`transition-transform ${clubsSectionOpen ? "" : "-rotate-90"}`} />
              </button>
              <p id="sidebar-clubs-content" hidden={!clubsSectionOpen} className="px-3 py-2 text-xs leading-5 text-stone-500">{t("Noch in keinem Club? Tritt einem bei!")}</p>
            </div>
            <SidebarLink icon={Settings} label={t("Einstellungen")} onClick={openSettings} />
            <div className="border-t border-stone-200 pt-4">
              <div className="flex gap-3 px-3 text-[11px] leading-5 text-stone-400">
                <Link href="/ueber-uns" className="hover:text-stone-600">{t("Über uns")}</Link>
                <Link href="/regeln" className="hover:text-stone-600">{t("Regeln")}</Link>
                <Link href="/datenschutz" className="hover:text-stone-600">{t("Datenschutz")}</Link>
              </div>
              <p className="px-3 pt-2 text-[10px] text-stone-400">© 2026 ChessVerse</p>
            </div>
          </div>
        </aside>

        <main className="min-w-0">
          <section className="mb-5 overflow-hidden rounded-2xl bg-[#302c27] text-white shadow-soft">
            <div className="relative flex min-h-[188px] items-center justify-between gap-4 overflow-hidden p-6 sm:p-8">
              <div className="absolute -right-4 -top-20 h-64 w-64 rounded-full border border-white/10" />
              <div className="absolute right-[76px] -top-10 h-48 w-48 rounded-full border border-white/10" />
              <div className="relative z-10 max-w-md">
                <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-orange-200"><Sparkles size={12} /> {t("DEIN SCHACHPLATZ")}</span>
                <h1 className="mb-2 text-[26px] font-semibold tracking-tight sm:text-[30px]">{username ? `${t("Schön, dass du da bist,")} ${username}.` : t("Schach ist schöner zusammen.")}</h1>
                <p className="mb-5 max-w-sm text-[13px] leading-5 text-stone-300">{t("Finde deine nächste Partie, teile gute Züge und lerne Menschen kennen, die Schach genauso lieben wie du.")}</p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => document.getElementById("play-board")?.scrollIntoView({ behavior: "smooth" })}><Swords size={15} /> {t("Partie starten")}</Button>
                  <Button size="sm" variant="outline" className="border-white/20 bg-white/10 text-white hover:bg-white/15" onClick={() => setAuthOpen(true)}><Users size={15} /> {t("Anmelden")}</Button>
                </div>
              </div>
              <div className="relative mr-2 hidden h-36 w-28 shrink-0 items-center justify-center sm:flex" aria-hidden="true">
                <span className="absolute rotate-[-12deg] text-[128px] text-orange-200/90 drop-shadow-lg">♞</span>
                <span className="absolute right-[-12px] top-0 text-[54px] text-orange-400/80">♟</span>
              </div>
            </div>
          </section>

          <Card className="mb-4 p-4">
            <div className="flex gap-3">
              <Avatar initials={username.slice(0, 2).toUpperCase() || "DU"} className="bg-orange-100 text-orange-800" />
              <div className="min-w-0 flex-1">
                <textarea value={draft} onChange={(event) => setDraft(event.target.value)} rows={2} placeholder={t("Was geht dir gerade durch den Kopf?")} className="w-full resize-none border-0 bg-transparent pt-1 text-sm outline-none placeholder:text-stone-400" />
                <div className="mt-2 flex items-center justify-between border-t border-stone-100 pt-3">
                  <div className="flex gap-1 text-stone-400"><button className="rounded-md p-2 hover:bg-stone-100" aria-label={t("Partie teilen")}><Swords size={16} /></button><button className="rounded-md p-2 hover:bg-stone-100" aria-label={t("Bild hinzufügen")}><Plus size={16} /></button></div>
                  <Button size="sm" onClick={publishPost} disabled={!draft.trim()}><Send size={14} /> {t("Teilen")}</Button>
                </div>
              </div>
            </div>
          </Card>

          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-stone-800">{t("Dein Feed")}</h2>
            <button className="flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-orange-700">{t("Für dich")} <ChevronDown size={14} /></button>
          </div>
          {feedNotice && <p role="status" className="mb-3 rounded-lg bg-orange-50 px-3 py-2 text-xs text-orange-800">{t(feedNotice)}</p>}

          <div className="space-y-3">
            {posts.map((post) => (
              <Card key={post.id} className="p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <Avatar initials={post.avatar} className={post.color} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <strong className="truncate text-[13px] font-semibold">{t(post.name)}</strong><ShieldCheck size={14} className="shrink-0 text-orange-500" />
                      <span className="truncate text-[11px] text-stone-400">@{post.handle} · {post.persisted ? new Date(post.time).toLocaleDateString(language === "en" ? "en-US" : "de-DE") : t(post.time)}</span>
                      <button className="ml-auto shrink-0 text-stone-400 hover:text-stone-700" aria-label={t("Weitere Optionen")}><MoreHorizontal size={18} /></button>
                    </div>
                    <div className="mt-0.5 text-[10px] text-stone-400">{t("Spielstärke")} {post.rating}</div>
                    {post.tag && <span className="mt-3 inline-flex rounded bg-orange-50 px-2 py-1 text-[9px] font-bold tracking-[.08em] text-orange-700">{t(post.tag)}</span>}
                    <p className="mb-4 mt-2 text-[13px] leading-[1.65] text-stone-700">{t(post.text)}</p>
                    {post.id === 1 && <div className="mb-3 flex items-center gap-2 rounded-xl border border-stone-100 bg-stone-50 p-3">
                      <div className="grid h-10 w-10 place-items-center rounded-lg bg-orange-100 text-2xl text-orange-700">♞</div>
                      <div className="flex-1"><strong className="block text-xs">Mara König vs. KaroBlitz</strong><span className="text-[10px] text-stone-400">{t("Italienische Partie · 24 Züge · 8 Min.")}</span></div>
                      <Button size="sm" variant="subtle"><span className="hidden sm:inline">{t("Partie ansehen")}</span><ChevronRight size={14} /></Button>
                    </div>}
                    <div className="flex items-center gap-5 border-t border-stone-100 pt-3">
                      <button onClick={() => toggleLike(post.id)} className={`flex items-center gap-1.5 text-xs transition ${post.liked ? "text-rose-500" : "text-stone-400 hover:text-rose-500"}`} aria-label={t("Gefällt mir")}><Heart size={16} fill={post.liked ? "currentColor" : "none"} />{post.likes}</button>
                      <button className="flex items-center gap-1.5 text-xs text-stone-400 hover:text-orange-600"><MessageCircle size={16} />{post.comments} <span className="hidden sm:inline">{t("Kommentare")}</span></button>
                      <button className="ml-auto text-stone-400 hover:text-orange-600" aria-label={t("Beitrag teilen")}><Share2 size={15} /></button>
                      <button className="text-stone-400 hover:text-orange-600" aria-label={t("Beitrag speichern")}><Bookmark size={15} /></button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </main>

        <aside className="min-w-0 space-y-4">
          <Card id="play-board" className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3.5">
              <div><h2 className="text-[13px] font-bold">{t("Schnelle Partie")}</h2><p className="mt-0.5 text-[10px] text-stone-400">{t("Spiele direkt gegen dich selbst")}</p></div>
              <span className="rounded-full bg-green-50 px-2 py-1 text-[9px] font-semibold text-green-700"><span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-green-500" /> {t("LOKAL")}</span>
            </div>
            <div className="p-3.5">
              <div className="mb-2 flex items-center justify-between px-1 text-[10px] text-stone-500"><span className="flex items-center gap-1.5"><span className="text-base">♟</span> {t("ChessVerse Bot")}</span><span>1200</span></div>
              <div className="overflow-hidden rounded-md border border-stone-200">
                <div className="chess-board-grid">
                  {board.map((row, rowIndex) => row.map((piece, columnIndex) => {
                    const square = `${"abcdefgh"[columnIndex]}${8 - rowIndex}` as Square;
                    const isLight = (rowIndex + columnIndex) % 2 === 0;
                    const isLegal = legalTargets.includes(square);
                    const isSelected = selected === square;
                    const isLast = lastMove?.from === square || lastMove?.to === square;
                    return <button key={square} onClick={() => chooseSquare(square)}
                      draggable={Boolean(piece && piece.color === game.turn() && !isFinished && !engineThinking)}
                      onDragStart={(event) => startPieceDrag(event, square)}
                      onDragEnd={() => setSelected(null)}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => dropPiece(event, square)}
                      aria-label={square}
                      className={`board-square ${isLight ? "light" : "dark"}${piece?.color === game.turn() && !isFinished && !engineThinking ? " cursor-grab" : ""}${isSelected ? " selected" : ""}${isLast ? isLight ? " last-light" : " last-dark" : ""}${game.isCheck() && piece?.type === "k" && piece.color === game.turn() ? " checked" : ""}`}>
                      {columnIndex === 0 && <span className={`board-coord rank`}>{8 - rowIndex}</span>}
                      {rowIndex === 7 && <span className="board-coord file">{"abcdefgh"[columnIndex]}</span>}
                      {piece && <ChessPiece type={piece.type} color={piece.color} />}
                      {isLegal && <span className={`legal-dot${piece ? " capture" : ""}`} />}
                    </button>;
                  }))}
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between px-1 text-[10px] text-stone-500"><span className="flex items-center gap-1.5"><span className="text-base">♙</span> {t("Du")}</span><span>{statusText}</span></div>
              {movePairs.length > 0 && <div className="mt-3 max-h-20 space-y-1 overflow-y-auto rounded-lg bg-stone-50 p-2">
                {movePairs.map((pair) => <div key={pair.number} className="grid grid-cols-[28px_1fr_1fr] text-[10px] text-stone-600"><span className="text-stone-400">{pair.number}.</span><span>{pair.white}</span><span>{pair.black ?? "…"}</span></div>)}
              </div>}
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                <Button size="sm" variant="outline" className="px-2 text-[10px]" onClick={undoMove} disabled={!history.length}><ArrowLeftRight size={13} /> {t("Zurück")}</Button>
                <Button size="sm" variant="outline" className="px-2 text-[10px]" onClick={resetGame}><ArrowDown size={13} className="rotate-180" /> {t("Neu")}</Button>
                <Button size="sm" variant="subtle" className="px-2 text-[10px]" onClick={askEngine} disabled={engineThinking || isFinished}><Bot size={13} />{engineThinking ? "…" : t("Engine")}</Button>
              </div>
              {notice && <p role="status" className="mt-2 text-[11px] text-rose-600">{t(notice)}</p>}
            </div>
          </Card>

          <Card className="p-4">
            <div className="mb-3 flex items-center justify-between"><h2 className="text-[13px] font-bold">{t("Spieler entdecken")}</h2><button className="text-[10px] font-semibold text-orange-600">{t("Alle")}</button></div>
            <div className="space-y-3">
              {[["SN", "SimonNils05", "1984", "bg-sky-100"], ["NJ", "Nicklas_jung", "1762", "bg-rose-100"], ["CL", "chessplayerlool12", "2240", "bg-amber-100"]].map(([initials, name, rating, color]) => (
                <div key={name} className="flex items-center gap-2.5">
                  <Avatar initials={initials} className={`h-9 w-9 ${color}`} />
                  <div className="min-w-0 flex-1"><strong className="block truncate text-[11px] font-semibold">{name}</strong><span className="text-[10px] text-stone-400">{t("ELO")} {rating}</span></div>
                      <button onClick={() => toggleFollow(name)} className={`grid h-7 w-7 place-items-center rounded-lg border text-stone-500 hover:border-orange-200 hover:text-orange-600 ${following.includes(name) ? "border-orange-200 bg-orange-50 text-orange-700" : "border-stone-200"}`} aria-label={following.includes(name) ? `${language === "en" ? "Unfollow" : "Entfolge"} ${name}` : `${language === "en" ? "Follow" : "Folge"} ${name}`}><Plus size={14} className={following.includes(name) ? "rotate-45" : ""} /></button>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4">
            <div className="mb-3 flex items-center gap-2"><Trophy size={15} className="text-orange-500" /><h2 className="text-[13px] font-bold">{t("Heute in ChessVerse")}</h2></div>
            <div className="space-y-3">
              <div className="flex items-center justify-between"><div className="flex items-center gap-2.5"><span className="grid h-8 w-8 place-items-center rounded-lg bg-orange-50 text-orange-600"><Users size={15} /></span><span><strong className="block text-[11px]">{t("Spieler online")}</strong><small className="text-[10px] text-stone-400">{t("in der Community")}</small></span></div><strong className="text-xs">1</strong></div>
              <div className="flex items-center justify-between"><div className="flex items-center gap-2.5"><span className="grid h-8 w-8 place-items-center rounded-lg bg-green-50 text-green-600"><Swords size={15} /></span><span><strong className="block text-[11px]">{t("Partien heute")}</strong><small className="text-[10px] text-stone-400">{t("und es werden mehr")}</small></span></div><strong className="text-xs">0</strong></div>
            </div>
          </Card>

          <div className="flex gap-2 rounded-xl border border-orange-100 bg-orange-50 p-3.5">
            <CircleHelp size={17} className="mt-0.5 shrink-0 text-orange-600" /><p className="text-[10px] leading-4 text-orange-900/70"><strong className="text-orange-900">{t("Ein guter Ort für alle.")}</strong><br />{t("Spiele fair, bleib freundlich und hilf anderen beim Lernen.")}</p>
          </div>
        </aside>
      </div>

      <PromotionDialog
        open={pendingPromotion !== null}
        color={pendingPromotion?.color ?? "w"}
        onOpenChange={(open: boolean) => { if (!open) setPendingPromotion(null); }}
        onSelect={completePromotion}
      />

      <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <div className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-orange-100 text-orange-700"><UserRound size={21} /></div>
          <DialogTitle className="text-xl font-bold tracking-tight">{t("Mein Profil")}</DialogTitle>
          <DialogDescription className="mb-5 mt-1 text-sm text-stone-500">{t("Dein Konto und deine zuletzt gespielten Partien.")}</DialogDescription>
          {username ? (
            <div className="space-y-5">
              <Card className="flex items-center gap-3 p-4">
                <Avatar initials={username.slice(0, 2).toUpperCase()} className="bg-orange-100 text-orange-800" />
                <div className="min-w-0 flex-1">
                  <strong className="block truncate text-sm">{username}</strong>
                  <span className="text-xs text-stone-500">@{accountUsername} · ELO {accountRating}</span>
                </div>
              </Card>
              <section>
                <h3 className="mb-3 text-sm font-bold">{t("Gespielte Partien")}</h3>
                {profileLoading && <p className="text-sm text-stone-500">{t("Partien werden geladen …")}</p>}
                {profileNotice && <p role="status" className="mb-3 rounded-lg bg-orange-50 px-3 py-2 text-xs text-orange-800">{t(profileNotice)}</p>}
                {!profileLoading && !profileNotice && playedGames.length === 0 && (
                  <p className="rounded-lg bg-stone-50 p-3 text-xs text-stone-500">{t("Noch keine abgeschlossenen Partien gespeichert.")}</p>
                )}
                <div className="space-y-2">
                  {playedGames.map((playedGame) => (
                    <article key={playedGame.id} className="rounded-lg border border-stone-200 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <strong className="text-xs">
                          {playedGame.result === "1-0" ? t("Weiß gewinnt") : playedGame.result === "0-1" ? t("Schwarz gewinnt") : t("Remis")}
                        </strong>
                        <time className="shrink-0 text-[10px] text-stone-400">{new Date(playedGame.playedAt).toLocaleDateString(language === "en" ? "en-US" : "de-DE")}</time>
                      </div>
                      <details className="mt-2 text-xs text-stone-500">
                        <summary className="cursor-pointer hover:text-orange-700">{t("Partie anzeigen")}</summary>
                        <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded bg-stone-50 p-2 text-[10px] leading-4">{playedGame.pgn}</pre>
                      </details>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <div className="space-y-3">
              <p role="status" className="text-sm text-stone-500">{t(profileNotice)}</p>
              <Button className="w-full" onClick={() => { setProfileOpen(false); setAuthOpen(true); }}>{t("Anmelden")}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={authOpen} onOpenChange={(open) => {
        setAuthOpen(open);
        if (!open) {
          setAuthMode("login");
          setNotice("");
        }
      }}>
        <DialogContent>
          <div className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-orange-100 text-orange-700"><Crown size={22} /></div>
          <DialogTitle className="text-xl font-bold tracking-tight">{authMode === "register" ? t("Konto erstellen") : t("Schön, dich wiederzusehen.")}</DialogTitle>
          <DialogDescription className="mb-5 mt-1 text-sm text-stone-500">{authMode === "register" ? t("Registriere dich für dein ChessVerse-Konto.") : t("Melde dich an und mach dort weiter, wo du aufgehört hast.")}</DialogDescription>
          <form key={authMode} onSubmit={submitAuth} className="space-y-3">
            <label className="block text-xs font-semibold text-stone-600">{t("Benutzername")}<input name="username" required minLength={3} maxLength={30} defaultValue={authMode === "login" ? "admin" : ""} autoComplete="username" className="mt-1.5 h-10 w-full rounded-lg border border-stone-200 px-3 text-sm font-normal outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100" placeholder={t("Benutzername")} /></label>
            {authMode === "register" && <label className="block text-xs font-semibold text-stone-600">{t("E-Mail")}<input type="email" name="email" required maxLength={254} autoComplete="email" className="mt-1.5 h-10 w-full rounded-lg border border-stone-200 px-3 text-sm font-normal outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100" placeholder={language === "en" ? "name@example.com" : "name@beispiel.de"} /></label>}
            <label className="block text-xs font-semibold text-stone-600">{t("Passwort")}<input type="password" name="password" required minLength={authMode === "register" ? 8 : 1} maxLength={32} autoComplete={authMode === "register" ? "new-password" : "current-password"} className="mt-1.5 h-10 w-full rounded-lg border border-stone-200 px-3 text-sm font-normal outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100" placeholder={authMode === "register" ? t("Mindestens 8 Zeichen") : t("Passwort eingeben")} /></label>
            {notice && <p role="alert" className="text-xs text-rose-600">{t(notice)}</p>}
            <Button type="submit" className="w-full" disabled={busy}>{busy ? t("Einen Moment …") : authMode === "register" ? t("Registrieren") : t("Anmelden")}</Button>
          </form>
          <p className="mt-4 text-center text-xs text-stone-500">
            {authMode === "register" ? t("Schon ein Konto?") : t("Noch kein Konto?")}{" "}
            <button
              type="button"
              onClick={() => { setAuthMode((mode) => mode === "login" ? "register" : "login"); setNotice(""); }}
              className="font-semibold text-orange-700 hover:text-orange-800"
            >
              {authMode === "register" ? t("Hier anmelden") : t("Hier registrieren")}
            </button>
          </p>
          <p className="mt-4 flex items-center justify-center gap-1 text-[10px] text-stone-400"><ShieldCheck size={12} /> {t("Deine Daten bleiben geschützt.")}</p>
        </DialogContent>
      </Dialog>

      <Dialog open={settingsOpen} onOpenChange={(open) => {
        if (open) setBoardColorsOpen(false);
        setSettingsOpen(open);
      }}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <div className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-orange-100 text-orange-700"><Settings size={21} /></div>
          <DialogTitle className="text-xl font-bold tracking-tight">{t("Einstellungen")}</DialogTitle>
          <DialogDescription className="mb-5 mt-1 text-sm text-stone-500">{t("Passe ChessVerse an dich an.")}</DialogDescription>
          <div className="space-y-5">
            <div>
              <p className="mb-2 text-sm font-semibold">{t("Sprache")}</p>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label={t("Sprache")}>
                {(["de", "en"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={language === option}
                    onClick={() => setLanguage(option)}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${language === option ? "border-orange-300 bg-orange-50 text-orange-700" : "border-stone-200 text-stone-600 hover:bg-stone-50"}`}
                  >
                    {option === "de" ? t("Deutsch") : t("English")}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold">{t("Darstellung")}</p>
                <p className="mt-0.5 text-xs text-stone-500">{darkMode ? t("Dunkelmodus") : t("Hellmodus")}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={darkMode}
                aria-label={t("Dunkelmodus aktivieren")}
                onClick={() => setDarkMode((current) => !current)}
                className={`flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition ${darkMode ? "border-stone-600 bg-stone-800 text-stone-100" : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"}`}
              >
                {darkMode ? <Moon size={15} /> : <Sun size={15} />}
                {t(darkMode ? "Dunkelmodus" : "Hellmodus")}
              </button>
            </div>
            <div>
              <button
                type="button"
                aria-expanded={boardColorsOpen}
                aria-controls="board-color-options"
                onClick={() => setBoardColorsOpen((open) => !open)}
                className="mb-2 flex w-full items-center justify-between text-left text-sm font-semibold"
              >
                {t("Brettfarben")}
                <ChevronDown size={15} className={`text-stone-500 transition-transform ${boardColorsOpen ? "" : "-rotate-90"}`} />
              </button>
              <fieldset id="board-color-options" hidden={!boardColorsOpen}>
                <legend className="sr-only">{t("Brettfarben auswählen")}</legend>
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t("Brettfarben")}>
                {boardThemes.map((theme) => (
                  <label
                    key={theme.id}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-xs transition focus-within:ring-2 focus-within:ring-orange-400 ${boardTheme === theme.id ? "border-orange-300 bg-orange-50 text-orange-700" : "border-stone-200 bg-white text-stone-600 hover:bg-stone-50"}`}
                  >
                    <input
                      type="radio"
                      name="board-theme"
                      value={theme.id}
                      checked={boardTheme === theme.id}
                      onChange={() => setBoardTheme(theme.id)}
                      className="sr-only"
                    />
                    <span className="grid h-8 w-8 shrink-0 grid-cols-2 overflow-hidden rounded border border-black/10" aria-hidden="true">
                      <span style={{ backgroundColor: theme.light }} />
                      <span style={{ backgroundColor: theme.dark }} />
                      <span style={{ backgroundColor: theme.dark }} />
                      <span style={{ backgroundColor: theme.light }} />
                    </span>
                    <span className="truncate">{t(theme.label)}</span>
                  </label>
                ))}
                </div>
              </fieldset>
            </div>
            <label className="block">
              <span className="flex items-center justify-between text-sm font-semibold">
                <span className="flex items-center gap-2"><Volume2 size={16} /> {t("Zuglautstärke")}</span>
                <span className="text-xs font-normal text-stone-500">{volume}%</span>
              </span>
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(event) => setVolume(Number(event.target.value))}
                aria-label={t("Lautstärke der Schachzüge")}
                className="volume-range mt-3 w-full"
              />
            </label>
            <div className="border-t border-stone-100 pt-4">
              <p className="text-sm font-semibold">{t("Einen Fehler gefunden?")}</p>
              <p className="mb-3 mt-1 text-xs leading-5 text-stone-500">{t("Melde Bugs direkt im Projekt-Issue-Tracker, damit wir sie beheben können.")}</p>
              <a
                href="https://github.com/SimonNils05/ChessVerse/issues/new"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-orange-600 px-3 text-xs font-semibold text-white transition hover:bg-orange-700"
              >
                <Bug size={15} /> {t("Bug melden")}
              </a>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <footer className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-1 px-7 pb-6 text-[10px] text-stone-400">
        <span className="text-stone-400">Version {packageJson.version}</span>
      </footer>
    </div>
  );
}
