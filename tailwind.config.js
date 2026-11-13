/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          base: '#0E1015', // Main Obsidian background
          surface: '#161922', // Card surface
          elevated: '#1E222D', // Inner pill / input surface
          hover: '#262B38', // Pressed / active surface
        },
        fg: {
          primary: '#ECEFF4', // Soft off-white (low harshness)
          secondary: '#949AB1', // Muted label text
          muted: '#5E6478', // Subtle icon / placeholder
        },
        accent: {
          DEFAULT: '#8B9DFF', // Seal-style soft periwinkle blue
          container: '#232946', // Soft tonal accent background
          emerald: '#6EE7B7', // Soft mint for active call
          danger: '#FDA4AF', // Soft rose for hang-up / stop
          dangerBg: '#311B24', // Tonal rose container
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
