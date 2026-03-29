/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"IBM Plex Sans"', 'sans-serif'],
      },
      boxShadow: {
        panel: '0 20px 60px rgba(12, 27, 48, 0.16)',
      },
      colors: {
        ink: '#0f172a',
        mist: '#edf4ff',
        ember: '#ff7b54',
        glow: '#1f7ae0',
        dusk: '#11213a',
      },
      backgroundImage: {
        'hero-grid':
          'radial-gradient(circle at top, rgba(31,122,224,0.22), transparent 45%), linear-gradient(135deg, rgba(255,123,84,0.12), transparent 35%), linear-gradient(180deg, rgba(255,255,255,0.94), rgba(237,244,255,0.88))',
      },
    },
  },
  plugins: [],
};
