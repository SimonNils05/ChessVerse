"use client";

import { useId } from "react";

type ChessPieceProps = {
  type: "p" | "n" | "b" | "r" | "q" | "k";
  color: "w" | "b";
};

export default function ChessPiece({ type, color }: ChessPieceProps) {
  const gradientId = useId().replace(/:/g, "");
  const fill = color === "w" ? `url(#${gradientId}-white)` : `url(#${gradientId}-black)`;
  const stroke = color === "w" ? "#73563e" : "#29231e";
  const accent = color === "w" ? "#73563e" : "#a98b69";
  const common = { fill, stroke, strokeWidth: 3.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

  return (
    <svg className="chess-piece" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id={`${gradientId}-white`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fffefb" />
          <stop offset="1" stopColor="#e9ddcc" />
        </linearGradient>
        <linearGradient id={`${gradientId}-black`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#5a5147" />
          <stop offset="1" stopColor="#292621" />
        </linearGradient>
      </defs>
      {type === "p" && <>
        <circle cx="50" cy="24" r="13" {...common} />
        <path d="M40 38c0 12-4 18-13 30h46C64 56 60 50 60 38c-6 5-14 5-20 0Z" {...common} />
        <path d="M31 73h38l7 10H24l7-10Z" {...common} />
      </>}
      {type === "r" && <>
        <path d="M26 18h13v12h8V18h7v12h8V18h13v23l-7 8 6 25H26l6-25-6-8V18Z" {...common} />
        <path d="M32 75h36l7 9H25l7-9Z" {...common} />
      </>}
      {type === "n" && <>
        <path d="M24 80c4-14 9-25 20-34l-7-10 4-16 13-4 10 10 10 1 8 10-3 13-9 9 8 13 5 8H24Z" {...common} />
        <path d="m39 34 9 4-6 7 9 5-8 8M55 32l8 6 8 1 5 6-7 4" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="67" cy="38" r="2.4" fill={accent} />
        <path d="m73 46 7 1" fill="none" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M24 80h54l4 7H20l4-7Z" {...common} />
      </>}
      {type === "b" && <>
        <path d="m50 10-13 10 3 9c-5 4-8 9-8 16 0 8 5 14 13 18-8 8-15 17-21 25h52c-6-8-13-17-21-25 8-4 13-10 13-18 0-7-3-12-8-16l3-9-13-10Z" {...common} />
        <path d="m43 22 14 24M34 65h32" fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="50" cy="17" r="2.2" fill={accent} />
        <path d="M30 77h40l7 8H23l7-8Z" {...common} />
      </>}
      {type === "q" && <>
        <path d="m23 31 16 13 11-23 11 23 16-13-7 40H30l-7-40Z" {...common} />
        <circle cx="22" cy="26" r="5" fill={fill} stroke={stroke} strokeWidth="3" />
        <circle cx="50" cy="17" r="5" fill={fill} stroke={stroke} strokeWidth="3" />
        <circle cx="78" cy="26" r="5" fill={fill} stroke={stroke} strokeWidth="3" />
        <path d="M30 73h40l7 11H23l7-11Z" {...common} />
      </>}
      {type === "k" && <>
        <path d="M47 8h6v10h9v6h-9v10h-6V24h-9v-6h9V8Z" {...common} />
        <path d="M39 34c0 13-5 23-15 36l-5 7h62l-5-7c-10-13-15-23-15-36-6 4-16 4-22 0Z" {...common} />
        <path d="M40 40c6 4 14 4 20 0M33 70h34" fill="none" stroke={accent} strokeWidth="2.8" strokeLinecap="round" />
        <path d="M28 76h44l6 8H22l6-8Z" {...common} />
        <path d="M23 85h54l4 7H19l4-7Z" {...common} />
      </>}
    </svg>
  );
}
