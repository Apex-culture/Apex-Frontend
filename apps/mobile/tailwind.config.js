/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        jade: '#17634B',
        'jade-pressed': '#124F3C',
        'deep-green': '#183F32',
        gold: '#D6B85A',
        'gold-pressed': '#C5A548',
        'gold-soft': '#F6EBC9',
        brown: '#A96F4C',
        cream: '#FAF6E9',
        parchment: '#F3EBD3',
        'warm-white': '#FFFDF5',
        'jade-tint': '#E6F1EC',
        'border-subtle': '#E6DEC5',
        'text-primary': '#1F2937',
        'text-secondary': '#5C6660',
        success: '#17634B',
        warning: '#C2820A',
        error: '#C0392B',
        info: '#245A73',
      },
      fontFamily: {
        serif: ['Playfair Display', 'Noto Serif', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '20px',
      },
    },
  },
  plugins: [],
};
