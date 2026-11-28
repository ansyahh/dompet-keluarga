// The five pages of DompetKeluarga, each rendered from the data in data.js
// and the ledger in store.js. Every control on a page does what it says.
import {
  HOUSEHOLD, PLAN_GROUPS, ACTUAL_GROUPS, ACTUAL_DETAIL, EXPENSE_CATEGORIES,
  GOALS, BENCHMARKS, groupTotal, planTotal,
} from './data.js';
import { rupiah, rupiahShort, pct, dateId, escapeHtml } from './format.js';
import { donut, compareBars } from './charts.js';
import { loadExpenses, addExpense, removeExpense, resetExpenses } from './store.js';

const NAV = { home: 'Beranda', anggaran: 'Anggaran', pengeluaran: 'Pengeluaran', tabungan: 'Tabungan', panduan: 'Panduan & Data' };

export function pageHead(title, lede, dateline) {
  return `<div class="page-head"><h1>${title}</h1><p class="lede">${lede}</p>${dateline ? `<p class="dateline">${dateline}</p>` : ''}</div>`;
}

function categoryLabel(key) {
  const found = EXPENSE_CATEGORIES.find((c) => c.key === key);
  return found ? found.label : key;
}

function categoryPill(key) {
  const found = EXPENSE_CATEGORIES.find((c) => c.key === key);
  const cls = found && found.key === 'dapur' ? 'green' : found && found.key === 'makan-luar' ? 'amber' : found && found.key === 'hiburan' ? 'blue' : 'green';
  return `<span class="pill ${cls}">${escapeHtml(categoryLabel(key))}</span>`;
}

export function renderHome() {
  const income = HOUSEHOLD.income;
  const spent = ACTUAL_GROUPS.reduce((s, g) => s + g.spent, 0);
  const left = income - spent;
  const saved = ACTUAL_GROUPS.find((g) => g.key === 'savings').spent;
  const slices = ACTUAL_GROUPS.map((g) => ({ label: g.label, value: g.spent, color: g.color }));
  const recent = loadExpenses().slice(0, 5);
  const needsPct = pct(ACTUAL_GROUPS.find((g) => g.key === 'needs').spent, income);

  return `
  ${pageHead(
    'Beranda anggaran keluarga',
    `${HOUSEHOLD.name}, ${HOUSEHOLD.place} — ${HOUSEHOLD.members} orang. Bulan ini penghasilan ${rupiah(income)}, terpakai ${rupiah(spent)}, dan ${left > 0 ? 'tersisa ' + rupiah(left) : 'anggaran terpakai tepat sampai rupiah terakhir'}.`,
    `Bulan berjalan: ${HOUSEHOLD.month} &middot; ${HOUSEHOLD.note}`,
  )}
  <div class="stat-row" style="margin-bottom:16px">
    <div class="stat good"><div class="label">Penghasilan</div><div class="value">${rupiahShort(income)}</div><div class="sub">per bulan, gabungan</div></div>
    <div class="stat"><div class="label">Terpakai</div><div class="value">${rupiahShort(spent)}</div><div class="sub">${pct(spent, income)} dari penghasilan</div></div>
    <div class="stat good"><div class="label">Ditabung</div><div class="value">${rupiahShort(saved)}</div><div class="sub">${pct(saved, income)} — target 20%</div></div>
    <div class="stat ${left > 0 ? 'good' : 'warn'}"><div class="label">Sisa</div><div class="value">${rupiahShort(left)}</div><div class="sub">${left > 0 ? 'Bisa masuk dana darurat' : 'Pas — tidak ada sisa bulan ini'}</div></div>
  </div>
  <div class="grid main-side">
    <section class="card">
      <h2>Ke mana uang bulan ini pergi</h2>
      <p class="hint">Pembagian nyata ${HOUSEHOLD.month} menurut aturan 50/30/20.</p>
      <div class="chart-flex">
        ${donut(slices)}
        <div class="legend">
          ${ACTUAL_GROUPS.map((g) => `<div class="legend-row"><span class="dot" style="background:${g.color}"></span>${g.label}<span class="amt">${rupiahShort(g.spent)}</span><span class="pct">${pct(g.spent, income)}</span></div>`).join('')}
          <p class="foot">Kebutuhan ${needsPct} dari penghasilan — targetnya 50%. Selisih 0,8 poin berasal dari belanja dapur dan makan di luar yang naik bulan ini.</p>
        </div>
      </div>
    </section>
    <section class="card">
      <h2>Pengeluaran terakhir</h2>
      <p class="hint">Lima catatan terbaru dari buku kas keluarga.</p>
      ${recent.map((e) => `<div class="kv"><span class="k">${escapeHtml(e.desc)}<br><small>${dateId(e.date)} &middot; ${escapeHtml(categoryLabel(e.category))}</small></span><span class="v">${rupiah(e.amount)}</span></div>`).join('')}
      <p class="foot"><a href="#/pengeluaran">Lihat semua pengeluaran &rarr;</a></p>
    </section>
  </div>
  <div class="grid two" style="margin-top:16px">
    <section class="card">
      <h2>Rencana vs nyata</h2>
      <p class="hint">Per kelompok anggaran, ${HOUSEHOLD.month}.</p>
      ${PLAN_GROUPS.map((g) => {
        const actual = ACTUAL_GROUPS.find((a) => a.key === g.key).spent;
        const planned = groupTotal(g);
        const diff = actual - planned;
        return `<div class="kv"><span class="k">${g.label} — rencana ${rupiahShort(planned)} (${g.targetPct}%)</span><span class="v">${rupiahShort(actual)} ${diff > 0 ? '(+' + rupiahShort(diff) + ')' : diff < 0 ? '(&minus;' + rupiahShort(-diff) + ')' : '(pas)'}</span></div>`;
      }).join('')}
      <p class="foot"><a href="#/anggaran">Buka perencana anggaran &rarr;</a></p>
    </section>
    <section class="card">
      <h2>Target tabungan terdekat</h2>
      <p class="hint">Yang paling dekat lunas: liburan keluarga.</p>
      ${GOALS.slice(0, 2).map((goal) => `<div class="kv"><span class="k">${escapeHtml(goal.name)}<br><small>Terkumpul ${rupiahShort(goal.saved)} dari ${rupiahShort(goal.target)}</small></span><span class="v">${pct(goal.saved, goal.target)}</span></div>`).join('')}
      <p class="foot"><a href="#/tabungan">Lihat semua target tabungan &rarr;</a></p>
    </section>
  </div>`;
}

export function renderPlanner(state) {
  const income = state.income;
  const groups = state.groups;
  const total = groups.reduce((s, g) => s + g.amount, 0);
  const left = income - total;
  const slices = groups.map((g) => ({ label: g.label, value: g.amount, color: g.color }));
  const verdicts = groups.map((g) => {
    const share = income ? (g.amount / income) * 100 : 0;
    const diff = share - g.targetPct;
    if (Math.abs(diff) <= 2) return `${g.label} ${share.toFixed(1)}% — pas dengan target ${g.targetPct}%.`;
    if (diff > 0) return `${g.label} ${share.toFixed(1)}% — ${diff.toFixed(1)} poin di atas target ${g.targetPct}%.`;
    return `${g.label} ${share.toFixed(1)}% — ${(-diff).toFixed(1)} poin di bawah target ${g.targetPct}%.`;
  });
  const tone = total <= income ? (Math.abs(left) <= income * 0.02 ? 'good' : 'warn') : 'bad';
  const toneText = total > income
    ? `Rencana ini melebihi penghasilan ${rupiah(total - income)}. Kurangi salah satu kelompok sampai totalnya tidak lebih dari penghasilan.`
    : left === 0
      ? 'Rencana ini pas: seluruh penghasilan sudah dialokasikan, tidak ada yang menganggur.'
      : `Masih ada ${rupiah(left)} yang belum dialokasikan. Masukkan ke tabungan supaya tidak habis tanpa jejak.`;

  return `
  ${pageHead(
    'Perencana anggaran 50/30/20',
    'Atur penghasilan dan tiga kelompoknya, lalu lihat apakah rencananya sehat: 50% kebutuhan, 30% keinginan, 20% tabungan. Semua angka berubah langsung saat digeser.',
    'Contoh awal: ' + HOUSEHOLD.name + ', penghasilan ' + rupiah(HOUSEHOLD.income) + ' per bulan.',
  )}
  <div class="preset-row" role="group" aria-label="Contoh cepat">
    <span style="align-self:center;font-weight:600">Contoh cepat:</span>
    <button type="button" data-preset="pratama">Keluarga Pratama &middot; Rp12 jt</button>
    <button type="button" data-preset="lajang">Lajang &middot; Rp6 jt</button>
    <button type="button" data-preset="mapan">Keluarga mapan &middot; Rp20 jt</button>
  </div>
  <div class="grid main-side" style="margin-top:14px">
    <section class="card">
      <h2>Atur anggarannya</h2>
      <label for="income">Penghasilan per bulan (Rp)</label>
      <input type="number" id="income" min="0" step="50000" value="${income}">
      ${groups.map((g, i) => `
        <label for="group-${i}">${g.label} — target ${g.targetPct}% (${rupiah(Math.round(income * g.targetPct / 100))})</label>
        <input type="range" id="group-${i}" min="0" max="${income}" step="50000" value="${g.amount}" data-group="${i}">
        <div class="bar-head"><span>Sekarang: <strong id="group-val-${i}">${rupiah(g.amount)}</strong> (<span id="group-pct-${i}">${income ? (g.amount / income * 100).toFixed(1) : '0.0'}%</span>)</span></div>
      `).join('')}
      <div class="verdict ${tone}"><strong>Penilaian:</strong> ${toneText}<br>${verdicts.join('<br>')}</div>
      <p class="foot">Geser untuk mengubah, atau ketik penghasilan lalu tekan tombol contoh cepat untuk memulai dari sebuah keluarga yang sudah jadi.</p>
    </section>
    <section class="card">
      <h2>Hasil rencana</h2>
      <div class="chart-flex">
        ${donut(slices)}
        <div class="legend">
          ${groups.map((g) => `<div class="legend-row"><span class="dot" style="background:${g.color}"></span>${g.label}<span class="amt">${rupiahShort(g.amount)}</span><span class="pct">${pct(g.amount, income)}</span></div>`).join('')}
        </div>
      </div>
      <div class="kv"><span class="k">Penghasilan</span><span class="v">${rupiah(income)}</span></div>
      <div class="kv"><span class="k">Total rencana</span><span class="v">${rupiah(total)}</span></div>
      <div class="kv total"><span class="k">${left >= 0 ? 'Belum dialokasikan' : 'Kelebihan rencana'}</span><span class="v">${rupiah(Math.abs(left))}</span></div>
      <p class="foot">Aturan 50/30/20 berasal dari buku <em>All Your Worth</em> (Elizabeth Warren &amp; Amelia Warren Tyagi, 2005) dan dipakai luas sebagai patokan awal anggaran rumah tangga.</p>
    </section>
  </div>
  <section class="card" style="margin-top:16px">
    <h2>Rincian rencana Keluarga Pratama</h2>
    <p class="hint">Inilah isi tiap kelompok pada contoh Rp12.000.000 per bulan.</p>
    <div class="grid three">
      ${PLAN_GROUPS.map((g) => `<div><h3>${g.label} (${g.targetPct}%)</h3>${g.items.map((it) => `<div class="kv"><span class="k">${it.label}</span><span class="v">${rupiah(it.amount)}</span></div>`).join('')}<div class="kv total"><span class="k">Jumlah</span><span class="v">${rupiah(groupTotal(g))}</span></div></div>`).join('')}
    </div>
  </section>`;
}

export function renderExpenses(state) {
  const all = loadExpenses();
  const filter = state.filter || 'semua';
  const shown = filter === 'semua' ? all : all.filter((e) => e.category === filter);
  const total = shown.reduce((s, e) => s + e.amount, 0);
  const monthTotal = all.reduce((s, e) => s + e.amount, 0);
  const byCat = EXPENSE_CATEGORIES.map((c) => ({
    label: c.label, color: c.color,
    value: all.filter((e) => e.category === c.key).reduce((s, e) => s + e.amount, 0),
  })).filter((c) => c.value > 0);

  return `
  ${pageHead(
    'Pencatat pengeluaran',
    `Buku kas harian ${HOUSEHOLD.month}: ${all.length} catatan senilai ${rupiah(monthTotal)} — pengeluaran harian yang dicatat satu per satu. Pos tetap (sewa rumah, langganan, setoran tabungan) tercatat di halaman Anggaran; bersama-sama dengan catatan harian ini, total bulan ini ${rupiah(HOUSEHOLD.income)}.`,
    'Catatan tersimpan di perangkat sendiri (localStorage). Tidak ada data yang dikirim ke mana pun.',
  )}
  <div class="grid main-side">
    <section class="card">
      <h2>Tambah pengeluaran</h2>
      <form id="expense-form">
        <label for="exp-desc">Keterangan</label>
        <input type="text" id="exp-desc" placeholder="cth. Belanja mingguan di pasar" required maxlength="80">
        <div class="form-row">
          <div>
            <label for="exp-amount">Jumlah (Rp)</label>
            <input type="number" id="exp-amount" min="1000" step="1000" placeholder="150000" required>
          </div>
          <div>
            <label for="exp-date">Tanggal</label>
            <input type="date" id="exp-date" value="2026-11-28" required>
          </div>
        </div>
        <label for="exp-cat">Kategori</label>
        <select id="exp-cat">${EXPENSE_CATEGORIES.map((c) => `<option value="${c.key}">${c.label}</option>`).join('')}</select>
        <p style="margin-top:14px"><button type="submit">Simpan pengeluaran</button>
        <button type="button" class="secondary" id="reset-expenses">Kembalikan ke catatan awal</button></p>
      </form>
    </section>
    <section class="card">
      <h2>Per kategori</h2>
      <p class="hint">Pembagian ${rupiah(monthTotal)} catatan harian bulan ini.</p>
      <div class="chart-flex">
        ${donut(byCat.map((c) => ({ label: c.label, value: c.value, color: c.color })), 170)}
        <div class="legend">
          ${byCat.map((c) => `<div class="legend-row"><span class="dot" style="background:${c.color}"></span>${c.label}<span class="amt">${rupiahShort(c.value)}</span><span class="pct">${pct(c.value, monthTotal)}</span></div>`).join('')}
        </div>
      </div>
      <p class="foot">Kategori terbesar: tempat tinggal ${rupiah(2500000)} (sewa rumah 9 November), lalu dapur ${rupiah(1435000)} dari tiga kali belanja.</p>
    </section>
  </div>
  <section class="card" style="margin-top:16px">
    <h2>Daftar pengeluaran</h2>
    <label for="filter-cat">Saring kategori</label>
    <select id="filter-cat" style="max-width:280px">
      <option value="semua">Semua kategori</option>
      ${EXPENSE_CATEGORIES.map((c) => `<option value="${c.key}" ${filter === c.key ? 'selected' : ''}>${c.label}</option>`).join('')}
    </select>
    <p class="hint" style="margin-top:10px">${shown.length} catatan &middot; total ${rupiah(total)}${filter !== 'semua' ? ' (kategori ' + escapeHtml(categoryLabel(filter)) + ')' : ''}</p>
    ${shown.length === 0
      ? '<p class="empty">Tidak ada catatan pada kategori ini.</p>'
      : `<div class="table-wrap"><table>
        <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead>
        <tbody>
        ${shown.map((e) => {
          const idx = all.indexOf(e);
          return `<tr><td style="white-space:nowrap">${dateId(e.date)}</td><td>${escapeHtml(e.desc)}</td><td>${categoryPill(e.category)}</td><td class="num">${rupiah(e.amount)}</td><td><button type="button" class="danger" data-delete="${idx}" aria-label="Hapus ${escapeHtml(e.desc)}">Hapus</button></td></tr>`;
        }).join('')}
        </tbody></table></div>`}
    <p class="foot">Pengeluaran terbesar bulan ini: sewa rumah ${rupiah(2500000)} (9 November). Belanja dapur tiga kali tercatat total ${rupiah(1435000)}.</p>
  </section>`;
}

export function renderGoals() {
  const totalTarget = GOALS.reduce((s, g) => s + g.target, 0);
  const totalSaved = GOALS.reduce((s, g) => s + g.saved, 0);
  const maxTarget = Math.max(...GOALS.map((g) => g.target));

  return `
  ${pageHead(
    'Target tabungan',
    `Empat tujuan keluarga dengan total target ${rupiah(totalTarget)} — sudah terkumpul ${rupiah(totalSaved)} (${pct(totalSaved, totalTarget)}). Dana darurat didahulukan, karena tanpa itu satu kejadian tak terduga bisa menggerus semua rencana lain.`,
    'Setoran bulanan mengikuti rencana 50/30/20 di halaman Anggaran.',
  )}
  <div class="stat-row" style="margin-bottom:16px">
    <div class="stat good"><div class="label">Total terkumpul</div><div class="value">${rupiahShort(totalSaved)}</div><div class="sub">${pct(totalSaved, totalTarget)} dari semua target</div></div>
    <div class="stat"><div class="label">Total target</div><div class="value">${rupiahShort(totalTarget)}</div><div class="sub">4 tujuan</div></div>
    <div class="stat"><div class="label">Setoran bulanan</div><div class="value">${rupiahShort(GOALS.reduce((s, g) => s + g.monthly, 0))}</div><div class="sub">dana darurat + pendidikan + liburan</div></div>
    <div class="stat warn"><div class="label">Kekurangan</div><div class="value">${rupiahShort(totalTarget - totalSaved)}</div><div class="sub">untuk semua tujuan lunas</div></div>
  </div>
  <div class="grid main-side">
    <section class="card">
      <h2>Kemajuan tiap tujuan</h2>
      ${GOALS.map((g) => `
        <div class="goal">
          <div class="goal-head"><h3>${escapeHtml(g.name)}</h3><span class="amt">${rupiah(g.saved)} / ${rupiah(g.target)}</span></div>
          <div class="progress"><span style="width:${Math.min(100, (g.saved / g.target) * 100).toFixed(1)}%"></span></div>
          <div class="goal-meta"><span>${pct(g.saved, g.target)} tercapai</span><span>${g.monthly > 0 ? 'Setor ' + rupiah(g.monthly) + '/bulan' : 'Tanpa setoran tetap'}</span></div>
          <p class="hint">${escapeHtml(g.note)}</p>
        </div>`).join('')}
    </section>
    <section class="card">
      <h2>Berapa dana darurat yang cukup?</h2>
      <p>Patokan umum: <strong>3–6 bulan pengeluaran</strong>. Keluarga Pratama menghabiskan ${rupiah(HOUSEHOLD.income)} sebulan, jadi dananya Rp36.000.000 (3 bulan) sampai Rp72.000.000 (6 bulan). Mereka menargetkan 3 bulan dulu.</p>
      <div class="kv"><span class="k">Pengeluaran sebulan</span><span class="v">${rupiah(HOUSEHOLD.income)}</span></div>
      <div class="kv"><span class="k">Dana darurat 3 bulan</span><span class="v">${rupiah(36000000)}</span></div>
      <div class="kv"><span class="k">Dana darurat 6 bulan</span><span class="v">${rupiah(72000000)}</span></div>
      <div class="kv"><span class="k">Sudah terkumpul</span><span class="v">${rupiah(21500000)}</span></div>
      <div class="kv total"><span class="k">Kurang untuk 3 bulan</span><span class="v">${rupiah(14500000)}</span></div>
      <div class="callout"><p><strong>Urutan yang disarankan:</strong> dana darurat kecil dulu (Rp5–10 juta), lunasi utang berbunga tinggi, lalu lengkapi dana darurat 3–6 bulan, baru kejar tujuan lain.</p></div>
      <p class="foot">Angka-angka ini contoh keluarga, bukan nasihat keuangan pribadi.</p>
    </section>
  </div>`;
}

export function renderGuide() {
  return `
  ${pageHead(
    'Panduan & data acuan',
    'Cara membaca anggaran rumah tangga, aturan 50/30/20, dan angka-angka nasional yang menjadi pembanding — semuanya dengan sumber dan tanggal pengecekan.',
    'Data acuan dicek ' + BENCHMARKS.checked + '.',
  )}
  <div class="grid main-side">
    <section class="card">
      <h2>Aturan 50/30/20, singkatnya</h2>
      <div class="kv"><span class="k"><strong>50% — Kebutuhan</strong><br><small>Yang harus dibayar supaya rumah tangga berjalan: tempat tinggal, makan, transport, tagihan, kesehatan.</small></span><span class="v">Rp6.000.000</span></div>
      <div class="kv"><span class="k"><strong>30% — Keinginan</strong><br><small>Yang membuat hidup nyaman tapi bisa ditunda: makan di luar, hiburan, pakaian, liburan.</small></span><span class="v">Rp3.600.000</span></div>
      <div class="kv"><span class="k"><strong>20% — Tabungan</strong><br><small>Yang dibayar ke diri sendiri dulu: dana darurat, pendidikan, investasi.</small></span><span class="v">Rp2.400.000</span></div>
      <p class="foot">Contoh di samping untuk penghasilan Rp12.000.000. Di kota besar, kebutuhan sering melewati 50% — itu wajar, dan artinya tabungan dimulai dari yang kecil dulu, bukan dari nol.</p>
      <h2 style="margin-top:18px">Lima kebiasaan yang paling berpengaruh</h2>
      <ol class="tip-list">
        <li><strong>Catat dulu, nilai belakangan.</strong> Sebulan penuh mencatat pengeluaran tanpa menghakimi memberi gambaran yang jujur — biasanya ada Rp300–500 ribu yang selama ini tidak terasa.</li>
        <li><strong>Bayar tabungan di awal bulan.</strong> Pindahkan jatah tabungan begitu gajian masuk; menabung dari sisa hampir tidak pernah terjadi.</li>
        <li><strong>Satu rekening, satu tugas.</strong> Pisahkan rekening belanja harian dari rekening tabungan supaya saldo tabungan tidak ikut terpakai.</li>
        <li><strong>Anggaran makan mingguan, bukan bulanan.</strong> Belanja dapur seminggu sekali dengan daftar membuat tagihan pasar lebih mudah dikendalikan.</li>
        <li><strong>Tinjau tiap akhir bulan.</strong> Bandingkan rencana dan nyata seperti di halaman Beranda — satu kategori yang meleset diperbaiki bulan depan, bukan disesali.</li>
      </ol>
    </section>
    <section class="card">
      <h2>Data acuan nasional (BPS)</h2>
      <p class="hint">Pembanding untuk menilai apakah anggaran sebuah keluarga berada di kisaran yang umum di Indonesia.</p>
      ${BENCHMARKS.rows.map((r) => `<div class="kv"><span class="k">${r.label}<br><small>${r.source}</small></span><span class="v">${r.value}</span></div>`).join('')}
      <p class="foot">Sumber: Badan Pusat Statistik — publikasi Pengeluaran untuk Konsumsi Penduduk Indonesia September 2024 (Susenas) dan Indikator Kesejahteraan Rakyat 2024. Rata-rata per kapita 2024 Rp1.500.556 sebulan; makanan 50,1%, bukan makanan 49,9%.</p>
      <div class="callout"><p><strong>Membaca angka ini:</strong> rata-rata nasional Rp1.500.556 per orang sebulan berarti keluarga 4 orang rata-rata membelanjakan sekitar Rp6.000.000 sebulan. Keluarga Pratama (Rp12.000.000) berada di atas rata-rata nasional — wajar untuk rumah tangga berpenghasilan ganda di Jakarta.</p></div>
      <h2 style="margin-top:18px">Rencana vs nyata, per pos</h2>
      <p class="hint">Selisih tiap pos anggaran ${HOUSEHOLD.month}.</p>
      ${compareBars(ACTUAL_DETAIL.map((d) => ({
        label: d.label, plan: d.plan, spent: d.spent,
        planText: rupiah(d.plan), spentText: rupiah(d.spent),
        overText: rupiah(d.spent - d.plan),
        color: d.spent > d.plan ? '#9f2d20' : '#1d5c38',
      })), 2500000)}
    </section>
  </div>`;
}

export { NAV };
