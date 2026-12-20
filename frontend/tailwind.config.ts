import type { Config } from 'tailwindcss';

// Palette drawn from a workshop blueprint and Rwanda's flag colours (blue, sun yellow, green).
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F6F7FB',
        ink: { DEFAULT: '#0E1B3D', soft: '#44507A', faint: '#8089A8' },
        blueprint: { DEFAULT: '#2345C7', dark: '#1A349A', light: '#E4E9FB' },
        sun: { DEFAULT: '#F5C400', dark: '#D4A900', light: '#FFF6CC' },
        leaf: { DEFAULT: '#1A7F4B', light: '#DDF3E6' },
        brick: { DEFAULT: '#B42318', light: '#FDE8E6' },
      },
      fontFamily: {
        // System fonts only: no web-font downloads on slow connections.
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        stamp: '3px 3px 0 0 #0E1B3D',
        'stamp-sm': '2px 2px 0 0 #0E1B3D',
      },
    },
  },
  plugins: [],
};

export default config;
