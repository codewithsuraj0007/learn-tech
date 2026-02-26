/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'lt-primary': '#0A0F14',
        'lt-secondary': '#111827',
        'lt-tertiary': '#1a2332',
        'lt-elevated': '#1f2937',
        'lt-green': '#00FF88',
        'lt-green-dim': '#00C46A',
        'lt-blue': '#1F6FEB',
        'lt-blue-dim': '#1a5bc7',
        'lt-danger': '#FF4D4D',
        'lt-warning': '#FACC15',
        'lt-text': '#F1F5F9',
        'lt-text-secondary': '#94A3B8',
        'lt-text-muted': '#64748B',
      },
      fontFamily: {
        heading: ['JetBrains Mono', 'Space Grotesk', 'monospace'],
        body: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        code: ['Fira Code', 'JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        'lt-sm': '6px',
        'lt-md': '10px',
        'lt-lg': '16px',
        'lt-xl': '24px',
      },
      boxShadow: {
        'glow': '0 0 20px rgba(0, 255, 136, 0.15)',
        'glow-strong': '0 0 40px rgba(0, 255, 136, 0.25)',
        'glow-blue': '0 0 20px rgba(31, 111, 235, 0.2)',
        'glass': '0 8px 32px rgba(0, 0, 0, 0.5)',
        'skeu': '0 1px 0 rgba(255,255,255,0.2) inset, 0 -1px 0 rgba(0,0,0,0.2) inset, 0 4px 12px rgba(0,0,0,0.3)',
      },
      animation: {
        'float': 'float 4s ease-in-out infinite',
        'glow-pulse': 'glow-pulse 3s ease-in-out infinite',
        'liquid-morph': 'liquid-morph 8s ease-in-out infinite',
        'text-glow': 'text-glow 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
