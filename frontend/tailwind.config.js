/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        serif: ['Lora', 'Georgia', 'serif'],
      },
      colors: {
        // Warm library palette
        parchment: {
          50: '#faf5ea',
          100: '#f4ecd9',
          200: '#e9dcc0',
          300: '#dcc9a3',
        },
        ink: {
          900: '#2b231b', // near-black espresso (primary text)
          800: '#3d3328',
          700: '#574a3a',
          500: '#7a6c57', // muted
        },
        pine: {
          600: '#2f6f57', // primary green
          700: '#27604b',
          800: '#1f4d3c',
        },
        brass: {
          500: '#b08428',
          600: '#946d1f',
        },
        brick: {
          500: '#b4453c',
          600: '#9d392f',
        },
      },
      boxShadow: {
        glow: '0 1px 0 rgba(255,255,255,0.6) inset, 0 12px 30px -18px rgba(74,53,30,0.45)',
        paper: '0 1px 0 rgba(255,255,255,0.7) inset, 0 18px 40px -24px rgba(74,53,30,0.5)',
      },
    },
  },
  plugins: [],
};
