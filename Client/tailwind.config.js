/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#EFF1EF",
        card: "#FBFBF9",
        ink: "#1B2B2E",
        inkmute: "#5B6B6D",
        highlighter: "#F2B705",
        grounded: "#2F6F62",
        ungrounded: "#C15B44",
        line: "#D6D9D3",
      },
      fontFamily: {
        display: ['"Source Serif 4"', "serif"],
        sans: ["Inter", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
    },
  },
  plugins: [],
};
