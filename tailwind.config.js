/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx}",
    "./src/components/**/*.{js,jsx}",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "Helvetica", "Arial", "sans-serif"],
      },
      colors: {
        primary: {
          DEFAULT: "#5346E2",
          50: "#EFEEFE",
          100: "#DAD7FC",
          200: "#B8B0FA",
          300: "#9188F6",
          400: "#7066EF",
          500: "#5346E2",
          600: "#3F32C8",
          700: "#3028A8",
          800: "#231E82",
          900: "#16125C",
        },
        secondary: {
          DEFAULT: "#0A0A0F",
          50: "#EDEDEF",
          100: "#D0D0D4",
          200: "#A3A3AB",
          300: "#757582",
          400: "#4A4A57",
          500: "#28282F",
          600: "#161619",
          700: "#0A0A0F",
        },
        background: "#F8FAFC",
        foreground: "#0A0A0F",
        muted: "#6B6B80",
        card: "#FFFFFF",
        border: "#E2E2EC",
        text: "#0A0A0F",
      },
      boxShadow: {
        card: "0 1px 3px 0 rgb(10 10 15 / 0.06), 0 4px 12px -2px rgb(10 10 15 / 0.08)",
        "card-hover":
          "0 4px 6px -1px rgb(10 10 15 / 0.08), 0 10px 24px -4px rgb(83 70 226 / 0.14)",
        scorebar: "0 -4px 20px rgb(10 10 15 / 0.1)",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
