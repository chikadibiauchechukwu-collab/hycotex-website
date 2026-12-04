/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        /*
         * HYCOTEX industrial identity.
         * Token names are kept stable so every existing component keeps working:
         *   teal   = electric industrial blue (primary accent)
         *   ember  = safety orange (used sparingly)
         *   graphite / charcoal = dark steel + neutral silver
         *   mist   = warm engineered white
         */
        graphite: {
          50: '#F2F5F8',
          100: '#DDE3EA',
          200: '#B5BFCC',
          300: '#8794A5',
          400: '#5B6878',
          500: '#3E4A5A',
          600: '#2B3542',
          700: '#1E2632',
          800: '#151B24',
          900: '#0D1218',
          950: '#080B10',
        },
        teal: {
          50: '#EAF2FF',
          100: '#D3E5FF',
          200: '#A9CAFF',
          300: '#6FA6FF',
          400: '#2F86FF',
          500: '#075DE8',
          600: '#064FC2',
          700: '#073F97',
          800: '#0A3578',
          900: '#0B2B5C',
        },
        ember: {
          50: '#FFF4EC',
          100: '#FFE5D2',
          200: '#FFC7A4',
          300: '#FFA36E',
          400: '#FF8C48',
          500: '#FF791F',
          600: '#E8620C',
          700: '#B94A07',
          800: '#8F3907',
          900: '#6B2B07',
        },
        navy: {
          500: '#27407a',
          600: '#1c3060',
          700: '#15244a',
          800: '#0f1b38',
          900: '#0a1330',
        },
        charcoal: {
          50: '#F4F6F8',
          100: '#E9EDF2',
          200: '#D6DCE3',
          300: '#B5BEC9',
          400: '#8C97A5',
          500: '#65707E',
          600: '#4B5563',
          700: '#39424E',
          800: '#252C35',
          900: '#141A21',
          950: '#0B0F14',
        },
        silver: {
          DEFAULT: '#C6CDD6',
          light: '#E6E9EE',
          dark: '#858E9B',
        },
        mist: {
          50: '#F4F6F8',
          100: '#ECF0F4',
          200: '#DEE4EA',
          300: '#CBD3DC',
        },
      },
      fontFamily: {
        display: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        lift: '0 1px 2px rgba(8, 11, 16, 0.08), 0 22px 44px -20px rgba(8, 11, 16, 0.45)',
        deep: '0 30px 80px -32px rgba(8, 11, 16, 0.7)',
        glow: '0 0 0 1px rgba(7, 93, 232, 0.4), 0 18px 50px -14px rgba(7, 93, 232, 0.55)',
        ember: '0 0 0 1px rgba(255, 121, 31, 0.4), 0 18px 50px -14px rgba(255, 121, 31, 0.5)',
      },
      letterSpacing: {
        tightest: '-0.045em',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translate3d(0,0,0)' },
          '100%': { transform: 'translate3d(-50%,0,0)' },
        },
        equalize: {
          '0%, 100%': { transform: 'scaleY(0.25)' },
          '50%': { transform: 'scaleY(1)' },
        },
        scan: {
          '0%': { transform: 'translateY(-120%)' },
          '100%': { transform: 'translateY(520%)' },
        },
        breathe: {
          '0%, 100%': { opacity: '0.35' },
          '50%': { opacity: '0.8' },
        },
      },
      animation: {
        marquee: 'marquee 42s linear infinite',
        equalize: 'equalize 1.1s ease-in-out infinite',
        scan: 'scan 7s linear infinite',
        breathe: 'breathe 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
