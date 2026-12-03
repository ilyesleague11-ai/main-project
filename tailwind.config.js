/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
      colors: {
        void: '#02040a',
        abyss: '#060c18',
        atmos: '#4da6ff',
      },
      letterSpacing: {
        cinema: '0.28em',
        wideplus: '0.18em',
      },
    },
  },
  plugins: [],
};