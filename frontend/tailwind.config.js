/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      colors: {
        primary: '#7c3aed',
        'primary-dark': '#6d28d9',
        'primary-light': '#ede9fe',
        accent: '#8b5cf6',
        surface: '#faf8f5',
        border: '#ede8e0',
        muted: '#6b7280',
        dark: '#111827',
        cream: '#faf8f5',
        'cream-dark': '#f5f0eb',
        'cream-border': '#ede8e0',
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.05), 0 4px 16px rgba(0,0,0,0.04)',
        hover: '0 4px 20px rgba(0,0,0,0.09)',
        product: '0 2px 12px rgba(0,0,0,0.06)',
      }
    }
  },
  plugins: []
}