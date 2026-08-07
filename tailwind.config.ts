import type { Config } from 'tailwindcss';

// Configuration Tailwind — thème sombre avec accent doré façon Binance
const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0B0E11',
        surface: '#161A1E',
        'surface-light': '#1E2329',
        border: '#2B3139',
        gold: {
          DEFAULT: '#F0B90B',
          light: '#F8D33A',
          dark: '#C99400',
        },
        success: '#0ECB81',
        danger: '#F6465D',
        muted: '#848E9C',
      },
      fontFamily: {
        sans: ['var(--font-geist)', 'Inter', 'sans-serif'],
      },
      backdropBlur: {
        glass: '12px',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0, 0, 0, 0.37)',
      },
      keyframes: {
        pulseGold: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
      },
      animation: {
        pulseGold: 'pulseGold 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
