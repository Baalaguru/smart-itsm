/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          600: "#2563eb",
        },
        ink: "#172026",
        panel: "#f7f8f4",
        moss: "#557a63",
      },
    },
  },
  plugins: [],
};
