export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        'bg-page': 'var(--bg-page)',
        'bg-surface': 'var(--bg-surface)',
        'bg-elevated': 'var(--bg-elevated)',
        'line': 'var(--line)',
        'ink': 'var(--ink)',
        'muted': 'var(--muted)',
        'accent': 'var(--accent)',
        'green': '#4caf50',
        charcoal: '#050605',
        forest: '#0A0F0C',
        sage: '#1E2922',
        fresh: '#00FF66',
        coral: '#FF4D00',
        cyan: '#00F0FF',
        vivid: '#7000FF',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        ogg: ['Ogg', 'Playfair Display', 'serif'],
        mono: ['JetBrains Mono', 'Space Mono', 'monospace'],
        unbounded: ['Unbounded', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'scan': 'scan 3s linear infinite',
        'spin-slow': 'spin 20s linear infinite',
        'marquee': 'marquee 40s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-20px) rotate(2deg)' },
        },
        scan: {
          '0%': { top: '-10%' },
          '100%': { top: '110%' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        }
      }
    },
  },
  plugins: [],
};
