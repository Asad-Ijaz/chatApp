import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        accent4: "#F5D867",
        background: "#FBF4E6",
        black: "#111111",
        primary: "#FEB5DF",
        grey: "#8D8D8B",
        darkGrey: "#616161",
        darkGrey1: "#686767",
        white: "#ffffff",
        card: "#EEE7DA",
        loss: "#FFBEBE",
        accent2: "#B7CBEA",
        accent3: "#C5D786",
        blackText: "#0E1A2B",
        reference: "#317DF4",
      },
      backgroundImage: {
        comingSoonBg: "url('/assets/images/comingSoonBg.png')",
      },
      fontFamily: {
        acorn: ["var(--font-acorn)"],
        ttCommons: ["var(--font-ttCommons)"],
        arial: ["var(--font-arial)"],
      },
      boxShadow: {
        "subscription-card": "0px 30px 80px 0px #00000008",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [typography],
};

export default config;
