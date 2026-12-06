import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: "#0A0A0D",
          surface: "#121218",
          card: "#181822",
          pink: "#FF2E93",
          gold: "#F5B731",
          lime: "#84CC16",
          orange: "#FB923C",
        },
      },
    },
  },
  plugins: [],
};

export default config;
