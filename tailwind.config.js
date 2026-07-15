/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'moyu-bg': 'rgba(30, 30, 30, 0.85)',
        'moyu-text': '#E0E0E0',
        'moyu-accent': '#4FC3F7',
        'moyu-track': '#555555',
        'moyu-hover': 'rgba(79, 195, 247, 0.2)',
        'moyu-danger': '#EF5350',
      },
    },
  },
  plugins: [],
}
