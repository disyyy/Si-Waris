/**
 * faraid.js: mesin perhitungan waris Islam (faraid) untuk Si-Waris.
 *
 * Mengikuti kaidah jumhur ulama untuk ahli waris berikut:
 * suami, istri, anak laki-laki/perempuan, cucu laki-laki/perempuan (dari anak laki-laki),
 * ayah, ibu, kakek (dari ayah), nenek, saudara laki-laki/perempuan kandung.
 *
 * Mencakup: hijab (penghalang), furudh (bagian pasti), ashabah (sisa),
 * 'aul (bagian melebihi harta), radd (pengembalian sisa), dan kasus Umariyyatain.
 * Catatan: kakek diperlakukan seperti ayah sehingga menghalangi saudara
 * (pendapat Abu Bakar ash-Shiddiq / mazhab Hanafi), dan sisa harta dikembalikan
 * ke suami/istri bila tidak ada ahli waris lain (sejalan dengan KHI).
 *
 * Fungsi murni tanpa DOM, bisa dipakai di browser (window.Faraid) dan Node (require).
 */
(function (root) {
  "use strict";

  // ---- Pecahan sederhana agar 'aul & radd presisi ----
  const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
  const frac = (n, d = 1) => {
    const g = gcd(n, d) || 1;
    return { n: n / g, d: d / g };
  };
  const add = (a, b) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
  const sub = (a, b) => frac(a.n * b.d - b.n * a.d, a.d * b.d);
  const mul = (a, b) => frac(a.n * b.n, a.d * b.d);
  const div = (a, b) => frac(a.n * b.d, a.d * b.n);
  const val = (a) => a.n / a.d;
  const ZERO = frac(0);
  const str = (a) => `${a.n}/${a.d}`;

  const NAMES = {
    suami: "Suami",
    istri: "Istri",
    "anak-laki": "Anak Laki-laki",
    "anak-perempuan": "Anak Perempuan",
    "cucu-laki": "Cucu Laki-laki",
    "cucu-perempuan": "Cucu Perempuan",
    ayah: "Ayah",
    ibu: "Ibu",
    kakek: "Kakek",
    nenek: "Nenek",
    "saudara-laki": "Saudara Laki-laki",
    "saudara-perempuan": "Saudara Perempuan",
  };

  /**
   * @param {{type:string,count:number}[]} heirs
   * @param {number} netWealth harta bersih (setelah utang & wasiat)
   * @returns {{rows: object[], notes: string[]}}
   */
  function hitung(heirs, netWealth) {
    const c = {};
    heirs.forEach((h) => (c[h.type] = (c[h.type] || 0) + (h.count || 0)));
    const n = (t) => c[t] || 0;

    const AL = n("anak-laki"), AP = n("anak-perempuan");
    const ayah = n("ayah"), ibu = n("ibu");
    const SL0 = n("saudara-laki"), SP0 = n("saudara-perempuan");
    const notes = [];

    // ---- Hijab (penghalang) ----
    const blocked = {};
    const block = (t, by) => { if (n(t) > 0) blocked[t] = by; };
    if (AL > 0) block("cucu-laki", "Anak Laki-laki");
    if (AL > 0) block("cucu-perempuan", "Anak Laki-laki");
    else if (AP >= 2 && n("cucu-laki") === 0) block("cucu-perempuan", "2+ Anak Perempuan");
    if (ayah > 0) block("kakek", "Ayah");
    if (ibu > 0) block("nenek", "Ibu");
    const eff = (t) => (blocked[t] ? 0 : n(t));
    const CL = eff("cucu-laki"), CP = eff("cucu-perempuan"), kakek = eff("kakek"), nenek = eff("nenek");
    const sibBlocker = AL > 0 ? "Anak Laki-laki" : CL > 0 ? "Cucu Laki-laki" : ayah > 0 ? "Ayah" : kakek > 0 ? "Kakek" : null;
    if (sibBlocker) { block("saudara-laki", sibBlocker); block("saudara-perempuan", sibBlocker); }
    const SL = eff("saudara-laki"), SP = eff("saudara-perempuan");

    const farWarith = AL + AP + CL + CP > 0; // keturunan yang mewarisi
    const maleDesc = AL + CL > 0;
    const femaleDesc = AP + CP > 0;
    const siblingsAll = SL0 + SP0; // saudara tetap mengurangi bagian ibu walau terhalang
    const father = ayah > 0 ? "ayah" : kakek > 0 ? "kakek" : null;

    // ---- Furudh (bagian pasti) ----
    const fixed = {}; // type -> fraction
    const label = {};
    const spouse = n("suami") > 0 ? "suami" : n("istri") > 0 ? "istri" : null;
    if (n("suami") > 0) fixed.suami = farWarith ? frac(1, 4) : frac(1, 2);
    if (n("istri") > 0) fixed.istri = farWarith ? frac(1, 8) : frac(1, 4);

    if (ibu > 0) {
      const umariyyatain = !farWarith && siblingsAll < 2 && ayah > 0 && spouse;
      if (umariyyatain) {
        fixed.ibu = div(sub(frac(1), fixed[spouse]), frac(3));
        label.ibu = "1/3 sisa (Umariyyatain)";
        notes.push("Kasus Umariyyatain: ibu mendapat 1/3 dari sisa setelah bagian suami/istri.");
      } else {
        fixed.ibu = farWarith || siblingsAll >= 2 ? frac(1, 6) : frac(1, 3);
      }
    }
    if (nenek > 0) fixed.nenek = frac(1, 6);
    if (father && farWarith) fixed[father] = frac(1, 6); // + ashabah bila keturunan hanya perempuan

    if (AP > 0 && AL === 0) fixed["anak-perempuan"] = AP === 1 ? frac(1, 2) : frac(2, 3);
    if (CP > 0 && CL === 0) {
      if (AP === 0) fixed["cucu-perempuan"] = CP === 1 ? frac(1, 2) : frac(2, 3);
      else if (AP === 1) { fixed["cucu-perempuan"] = frac(1, 6); label["cucu-perempuan"] = "1/6 (takmilah)"; }
    }
    if (SP > 0 && SL === 0 && !femaleDesc) fixed["saudara-perempuan"] = SP === 1 ? frac(1, 2) : frac(2, 3);

    // ---- Ashabah (penerima sisa), urut prioritas ----
    let asabah = null; // {members:[[type, unitsPerPerson]], label}
    if (AL > 0) asabah = { members: [["anak-laki", 2], ["anak-perempuan", 1]], label: "Ashabah (2:1)" };
    else if (CL > 0) asabah = { members: [["cucu-laki", 2], ["cucu-perempuan", 1]], label: "Ashabah (2:1)" };
    else if (father) asabah = { members: [[father, 1]], label: farWarith ? "1/6 + sisa" : "Ashabah (sisa)" };
    else if (SL > 0) asabah = { members: [["saudara-laki", 2], ["saudara-perempuan", 1]], label: "Ashabah (2:1)" };
    else if (SP > 0 && femaleDesc) asabah = { members: [["saudara-perempuan", 1]], label: "Ashabah ma'al ghair" };

    const share = {};
    Object.keys(fixed).forEach((t) => (share[t] = fixed[t]));
    const fixedSum = Object.values(fixed).reduce(add, ZERO);

    if (val(fixedSum) > 1) {
      // 'Aul: semua bagian pasti dikurangi secara proporsional
      Object.keys(share).forEach((t) => (share[t] = div(share[t], fixedSum)));
      notes.push(`Terjadi 'aul: total bagian pasti ${str(fixedSum)} melebihi harta, semua bagian disesuaikan secara proporsional.`);
    } else {
      const residue = sub(frac(1), fixedSum);
      if (residue.n > 0) {
        if (asabah) {
          const units = asabah.members.reduce((s, [t, u]) => s + eff(t) * u, 0);
          asabah.members.forEach(([t, u]) => {
            if (eff(t) === 0) return;
            const part = mul(residue, frac(eff(t) * u, units));
            share[t] = add(share[t] || ZERO, part);
          });
        } else {
          // Radd: sisa dikembalikan ke ashabul furudh selain suami/istri
          const raddTypes = Object.keys(fixed).filter((t) => t !== "suami" && t !== "istri");
          const targets = raddTypes.length ? raddTypes : Object.keys(fixed);
          const base = targets.reduce((s, t) => add(s, fixed[t]), ZERO);
          if (base.n > 0) {
            targets.forEach((t) => (share[t] = add(share[t], mul(residue, div(fixed[t], base)))));
            notes.push(raddTypes.length
              ? "Terjadi radd: sisa harta dikembalikan kepada ahli waris bagian pasti (selain suami/istri)."
              : "Sisa harta dikembalikan kepada suami/istri karena tidak ada ahli waris lain.");
          } else {
            notes.push("Tidak ada ahli waris yang berhak; harta diserahkan ke Baitul Mal.");
          }
        }
      }
    }

    // ---- Susun hasil ----
    const order = Object.keys(NAMES);
    const rows = order.filter((t) => n(t) > 0).map((t) => {
      const s = share[t] || ZERO;
      let portion;
      if (blocked[t]) portion = `Terhalang (${blocked[t]})`;
      else if (label[t]) portion = label[t];
      else if (asabah && asabah.members.some(([m]) => m === t) && eff(t) > 0) portion = asabah.label;
      else portion = fixed[t] ? str(fixed[t]) : "-";
      if (["istri", "nenek"].includes(t) && n(t) > 1 && s.n > 0) portion += " (dibagi rata)";
      return {
        type: t,
        name: NAMES[t],
        count: n(t),
        portion,
        fraction: str(s),
        pct: val(s) * 100,
        amount: val(s) * netWealth,
      };
    });
    return { rows, notes };
  }

  const api = { hitung, NAMES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Faraid = api;
})(typeof window !== "undefined" ? window : globalThis);
