RUANG DISKUSI - QR ORDER + DASHBOARD KASIR
===============================================

STRUKTUR
customer.html  = menu pelanggan
admin.html      = login + dashboard kasir
customer.css
admin.css
customer.js
admin.js
supabase.sql   = tabel + RLS + data contoh
config.js      = isi URL Supabase dan anon key

SETUP
1. Buat project di Supabase.
2. Buka SQL Editor, jalankan seluruh isi supabase.sql.
3. Buat user admin melalui Supabase Authentication > Users > Add user.
4. Isi config.js dengan Project URL dan anon/public key Supabase.
5. Upload semua file ke hosting.
6. QR meja:
   https://domainkamu.com/customer.html?meja=01
   https://domainkamu.com/customer.html?meja=02
   dst.
7. Dashboard kasir:
   https://domainkamu.com/admin.html

CATATAN KEAMANAN
- Gunakan anon/public key Supabase di browser, bukan service_role key.
- RLS sudah disiapkan.
- Admin dashboard memakai Supabase Auth.
- Untuk produksi, ubah password admin dan aktifkan kebijakan keamanan tambahan.

PERBAIKAN MENU
Versi terbaru customer.js memiliki fallback menu demo. Jika Supabase belum terhubung, menu contoh tetap tampil. Untuk mengirim pesanan ke database, tetap isi config.js dengan URL dan anon/public key Supabase.
