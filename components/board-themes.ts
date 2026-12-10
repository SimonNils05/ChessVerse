export const boardThemes = [
  { id: "classic", label: "Klassisch", light: "#f3eee5", dark: "#d3b99f" },
  { id: "forest", label: "Wald", light: "#e7efe4", dark: "#789276" },
  { id: "ocean", label: "Ozean", light: "#e5f0f3", dark: "#6c9ba5" },
  { id: "berry", label: "Beere", light: "#f5e4e9", dark: "#c27b90" },
  { id: "slate", label: "Schiefer", light: "#ebeff2", dark: "#8999a7" },
  { id: "lavender", label: "Lavendel", light: "#efeaf7", dark: "#a395c4" },
  { id: "copper", label: "Kupfer", light: "#f1e4d7", dark: "#b47a56" },
  { id: "mint", label: "Minze", light: "#e1f1ec", dark: "#71a99c" },
  { id: "sunset", label: "Sonnenuntergang", light: "#f8ead9", dark: "#e09a71" },
  { id: "midnight", label: "Mitternacht", light: "#dee7f1", dark: "#607c9f" },
] as const;

export type BoardThemeId = (typeof boardThemes)[number]["id"];

export function getSavedBoardTheme(): BoardThemeId {
  if (typeof window === "undefined") return "classic";
  const savedTheme = window.localStorage.getItem("chessverse-board-theme");
  return boardThemes.find((theme) => theme.id === savedTheme)?.id ?? "classic";
}