/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e6f7e8',
          100: '#b3e6b8',
          200: '#80d589',
          300: '#4dc459',
          400: '#2eb53c',
          500: '#1a9c27',
          600: '#158a21',
          700: '#10781b',
          800: '#0b6615',
          900: '#06540f',
        },
        surface: {
          50: '#f5f5f5',
          100: '#e8e8e8',
          200: '#d1d1d1',
          300: '#b0b0b0',
          400: '#8f8f8f',
          500: '#6e6e6e',
          600: '#5a5a5a',
          700: '#464646',
          800: '#323232',
          900: '#1e1e1e',
          950: '#141414',
        },
      },
      animation: {
        'spin-slow': 'spin 8s linear infinite',
      },
    },
  },
  plugins: [],
};
