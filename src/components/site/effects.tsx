'use client';

import { useEffect } from 'react';

/**
 * Efek global halaman publik:
 * 1. Reveal saat scroll untuk elemen [data-reveal] (elemen yang sudah terlihat tidak dianimasikan ulang).
 *    Elemen yang ditambahkan belakangan (navigasi antar halaman, filter divisi via ?divisi=) ikut
 *    terdeteksi lewat MutationObserver, jadi tidak ada kartu yang tertinggal tak terlihat.
 * 2. Sorotan kursor pada .glow-card lewat CSS variable --mx / --my.
 */
export function SiteEffects() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px' },
    );

    const seen = new WeakSet<Element>();
    const register = (root: ParentNode) => {
      const vh = window.innerHeight;
      const els: Element[] = [];
      if (root instanceof Element && root.matches('[data-reveal]')) els.push(root);
      root.querySelectorAll?.('[data-reveal]').forEach((el) => els.push(el));
      els.forEach((el) => {
        if (seen.has(el) || el.classList.contains('is-in')) return;
        seen.add(el);
        // Yang sudah di layar langsung tampil; sisanya menunggu di-scroll
        if (el.getBoundingClientRect().top < vh * 0.95) el.classList.add('is-in');
        else io.observe(el);
      });
    };

    register(document);
    document.documentElement.classList.add('js');

    const mo = new MutationObserver((mutations) => {
      mutations.forEach((m) => m.addedNodes.forEach((n) => n instanceof Element && register(n)));
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const card = (e.target as HTMLElement | null)?.closest<HTMLElement>('.glow-card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return null;
}
