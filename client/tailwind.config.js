import colors from 'tailwindcss/colors';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Abu-abu dibuat hangat (palet stone) — semua kelas slate-* di halaman ikut berubah
        slate: colors.stone,
        // Aksen cobalt: dipakai hemat untuk item aktif, link, dan fokus
        laut: '#2F55D4',
        lauts: '#EEF2FD',
        biru: '#2F55D4',
        birus: '#EEF2FD',
        ink: '#1A1A1D',
        inkl: '#6F6D68',
        krem: '#F6F5F2',
        garis: '#E7E5E0',
        // Status stok: warna khusus untuk makna, bukan hiasan
        aman: '#15803D',
        amans: '#EBF5EE',
        menipis: '#B45309',
        menipiss: '#FBF2E2',
        habis: '#B91C1C',
        habiss: '#FBEBEB',
      },
      fontFamily: {
        sans: ['Geist', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        // Flat: kartu cuma pakai garis tipis, bayangan hanya untuk lapisan melayang
        kartu: '0 1px 0 rgba(26, 26, 29, 0.03)',
        naik: '0 16px 40px -12px rgba(26, 26, 29, 0.22), 0 0 0 1px rgba(26, 26, 29, 0.06)',
      },
      borderRadius: {
        xl: '10px',
        '2xl': '12px',
        '4xl': '1.5rem',
      },
      keyframes: {
        muncul: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        muncul: 'muncul 0.18s ease-out',
      },
    },
  },
  plugins: [],
};
