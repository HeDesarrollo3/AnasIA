/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'inmuno-red': '#9A262B',
        'inmuno-gray': '#686868',
        'inmuno-light-gray': '#A6A6A6',
        'inmuno-red-hover': '#7A1E23',
        'inmuno-red-dark': '#6B1B1F',
      },
      fontFamily: {
        'sans': ['Segoe UI', 'Tahoma', 'Geneva', 'Verdana', 'sans-serif']
      },
      screens: {
        'xs': '475px',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
      boxShadow: {
        'inmuno': '0 10px 25px -5px rgba(154, 38, 43, 0.1), 0 10px 10px -5px rgba(154, 38, 43, 0.04)',
        'inmuno-lg': '0 20px 25px -5px rgba(154, 38, 43, 0.1), 0 10px 10px -5px rgba(154, 38, 43, 0.04)',
      },
      transitionProperty: {
        'transform-shadow': 'transform, box-shadow',
      }
    },
  },
  plugins: [],
}
