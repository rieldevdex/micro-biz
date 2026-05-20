import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef9f4",
          100: "#d6f1e5",
          200: "#aee2cb",
          300: "#7ccfac",
          400: "#48b88a",
          500: "#22a06b",
          600: "#168055",
          700: "#136748",
          800: "#11523a",
          900: "#0d4330",
        },
        ink: {
          50: "#f7f8fa",
          100: "#eef0f4",
          200: "#dde2ea",
          300: "#bcc3cf",
          400: "#8d97a8",
          500: "#5f6b7e",
          600: "#414c5e",
          700: "#2d3646",
          800: "#1c2330",
          900: "#10151e",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(16,21,30,0.04), 0 4px 16px rgba(16,21,30,0.06)",
        pop: "0 8px 32px rgba(16,21,30,0.10)",
      },
      borderRadius: {
        xl: "14px",
        "2xl": "20px",
      },
      fontFamily: {
        sans: [
          "var(--font-inter)",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
export default config;
