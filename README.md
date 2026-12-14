# FinTrack PWA

Aplikasi pengurusan kewangan peribadi ringkas dalam Bahasa Melayu.

## Fungsi
- Rekod pendapatan dan perbelanjaan
- Kategori transaksi
- Tapis mengikut bulan, jenis dan carian
- Ringkasan baki, pendapatan dan perbelanjaan
- Pecahan perbelanjaan mengikut kategori
- Eksport CSV
- Simpanan setempat menggunakan LocalStorage
- PWA dan cache luar talian melalui Service Worker

## Terbitkan menggunakan GitHub Pages
1. Muat naik semua fail dan folder projek ini ke root repository GitHub.
2. Buka **Settings → Pages**.
3. Di bahagian **Build and deployment**, pilih **Deploy from a branch**.
4. Pilih branch `main` dan folder `/ (root)`, kemudian klik **Save**.
5. Tunggu proses penerbitan selesai. Buka URL GitHub Pages yang diberikan.
6. Pastikan laman dibuka melalui HTTPS untuk fungsi PWA.

## Nota penting
- Data disimpan dalam LocalStorage pada pelayar/peranti yang digunakan.
- Data tidak disegerakkan antara telefon dan komputer.
- Membersihkan data laman/pelayar boleh memadam rekod. Eksport CSV secara berkala sebagai salinan sandaran.
- Jangan masukkan kata laluan, nombor kad atau maklumat perbankan sulit.
- Untuk penyegerakan akaun dan pangkalan data awan, aplikasi perlu dinaik taraf dengan backend dan sistem pengesahan.
