tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Jost', 'system-ui', 'sans-serif'],
      },
      colors: {
        cream: { 50: '#fdf9f3', 100: '#f8f0e0', 200: '#f0dfc0', 300: '#e5c98d' },
        espresso: { 800: '#2c1a0e', 900: '#1a0f08' },
        mocha: { 400: '#a0704a', 500: '#8b5e3c', 600: '#7a5230', 700: '#5c3d22' },
        lightCoffee: { 50: '#f7ede4', 100: '#eed7c8', 200: '#e5bea9', 300: '#d9a485', 400: '#c8936d', 500: '#b57b59' },
        gold: { 400: '#d4a853', 500: '#c8953e', 600: '#b8841e' },
      },
      animation: {
        'fade-up': 'fadeUp 0.7s ease forwards',
        'fade-in': 'fadeIn 0.6s ease forwards',
        'slide-left': 'slideLeft 0.8s ease forwards',
        'slide-right': 'slideRight 0.8s ease forwards',
        marquee: 'marquee 30s linear infinite',
        float: 'float 3s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
        pulse2: 'pulse2 2s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(30px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideLeft: {
          from: { opacity: '0', transform: 'translateX(-40px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        slideRight: {
          from: { opacity: '0', transform: 'translateX(40px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulse2: {
          '0%,100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
      },
    },
  },
};
