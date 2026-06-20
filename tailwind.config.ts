import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        void: "#07050B",
        obsidian: "#100B1C",
        plum: "#2D1B4E",
        violet: {
          DEFAULT: "#7C3AED",
          dim: "#5B21B6",
          bright: "#A855F7",
        },
        amethyst: "#C4A6F5",
        bone: "#F5F3FA",
        mist: "#9B93AE",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-inter)", "sans-serif"],
        reading: ["var(--font-lora)", "serif"],
      },
      boxShadow: {
        glow: "0 0 40px 0 rgba(124, 58, 237, 0.35)",
        "glow-sm": "0 0 18px 0 rgba(124, 58, 237, 0.3)",
        "glow-lg": "0 0 90px 10px rgba(124, 58, 237, 0.25)",
      },
      backgroundImage: {
        "radial-glow":
          "radial-gradient(circle at 50% 0%, rgba(124,58,237,0.35), transparent 60%)",
        "violet-fade":
          "linear-gradient(180deg, rgba(7,5,11,0) 0%, rgba(7,5,11,0.85) 70%, #07050B 100%)",
      },
      animation: {
        breathe: "breathe 6s ease-in-out infinite",
        "fade-up": "fadeUp 0.6s ease-out forwards",
      },
      keyframes: {
        breathe: {
          "0%, 100%": { opacity: "0.55", transform: "scale(1)" },
          "50%": { opacity: "0.9", transform: "scale(1.06)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};

export default config;
