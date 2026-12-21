/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { 50: '#eff6ff', 600: '#2563eb', 700: '#1d4ed8' },
        surface: '#ffffff',
        canvas: '#f8fafc',
        ink: '#0f172a',
        muted: '#64748b',
        success: '#047857',
        warning: '#92400e',
        danger: '#b91c1c',
      },
      borderRadius: { control: '0.75rem', panel: '1rem' },
      minHeight: { 11: '2.75rem', 20: '5rem' },
      minWidth: { 6: '1.5rem' },
    },
  },
  plugins: [],
};
