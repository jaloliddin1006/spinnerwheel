export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#080810',
          800: '#0f0f1a',
          700: '#161625',
          600: '#1e1e30',
        },
      },
      fontFamily: {
        game: ['Orbitron', 'monospace'],
        body: ['"Space Grotesk"', 'sans-serif'],
      },
      boxShadow: {
        neon: '0 0 20px rgba(124,58,237,0.5)',
        'neon-sm': '0 0 10px rgba(124,58,237,0.4)',
      },
    },
  },
  plugins: [],
}
