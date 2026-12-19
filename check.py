import os
from playwright.sync_api import sync_playwright

BASE = os.path.dirname(os.path.abspath(__file__))
DRAF = os.path.join(os.path.dirname(BASE), "draf")
os.makedirs(DRAF, exist_ok=True)


def url(name):
    return "file:///" + os.path.join(BASE, name).replace("\\", "/")


with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in [375, 1280]:
        page = browser.new_page(viewport={"width": width, "height": 900})
        errors = []
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        page.on("pageerror", lambda exc: errors.append(str(exc)))

        page.goto(url("index.html"))
        page.wait_for_selector(".cat-item")
        assert page.locator(".cat-item").count() == 7, "harus ada 7 menu katalog"

        # Pilih Nasi Box Hemat (minOrder 20), coba jumlah kurang dari minimal
        page.click('.cat-item >> nth=0')
        page.wait_for_selector("#inJumlah")
        page.fill("#inJumlah", "5")
        assert "minimal" in page.locator("#minOrderNote").inner_text().lower(), "harus ada peringatan order minimal"
        assert page.locator("#btnStep2Next").is_disabled(), "tombol next harus mati kalau jumlah di bawah minimal"

        page.fill("#inJumlah", "25")
        tomorrow = page.eval_on_selector("#inTanggal", "el => el.min")
        page.fill("#inTanggal", tomorrow)
        assert not page.locator("#btnStep2Next").is_disabled(), "tombol next harus aktif setelah jumlah & tanggal valid"
        total_text = page.locator("#totalPreview").inner_text()
        assert "25 porsi" in total_text and "Rp550.000" in total_text, "total harus terhitung otomatis (25 x Rp22.000)"
        page.screenshot(path=os.path.join(DRAF, f"catering-{width}-detail.png"), full_page=True)
        page.click("#btnStep2Next")

        page.wait_for_selector("#summaryBox .summary-row.total")
        page.fill("#inNama", "Pelanggan Uji Playwright")
        page.fill("#inTel", "0819-0000-1111")
        page.fill("#inAlamat", "Jl. Uji Coba No. 1, Bandung")
        page.screenshot(path=os.path.join(DRAF, f"catering-{width}-ringkasan.png"), full_page=True)
        assert not page.locator("#btnKirimWA").is_disabled(), "tombol kirim WA harus aktif setelah data lengkap"
        page.click("#btnKirimWA")

        page.wait_for_selector("#step4.active")
        preview = page.locator("#waPreview").inner_text()
        assert "Halo Dapur Kita" in preview and "Nama: Pelanggan Uji Playwright" in preview
        page.screenshot(path=os.path.join(DRAF, f"catering-{width}-konfirmasi.png"), full_page=True)

        assert errors == [], f"ada error console/page pada lebar {width}: {errors}"

        # Panel admin
        page.goto(url("admin.html"))
        page.wait_for_selector(".btn-mini", state="attached")
        assert page.locator(".btn-mini[data-kode]").count() >= 5 * 2, "setiap 5 pesanan harus tampil di tabel dan daftar kartu"
        page.click('.btn-mini[data-kode="ORD-0003"]:visible')
        page.wait_for_selector(".modal-overlay.on")
        inv = page.locator("#invoiceText").inner_text()
        assert "Sisa bayar saat kirim" in inv, "invoice pesanan berstatus DP harus memuat sisa bayar"
        page.screenshot(path=os.path.join(DRAF, f"catering-{width}-admin.png"), full_page=True)

        scroll_w = page.evaluate("document.documentElement.scrollWidth")
        client_w = page.evaluate("document.documentElement.clientWidth")
        assert scroll_w <= client_w, f"ada scroll horizontal body di lebar {width}: {scroll_w} > {client_w}"

        assert errors == [], f"ada error console/page pada lebar {width} (admin): {errors}"
        page.close()
    browser.close()

print("OK: semua pengecekan catering-online lulus, screenshot ada di folder draf/")
