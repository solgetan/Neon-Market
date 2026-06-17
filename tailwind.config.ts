import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Тёмная неоновая палитра
        ink: {
          950: '#0b1120', // самый тёмный фон
          900: '#0f172a', // фон страницы
          850: '#141c32',
          800: '#1e293b', // карточки
          700: '#334155', // границы
          600: '#475569',
        },
        neon: {
          purple: '#a855f7',   // primary акцент
          violet: '#8b5cf6',
          fuchsia: '#c026d3',  // secondary
          pink: '#ec4899',     // secondary
          cyan: '#22d3ee',     // третичный акцент
          mint: '#34d399',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'neon': '0 0 20px rgba(168, 85, 247, 0.4)',
        'neon-lg': '0 0 40px rgba(168, 85, 247, 0.55)',
        'neon-pink': '0 0 20px rgba(236, 72, 153, 0.45)',
        'neon-cyan': '0 0 20px rgba(34, 211, 238, 0.4)',
        'card': '0 8px 30px rgba(0, 0, 0, 0.45)',
      },
      backgroundImage: {
        'gradient-neon': 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)',
        'gradient-neon-soft': 'linear-gradient(135deg, rgba(168,85,247,0.15) 0%, rgba(236,72,153,0.15) 100%)',
        'grid': 'linear-gradient(rgba(168,85,247,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(168,85,247,0.06) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 15px rgba(168,85,247,0.35)' },
          '100%': { boxShadow: '0 0 30px rgba(168,85,247,0.65)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
