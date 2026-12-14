# LirikSlide Studio v2.0

Simple. Fast. Free. — Alternatif aplikasi presentasi lirik dengan implementasi original, terinspirasi alur kerja Lyslide.

## Mulai dari sini
1. Baca `docs/PRD.md` untuk ruang lingkup produk.
2. Baca `docs/TECH_STACK.md` dan `docs/ARCHITECTURE.md` untuk keputusan teknis.
3. Baca `docs/UI_UX.md` untuk design system dan alur layar.
4. Buka `design/prototype.html` langsung di Chrome/Edge (tanpa instalasi).
5. Gunakan `docs/DEVELOPMENT.md` dan `AGENTS.md` ketika mulai coding.

Prototype adalah demonstrasi HTML, CSS, JavaScript lokal, bukan aplikasi produksi. Tidak menghasilkan PPTX; fitur tersebut ditentukan dalam spesifikasi. PRD v1 disimpan hanya sebagai referensi historis; v2 berlaku jika bertentangan.

## Jalankan Quick Create

Gunakan Node.js 22.12+ atau 24 dan npm.

```sh
npm ci
npm run dev
```

Buka alamat yang ditampilkan Vite. Tempel lirik atau pilih **Pakai contoh**. Atur urutan bait lewat **Susunan lagu**, lalu pilih preset dan klik **Ekspor PPTX** atau **Tayangkan**.

- Saat tayangan berlangsung, gunakan panah atau Spasi untuk pindah slide, **B** untuk layar hitam, dan **Esc** untuk keluar. Di layar sentuh, geser horizontal untuk pindah slide, geser ke atas untuk layar hitam, dan geser ke bawah untuk keluar.
- Gambar latar PNG/JPEG (maksimal 10 MB dan 20 megapiksel) dapat dipulihkan dari perangkat ini. Lirik dan perubahan slide di Quick Create hanya bertahan selama sesi halaman; gunakan Studio untuk menyimpan lagu.
- Gunakan font yang sama di browser dan PowerPoint. Periksa hasil ekspor pada perangkat yang akan digunakan untuk penayangan.
- Untuk menyisipkan slide jeda dengan latar lagu, pilih **Tambah slide → Simpan slide kosong** tanpa mengetik teks. Judul juga tidak ditampilkan pada slide ini.

## Studio dan setlist lokal

Pilih **Studio → Proyek baru → Lagu baru**. Untuk memakai ulang lagu, buka **Pustaka**. Pilih sebuah lagu di setlist untuk mengeditnya atau memindahkannya dengan tombol panah. **Lepas lagu dari setlist** tidak menghapusnya dari pustaka. Penghapusan dari pustaka menghapus lagu itu dari seluruh proyek setelah konfirmasi.

Gunakan **Cakupan tayangan dan ekspor** untuk memilih satu lagu atau seluruh setlist. Tampilan bisa diatur untuk seluruh proyek atau hanya untuk satu kemunculan lagu. Duplikasi proyek menyalin urutan dan tampilan, dengan tetap merujuk ke lagu yang sama di pustaka.

Pada **Seluruh setlist**, pilih **Jeda antar lagu**: tanpa jeda, hitam, atau putih. Jeda menambahkan satu slide warna polos hanya di antara lagu yang memiliki slide, dan ikut masuk ke satu file PPTX bersama seluruh setlist.

Studio menyimpan perubahan otomatis di IndexedDB tanpa akun. Data terikat ke alamat situs dan profil browser; data dapat hilang jika penyimpanan situs dihapus. Impor dan ekspor backup JSON ditunda.

Untuk menguji offline, jalankan `npm run build` lalu `npm run preview`. Buka aplikasi sekali saat terhubung, tunggu **Siap offline**, lalu muat ulang tanpa koneksi. Service worker produksi tidak memuat ulang halaman secara otomatis.

## Verifikasi

```sh
npm test
npm run test:e2e
npm run lint
npm run build
```

Tes browser memakai Microsoft Edge yang terpasang dan build produksi. Build statis ada di `dist/`.
