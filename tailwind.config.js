/** @type {import('tailwindcss').Config} */
// Leadx India theme. Rebuild the CSS after editing: `npm run build:css`
module.exports = {
  content: ['./public/index.html'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        canvas: '#FAF9F6',
        sand: '#F3EFEA',
        ink: '#141B18',
        forest: '#1B3B2B',
        forestDeep: '#12291E',
        gold: '#B58938',
        // Darker gold for small text on light backgrounds (AA contrast)
        goldDeep: '#7F5D1F',
        // Lighter gold for text on forest/dark backgrounds (AA contrast)
        goldLight: '#E2C07F',
        goldSoft: '#F6EEDF',
        slateText: '#4A5550',
        borderWarm: '#E5DFD5',
        whatsapp: '#25D366',
      },
      maxWidth: {
        site: '76rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(20,27,24,0.04), 0 8px 24px -12px rgba(20,27,24,0.10)',
        lift: '0 2px 4px rgba(20,27,24,0.04), 0 20px 40px -16px rgba(20,27,24,0.18)',
      },
      animation: {
        'pulse-soft': 'pulseSoft 2.4s ease-in-out infinite',
      },
      keyframes: {
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.45' },
        },
      },
    },
  },
  plugins: [],
};
