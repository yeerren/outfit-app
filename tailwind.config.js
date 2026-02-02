/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fdf4f3',
          100: '#fce8e6',
          200: '#f9d4d0',
          300: '#f4b4ad',
          400: '#ec8a7f',
          500: '#e06658',
          600: '#cc4a3d',
          700: '#ac3c32',
          800: '#8e352e',
          900: '#76322c',
        },
      },
    },
  },
  plugins: [],
}
