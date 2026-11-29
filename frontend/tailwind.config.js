/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef4ff",
          100: "#d9e5ff",
          200: "#bcd0ff",
          300: "#8fb2ff",
          400: "#5d8aff",
          500: "#3a66ff",
          600: "#2448f5",
          700: "#1d38dd",
          800: "#1d31b1",
          900: "#1f2f8b",
        },
      },
      boxShadow: {
        soft: "0 4px 24px -6px rgba(15, 23, 42, 0.08)",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
