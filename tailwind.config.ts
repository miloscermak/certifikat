import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FFF8E7',
        comic: {
          yellow: '#FFE135',
          orange: '#FF6B35',
          pink: '#FF69B4',
          blue: '#4ECDC4',
          purple: '#9B59B6',
          red: '#E74C3C',
        }
      },
      fontFamily: {
        bangers: ['Bangers', 'cursive'],
        comic: ['Comic Neue', 'cursive'],
      },
      animation: {
        'bounce-slow': 'bounce 2s infinite',
        'pulse-slow': 'pulse 3s infinite',
      }
    },
  },
  plugins: [],
}
export default config
