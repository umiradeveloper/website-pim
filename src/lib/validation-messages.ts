/**
 * Pesan validasi bawaan class-validator (backend) berbahasa Inggris dan memakai nama field teknis,
 * misalnya "name must be longer than or equal to 3 characters". Fungsi ini menerjemahkannya
 * ke bahasa Indonesia dengan label yang dikenali admin. Pesan yang sudah berbahasa Indonesia dibiarkan.
 */

const LABELS: Record<string, string> = {
  name: 'Nama',
  slug: 'Slug',
  division: 'Divisi',
  shortDescription: 'Deskripsi singkat',
  description: 'Deskripsi',
  summary: 'Ringkasan',
  client: 'Klien',
  location: 'Lokasi',
  year: 'Tahun',
  contractValue: 'Nilai kontrak',
  sortOrder: 'Urutan tampil',
  metaTitle: 'Meta title',
  metaDescription: 'Meta description',
  icon: 'Ikon',
  status: 'Status',
  eyebrow: 'Label kecil',
  headline: 'Headline',
  highlight: 'Kata yang disorot',
  subheadline: 'Subheadline',
  primaryCtaLabel: 'Teks tombol utama',
  secondaryCtaLabel: 'Teks tombol kedua',
  primaryCtaHref: 'Tujuan tombol utama',
  secondaryCtaHref: 'Tujuan tombol kedua',
  history: 'Sejarah singkat',
  vision: 'Visi',
  missions: 'Misi',
  advantages: 'Keunggulan',
  stats: 'Angka pencapaian',
  title: 'judul',
  value: 'angka',
  label: 'keterangan',
  companyName: 'Nama perusahaan',
  tagline: 'Tagline',
  address: 'Alamat',
  footerText: 'Teks footer',
  seoTitle: 'Judul SEO',
  seoDescription: 'Meta description default',
  privacyPolicy: 'Kebijakan privasi',
  whatsappMessage: 'Pesan awal WhatsApp',
  internalNote: 'Catatan internal',
  alt: 'Teks alternatif',
};

/** "advantages.0.title" → "Keunggulan 1 – judul" */
function label(path: string): string {
  const parts = path.split('.');
  const out: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (/^\d+$/.test(p)) {
      out[out.length - 1] = `${out[out.length - 1] ?? ''} ${Number(p) + 1}`;
    } else {
      out.push(LABELS[p] ?? p);
    }
  }
  const text = out.join(' – ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const RULES: [RegExp, (f: string, n?: string) => string][] = [
  [/^([\w.]+) must be longer than or equal to (\d+) characters?$/, (f, n) => `${label(f)} minimal ${n} karakter.`],
  [/^([\w.]+) must be shorter than or equal to (\d+) characters?$/, (f, n) => `${label(f)} maksimal ${n} karakter.`],
  [/^([\w.]+) must not be less than (\d+)$/, (f, n) => `${label(f)} minimal ${n}.`],
  [/^([\w.]+) must not be greater than (\d+)$/, (f, n) => `${label(f)} maksimal ${n}.`],
  [/^([\w.]+) must be an integer number$/, (f) => `${label(f)} harus berupa angka bulat.`],
  [/^([\w.]+) must be a string$/, (f) => `${label(f)} wajib diisi.`],
  [/^([\w.]+) should not be empty$/, (f) => `${label(f)} wajib diisi.`],
  [/^([\w.]+) must be a boolean value$/, (f) => `${label(f)} tidak valid.`],
  [/^([\w.]+) must be one of the following values: .*$/, (f) => `Pilihan ${label(f).toLowerCase()} tidak valid.`],
  [/^([\w.]+) must be an array$/, (f) => `${label(f)} tidak valid.`],
  [/^([\w.]+) must contain no more than (\d+) elements$/, (f, n) => `${label(f)} maksimal ${n} baris.`],
  [/^([\w.]+) must contain at least (\d+) elements$/, (f, n) => `${label(f)} minimal ${n} baris.`],
  [/^property ([\w.]+) should not exist$/, (f) => `Kolom "${f}" tidak dikenal oleh server.`],
];

export function translateValidation(message: string): string {
  for (const [re, fmt] of RULES) {
    const m = message.match(re);
    if (m) return fmt(m[1], m[2]);
  }
  return message;
}
