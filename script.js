(function () {
  const BULAN = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  const state = { menu: null, jumlah: 0, tanggal: null };

  function rupiah(n) {
    return "Rp" + n.toLocaleString("id-ID");
  }

  function fmtTanggal(iso) {
    const d = new Date(iso + "T00:00:00");
    return d.getDate() + " " + BULAN[d.getMonth()] + " " + d.getFullYear();
  }

  function goStep(n) {
    document.querySelectorAll(".step").forEach((s) => s.classList.remove("active"));
    document.getElementById("step" + n).classList.add("active");
    document.querySelectorAll(".progress .bar").forEach((b) => {
      b.classList.toggle("on", Number(b.dataset.step) <= n);
    });
  }

  function minTanggalKirim() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 1);
    return isoLocal(d);
  }

  // ---------- STEP 1: Katalog ----------
  function renderCatalog() {
    const box = document.getElementById("catalogList");
    box.innerHTML = "";
    MENU.forEach((m) => {
      const el = document.createElement("div");
      el.className = "cat-item";
      el.innerHTML =
        '<div class="cat-photo">' + m.icon + '</div>' +
        '<div class="cat-info">' +
          '<div class="cat-name">' + m.nama + '</div>' +
          '<div class="cat-kat">' + m.kategori + ' &middot; min. ' + m.minOrder + ' ' + m.satuan + '</div>' +
          '<div class="cat-varian">' + m.deskripsi + '</div>' +
        '</div>' +
        '<div class="cat-harga">' + rupiah(m.harga) + '<br>/' + m.satuan + '</div>';
      el.addEventListener("click", () => openDetail(m));
      box.appendChild(el);
    });
  }

  function openDetail(menu) {
    state.menu = menu;
    state.jumlah = menu.minOrder;
    state.tanggal = null;

    document.getElementById("itemDetailBox").innerHTML =
      '<div class="item-detail-head">' +
        '<div class="cat-photo">' + menu.icon + '</div>' +
        '<div>' +
          '<h2>' + menu.nama + '</h2>' +
          '<div class="cat-kat">' + menu.kategori + ' &middot; ' + rupiah(menu.harga) + '/' + menu.satuan + '</div>' +
        '</div>' +
      '</div>' +
      '<p class="sub">' + menu.deskripsi + '</p>';

    const inJumlah = document.getElementById("inJumlah");
    inJumlah.min = menu.minOrder;
    inJumlah.value = menu.minOrder;
    document.getElementById("lblJumlah").textContent = "Jumlah (" + menu.satuan + ")";
    document.getElementById("inTanggal").min = minTanggalKirim();
    document.getElementById("inTanggal").value = "";

    updateStep2();
    goStep(2);
  }

  function updateStep2() {
    const menu = state.menu;
    const jumlah = Number(document.getElementById("inJumlah").value) || 0;
    const tanggal = document.getElementById("inTanggal").value;
    state.jumlah = jumlah;
    state.tanggal = tanggal || null;

    const note = document.getElementById("minOrderNote");
    const cukup = jumlah >= menu.minOrder;
    note.textContent = cukup
      ? ""
      : "Order minimal " + menu.minOrder + " " + menu.satuan + ".";
    note.classList.toggle("warn", !cukup);

    const totalBox = document.getElementById("totalPreview");
    if (cukup && jumlah > 0) {
      totalBox.textContent = jumlah + " " + menu.satuan + " × " + rupiah(menu.harga) + " = " + rupiah(jumlah * menu.harga);
    } else {
      totalBox.textContent = "";
    }

    document.getElementById("btnStep2Next").disabled = !(cukup && jumlah > 0 && tanggal);
  }

  document.getElementById("inJumlah").addEventListener("input", updateStep2);
  document.getElementById("inTanggal").addEventListener("change", updateStep2);

  // ---------- STEP 3: Ringkasan ----------
  function renderSummary() {
    const menu = state.menu;
    const total = state.jumlah * menu.harga;

    document.getElementById("summaryBox").innerHTML =
      row("Menu", menu.nama) +
      row("Jumlah", state.jumlah + " " + menu.satuan) +
      row("Tanggal Kirim", fmtTanggal(state.tanggal)) +
      row("Harga Satuan", rupiah(menu.harga) + "/" + menu.satuan) +
      row("Total Pesanan", rupiah(total), true);
  }

  function row(label, value, total) {
    return '<div class="summary-row' + (total ? " total" : "") + '"><span>' + label + '</span><span>' + value + '</span></div>';
  }

  function buildWaMessage() {
    const menu = state.menu;
