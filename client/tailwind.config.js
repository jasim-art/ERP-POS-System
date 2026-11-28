/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        login: {
          bg: '#F2F6FF',
          primary: '#2F2D6C',
          primaryHover: '#252357',
          teal: '#35979C',
        },
        erp: {
          primary: '#006DC2',
          primaryDark: '#00569B',
          canvas: '#F4F6F9',
          surface: '#FFFFFF',
          darkCanvas: '#1D1D1D',
          darkSurface: '#242424',
          darkBorder: '#414141',
        },
      },
      boxShadow: {
        erp: '0px 4px 10px 0px rgba(0, 0, 0, 0.03)',
        erpMd: '0px 6px 18px 0px rgba(47, 45, 108, 0.06)',
      },
      fontFamily: {
        en: ['Lato', 'Inter', 'Segoe UI', 'Roboto', 'sans-serif'],
        ar: ['Cairo', 'Tajawal', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
