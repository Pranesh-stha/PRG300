/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          900: '#0b1020',
          800: '#11182f',
          700: '#1a2440',
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(99,102,241,0.2), 0 10px 40px -12px rgba(79,70,229,0.45)',
      },
    },
  },
  plugins: [],
};
