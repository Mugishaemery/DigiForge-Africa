import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F6F8FC',
        'brand-navy': '#001A40',
        'brand-blue': '#2B71F0',
        'forge-gold': '#F5C400',
        ink: { DEFAULT: '#001A40', soft: '#3A4D6B', faint: '#7686A0' },
        blueprint: { DEFAULT: '#2B71F0', dark: '#1D56C4', light: '#E6EFFD' },
        sun: { DEFAULT: '#F5C400', dark: '#D4A900', light: '#FFF6CC' },
        leaf: { DEFAULT: '#1A7F4B', light: '#DDF3E6' },
        brick: { DEFAULT: '#B42318', light: '#FDE8E6' },
      },
      fontFamily: {
        sans: ['"Work Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        stamp: '3px 3px 0 0 #001A40',
        'stamp-sm': '2px 2px 0 0 #001A40',
      },
    },
  },
  plugins: [],
};

export default config;
