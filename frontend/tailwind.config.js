/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./pages/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: { teal: '#00d4b4', navy: '#060e1d', dark: '#0d1b2e', card: '#091524', border: '#1e2d45' },
      },
      fontFamily: { sans: ['DM Sans', 'Segoe UI', 'sans-serif'] },
    },
  },
  plugins: [],
};
