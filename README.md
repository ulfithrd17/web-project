# ulfithrd — Dashboard Pasien

Website satu halaman responsif untuk ringkasan kunjungan dan pengelolaan formulir pasien. Dibuat dengan HTML, CSS, dan JavaScript murni; elemen halaman, daftar pasien, pencarian, serta aksi tambah/ubah/hapus dirender dan diperbarui melalui DOM.

## Menjalankan secara lokal

Buka `index.html` di browser, atau jalankan server statis dari folder ini:

```sh
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Catatan data

Ini hanya prototipe frontend. Data pasien berada di memori halaman, tidak dikirim ke server, dan hilang saat halaman dimuat ulang. Jangan memasukkan informasi pasien nyata. Aplikasi ini belum memiliki autentikasi, penyimpanan aman, atau backend.

## GitHub Pages

Untuk memublikasikan, buka **Settings → Pages**, pilih **Deploy from a branch**, lalu pilih branch `main` dan folder `/ (root)`.
