import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { BlueprintDrawing } from '@/components/site/blueprint-drawing';
import { GoldSwoosh } from '@/components/site/gold-swoosh';
import { HeroCanvas } from '@/components/site/hero-canvas';
import { ProjectCard } from '@/components/site/project-card';
import { DivisionIcon, ServiceIcon } from '@/components/site/service-icon';
import { WhatsAppButton } from '@/components/site/whatsapp-button';
import { DIVISION_LIST } from '@/lib/divisions';
import { getProjects, getServices, getSite } from '@/lib/site';
import { cn, paragraphs } from '@/lib/utils';

export default async function HomePage() {
  const [{ settings, hero, profile }, services, featured] = await Promise.all([
    getSite(),
    getServices(),
    getProjects(undefined, true),
  ]);
  const headline = hero?.headline ?? settings.companyName;
  const stats = profile?.stats ?? [];

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="relative -mt-[72px] overflow-hidden pt-[72px]">
        <div className="grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_at_30%_40%,#000_30%,transparent_80%)]" />
        <div className="absolute -left-40 top-10 h-[480px] w-[480px] rounded-full bg-accent/10 blur-[110px]" />
        <div className="absolute -right-24 bottom-0 h-[380px] w-[380px] rounded-full bg-signal/[0.08] blur-[110px]" />
        <HeroCanvas />

        <div className="relative">
        <div className="wrap relative grid items-center gap-12 pb-24 pt-14 sm:pt-20 lg:grid-cols-[1fr_1fr] lg:pb-28 lg:pt-20">
          <div>
            {hero?.eyebrow && (
              <p className="eyebrow animate-fade-up rounded-full border border-signal/40 bg-signal/10 px-3.5 py-1.5 !normal-case !tracking-normal !text-signal">
                <span className="h-1.5 w-1.5 animate-pulse2 rounded-full bg-signal" />
                {hero.eyebrow}
              </p>
            )}
            <h1 className="mt-6 animate-fade-up text-[clamp(2.4rem,5.2vw,4.1rem)] font-bold leading-[1.04] [animation-delay:80ms]">
              {headline}
              {hero?.highlight && (
                <>
                  {' '}
                  <span className="text-gradient animate-shimmer">{hero.highlight}</span>
                </>
              )}
            </h1>
            {hero?.subheadline && (
              <p className="mt-6 max-w-[56ch] animate-fade-up text-lg text-fg/90 sm:text-xl [animation-delay:160ms]">
                {hero.subheadline}
              </p>
            )}
            {hero?.description && (
              <p className="mt-4 max-w-[56ch] animate-fade-up text-muted [animation-delay:220ms]">{hero.description}</p>
            )}
            <div className="mt-9 flex animate-fade-up flex-wrap gap-3 [animation-delay:300ms]">
              <Link href={hero?.primaryCtaHref ?? '/projects'} className="btn-primary">
                {hero?.primaryCtaLabel ?? 'Lihat Proyek'} <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href={hero?.secondaryCtaHref ?? '/contact'} className="btn-ghost">
                {hero?.secondaryCtaLabel ?? 'Hubungi Kami'}
              </Link>
            </div>
            <div className="mt-8 flex animate-fade-up flex-wrap gap-2 [animation-delay:380ms]">
              {DIVISION_LIST.map((d) => (
                <Link
                  key={d.key}
                  href={`/services?divisi=${d.slug}`}
                  className={cn('inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition hover:bg-panel2', d.chip)}
                >
                  <DivisionIcon division={d.key} className="h-4 w-4" />
                  Divisi {d.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="relative animate-fade-up [animation-delay:200ms]">
            <BlueprintDrawing company={settings.companyName} />
          </div>
        </div>
          <GoldSwoosh />
        </div>

        {/* Angka pencapaian */}
        {stats.length > 0 && (
          <div className="relative border-y border-line bg-panel/70">
            <div className="wrap">
              <dl className={cn('grid grid-cols-2 gap-px bg-line', stats.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3')}>
                {stats.map((s) => (
                  <div key={s.label} className="flex flex-col-reverse gap-1 bg-panel px-4 py-6 sm:px-6">
                    <dt className="text-sm text-muted">{s.label}</dt>
                    <dd className="font-display text-3xl font-bold tabular-nums text-signal sm:text-4xl">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        )}
      </section>

      {/* ================= DUA DIVISI ================= */}
      <section className="wrap py-24">
        <div data-reveal className="max-w-2xl">
          <p className="eyebrow !text-signal">Dua divisi, satu tim</p>
          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">Bangunan dan sistemnya direncanakan bersama</h2>
          <p className="mt-4 text-muted">
            Pilih divisi yang Anda butuhkan, atau gabungkan keduanya dalam satu kontrak dan satu jadwal.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {DIVISION_LIST.map((d, i) => {
            const list = services.filter((s) => s.division === d.key);
            const build = d.key === 'CONSTRUCTION';
            return (
              <article
                key={d.key}
                data-reveal
                data-division={d.key}
                style={{ ['--d' as string]: `${i * 120}ms` } as React.CSSProperties}
                className="glow-card flex flex-col"
              >
                {build ? (
                  <span className="hazard h-1.5 rounded-t-2xl" aria-hidden="true" />
                ) : (
                  <span className="h-1.5 rounded-t-2xl bg-gradient-to-r from-tech via-tech/40 to-transparent" aria-hidden="true" />
                )}
                <div className="relative z-10 flex flex-1 flex-col p-7">
                  <div className="flex items-center gap-4">
                    <span className={cn('flex h-14 w-14 items-center justify-center rounded-xl border', d.chip)}>
                      <DivisionIcon division={d.key} className="h-7 w-7" />
                    </span>
                    <div>
                      <p className={cn('font-mono text-xs uppercase tracking-[0.14em]', d.text)}>Divisi</p>
                      <h3 className="text-2xl font-bold">{d.label}</h3>
                    </div>
                  </div>
                  <p className="mt-4 text-muted">{d.tagline}</p>
                  <ul className="mt-6 divide-y divide-line border-y border-line">
                    {list.slice(0, 5).map((s) => (
                      <li key={s.id}>
                        <Link href={`/services/${s.slug}`} className="group flex items-center gap-3 py-3.5">
                          <ServiceIcon name={s.icon} className={cn('h-5 w-5 shrink-0', d.text)} />
                          <span className="flex-1 font-medium">{s.name}</span>
                          <ArrowRight size={16} className="text-dim transition group-hover:translate-x-1 group-hover:text-fg" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                    {list.length === 0 && <li className="py-3.5 text-sm text-dim">Layanan divisi ini segera tersedia.</li>}
                  </ul>
                  <Link href={`/services?divisi=${d.slug}`} className={cn('mt-6 inline-flex items-center gap-2 font-semibold hover:gap-3 transition-all', d.text)}>
                    Semua layanan {d.label.toLowerCase()} <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ================= PROYEK UNGGULAN ================= */}
      {featured.length > 0 && (
        <section className="relative border-y border-line bg-panel/40 py-24">
          <div className="grid-bg absolute inset-0 opacity-40 [mask-image:linear-gradient(#000,transparent)]" />
          <div className="wrap relative">
            <div data-reveal className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">Proyek</p>
                <h2 className="mt-4 max-w-xl text-3xl font-bold sm:text-4xl">Pekerjaan yang sudah kami serahterimakan</h2>
              </div>
              <Link href="/projects" className="btn-ghost shrink-0">
                Semua proyek <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featured.slice(0, 3).map((p, i) => (
                <ProjectCard key={p.id} project={p} delay={i * 90} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= TENTANG KAMI RINGKAS ================= */}
      {profile && (
        <section className="wrap grid gap-12 py-24 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div data-reveal>
            <p className="eyebrow">Tentang kami</p>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">{settings.tagline || settings.companyName}</h2>
            {paragraphs(profile.description)
              .slice(0, 1)
              .map((p, i) => (
                <p key={i} className="mt-5 max-w-prose text-muted">{p}</p>
              ))}
            <blockquote className="mt-8 border-l-2 border-signal pl-5">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-signal">Visi</p>
              <p className="mt-2 text-lg text-fg">{profile.vision}</p>
            </blockquote>
            <Link href="/about" className="mt-8 inline-flex items-center gap-2 font-semibold text-accent transition-all hover:gap-3">
              Profil lengkap perusahaan <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2">
            {profile.advantages.slice(0, 4).map((a, i) => (
              <li key={a.title} data-reveal style={{ ['--d' as string]: `${i * 90}ms` } as React.CSSProperties} className="glow-card p-6">
                <CheckCircle2 className="relative z-10 h-6 w-6 text-ok" aria-hidden="true" />
                <h3 className="relative z-10 mt-4 text-lg font-semibold">{a.title}</h3>
                <p className="relative z-10 mt-2 text-[0.96rem] text-muted">{a.description}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ================= CTA KONTAK ================= */}
      <section className="wrap pb-24">
        <div data-reveal className="relative overflow-hidden rounded-3xl border border-line2 bg-panel px-6 py-14 sm:px-14">
          <span className="hazard absolute inset-x-0 top-0 h-1.5" aria-hidden="true" />
          <div className="grid-bg absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_right,#000_10%,transparent_70%)]" />
          <div className="absolute -right-20 -top-20 h-72 w-72 animate-orbit rounded-full border border-dashed border-signal/30" />
          <div className="absolute -right-6 -top-6 h-44 w-44 animate-orbit-rev rounded-full border border-accent/30" />
          <div className="relative max-w-2xl">
            <p className="eyebrow !text-signal">Mulai proyek</p>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">Kirim gambar atau kebutuhan Anda, kami siapkan penawarannya</h2>
            <p className="mt-4 text-muted">
              Survei lokasi dan konsultasi awal tanpa biaya. Kami membalas pesan Anda dalam 1×24 jam kerja.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className="btn-primary">
                Minta Penawaran <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <WhatsAppButton number={settings.whatsappNumber} message={settings.whatsappMessage} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
