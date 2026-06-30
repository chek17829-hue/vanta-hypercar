/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // VANTA design tokens — vantablack ground, platinum text, one ignition accent
        void: '#050506',
        carbon: '#0c0d10',
        steel: '#16181d',
        platinum: '#f3f4f6',
        ash: '#8b9099',
        ignite: '#ff5e2b', // the single warm accent (heat / ignition)
        volt: '#9fe8ff',   // cold headlight glow
      },
      fontFamily: {
        display: ['"Bodoni Moda"', 'serif'],
        sans: ['Sora', 'system-ui', 'sans-serif'],
        mono: ['"Space Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
