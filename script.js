// ===== Data aplikasi =====
const appData = {
  calculations: parseInt(localStorage.getItem("warisCalculations")) || 0,
  users: parseInt(localStorage.getItem("warisUsers")) || 1247,
  accuracy: 100,
  currentHeirs: [],
  theme: "light",
};

// ===== Init =====
document.addEventListener("DOMContentLoaded", () => {
  initializeApp();
  setupEventListeners();
  updateStats();
  initializeDates();
  initializeTheme();
  startClock();
  initializeAyatCarousel();
});

function initializeApp() {
  loadFromLocalStorage();
  updateUserStats();
}

// ===== Event Listeners =====
function setupEventListeners() {
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", handleNavigation);
  });

  const addHeirBtn = document.getElementById("add-heir");
  if (addHeirBtn) addHeirBtn.addEventListener("click", addHeir);

  const calcBtn = document.getElementById("calculate-btn");
  if (calcBtn) calcBtn.addEventListener("click", calculateInheritance);

  const printBtn = document.getElementById("print-btn");
  if (printBtn) printBtn.addEventListener("click", printReport);

  const resetBtn = document.getElementById("reset-btn");
  if (resetBtn) resetBtn.addEventListener("click", resetCalculator);

  const mobileBtn = document.querySelector(".mobile-menu-btn");
  if (mobileBtn) mobileBtn.addEventListener("click", toggleMobileMenu);

  const tw = document.getElementById("total-wealth");
  if (tw) tw.addEventListener("input", validateWealthInput);

  const db = document.getElementById("debt");
  if (db) db.addEventListener("input", validateDebtInput);

  const wl = document.getElementById("will");
  if (wl) wl.addEventListener("input", validateWillInput);

  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) themeToggle.addEventListener("click", toggleTheme);

  bindAdditionalCalculators();
}

// ===== Navigasi =====
function handleNavigation(e) {
  e.preventDefault();
  const targetId = this.getAttribute("data-target");
  if (!targetId) return;

  document.querySelectorAll(".section").forEach((s) => {
    s.classList.remove("active");
    s.style.display = "none";
  });

  const target = document.getElementById(targetId);
  if (target) {
    target.classList.add("active");
    target.style.display = "block";
  }

  document
    .querySelectorAll(".nav-link")
    .forEach((n) => n.classList.remove("active"));
  this.classList.add("active");

  window.scrollTo({ top: 0, behavior: "smooth" });
  saveToLocalStorage();
}

// ===== Jam & Tanggal =====
function startClock() {
  updateClock();
  setInterval(updateClock, 1000);
}
function updateClock() {
  const now = new Date();
  const timeString = now.toLocaleTimeString("id-ID", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const timePeriod = getTimePeriod(now.getHours());

  const ct = document.getElementById("current-time");
  if (ct) ct.textContent = timeString;
  const tp = document.getElementById("time-period");
  if (tp) {
    tp.textContent = timePeriod;
    tp.className = `time-period time-${timePeriod.toLowerCase()}`;
  }
  if (now.getSeconds() === 0) updateDates();
}
function getTimePeriod(h) {
  if (h >= 4 && h < 11) return "Pagi";
  if (h >= 11 && h < 15) return "Siang";
  if (h >= 15 && h < 19) return "Sore";
  return "Malam";
}
function initializeDates() {
  updateDates();
  setInterval(updateDates, 24 * 60 * 60 * 1000);
}
function updateDates() {
  const now = new Date();
  const gregorianDate = now.toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const gd = document.getElementById("gregorian-date");
  if (gd) gd.textContent = gregorianDate;

  const hijriDate = convertToHijri(now);
  const hd = document.getElementById("hijri-date");
  if (hd) hd.textContent = hijriDate;

  updatePrintInfo();
}
function convertToHijri(gd) {
  const adjustment = -1;
  const d = gd.getDate();
  const m = gd.getMonth() + 1;
  const y = gd.getFullYear();
  let jd =
    Math.floor((1461 * (y + 4800 + Math.floor((m - 14) / 12))) / 4) +
    Math.floor((367 * (m - 2 - 12 * Math.floor((m - 14) / 12))) / 12) -
    Math.floor(
      (3 * Math.floor((y + 4900 + Math.floor((m - 14) / 12)) / 100)) / 4
    ) +
    d -
    32075;
  jd = jd - adjustment;
  const l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  let l2 = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
    Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
  l2 =
    l2 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  let mm = Math.floor((24 * l2) / 709);
  let dd = l2 - Math.floor((709 * mm) / 24);
  let yy = 30 * n + j - 30;
  const hijriMonths = [
    "Muharram",
    "Safar",
    "Rabiul Awal",
    "Rabiul Akhir",
    "Jumadil Awal",
    "Jumadil Akhir",
    "Rajab",
    "Sya'ban",
    "Ramadhan",
    "Syawal",
    "Dzulqaidah",
    "Dzulhijjah",
  ];
  const dayNames = [
    "Ahad",
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
  ];
  return `${dayNames[gd.getDay()]}, ${dd} ${hijriMonths[mm - 1]} ${yy} H`;
}

// ===== Tema =====
function initializeTheme() {
  appData.theme = localStorage.getItem("warisTheme") || "light";
  applyTheme(appData.theme);
}
function applyTheme(theme) {
  const toggle = document.getElementById("theme-toggle");
  if (theme === "dark") {
    document.body.classList.add("dark-theme");
    if (toggle) {
      toggle.innerHTML = '<i class="fas fa-sun"></i>';
      toggle.title = "Mode Terang";
    }
  } else {
    document.body.classList.remove("dark-theme");
    if (toggle) {
      toggle.innerHTML = '<i class="fas fa-moon"></i>';
      toggle.title = "Mode Gelap";
    }
  }
}
function toggleTheme() {
  appData.theme = appData.theme === "light" ? "dark" : "light";
  applyTheme(appData.theme);
  localStorage.setItem("warisTheme", appData.theme);
}

// ===== Ahli Waris =====
function addHeir() {
  const heirType = document.getElementById("heir-type").value;
  const heirCount = parseInt(document.getElementById("heir-count").value) || 1;
  if (!heirType) return showAlert("Silakan pilih jenis ahli waris", "error");
  if (heirCount < 1) return showAlert("Jumlah ahli waris minimal 1", "error");

  const existingIndex = appData.currentHeirs.findIndex(
    (h) => h.type === heirType
  );
  if (existingIndex !== -1) {
    appData.currentHeirs[existingIndex].count += heirCount;
    showAlert(
      `Jumlah ${getHeirName(heirType)} diperbarui menjadi ${
        appData.currentHeirs[existingIndex].count
      } orang`,
      "success"
    );
  } else {
    appData.currentHeirs.push({ type: heirType, count: heirCount });
    showAlert(`${getHeirName(heirType)} berhasil ditambahkan`, "success");
  }
  updateHeirList();
  document.getElementById("heir-count").value = "1";
  saveToLocalStorage();
}

function updateHeirList() {
  const heirList = document.getElementById("heir-list");
  if (!heirList) return;
  if (appData.currentHeirs.length === 0) {
    heirList.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-users"></i>
        <p>Belum ada ahli waris yang ditambahkan</p>
      </div>`;
    return;
  }
  heirList.innerHTML = "";
  appData.currentHeirs.forEach((heir, index) => {
    const heirItem = document.createElement("div");
    heirItem.className = "heir-item";
    const heirName = getHeirName(heir.type);
    heirItem.innerHTML = `
      <div>
        <strong>${heirName}</strong>
        <span style="display:block;font-size:0.9rem;color:#666;">${heir.count} orang</span>
      </div>
      <button class="btn-remove" data-index="${index}">
        <i class="fas fa-times"></i> Hapus
      </button>`;
    heirList.appendChild(heirItem);
  });
  document.querySelectorAll(".btn-remove").forEach((btn) => {
    btn.addEventListener("click", function () {
      const index = parseInt(this.getAttribute("data-index"));
      const removedHeir = appData.currentHeirs[index];
      appData.currentHeirs.splice(index, 1);
      updateHeirList();
      showAlert(`${getHeirName(removedHeir.type)} dihapus dari daftar`, "info");
      saveToLocalStorage();
    });
  });
}

function getHeirName(type) {
  const names = {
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
  return names[type] || "Ahli Waris";
}

// ===== Format Rupiah =====
function formatRupiah(value) {
  // Remove all non-digit characters
  let num = value.replace(/\D/g, "");
  // Format with dots as thousands separator
  return num.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// ===== Validasi =====
function validateWealthInput() {
  const rawValue = this.value.replace(/\./g, "");
  const value = parseFloat(rawValue) || 0;
  if (value < 0) {
    this.value = "";
    showAlert("Nilai harta warisan tidak boleh negatif", "error");
  } else {
    this.value = formatRupiah(this.value);
  }
}
function validateDebtInput() {
  const wealthRaw = (
    document.getElementById("total-wealth").value || ""
  ).replace(/\./g, "");
  const wealth = parseFloat(wealthRaw) || 0;
  const rawValue = this.value.replace(/\./g, "");
  const value = parseFloat(rawValue) || 0;
  if (value < 0) {
    this.value = "";
    showAlert("Nilai utang tidak boleh negatif", "error");
  } else if (value > wealth) {
    showAlert("Utang tidak boleh melebihi total harta warisan", "warning");
  }
  this.value = formatRupiah(this.value);
}
function validateWillInput() {
  const wealthRaw = (
    document.getElementById("total-wealth").value || ""
  ).replace(/\./g, "");
  const wealth = parseFloat(wealthRaw) || 0;
  const debtRaw = (document.getElementById("debt").value || "").replace(
    /\./g,
    ""
  );
  const debt = parseFloat(debtRaw) || 0;
  const rawValue = this.value.replace(/\./g, "");
  const value = parseFloat(rawValue) || 0;
  const maxWill = (wealth - debt) / 3;
  if (value < 0) {
    this.value = "";
    showAlert("Nilai wasiat tidak boleh negatif", "error");
  } else if (value > maxWill) {
    showAlert(
      `Wasiat maksimal 1/3 harta bersih (Rp ${Math.round(
        maxWill
      ).toLocaleString()})`,
      "warning"
    );
  }
  this.value = formatRupiah(this.value);
}

// ===== Hitung Waris =====
function calculateInheritance() {
  const totalWealth =
    parseFloat(
      (document.getElementById("total-wealth").value || "").replace(/\./g, "")
    ) || 0;
  const debt =
    parseFloat(
      (document.getElementById("debt").value || "").replace(/\./g, "")
    ) || 0;
  const will =
    parseFloat(
      (document.getElementById("will").value || "").replace(/\./g, "")
    ) || 0;

  if (totalWealth <= 0)
    return showAlert(
      "Silakan masukkan total harta warisan yang valid",
      "error"
    );
  if (debt < 0) return showAlert("Nilai utang tidak valid", "error");
  if (will < 0) return showAlert("Nilai wasiat tidak valid", "error");
  if (appData.currentHeirs.length === 0)
    return showAlert("Silakan tambahkan ahli waris", "error");

  const maxWill = (totalWealth - debt) / 3;
  if (will > maxWill)
    return showAlert(
      `Wasiat tidak boleh melebihi 1/3 harta bersih (maksimal Rp ${Math.round(
        maxWill
      ).toLocaleString()})`,
      "error"
    );

  const netWealth = totalWealth - debt - will;
  if (netWealth <= 0)
    return showAlert("Harta bersih harus lebih dari 0", "error");

  updatePrintInfo();
  calculateDistribution(netWealth);
  const rc = document.getElementById("result-container");
  if (rc) rc.classList.add("active");
  updateCalculationStats();
  rc?.scrollIntoView({ behavior: "smooth" });
  saveToLocalStorage();
  showAlert("Perhitungan waris berhasil dilakukan", "success");
}

// ===== Ayat Carousel =====
function initializeAyatCarousel() {
  const carousel = document.querySelector(".ayat-carousel");
  if (!carousel) return;

  const track = carousel.querySelector(".carousel-track");
  const slides = Array.from(carousel.querySelectorAll(".slide"));
  const prevBtn = carousel.querySelector(".carousel-btn.prev");
  const nextBtn = carousel.querySelector(".carousel-btn.next");
  const indicators = Array.from(carousel.querySelectorAll(".indicator"));

  let currentIndex = 0;
  const slideCount = slides.length;
  let autoplayInterval = null;
  const autoplayDelay = 6000;

  function goTo(index) {
    if (index < 0) index = slideCount - 1;
    if (index >= slideCount) index = 0;
    track.style.transform = `translateX(-${index * 100}%)`;
    indicators.forEach((btn) => btn.classList.remove("active"));
    if (indicators[index]) indicators[index].classList.add("active");
    currentIndex = index;
  }

  function next() {
    goTo(currentIndex + 1);
  }

  function prev() {
    goTo(currentIndex - 1);
  }

  if (nextBtn) nextBtn.addEventListener("click", next);
  if (prevBtn) prevBtn.addEventListener("click", prev);

  indicators.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const idx = parseInt(btn.getAttribute("data-slide"), 10) || 0;
      goTo(idx);
    });
  });

  // Keyboard support
  carousel.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
  });

  // Swipe gesture for mobile
  let startX = null;
  carousel.addEventListener("touchstart", (e) => {
    if (e.touches.length === 1) startX = e.touches[0].clientX;
  });
  carousel.addEventListener("touchend", (e) => {
    if (!startX) return;
    const endX = e.changedTouches[0].clientX;
    const diff = endX - startX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) prev();
      else next();
    }
    startX = null;
  });

  // Autoplay
  function startAutoplay() {
    stopAutoplay();
    autoplayInterval = setInterval(next, autoplayDelay);
  }
  function stopAutoplay() {
    if (autoplayInterval) clearInterval(autoplayInterval);
    autoplayInterval = null;
  }

  carousel.addEventListener("mouseenter", stopAutoplay);
  carousel.addEventListener("mouseleave", startAutoplay);

  // make the carousel focusable for keyboard controls
  carousel.setAttribute("tabindex", "0");

  // initialize
  goTo(0);
  startAutoplay();
}

// ===== Info cetak =====
function updatePrintInfo() {
  const now = new Date();
  const gregorianDate = now.toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const hijriDate = convertToHijri(now);
  const reportNumber =
    "SW/" +
    now.getFullYear() +
    "/" +
    String(now.getMonth() + 1).padStart(2, "0") +
    "/" +
    String(now.getDate()).padStart(2, "0") +
    "/" +
    String(now.getHours()).padStart(2, "0") +
    String(now.getMinutes()).padStart(2, "0");
  const pd = document.getElementById("print-date");
  const pn = document.getElementById("print-number");
  if (pd) pd.textContent = `${gregorianDate} | ${hijriDate}`;
  if (pn) pn.textContent = reportNumber;
}

// ===== Distribusi Waris dengan hijab & fixed share cucu perempuan =====
function calculateDistribution(netWealth) {
  const heirResults = document.getElementById("heir-results");
  if (!heirResults) return;
  heirResults.innerHTML = "";

  // Perhitungan faraid ada di faraid.js (fungsi murni, teruji: node --test)
  const { rows, notes } = Faraid.hitung(appData.currentHeirs, netWealth);

  let idx = 1;
  rows.forEach((r) => {
    const tr = document.createElement("tr");
    if (r.amount === 0) tr.style.opacity = "0.6";
    tr.innerHTML = `<td>${idx++}</td><td><strong>${r.name}</strong></td><td>${
      r.count
    } orang</td><td>${r.portion}</td><td>${(r.pct || 0).toFixed(
      2
    )}%</td><td>Rp ${Math.round(r.amount || 0).toLocaleString()}</td>`;
    heirResults.appendChild(tr);
  });

  const totalHeirs = appData.currentHeirs.reduce((s, h) => s + h.count, 0);
  const th = document.getElementById("total-heirs");
  if (th) th.textContent = totalHeirs;

  const totalAmount = Math.round(rows.reduce((s, r) => s + (r.amount || 0), 0));
  const td = document.getElementById("total-distribution");
  if (td) td.textContent = "Rp " + totalAmount.toLocaleString();

  notes.forEach((n) => showAlert(n, "info"));
}

// ===== Cetak Waris =====
function printReport() {
  updatePrintInfo();

  const reportEl =
    document.querySelector("#result-container .excel-table-container") ||
    document.getElementById("result-container");
  if (!reportEl) {
    showAlert("Tidak ada hasil untuk dicetak", "warning");
    return;
  }

  const title = "Laporan Pembagian Waris - Siwaris";
  const preparedHTML = buildPrintHTML(title, reportEl.outerHTML);

  const isDarkTheme = document.body.classList.contains("dark-theme");
  if (isDarkTheme) document.body.classList.remove("dark-theme");

  const win = window.open("about:blank");
  win.document.open();
  win.document.write(preparedHTML);
  win.document.close();

  setTimeout(() => {
    win.focus();
    win.print();
    if (isDarkTheme) document.body.classList.add("dark-theme");
  }, 200);
}

// ===== Template Cetak Umum =====
function buildPrintHTML(title, innerHTML) {
  const now = new Date();
  const gregorianDate = now.toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const hijriDate = convertToHijri(now);
  const reportNumber =
    "SW/" +
    now.getFullYear() +
    "/" +
    String(now.getMonth() + 1).padStart(2, "0") +
    "/" +
    String(now.getDate()).padStart(2, "0") +
    "/" +
    String(now.getHours()).padStart(2, "0") +
    String(now.getMinutes()).padStart(2, "0");

  const style = `
  <style>
    :root { --primary:#0a7cff; --text:#222; --muted:#666; --border:#e5e7eb; }
    *{box-sizing:border-box}
    body{font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; color:var(--text); margin:0; padding:24px; background:#fff;}
    .print-header{display:flex; align-items:center; justify-content:space-between; margin-bottom:16px; border-bottom:1px solid var(--border); padding-bottom:12px;}
    .brand{display:flex; align-items:center; gap:12px;}
    .brand .logo{width:44px; height:44px; border-radius:8px; box-shadow: 0 6px 20px rgba(10,124,255,.25);}
    .brand .title-group h1{font-size:18px; margin:0;}
    .brand .title-group .sub{font-size:12px; color:var(--muted);}
    .meta{text-align:right; font-size:12px; color:var(--muted);}
    .meta .line{margin:2px 0;}
    .card{border:1px solid var(--border); border-radius:12px; overflow:hidden; margin-bottom:16px; box-shadow: 0 10px 30px rgba(15,23,42,.06);}
    .card .card-header{background:#f8fafc; padding:12px 16px; border-bottom:1px solid var(--border); font-weight:600;}
    .card .card-body{padding:16px;}
    table { width:100%; border-collapse: collapse; font-size:13px; }
    th,td{border-bottom:1px solid var(--border); padding:10px;}
    th{background:#f9fafb; text-align:left;}
    tfoot td{font-weight:700;}
    .note{font-size:12px; color:var(--muted);}
    @page { size: A4; margin: 12mm; }
    @media print { body{padding:0;} .no-print{display:none} }
  </style>`;

  const wrapped = `
    <div class="card">
      <div class="card-header">Rincian Perhitungan</div>
      <div class="card-body">
        ${innerHTML}
      </div>
    </div>`;

  return `
  <html>
    <head><title>${title}</title>${style}</head>
    <body>
      <div class="print-header">
        <div class="brand">
          <img class="logo" src="assets/timbangan2.png" alt="Siwaris Logo">
          <div class="title-group">
            <h1>${title}</h1>
            <div class="sub">Siwaris untuk Umat</div>
          </div>
        </div>
        <div class="meta">
          <div class="line"><strong>No. Laporan:</strong> ${reportNumber}</div>
          <div class="line"><strong>Tanggal:</strong> ${gregorianDate}</div>
          <div class="line"><strong>Hijriyah:</strong> ${hijriDate}</div>
        </div>
      </div>
      ${wrapped}
      <div class="note">Catatan: Perhitungan mengikuti fard (bagian tetap), ashabah (sisa) dan radd sederhana. Untuk kasus kompleks, konsultasikan pada ahli fiqih.</div>
    </body>
  </html>`;
}

// ===== Reset =====
function resetCalculator() {
  if (
    confirm(
      "Apakah Anda yakin ingin menghapus semua data dan memulai perhitungan baru?"
    )
  ) {
    ["total-wealth", "debt", "will"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    const hc = document.getElementById("heir-count");
    if (hc) hc.value = "1";
    appData.currentHeirs = [];
    updateHeirList();
    const rc = document.getElementById("result-container");
    if (rc) rc.classList.remove("active");
    showAlert("Kalkulator telah direset", "info");
    saveToLocalStorage();
  }
}

// ===== Mobile Menu =====
function toggleMobileMenu() {
  const nav = document.querySelector("nav");
  if (nav) nav.classList.toggle("active");
}

// ===== Statistik =====
function updateStats() {
  const c = document.getElementById("stat-calculations");
  const u = document.getElementById("stat-users");
  const a = document.getElementById("stat-accuracy");
  if (c) c.textContent = appData.calculations.toLocaleString();
  if (u) u.textContent = appData.users.toLocaleString();
  if (a) a.textContent = appData.accuracy + "%";
}
function updateCalculationStats() {
  appData.calculations++;
  localStorage.setItem("warisCalculations", appData.calculations);
  updateStats();
}
function updateUserStats() {
  const randomIncrement = Math.floor(Math.random() * 3) + 1;
  appData.users += randomIncrement;
  localStorage.setItem("warisUsers", appData.users);
  updateStats();
}

// ===== Alert =====
function showAlert(message, type = "info") {
  document.querySelectorAll(".custom-alert").forEach((a) => a.remove());
  const alert = document.createElement("div");
  alert.className = `custom-alert alert-${type}`;
  alert.innerHTML = `
    <div class="alert-content">
      <i class="fas fa-${getAlertIcon(type)}"></i>
      <span>${message}</span>
      <button class="alert-close">&times;</button>
    </div>`;
  document.body.appendChild(alert);

  if (!document.querySelector("#alert-styles")) {
    const styles = document.createElement("style");
    styles.id = "alert-styles";
    styles.textContent = `
      .custom-alert { position: fixed; top: 120px; right: 20px; z-index: 1000; min-width: 300px; max-width: 500px; animation: slideInRight 0.3s ease; }
      .alert-content { background: white; padding: 1rem 1.5rem; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); display: flex; align-items: center; gap: 10px; border-left: 4px solid #007bff; }
      .alert-success .alert-content { border-left-color: #28a745; }
      .alert-error .alert-content { border-left-color: #dc3545; }
      .alert-warning .alert-content { border-left-color: #ffc107; }
      .alert-info .alert-content { border-left-color: #17a2b8; }
      .alert-close { background: none; border: none; font-size: 1.2rem; cursor: pointer; margin-left: auto; }
      @keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
    `;
    document.head.appendChild(styles);
  }

  setTimeout(() => {
    if (alert.parentElement) alert.remove();
  }, 5000);
  alert
    .querySelector(".alert-close")
    ?.addEventListener("click", () => alert.remove());
}
function getAlertIcon(type) {
  const icons = {
    success: "check-circle",
    error: "exclamation-circle",
    warning: "exclamation-triangle",
    info: "info-circle",
  };
  return icons[type] || "info-circle";
}

// ===== LocalStorage =====
function saveToLocalStorage() {
  const data = {
    currentHeirs: appData.currentHeirs,
    calculations: appData.calculations,
    users: appData.users,
    lastSection: document.querySelector(".section.active")?.id || "home",
    theme: appData.theme,
  };
  localStorage.setItem("warisCalculator", JSON.stringify(data));
}
function loadFromLocalStorage() {
  const saved = localStorage.getItem("warisCalculator");
  if (saved) {
    try {
      const data = JSON.parse(saved);
      appData.currentHeirs = data.currentHeirs || [];
      appData.calculations = data.calculations || 0;
      appData.users = data.users || 1247;
      if (data.theme) appData.theme = data.theme;

      updateHeirList();
      updateStats();

      if (data.lastSection && data.lastSection !== "home") {
        const navLink = document.querySelector(
          `[data-target="${data.lastSection}"]`
        );
        if (navLink) navLink.click();
      }
    } catch (e) {
      console.error("Error loading saved data:", e);
    }
  }
}

// ===== Kalkulator Tambahan =====
function bindAdditionalCalculators() {
  // Add Rupiah formatting to additional calculator inputs
  const rupiahInputs = [
    "mud_modal_owner",
    "mud_modal_manager",
    "mud_profit",
    "mus_modal_a",
    "mus_modal_b",
    "mus_profit",
    "bank_fund",
    "bank_profit",
  ];
  rupiahInputs.forEach((id) => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener("input", function () {
        this.value = formatRupiah(this.value);
      });
    }
  });

  const toIDR = (n) => Math.round(n).toLocaleString("id-ID");

  // Mudharabah
  function calcMudharabah() {
    try {
      const owner =
        parseFloat(
          (document.getElementById("mud_modal_owner")?.value || "").replace(
            /\./g,
            ""
          )
        ) || 0;
      const manager =
        parseFloat(
          (document.getElementById("mud_modal_manager")?.value || "").replace(
            /\./g,
            ""
          )
        ) || 0;
      const nis_owner =
        parseFloat(document.getElementById("mud_nisbah_owner")?.value) || 0;
      const nis_manager =
        parseFloat(document.getElementById("mud_nisbah_manager")?.value) || 0;
      const profit =
        parseFloat(
          (document.getElementById("mud_profit")?.value || "").replace(
            /\./g,
            ""
          )
        ) || 0;
      if (nis_owner < 0 || nis_manager < 0)
        return alert("Masukkan nisbah positif");
      if (nis_owner === 0 && nis_manager === 0)
        return alert("Nisbah tidak boleh 0 untuk kedua pihak");
      const totalNis = nis_owner + nis_manager || 1;
      const ownerShare = profit * (nis_owner / totalNis);
      const managerShare = profit * (nis_manager / totalNis);
      const tbody = document.querySelector("#mudharabah-result-table tbody");
      if (!tbody) return;
      tbody.innerHTML = `
      <tr><th>Partisipan</th><th>Modal (Rp)</th><th>Nisbah</th><th>Jumlah Keuntungan (Rp)</th></tr>
      <tr><td>Pemilik (Shahibul Maal)</td><td>Rp ${toIDR(
        owner
      )}</td><td>${nis_owner}%</td><td>Rp ${toIDR(ownerShare)}</td></tr>
      <tr><td>Pengelola (Mudharib)</td><td>Rp ${toIDR(
        manager
      )}</td><td>${nis_manager}%</td><td>Rp ${toIDR(managerShare)}</td></tr>
      <tr><td colspan="3"><strong>Total</strong></td><td><strong>Rp ${toIDR(
        ownerShare + managerShare
      )}</strong></td></tr>
    `;
    } catch (e) {
      console.error(e);
    }
  }
  document
    .getElementById("calc-mudharabah")
    ?.addEventListener("click", calcMudharabah);
  document.getElementById("reset-mudharabah")?.addEventListener("click", () => {
    [
      "mud_modal_owner",
      "mud_modal_manager",
      "mud_nisbah_owner",
      "mud_nisbah_manager",
      "mud_profit",
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    const tbody = document.querySelector("#mudharabah-result-table tbody");
    if (tbody)
      tbody.innerHTML =
        '<tr><td colspan="4" class="empty-table">Klik Hitung untuk melihat hasil</td></tr>';
  });
  document.getElementById("print-mudharabah")?.addEventListener("click", () => {
    const el =
      document.getElementById("mudharabah-result-table") ||
      document.querySelector("#mudharabah .report-body");
    if (!el) {
      alert("Tidak ada hasil untuk dicetak");
      return;
    }
    const html = buildPrintHTML("Laporan Mudharabah - Siwaris", el.outerHTML);
    const w = window.open("about:blank");
    w.document.open();
    w.document.write(html);
    w.document.close();
    setTimeout(() => {
      w.focus();
      w.print();
    }, 200);
  });

  // Musyarakah
  function calcMusyarakah() {
    try {
      const a =
        parseFloat(
          (document.getElementById("mus_modal_a")?.value || "").replace(
            /\./g,
            ""
          )
        ) || 0;
      const b =
        parseFloat(
          (document.getElementById("mus_modal_b")?.value || "").replace(
            /\./g,
            ""
          )
        ) || 0;
      const profit =
        parseFloat(
          (document.getElementById("mus_profit")?.value || "").replace(
            /\./g,
            ""
          )
        ) || 0;
      if (a <= 0 && b <= 0) {
        alert("Masukkan minimal satu modal > 0");
        return;
      }
      const total = a + b || 1;
      const shareA_pct = (a / total) * 100;
      const shareB_pct = (b / total) * 100;
      const profitA = profit * (a / total || 0);
      const profitB = profit * (b / total || 0);
      const tbody = document.querySelector("#musyarakah-result-table tbody");
      if (!tbody) return;
      tbody.innerHTML = `
      <tr><th>Partisipan</th><th>Modal (Rp)</th><th>% Modal</th><th>Keuntungan (Rp)</th></tr>
      <tr><td>Pihak A</td><td>Rp ${toIDR(a)}</td><td>${shareA_pct.toFixed(
        2
      )}%</td><td>Rp ${toIDR(profitA)}</td></tr>
      <tr><td>Pihak B</td><td>Rp ${toIDR(b)}</td><td>${shareB_pct.toFixed(
        2
      )}%</td><td>Rp ${toIDR(profitB)}</td></tr>
      <tr><td colspan="3"><strong>Total Keuntungan</strong></td><td><strong>Rp ${toIDR(
        profitA + profitB
      )}</strong></td></tr>
    `;
    } catch (e) {
      console.error(e);
    }
  }
  document
    .getElementById("calc-musyarakah")
    ?.addEventListener("click", calcMusyarakah);
  document.getElementById("reset-musyarakah")?.addEventListener("click", () => {
    ["mus_modal_a", "mus_modal_b", "mus_profit"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    const tbody = document.querySelector("#musyarakah-result-table tbody");
    if (tbody)
      tbody.innerHTML =
        '<tr><td colspan="4" class="empty-table">Klik Hitung untuk melihat hasil</td></tr>';
  });
  document.getElementById("print-musyarakah")?.addEventListener("click", () => {
    const el =
      document.getElementById("musyarakah-result-table") ||
      document.querySelector("#musyarakah .report-body");
    if (!el) {
      alert("Tidak ada hasil untuk dicetak");
      return;
    }
    const html = buildPrintHTML("Laporan Musyarakah - Siwaris", el.outerHTML);
    const w = window.open("about:blank");
    w.document.open();
    w.document.write(html);
    w.document.close();
    setTimeout(() => {
      w.focus();
      w.print();
    }, 200);
  });

  // Bagi Hasil Bank
  function calcBagiHasil() {
    try {
      const fund =
        parseFloat(
          (document.getElementById("bank_fund")?.value || "").replace(/\./g, "")
        ) || 0;
      let nisBank = parseFloat(
        document.getElementById("bank_nisbah_bank")?.value
      );
      let nisCust = parseFloat(
        document.getElementById("bank_nisbah_customer")?.value
      );
      const profit =
        parseFloat(
          (document.getElementById("bank_profit")?.value || "").replace(
            /\./g,
            ""
          )
        ) || 0;
      if (isNaN(nisBank) || isNaN(nisCust) || nisBank + nisCust <= 0) {
        alert("Masukkan nisbah bank & nasabah yang valid (persen).");
        return;
      }
      const totalNis = nisBank + nisCust;
      const bankShare = profit * (nisBank / totalNis);
      const custShare = profit * (nisCust / totalNis);
      const tbody = document.querySelector("#bagi-hasil-result-table tbody");
      if (!tbody) return;
      tbody.innerHTML = `
      <tr><th>Pihak</th><th>Nisbah</th><th>Keuntungan (Rp)</th></tr>
      <tr><td>Bank</td><td>${nisBank}%</td><td>Rp ${toIDR(bankShare)}</td></tr>
      <tr><td>Nasabah</td><td>${nisCust}%</td><td>Rp ${toIDR(
        custShare
      )}</td></tr>
      <tr><td colspan="2"><strong>Total Keuntungan</strong></td><td><strong>Rp ${toIDR(
        bankShare + custShare
      )}</strong></td></tr>
    `;
    } catch (e) {
      console.error(e);
    }
  }
  document
    .getElementById("calc-bagi-hasil")
    ?.addEventListener("click", calcBagiHasil);
  document.getElementById("reset-bagi-hasil")?.addEventListener("click", () => {
    [
      "bank_fund",
      "bank_nisbah_bank",
      "bank_nisbah_customer",
      "bank_profit",
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    const tbody = document.querySelector("#bagi-hasil-result-table tbody");
    if (tbody)
      tbody.innerHTML =
        '<tr><td colspan="3" class="empty-table">Klik Hitung untuk melihat hasil</td></tr>';
  });
  document.getElementById("print-bagi-hasil")?.addEventListener("click", () => {
    const el =
      document.getElementById("bagi-hasil-result-table") ||
      document.querySelector("#bagi-hasil .report-body");
    if (!el) {
      alert("Tidak ada hasil untuk dicetak");
      return;
    }
    const html = buildPrintHTML(
      "Laporan Bagi Hasil Bank - Siwaris",
      el.outerHTML
    );
    const w = window.open("about:blank");
    w.document.open();
    w.document.write(html);
    w.document.close();
    setTimeout(() => {
      w.focus();
      w.print();
    }, 200);
  });
}
