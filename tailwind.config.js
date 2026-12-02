const tokens = require("./src/styles/tokens.json");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    // The brand type scale replaces Tailwind's default sizes, so a size outside
    // it does not exist (change update-design-tokens).
    fontSize: tokens.fontSize,
    extend: {
      colors: tokens.colors,
      fontFamily: tokens.fontFamily,
      borderRadius: tokens.radius,
    },
  },
  plugins: [],
};
