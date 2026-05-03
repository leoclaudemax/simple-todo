import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#eefaf6",
          100: "#d7f1e7",
          200: "#b3e4d4",
          300: "#84cfba",
          400: "#52b49b",
          500: "#2f987f",
          600: "#247a67",
          700: "#206255",
          800: "#1d4f46",
          900: "#193f39",
        },
      },
      boxShadow: {
        soft: "0 24px 80px -40px rgba(15, 23, 42, 0.35)",
      },
      keyframes: {
        "task-complete": {
          "0%": { transform: "scale(1)", opacity: "1" },
          "48%": { transform: "scale(0.985)", opacity: "0.74" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      animation: {
        "task-complete": "task-complete 180ms ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
