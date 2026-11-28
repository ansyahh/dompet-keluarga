// DompetKeluarga's figures: one worked example household, plus the national
// benchmarks it is measured against. Amounts are rupiah per month unless noted.

export const HOUSEHOLD = {
  name: 'Keluarga Pratama',
  place: 'Jakarta',
  members: 4,
  month: 'November 2026',
  income: 12000000,
  note: 'Penghasilan gabungan ayah (guru) dan ibu (penjual daring), setelah pajak dan iuran.',
};

// The 50/30/20 plan: needs 50%, wants 30%, savings 20% of income.
export const PLAN_GROUPS = [
  {
    key: 'needs',
    label: 'Kebutuhan',
    targetPct: 50,
    color: '#1d5c38',
    items: [
      { label: 'Sewa rumah', amount: 2500000 },
      { label: 'Belanja dapur & makan', amount: 2000000 },
      { label: 'Transportasi', amount: 800000 },
      { label: 'Listrik, air & internet', amount: 500000 },
      { label: 'Kesehatan & kebersihan', amount: 200000 },
    ],
  },
  {
    key: 'wants',
    label: 'Keinginan',
    targetPct: 30,
    color: '#b45309',
    items: [
      { label: 'Makan di luar', amount: 800000 },
      { label: 'Hiburan & streaming', amount: 600000 },
      { label: 'Pakaian & perawatan', amount: 500000 },
      { label: 'Tabungan liburan', amount: 1200000 },
      { label: 'Hadiah & sosial', amount: 500000 },
    ],
  },
  {
    key: 'savings',
    label: 'Tabungan',
    targetPct: 20,
    color: '#1e4f7a',
    items: [
      { label: 'Dana darurat', amount: 1000000 },
      { label: 'Pendidikan anak', amount: 800000 },
      { label: 'Investasi', amount: 600000 },
    ],
  },
];

// What the household actually spent in November 2026, by group.
export const ACTUAL_GROUPS = [
  { key: 'needs', label: 'Kebutuhan', color: '#1d5c38', spent: 6100000 },
  { key: 'wants', label: 'Keinginan', color: '#b45309', spent: 3600000 },
  { key: 'savings', label: 'Tabungan', color: '#1e4f7a', spent: 2300000 },
];

export const ACTUAL_DETAIL = [
  { label: 'Sewa rumah', plan: 2500000, spent: 2500000 },
  { label: 'Belanja dapur & makan', plan: 2000000, spent: 2150000 },
  { label: 'Transportasi', plan: 800000, spent: 750000 },
  { label: 'Listrik, air & internet', plan: 500000, spent: 520000 },
  { label: 'Kesehatan & kebersihan', plan: 200000, spent: 180000 },
  { label: 'Makan di luar', plan: 800000, spent: 950000 },
  { label: 'Hiburan & streaming', plan: 600000, spent: 620000 },
  { label: 'Pakaian & perawatan', plan: 500000, spent: 480000 },
  { label: 'Tabungan liburan', plan: 1200000, spent: 1200000 },
  { label: 'Hadiah & sosial', plan: 500000, spent: 350000 },
  { label: 'Dana darurat', plan: 1000000, spent: 1000000 },
  { label: 'Pendidikan anak', plan: 800000, spent: 800000 },
  { label: 'Investasi', plan: 600000, spent: 500000 },
];

export const EXPENSE_CATEGORIES = [
  { key: 'dapur', label: 'Dapur', color: '#1d5c38' },
  { key: 'tempat-tinggal', label: 'Tempat tinggal', color: '#123d25' },
  { key: 'transport', label: 'Transport', color: '#5b7a3a' },
  { key: 'tagihan', label: 'Tagihan', color: '#1e4f7a' },
  { key: 'kesehatan', label: 'Kesehatan', color: '#7a3b5e' },
  { key: 'makan-luar', label: 'Makan di luar', color: '#b45309' },
  { key: 'hiburan', label: 'Hiburan', color: '#8a6d1b' },
  { key: 'pakaian', label: 'Pakaian', color: '#4a4a8a' },
  { key: 'lainnya', label: 'Lainnya', color: '#5b6656' },
];

// The household's November 2026 ledger, as recorded day by day.
export const SEED_EXPENSES = [
  { date: '2026-11-02', desc: 'Belanja mingguan di pasar', category: 'dapur', amount: 385000 },
  { date: '2026-11-03', desc: 'Bensin motor', category: 'transport', amount: 50000 },
  { date: '2026-11-05', desc: 'Listrik PLN', category: 'tagihan', amount: 285000 },
  { date: '2026-11-07', desc: 'Makan malam keluarga', category: 'makan-luar', amount: 240000 },
  { date: '2026-11-09', desc: 'Sewa rumah November', category: 'tempat-tinggal', amount: 2500000 },
  { date: '2026-11-12', desc: 'Belanja bulanan supermarket', category: 'dapur', amount: 640000 },
  { date: '2026-11-14', desc: 'Langganan streaming', category: 'hiburan', amount: 149000 },
  { date: '2026-11-16', desc: 'Obat & vitamin', category: 'kesehatan', amount: 120000 },
  { date: '2026-11-19', desc: 'Bensin motor', category: 'transport', amount: 50000 },
  { date: '2026-11-21', desc: 'Belanja mingguan di pasar', category: 'dapur', amount: 410000 },
  { date: '2026-11-23', desc: 'Nonton bioskop berempat', category: 'hiburan', amount: 180000 },
  { date: '2026-11-25', desc: 'Internet rumah', category: 'tagihan', amount: 350000 },
  { date: '2026-11-27', desc: 'Seragam sekolah anak', category: 'pakaian', amount: 320000 },
  { date: '2026-11-28', desc: 'Makan siang bersama', category: 'makan-luar', amount: 175000 },
];

export const GOALS = [
  {
    name: 'Dana darurat',
    target: 36000000,
    saved: 21500000,
    monthly: 1000000,
    note: 'Target 3 bulan pengeluaran (Rp12.000.000 × 3). Selesai sekitar Juni 2027 bila setor Rp1.000.000/bulan.',
  },
  {
    name: 'DP rumah',
    target: 75000000,
    saved: 18000000,
    monthly: 0,
    note: 'Ditabung dari sisa tahunan dan THR; belum ada setoran bulanan tetap.',
  },
  {
    name: 'Pendidikan anak',
    target: 25000000,
    saved: 9400000,
    monthly: 800000,
    note: 'Untuk biaya masuk sekolah tahun ajaran baru. Selesai sekitar Juli 2028 bila setor Rp800.000/bulan.',
  },
  {
    name: 'Liburan keluarga',
    target: 8000000,
    saved: 6200000,
    monthly: 1200000,
    note: 'Liburan akhir tahun ke Yogyakarta. Selesai Desember 2026.',
  },
];

// National benchmarks, BPS, checked 28 November 2026.
export const BENCHMARKS = {
  checked: '28 November 2026',
  rows: [
    { label: 'Rata-rata pengeluaran per kapita sebulan, 2024', value: 'Rp1.500.556', source: 'BPS, Susenas 2024' },
    { label: 'Dari jumlah itu: makanan', value: 'Rp751.789 (50,1%)', source: 'BPS, Susenas 2024' },
    { label: 'Dari jumlah itu: bukan makanan', value: 'Rp748.767 (49,9%)', source: 'BPS, Susenas 2024' },
    { label: 'Garis kemiskinan, Maret 2024', value: 'Rp582.932 /kapita/bulan', source: 'BPS' },
    { label: 'Kelas menengah, Maret 2024', value: 'Rp2.040.262 – Rp9.909.844 /kapita/bulan', source: 'BPS, Susenas Maret 2024' },
    { label: 'Rata-rata pengeluaran kelas menengah', value: 'Rp3,35 juta /kapita/bulan', source: 'BPS, Susenas Maret 2024' },
    { label: 'Pengeluaran riil per kapita, 2024', value: 'Rp12,34 juta /tahun', source: 'BPS, Indikator Kesejahteraan Rakyat 2024' },
  ],
};

export function groupTotal(group) {
  return group.items.reduce((sum, item) => sum + item.amount, 0);
}

export function planTotal() {
  return PLAN_GROUPS.reduce((sum, group) => sum + groupTotal(group), 0);
}
