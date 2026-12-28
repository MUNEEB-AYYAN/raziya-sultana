import daisyui from 'daisyui';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: {
    fontFamily: { sans: ['DM Sans', 'sans-serif'], display: ['Manrope', 'sans-serif'] },
    colors: { forest: '#073b2d', leaf: '#0b5942', gold: '#d9a928', cream: '#f7f5ed' },
    boxShadow: { soft: '0 18px 55px rgba(8, 47, 36, .09)' },
    animation: { 'fade-up': 'fadeUp .45s ease both' },
    keyframes: { fadeUp: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'translateY(0)' } } }
  }},
  plugins: [daisyui],
  daisyui: { themes: ['light', 'dark'], darkTheme: 'dark' }
};
