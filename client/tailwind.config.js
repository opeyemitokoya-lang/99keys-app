/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: '#1B3A5C',
        gold: '#D4A843',
        'off-white': '#F8F9FA',
        'light-gray': '#E9ECEF',
        'text-dark': '#2D3436',
        'success-green': '#00B894',
        'error-red': '#E17055',
      },
      fontFamily: {
        sans: ['system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
