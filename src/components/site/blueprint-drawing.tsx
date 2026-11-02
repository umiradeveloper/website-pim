import type { CSSProperties } from 'react';

/**
 * Gambar kerja beranimasi: gedung + crane tergambar garis demi garis (Divisi Konstruksi, emas/krem),
 * lalu jalur kabel data naik dari ruang server ke antena dengan paket data yang mengalir (Divisi Teknologi, platinum).
 * Murni SVG + CSS: tidak memakai JavaScript, dan menjadi gambar diam bila pengguna memilih reduced motion.
 */

const LINE = '#EDE3CF';
const SAFETY = '#E2B552';
const DATA = '#CBD5E1';

const t = (ms: number) => ({ ['--t' as string]: `${ms}ms` }) as CSSProperties;

function D({ d, delay, color = LINE, w = 1.4, dash }: { d: string; delay: number; color?: string; w?: number; dash?: string }) {
  return (
    <path
      d={d}
      pathLength={1}
      className="draw"
      style={t(delay)}
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={dash}
    />
  );
}

const FLOORS = [182, 234, 286, 338];
const NODE_Y = [156, 208, 260, 312, 364];
const RISER = 'M250 390 V70';
const WING_CABLE = 'M420 364 H250 V70';

export function BlueprintDrawing({ company }: { company: string }) {
  // Kisi rangka crane: zig-zag di antara dua batang tiang
  const lattice = Array.from({ length: 14 }, (_, i) => `${i % 2 ? 106 : 90} ${390 - i * 24}`).join(' L');

  return (
    <figure
      className="relative overflow-hidden rounded-2xl border border-line2 bg-panel/80 shadow-[0_30px_80px_-30px_#000a] backdrop-blur"
      aria-label="Gambar kerja gedung dengan crane konstruksi dan jalur jaringan data dari ruang server ke antena"
      role="img"
    >
      <div className="grid-bg absolute inset-0 opacity-70" />
      <svg viewBox="0 0 560 500" className="relative block h-auto w-full" aria-hidden="true">
        {/* Legenda */}
        <g className="fade-late" style={t(1500)} fontFamily="var(--font-mono)" fontSize="11" fill="#C2B8A5">
          <line x1="372" y1="34" x2="396" y2="34" stroke={SAFETY} strokeWidth="2" />
          <text x="404" y="38">KONSTRUKSI</text>
          <line x1="372" y1="56" x2="396" y2="56" stroke={DATA} strokeWidth="2" />
          <text x="404" y="60">TEKNOLOGI</text>
        </g>

        {/* Tanah */}
        <D d="M20 390 H540" delay={0} w={1.8} />
        <path d="M20 396 l8 -6 M44 396 l8 -6 M68 396 l8 -6 M140 396 l8 -6 M200 396 l8 -6 M260 396 l8 -6 M320 396 l8 -6 M380 396 l8 -6 M440 396 l8 -6 M500 396 l8 -6"
          stroke={LINE} strokeOpacity=".35" className="fade-late" style={t(300)} />

        {/* Gedung utama */}
        <D d="M170 390 V130 H330 V390" delay={150} w={1.8} />
        {FLOORS.map((y, i) => (
          <D key={y} d={`M170 ${y} H330`} delay={500 + i * 110} />
        ))}
        {[210, 250, 290].map((x, i) => (
          <D key={x} d={`M${x} 130 V390`} delay={700 + i * 80} w={1} color="#6E6453" dash="1" />
        ))}

        {/* Sayap gedung */}
        <D d="M330 250 H460 V390" delay={650} w={1.8} />
        <D d="M330 302 H460" delay={900} />
        <D d="M330 346 H460" delay={980} />

        {/* Crane */}
        <D d="M90 390 V64 M106 390 V64" delay={250} color={SAFETY} w={1.6} />
        <D d={`M${lattice}`} delay={450} color={SAFETY} w={1} />
        <D d="M60 64 H310 M98 64 V40 L60 64 M98 40 L310 64" delay={700} color={SAFETY} w={1.6} />
        <rect x="60" y="64" width="20" height="14" fill={SAFETY} fillOpacity=".25" stroke={SAFETY} className="fade-late" style={t(1100)} />
        <g className="fade-late" style={t(1300)}>
          <g className="animate-bob">
            <line x1="280" y1="64" x2="280" y2="104" stroke={SAFETY} strokeWidth="1.2" />
            <path d="M276 104 h8 l-4 6z" fill={SAFETY} />
            <rect x="256" y="110" width="48" height="7" fill={SAFETY} fillOpacity=".3" stroke={SAFETY} />
          </g>
        </g>

        {/* Garis ukur */}
        <g className="fade-late" style={t(1400)} stroke={LINE} strokeOpacity=".7" fontFamily="var(--font-mono)" fontSize="11" fill="#C2B8A5">
          <path d="M170 416 H460 M170 408 V424 M460 408 V424" />
          <text x="315" y="410" textAnchor="middle" stroke="none">29.000</text>
          <path d="M500 130 V390 M492 130 H508 M492 390 H508" />
          <text x="514" y="264" stroke="none" transform="rotate(90 514 264)" textAnchor="middle">26.000</text>
        </g>

        {/* Jaringan data: riser, cabang tiap lantai, ruang server, antena */}
        <D d={RISER} delay={1700} color={DATA} w={1.8} />
        {NODE_Y.map((y, i) => (
          <D key={y} d={`M190 ${y} H310`} delay={1900 + i * 90} color={DATA} w={1.1} />
        ))}
        <D d="M310 364 H420 V320" delay={2300} color={DATA} w={1.1} />
        <g className="fade-late" style={t(2400)}>
          {NODE_Y.flatMap((y) => [190, 310].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" fill={DATA} />))}
          <circle cx="420" cy="320" r="3.5" fill={DATA} />
          <rect x="402" y="350" width="36" height="30" rx="2" fill={DATA} fillOpacity=".12" stroke={DATA} />
          <path d="M408 358 H432 M408 365 H432 M408 372 H432" stroke={DATA} strokeOpacity=".7" />
          <text x="380" y="384" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" fill={DATA}>SERVER</text>
          <circle cx="250" cy="70" r="4" fill={DATA} />
          <path d="M238 60 A16 16 0 0 1 262 60 M230 52 A28 28 0 0 1 270 52" fill="none" stroke={DATA} strokeWidth="1.4" className="animate-pulse2" />
        </g>

        {/* Paket data mengalir dari ruang server ke antena */}
        {[0, 1100, 2200].map((d) => (
          <circle key={d} r="3.5" fill="#FFFFFF" className="ride"
            style={{ offsetPath: `path('${WING_CABLE}')`, ['--t' as string]: `${2600 + d}ms`, ['--dur' as string]: '3.3s' } as CSSProperties} />
        ))}
        <circle r="3" fill="#FFFFFF" className="ride"
          style={{ offsetPath: `path('${RISER}')`, ['--t' as string]: '3100ms', ['--dur' as string]: '2.4s' } as CSSProperties} />

        {/* Kop gambar */}
        <g className="fade-late" style={t(1600)} fontFamily="var(--font-mono)" fill="#C2B8A5">
          <rect x="260" y="436" width="280" height="52" fill="#0B0A08" fillOpacity=".7" stroke="#4A3F2C" />
          <path d="M260 462 H460 M460 436 V488" stroke="#4A3F2C" />
          <text x="270" y="453" fontSize="10.5" fill="#F6F1E7">{company.toUpperCase().slice(0, 30)}</text>
          <text x="270" y="479" fontSize="9.5">GBR A-101 · SKALA 1:200</text>
          <text x="500" y="455" fontSize="9" textAnchor="middle">REV</text>
          <text x="500" y="478" fontSize="14" textAnchor="middle" fill={SAFETY}>03</text>
        </g>
      </svg>
    </figure>
  );
}
