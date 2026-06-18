/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        ink: {
          950: "#0F1626",
          900: "#1F2A44",
          800: "#2A375A",
          700: "#3B4870",
        },
        cream: {
          50: "#FBF6E7",
          100: "#F4ECD8",
          200: "#E8DEC2",
          300: "#C8BFA8",
          400: "#9A917B",
        },
        clay: {
          DEFAULT: "#D97757",
          dark: "#B65A3F",
          light: "#E89A7E",
        },
        mustard: {
          DEFAULT: "#E4B363",
          dark: "#B8893E",
        },
        mint: {
          DEFAULT: "#7FB7A3",
          dark: "#558D7B",
        },
        rose: {
          DEFAULT: "#C8617A",
        },
      },
      fontFamily: {
        display: ["\"Fraunces\"", "ui-serif", "Georgia", "serif"],
        body: ["\"DM Sans\"", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["\"JetBrains Mono\"", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        paper: "0 1px 0 rgba(15, 22, 38, 0.06), 0 8px 24px -12px rgba(15, 22, 38, 0.18)",
        sunk: "inset 0 1px 0 rgba(15, 22, 38, 0.4)",
        glow: "0 0 0 1px rgba(217, 119, 87, 0.4), 0 8px 28px -12px rgba(217, 119, 87, 0.55)",
      },
      backgroundImage: {
        "stitch-x": "repeating-linear-gradient(90deg, currentColor 0 6px, transparent 6px 12px)",
        "stitch-y": "repeating-linear-gradient(0deg, currentColor 0 6px, transparent 6px 12px)",
        grain: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.18 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "drawer-in": {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.4s ease-out both",
        "drawer-in": "drawer-in 0.32s cubic-bezier(0.32, 0.72, 0, 1) both",
      },
    },
  },
  plugins: [],
};
