// client/tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Tema dark elegant
        dark: {
          bg: '#0a0a0a',
          card: '#111113',
          border: '#1f1f23',
        },
        // TAMBAHAN: Tema light
        light: {
          bg: '#f8fafc',
          card: '#ffffff',
          border: '#e2e8f0',
        },
        // Aksen emas (tema Gold / XAU)
        gold: {
          light: '#FFE066',
          DEFAULT: '#FFD700',
          dark: '#B8860B',
        },
        // Warna sinyal
        buy: '#22c55e',
        sell: '#ef4444',
        neutral: '#94a3b8',
        // Aksen teknologi
        accent: {
          cyan: '#00f2fe',
          violet: '#7c3aed',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 20px rgba(255, 215, 0, 0.25)',
        'glow-sm': '0 0 10px rgba(255, 215, 0, 0.15)',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'flash-green': 'flashGreen 0.6s ease-out',
        'flash-red': 'flashRed 0.6s ease-out',
        'pulse-live': 'pulseLive 1.5s ease-in-out infinite',
      },
      keyframes: {
        flashGreen: {
          '0%': { backgroundColor: 'rgba(34, 197, 94, 0.35)' },
          '100%': { backgroundColor: 'transparent' },
        },
        flashRed: {
          '0%': { backgroundColor: 'rgba(239, 68, 68, 0.35)' },
          '100%': { backgroundColor: 'transparent' },
        },
        pulseLive: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.35' },
        },
      },
    },
  },
  plugins: [],
};
