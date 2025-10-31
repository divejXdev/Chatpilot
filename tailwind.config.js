/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        gemini: {
          50: '#f5f8ff',
          100: '#eaf0ff',
          200: '#d6e1ff',
          300: '#b7c8ff',
          400: '#8fa6ff',
          500: '#6b86ff',
          600: '#4d66f5',
          700: '#394de0',
          800: '#2f3eb6',
          900: '#2a388f'
        }
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(2, 6, 23, 0.2)'
      },
      keyframes: {
        pulseDot: {
          '0%, 100%': { opacity: 0.2, transform: 'scale(0.9)' },
          '50%': { opacity: 1, transform: 'scale(1.1)' }
        }
      },
      animation: {
        pulseDot: 'pulseDot 1.2s ease-in-out infinite'
      }
    },
  },
  plugins: [],
}


