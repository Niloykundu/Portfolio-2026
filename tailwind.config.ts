/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        heading: ["var(--font-bricolage)", "system-ui", "sans-serif"],
      },
      colors: {
        bg: "#0A0C0E",
        primary: "#FDFDFD",
        secondary: "#C5C4C2",
        accent: "#59432D",
        divider: "rgba(197, 196, 194, 0.18)",
        tile: "rgba(89, 67, 45, 0.35)",
      },
    },
  },
  plugins: [],
};
