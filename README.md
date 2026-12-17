# Demo: Sistem Pesan Catering Online ("Dapur Kita")

Demo statis (HTML/CSS/JS, tanpa build) untuk prospek usaha catering/nasi box yang mau sistem pesan online.
Nama usaha, menu, harga dan pelanggan semuanya fiktif. Label "DEMO — Data Contoh" ada di bagian atas tiap halaman.

## Cara buka
Buka `index.html` langsung di browser (double-click), tidak perlu server atau build step.

## Halaman
- `index.html` — Alur pesan: pilih menu dari katalog (nasi box atau tumpeng, dengan ikon foto placeholder, deskripsi isi, dan order minimal) -> isi jumlah porsi/paket & tanggal kirim (tombol lanjut baru aktif kalau jumlah sudah memenuhi order minimal dan tanggal sudah diisi; tanggal kirim paling cepat besok) -> ringkasan total otomatis + data pemesan (nama, WhatsApp, alamat kirim) -> tombol "Kirim Pesanan ke WhatsApp" yang menyiapkan pesan otomatis lengkap dan link wa.me ke nomor contoh (6281200000000).
- `admin.html` — Panel admin ringkas: rekap pesanan dikelompokkan per tanggal kirim, tiap kelompok menampilkan jumlah pesanan & total nilai, status bayar DP 50%/Lunas per pesanan, dan tombol "Buat Invoice" yang menampilkan invoice siap kirim ke WhatsApp pemesan. Di layar sempit (HP), daftar transaksi otomatis berubah jadi kartu supaya tidak ada kolom yang terpotong.

## Data
Daftar menu dan pesanan contoh ada di `data.js`. Tanggal kirim dihitung relatif terhadap hari ini (bukan tanggal tetap) supaya demo selalu terlihat "hidup" kapan pun dibuka.

## Verifikasi
`check.py` (Playwright) menguji alur penuh pesan (pilih menu -> cek validasi order minimal -> isi jumlah & tanggal -> total otomatis -> ringkasan -> kirim WA) dan panel admin (rekap per tanggal, buat invoice, status DP/Lunas), pada lebar 375px dan 1280px tanpa scroll horizontal di body, dan mengambil screenshot ke folder `draf/`.
