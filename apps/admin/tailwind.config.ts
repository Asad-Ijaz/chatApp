import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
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
    },
  },
  plugins: [typography],
};

export default config;
