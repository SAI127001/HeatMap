import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        surface: '#0f1524',
        panel: '#141c2f',
        border: '#1f2a43',
        textMuted: '#92a2bf'
      },
      boxShadow: {
        panel: '0 16px 40px rgba(0,0,0,0.35)'
      }
    }
  },
  plugins: []
};

export default config;
