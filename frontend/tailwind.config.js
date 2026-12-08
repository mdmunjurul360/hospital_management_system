/** @type {import('tailwindcss').Config} */
// tailwind.config.js - Tailwind CSS configuration.
// The "brand" color palette below is the hospital's theme color
// (medical teal). Change these values to re-theme the whole site.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#effaf8',
          100: '#d7f2ec',
          200: '#b2e4da',
          300: '#82cfc1',
          400: '#4db3a3',
          500: '#2f9788',
          600: '#227a6f',
          700: '#1d625b',
          800: '#1a4f4a',
          900: '#18413e',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
