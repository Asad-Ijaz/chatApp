import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#FBF4E6",
        black: "#111111",
        primary: "#FEB5DF",
        grey: "#8D8D8B",
        darkGrey: "#616161",
        white: "#ffffff",
        card: "#EEE7DA",
        loss: "#EF4444",
        accent2: "#B7CBEA",
        accent4: "#F5D867",
        // UI package colors
       
      },
      shadow: {
        "dropDownShadow": "0px 8px 24px 0px #00000033"
      },
    },
  },
  plugins: [],
};

export default config;
