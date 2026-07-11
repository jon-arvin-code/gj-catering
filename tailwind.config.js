/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#101A2E",
          light: "#1B2A46",
          soft: "#2A3B5C",
        },
        gold: {
          DEFAULT: "#C9A15A",
          light: "#E0C182",
          soft: "#F4E9D3",
          deep: "#9C7A3C",
        },
        cream: {
          DEFAULT: "#FAF6EC",
          deep: "#F2EADA",
        },
        ink: "#1C2333",
      },
      fontFamily: {
        display: ["'Cormorant Garamond'", "serif"],
        script: ["'Alex Brush'", "cursive"],
        body: ["'Jost'", "sans-serif"],
      },
      boxShadow: {
        soft: "0 20px 60px -20px rgba(16,26,46,0.25)",
        gold: "0 10px 30px -10px rgba(201,161,90,0.45)",
      },
    },
  },
  plugins: [],
};
