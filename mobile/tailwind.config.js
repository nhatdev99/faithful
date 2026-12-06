/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        ivory: "#f6f6ea",
        parchment: "#fbfbe2",
        navy: "#00003c",
        gold: "#a8812f",
        "gold-muted": "#8c671c",
        "gold-soft": "#e9c176",
        "ink-warm": "#1b1d0e",
      },
      fontFamily: {
        serif: ["NotoSerif_400Regular"],
        "serif-bold": ["NotoSerif_700Bold"],
        "serif-italic": ["NotoSerif_400Regular_Italic"],
        sans: ["Manrope_400Regular"],
        "sans-medium": ["Manrope_500Medium"],
        "sans-semibold": ["Manrope_600SemiBold"],
        "sans-bold": ["Manrope_700Bold"],
      },
    },
  },
  plugins: [],
};
