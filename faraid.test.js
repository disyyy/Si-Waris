// Jalankan: node --test
// Kasus-kasus baku faraid; harta bersih 24.000.000 (KPK banyak penyebut) kecuali disebut lain.
const test = require("node:test");
const assert = require("node:assert/strict");
const { hitung } = require("./faraid.js");

const NET = 24_000_000;
const run = (spec, net = NET) => {
  const heirs = Object.entries(spec).map(([type, count]) => ({ type, count }));
  const { rows, notes } = hitung(heirs, net);
  const by = Object.fromEntries(rows.map((r) => [r.type, r]));
  const total = rows.reduce((s, r) => s + r.amount, 0);
  return { by, notes, total };
};
const amounts = (by) => Object.fromEntries(Object.entries(by).map(([k, r]) => [k, Math.round(r.amount)]));
const check = (name, spec, expected, net = NET) =>
  test(name, () => {
    const { by, total } = run(spec, net);
    assert.deepEqual(amounts(by), expected);
    assert.ok(Math.abs(total - net) < 1, `total ${total} harus sama dengan harta bersih ${net}`);
  });

// --- Dasar: anak sebagai ashabah 2:1 ---
check("Istri + anak laki + anak perempuan", { istri: 1, "anak-laki": 1, "anak-perempuan": 1 },
  { istri: 3_000_000, "anak-laki": 14_000_000, "anak-perempuan": 7_000_000 });

// --- Ayah/kakek tanpa keturunan = ashabah ---
check("Suami + ayah", { suami: 1, ayah: 1 }, { suami: 12_000_000, ayah: 12_000_000 });
check("Istri + kakek", { istri: 1, kakek: 1 }, { istri: 6_000_000, kakek: 18_000_000 });

// --- Anak perempuan tanpa anak laki = bagian pasti ---
check("1 anak perempuan + ayah (1/6 + sisa)", { "anak-perempuan": 1, ayah: 1 },
  { "anak-perempuan": 12_000_000, ayah: 12_000_000 });
check("2 anak perempuan + ibu + ayah", { "anak-perempuan": 2, ibu: 1, ayah: 1 },
  { "anak-perempuan": 16_000_000, ibu: 4_000_000, ayah: 4_000_000 });
check("1 anak perempuan + saudara laki (saudara ashabah)", { "anak-perempuan": 1, "saudara-laki": 1 },
  { "anak-perempuan": 12_000_000, "saudara-laki": 12_000_000 });

// --- Umariyyatain ---
check("Umariyyatain: suami + ibu + ayah", { suami: 1, ibu: 1, ayah: 1 },
  { suami: 12_000_000, ibu: 4_000_000, ayah: 8_000_000 });
check("Umariyyatain: istri + ibu + ayah", { istri: 1, ibu: 1, ayah: 1 },
  { istri: 6_000_000, ibu: 6_000_000, ayah: 12_000_000 });

// --- 'Aul ---
check("'Aul: suami + 2 saudara perempuan (7/6)", { suami: 1, "saudara-perempuan": 2 },
  { suami: Math.round(24e6 * 3 / 7), "saudara-perempuan": Math.round(24e6 * 4 / 7) });
check("'Aul: suami + ibu + 2 saudara perempuan (8/6)", { suami: 1, ibu: 1, "saudara-perempuan": 2 },
  { suami: 9_000_000, ibu: 3_000_000, "saudara-perempuan": 12_000_000 });

// --- Radd ---
check("Radd: anak perempuan + ibu", { "anak-perempuan": 1, ibu: 1 },
  { "anak-perempuan": 18_000_000, ibu: 6_000_000 });
check("Hanya istri: sisa kembali ke istri", { istri: 1 }, { istri: 24_000_000 });

// --- Cucu perempuan takmilah & hijab ---
check("Takmilah: anak perempuan + cucu perempuan + ayah", { "anak-perempuan": 1, "cucu-perempuan": 1, ayah: 1 },
  { "anak-perempuan": 12_000_000, "cucu-perempuan": 4_000_000, ayah: 8_000_000 });
check("Cucu perempuan terhalang 2 anak perempuan", { "anak-perempuan": 2, "cucu-perempuan": 1, "saudara-laki": 1 },
  { "anak-perempuan": 16_000_000, "cucu-perempuan": 0, "saudara-laki": 8_000_000 });

// --- Saudara perempuan ma'al ghair ---
check("Saudara perempuan ashabah ma'al ghair", { "anak-perempuan": 1, "saudara-perempuan": 1 },
  { "anak-perempuan": 12_000_000, "saudara-perempuan": 12_000_000 });

// --- Hijab saudara & nenek; saudara tetap mengurangi ibu ---
check("Ibu + 2 saudara laki", { ibu: 1, "saudara-laki": 2 }, { ibu: 4_000_000, "saudara-laki": 20_000_000 });
check("Ayah menghalangi saudara, ibu tetap 1/6", { ibu: 1, ayah: 1, "saudara-laki": 2 },
  { ibu: 4_000_000, ayah: 20_000_000, "saudara-laki": 0 });
check("Nenek 1/6 bila tidak ada ibu", { nenek: 1, "anak-laki": 1 }, { nenek: 4_000_000, "anak-laki": 20_000_000 });

test("Label hijab ditampilkan", () => {
  const { by } = run({ ayah: 1, kakek: 1 });
  assert.match(by.kakek.portion, /Terhalang \(Ayah\)/);
});
