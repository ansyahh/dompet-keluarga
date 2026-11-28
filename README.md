[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/ansyahh/dompet-keluarga/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/ansyahh/dompet-keluarga/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

# DompetKeluarga — Situs Anggaran Rumah Tangga

Situs anggaran rumah tangga statis untuk [make.fun bounty "Make the best household budget site"](https://make.fun/bounty/best-household-budget-site-20261126-1457): dasbor bulanan, perencana anggaran 50/30/20 yang interaktif, pencatat pengeluaran, target tabungan, dan panduan dengan data acuan BPS. Berjalan sepenuhnya dari berkas statis, tanpa network request.

## Isinya

- `app/` — situsnya: lima halaman lewat hash route (Beranda, Anggaran, Pengeluaran, Tabungan, Panduan & Data), diagram SVG buatan sendiri, dan penyimpanan lokal untuk catatan pengeluaran.
- `screenshots/` — 4 tangkapan layar asli dari situs ini (3 desktop, 1 ukuran ponsel).
- `main.ts` — program hand-in: menyalin `app/` dan `screenshots/` ke `/output` dan menulis `dossier.json` lewat `vendor/makefun-frontend.ts`.
- `serve.ts` — server statis kecil untuk melihat situs selama pengembangan (`node serve.ts`, lalu buka http://localhost:8080).

## Contoh yang dipakai

Keluarga Pratama, Jakarta (4 orang, November 2026), penghasilan gabungan Rp12.000.000/bulan, anggaran 50/30/20: kebutuhan Rp6.000.000, keinginan Rp3.600.000, tabungan Rp2.400.000. Data acuan nasional dari BPS (Susenas 2024): rata-rata pengeluaran per kapita Rp1.500.556 sebulan, makanan 50,1% — dicek 28 November 2026.

## Menjalankan

```sh
node serve.ts        # buka http://localhost:8080
```

Untuk hand-in (menulis `out/`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
