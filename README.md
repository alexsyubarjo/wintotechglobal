# Website PT Wintotech Global Indonesia

Website company profile statis (HTML, CSS, JavaScript tanpa dependensi) untuk bengkel machining PT Wintotech Global Indonesia, Cikarang Utara.

## Menjalankan di lokal

```bash
python3 -m http.server 8765
```

Buka http://localhost:8765.

## Struktur

- `index.html`, `portofolio.html`, `legalitas.html`, `404.html`: halaman
- `css/style.css`, `js/main.js`, `js/theme-init.js`: tampilan dan interaksi
- `img/`: foto dan logo (WebP)
- `robots.txt`, `sitemap.xml`, `.well-known/security.txt`: SEO dan kontak keamanan
- `deploy/nginx-wintotech.conf`: config server dengan HTTPS dan header keamanan

## Sebelum online

- Domain resmi: https://www.ptwintotechglobal.com (dihosting di Vercel). Config nginx di `deploy/` hanya dipakai jika pindah ke VPS.
- Isi `FORM_ENDPOINT` di `js/main.js` saat backend form siap. Server wajib mengecek ulang jenis dan ukuran file upload.
- Tambahkan domain Google ke Content-Security-Policy saat Google Analytics atau Google Ads dipasang.
- CSS dan JS di-cache 1 tahun oleh Vercel (`vercel.json`). Setiap kali `css/style.css` atau file di `js/` diubah, naikkan angka `?v=` di semua file HTML agar pengunjung mendapat versi baru.
