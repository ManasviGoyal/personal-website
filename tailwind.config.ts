import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        space: {
          black: "#02030a",
          deep: "#05071a",
          void: "#0a0e24",
          haze: "#121838",
        },
        plasma: {
          cyan: "#36e0ff",
          blue: "#4a7bff",
          violet: "#9d6bff",
          magenta: "#ff4ddb",
          amber: "#ffb347",
          ember: "#ff5a2c",
        },
      },
      fontFamily: {
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      animation: {
        "spin-slow": "spin 18s linear infinite",
        "pulse-soft": "pulse-soft 3s ease-in-out infinite",
        flicker: "flicker 4s linear infinite",
        scan: "scan 6s linear infinite",
      },
      keyframes: {
        "pulse-soft": {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
        flicker: {
          "0%, 100%": { opacity: "1" },
          "48%": { opacity: "1" },
          "50%": { opacity: "0.4" },
          "52%": { opacity: "1" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
      boxShadow: {
        glow: "0 0 30px rgba(54, 224, 255, 0.35)",
        "glow-violet": "0 0 40px rgba(157, 107, 255, 0.4)",
      },
    },
  },
  plugins: [],
};

export default config;
