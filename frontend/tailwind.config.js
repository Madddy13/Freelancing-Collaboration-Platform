/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeUpSm: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeUpLg: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(-8px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        headerSlide: {
          '0%': { opacity: '0', transform: 'translateY(-4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        contentFade: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-600px 0' },
          '100%': { backgroundPosition: '600px 0' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.4s ease both',
        'fade-up-sm': 'fadeUpSm 0.35s ease both',
        'fade-up-fast': 'fadeUpSm 0.25s ease both',
        'fade-up-modal': 'fadeUpSm 0.3s ease both',
        'fade-up-lg': 'fadeUpLg 0.5s ease both',
        'slide-in': 'slideIn 0.3s ease both',
        'slide-down': 'slideDown 0.3s ease both',
        'header-slide': 'headerSlide 0.3s ease both',
        'content-fade': 'contentFade 0.35s ease 0.05s both',
        shimmer: 'shimmer 1.5s infinite',
        'shimmer-fast': 'shimmer 1.4s infinite',
        'shimmer-slow': 'shimmer 1.6s infinite',
        'spin-fast': 'spin 0.7s linear infinite',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};

