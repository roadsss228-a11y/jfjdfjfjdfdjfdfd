/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0f1115',
        card: '#1a1d24',
        card2: '#22262f',
        nav: '#141720',
        accent: '#f97316',
        accent2: '#fb923c',
        subtext: '#8b8fa3',
      },
    },
  },
  plugins: [],
};
