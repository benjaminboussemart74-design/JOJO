/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Couleurs officielles République Française
        'rf-blue': '#000091',
        'rf-red': '#E1000F',
        'rf-grey': '#3A3A3A',
      },
    },
  },
  plugins: [],
};
