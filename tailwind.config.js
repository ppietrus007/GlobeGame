/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bebas Neue"', 'sans-serif'],
        sans: ['"Space Grotesk"', 'sans-serif'],
      },
      colors: {
        ink: {
          950: '#0b1116',
          900: '#101820',
          800: '#18222b',
          700: '#22303d',
        },
        glow: {
          500: '#22d3ee',
          600: '#0891b2',
        },
        sand: {
          100: '#f4f1ec',
          200: '#e6e1d9',
        },
      },
      boxShadow: {
        card: '0 20px 50px -30px rgba(8, 145, 178, 0.5)',
      },
    },
  },
  plugins: [],
}
