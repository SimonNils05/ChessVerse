import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#24231f",
        muted: "#858178",
        paper: "#faf9f6",
        orange: {
          50: "#fff7ef",
          100: "#ffead8",
          200: "#f8d1b0",
          400: "#ed9a61",
          500: "#e88443",
          600: "#d76b2c",
          700: "#b84f1e",
        },
      },
      boxShadow: {
        soft: "0 8px 30px rgba(44, 38, 29, 0.06)",
      },
      fontFamily: {
        sans: ["Arial", "Helvetica", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
