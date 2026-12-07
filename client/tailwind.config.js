const c = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: c('bg'), fg: c('fg'), muted: c('muted'), card: c('card'), subtle: c('subtle'), border: c('border'),
        brand: c('brand'), 'brand-2': c('brand-2'), 'brand-fg': c('brand-fg'),
        pending: c('pending'), accepted: c('accepted'), assigned: c('assigned'), collected: c('collected'), rejected: c('rejected'),
      },
      fontFamily: {
        sans: ['"Geist Variable"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono Variable"', 'ui-monospace', 'monospace'],
      },
      borderRadius: { lg: '12px', xl: '16px' },
      letterSpacing: { tightest: '-0.03em' },
      backgroundImage: { 'brand-gradient': 'linear-gradient(135deg, rgb(var(--brand)), rgb(var(--brand-2)))' },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
      },
      animation: { marquee: 'marquee 30s linear infinite', float: 'float 4s ease-in-out infinite' },
    },
  },
  plugins: [],
};
