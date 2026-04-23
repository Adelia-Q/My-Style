import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg:       'var(--bg)',
        fg:       'var(--fg)',
        surface:  'var(--surface)',
        'ms-gray-1': 'var(--gray-1)',
        'ms-gray-2': 'var(--gray-2)',
        'ms-gray-3': 'var(--gray-3)',
        'ms-gray-4': 'var(--gray-4)',
        beige:    'var(--beige)',
      },
      fontFamily: {
        display: ['"DM Serif Display"', 'Georgia', 'serif'],
        sans:    ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '2px',
        sm:      '2px',
        md:      '4px',
      },
    },
  },
  plugins: [],
}

export default config
