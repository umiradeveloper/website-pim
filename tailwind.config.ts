import type { Config } from 'tailwindcss';

/**
 * Identitas visual mengikuti logo Pilar Inovasi Mandiri: hitam pekat + gradasi emas.
 * Grid gambar kerja tipis berwarna emas gelap, emas untuk aksi utama & Divisi Konstruksi,
 * platinum untuk Divisi Teknologi agar dua divisi tetap bisa dibedakan dalam satu palet.
 * Teks utama #F6F1E7 di atas #0B0A08 ≈ 18:1, teks sekunder #C2B8A5 ≈ 10:1 (WCAG AA).
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0B0A08',
        panel: '#15130F',
        panel2: '#1E1B16',
        line: '#2B261E',
        line2: '#3D352A',
        fg: '#F6F1E7',
        muted: '#C2B8A5',
        dim: '#958B78',
        accent: { DEFAULT: '#D4A64A', soft: '#D4A64A1F', ink: '#1A1205' },
        tech: '#CBD5E1',
        draft: '#EDE3CF',
        signal: { DEFAULT: '#E9BE5F', ink: '#1A1205' },
        ok: '#3DDC97',
        bad: '#FF6B6B',
      },
      fontFamily: {
        display: ['var(--font-display)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['var(--font-body)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      maxWidth: { site: '1200px', prose: '68ch' },
      keyframes: {
        'fade-up': { from: { opacity: '0', transform: 'translateY(14px)' }, to: { opacity: '1', transform: 'none' } },
        pulse2: { '0%,100%': { opacity: '1' }, '50%': { opacity: '.35' } },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        scan: { from: { transform: 'translateY(-100%)' }, to: { transform: 'translateY(100vh)' } },
        orbit: { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } },
        shimmer: { from: { backgroundPosition: '200% 0' }, to: { backgroundPosition: '-200% 0' } },
        blink: { '0%,49%': { opacity: '1' }, '50%,100%': { opacity: '0' } },
        draw: { from: { strokeDashoffset: '1' }, to: { strokeDashoffset: '0' } },
        bob: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(10px)' } },
        ride: { from: { offsetDistance: '0%' }, to: { offsetDistance: '100%' } },
      },
      animation: {
        'fade-up': 'fade-up .7s cubic-bezier(.2,.7,.2,1) both',
        pulse2: 'pulse2 1.8s ease-in-out infinite',
        marquee: 'marquee 40s linear infinite',
        scan: 'scan 7s linear infinite',
        orbit: 'orbit 18s linear infinite',
        'orbit-rev': 'orbit 26s linear infinite reverse',
        shimmer: 'shimmer 6s linear infinite',
        blink: 'blink 1s steps(1) infinite',
        bob: 'bob 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
