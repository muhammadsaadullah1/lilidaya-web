/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#100E15',
          card: '#1A1721',
          cardAlt: '#211D2B',
          input: '#262130',
          border: '#2C2738',
        },
        sakura: {
          DEFAULT: '#EC8FA3',
          light: '#F5B5C3',
          dark: '#D27185',
        },
        lavender: {
          DEFAULT: '#C4B5E0',
          light: '#D9CEED',
          dark: '#A899C8',
        },
        peach: {
          DEFAULT: '#F0C8A0',
          dark: '#D8A878',
        },
        mint: {
          DEFAULT: '#A8D8C8',
          light: '#C4E8DC',
        },
        gold: {
          DEFAULT: '#E8D48C',
          light: '#F0E0B0',
        },
        cream: '#F3EFF4',
        muted: '#ABA4B8',
        faint: '#7C7590',
      },
      fontFamily: {
        sans: ['"DM Sans"', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 10px 30px rgba(0,0,0,0.28)',
        glow: '0 0 40px rgba(236,143,163,0.18)',
      },
      keyframes: {
        floaty: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)', opacity: '0.5' },
          '50%': { transform: 'translateY(-18px) rotate(8deg)', opacity: '0.95' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        floaty: 'floaty 6s ease-in-out infinite',
        fadeUp: 'fadeUp 0.5s ease both',
        pulseSoft: 'pulseSoft 1.2s ease-in-out infinite',
        shimmer: 'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [],
};
