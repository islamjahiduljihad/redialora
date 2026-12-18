/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bg: {
          base: '#0E1015',
          surface: '#161922',
          elevated: '#1E222D',
          hover: '#262B38',
        },
        fg: {
          primary: '#ECEFF4',
          secondary: '#949AB1',
          muted: '#5E6478',
        },
        accent: {
          DEFAULT: '#8B9DFF',
          container: '#232946',
          emerald: '#6EE7B7',
          danger: '#FDA4AF',
          dangerBg: '#311B24',
        },
        border: {
          subtle: '#222634',
          focus: '#3B4259',
        },
      },
      borderRadius: {
        '2xl': '20px',
        '3xl': '28px',
        '4xl': '34px',
      },
    },
  },
  plugins: [],
};
