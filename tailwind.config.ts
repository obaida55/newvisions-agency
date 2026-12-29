import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        cobalt: {
          DEFAULT: "#0A4C95",
          hover: "#083e7a",
          light: "#1461b8",
        },
        ocean: {
          DEFAULT: "#0077C8",
          hover: "#0062a4",
          light: "#1f8edb",
        },
        aqua: {
          DEFAULT: "#18B7E0",
          hover: "#149ec2",
          light: "#3ec5e6",
        },
        ice: {
          DEFAULT: "#5AC8E8",
          glow: "rgba(90, 200, 232, 0.25)",
        },
        navy: {
          deep: "#041022",
          card: "#071A36",
          border: "rgba(90, 200, 232, 0.15)",
        },
      },
      fontFamily: {
        cairo: ["var(--font-cairo)", "sans-serif"],
        jakarta: ["var(--font-jakarta)", "sans-serif"],
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #0A4C95 0%, #0077C8 50%, #18B7E0 100%)",
        "brand-gradient-hover": "linear-gradient(135deg, #083e7a 0%, #0062a4 50%, #149ec2 100%)",
        "radial-aqua": "radial-gradient(circle at center, rgba(24, 183, 224, 0.18) 0%, rgba(10, 76, 149, 0) 70%)",
      },
      boxShadow: {
        "glass-glow": "0 0 25px -5px rgba(24, 183, 224, 0.25)",
        "glass-card": "0 8px 32px 0 rgba(4, 16, 34, 0.37)",
        "button-glow": "0 4px 20px -2px rgba(24, 183, 224, 0.4)",
      },
    },
  },
  plugins: [],
};

export default config;
