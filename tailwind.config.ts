import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        'pixel-dark': '#212121',
        'pixel-cream': '#FEF5ED',
        'pixel-light-green': '#D3E4CD',
        'pixel-mid-green': '#ADC2A9',
        'pixel-dark-green': '#99A799',
        'pixel-white': '#FFFFFF',
      },
      fontFamily: {
        pixel: ['var(--font-press-start)', 'cursive'],
        mono: ['var(--font-space-mono)', 'var(--font-geist-mono)', 'monospace'],
        sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
