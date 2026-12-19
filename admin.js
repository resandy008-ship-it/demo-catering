(function () {
  const BULAN = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];

  function rupiah(n) {
    return "Rp" + n.toLocaleString("id-ID");
  }
  function fmtTanggal(iso) {
    const d = new Date(iso + "T00:00:00");
    return d.getDate() + " " + BULAN[d.getMonth()] + " " + d.getFullYear();
  }
  function menuById(id) {
    return MENU.find((m) => m.id === id);
  }
  function statusLabel(status) {
    return status === "lunas" ? { cls: "lunas", text: "Lunas" } : { cls: "dp", text: "DP 50%" };
  }

  function renderRekap() {
    document.getElementById("totalInfo").textContent = PESANAN_AWAL.length + " pesanan tercatat";

    const tanggalList = Array.from(new Set(PESANAN_AWAL.map((o) => o.tanggalKirim))).sort();
    document.getElementById("rekapByDate").innerHTML = tanggalList.map((tgl) => {
      const list = PESANAN_AWAL.filter((o) => o.tanggalKirim === tgl);
      const totalNilai = list.reduce((s, o) => s + o.jumlah * menuById(o.menuId).harga, 0);

      const rows = list.map((o) => {
        const menu = menuById(o.menuId);
        const st = statusLabel(o.status);
        return (
          "<tr>" +
            "<td>" + o.kode + "</td>" +
            "<td>" + menu.nama + "</td>" +
            "<td>" + o.nama + "</td>" +
            "<td>" + o.jumlah + " " + menu.satuan + "</td>" +
            "<td>" + rupiah(o.jumlah * menu.harga) + "</td>" +
            '<td><span class="badge ' + st.cls + '">' + st.text + "</span></td>" +
            '<td><button type="button" class="btn-mini" data-kode="' + o.kode + '">Buat Invoice</button></td>' +
          "</tr>"
        );
      }).join("");

      const cards = list.map((o) => {
        const menu = menuById(o.menuId);
        const st = statusLabel(o.status);
        return (
          '<div class="tx-card">' +
            '<div class="tx-card-top"><span class="tx-badge ' + o.status + '">' + st.text + '</span><span class="tx-card-nilai">' + rupiah(o.jumlah * menu.harga) + '</span></div>' +
            '<div class="tx-card-kode">' + o.kode + ' &middot; ' + menu.nama + '</div>' +
            '<div class="tx-card-row"><span>' + o.nama + '</span><span>' + o.jumlah + ' ' + menu.satuan + '</span></div>' +
            '<button type="button" class="btn-mini" data-kode="' + o.kode + '" style="margin-top:8px;width:100%;">Buat Invoice</button>' +
          '</div>'
        );
      }).join("");

      return (
        '<div class="card">' +
          '<h2>' + fmtTanggal(tgl) + '</h2>' +
          '<p class="sub">' + list.length + ' pesanan &middot; total ' + rupiah(totalNilai) + '</p>' +
          '<div class="tx-table-wrap" style="overflow-x:auto;">' +
            '<table class="admin-table"><thead><tr><th>Kode</th><th>Menu</th><th>Pemesan</th><th>Jumlah</th><th>Nilai</th><th>Status</th><th>Invoice</th></tr></thead>' +
            '<tbody>' + rows + '</tbody></table>' +
          '</div>' +
          '<div class="tx-cards">' + cards + '</div>' +
        '</div>'
      );
    }).join("");

    document.querySelectorAll(".btn-mini").forEach((btn) => {
      btn.addEventListener("click", () => openInvoice(btn.dataset.kode));
    });
  }

  function openInvoice(kode) {
    const o = PESANAN_AWAL.find((x) => x.kode === kode);
    const menu = menuById(o.menuId);
    const total = o.jumlah * menu.harga;
    const st = statusLabel(o.status);
    const dp = Math.round(total / 2);
    const sisa = o.status === "dp" ? total - dp : 0;

    const text =
      "INVOICE " + o.kode + " — Dapur Kita (DEMO)\n" +
      "Pemesan: " + o.nama + " (" + o.telp + ")\n" +
      "Menu: " + menu.nama + "\n" +
      "Jumlah: " + o.jumlah + " " + menu.satuan + "\n" +
      "Tanggal kirim: " + fmtTanggal(o.tanggalKirim) + "\n" +
      "Alamat kirim: " + o.alamat + "\n" +
      "Total pesanan: " + rupiah(total) + "\n" +
      (o.status === "dp" ? "DP dibayar: " + rupiah(dp) + "\nSisa bayar saat kirim: " + rupiah(sisa) + "\n" : "Lunas dibayar: " + rupiah(total) + "\n") +
      "Status: " + st.text + "\n" +
      "(Invoice contoh untuk demo, bukan tagihan sungguhan)";

    document.getElementById("invoiceText").textContent = text;
    document.getElementById("btnKirimInvoiceWA").href =
      "https://wa.me/" + o.telp.replace(/\D/g, "") + "?text=" + encodeURIComponent(text);
    document.getElementById("invoiceOverlay").classList.add("on");
  }

  document.getElementById("btnCloseInvoice").addEventListener("click", () => {
    document.getElementById("invoiceOverlay").classList.remove("on");
  });

  renderRekap();
})();
