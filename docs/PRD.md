# PRD — LirikSlide Studio v2.0

Status: usulan pengembangan | Bahasa UI: Indonesia dan Inggris (awal Indonesia)

## Visi
Aplikasi web gratis untuk mengubah lirik menjadi presentasi yang mudah dibaca, dapat diedit di PowerPoint, dan dapat ditayangkan langsung. Benchmark: Lyslide (https://lyslide.com/app/). Benchmark hanya inspirasi fungsi, bukan sumber kode atau aset.

## Pengguna dan kebutuhan
- Operator acara live: lagu mendadak, tanpa login atau wizard.
- Tim ibadah: pengaturan bait/reff, pengulangan, setlist.
- EO/sekolah/pernikahan: template, branding dan file PPTX portabel.

## Dua mode, satu engine
Quick Create: paste → auto split → pilih style → preview → export/present. Default halaman aplikasi; judul opsional.
Studio: proyek, daftar lagu, arrangement per lagu, style proyek dan override per lagu, preview dan presentasi setlist.

## Ruang lingkup dan kriteria penerimaan
| ID | Fitur | Fase | Kriteria penerimaan |
|---|---|---|---|
| F01 | Input lirik | 1 | Paste teks polos, urutan dan kata tidak berubah |
| F02 | Auto split | 1 | Baris kosong memisah bait; batas 2–6 baris; tidak ada slide kosong tak disengaja |
| F03 | Section dan arrangement | 1 | Verse/Chorus/Bridge dikenali; pengulangan menggunakan referensi bagian |
| F04 | PPTX editable | 1 | File valid, teks native, rasio 16:9 dan urutan benar |
| F05 | Preview & template | 2 | Preview mengikuti perubahan; 6 preset; thumbnail dapat dipilih |
| F06 | Edit slide | 2 | Edit, tambah (termasuk slide kosong), hapus, urutkan, undo; regenerasi meminta konfirmasi bila ada edit manual |
| F07 | Style | 2 | Font, warna, alignment, margin, background sendiri, auto-fit |
| F08 | Fullscreen | 2 | Next/prev, Escape, blackout; tanpa UI operator di layar tayang |
| F09 | Studio/setlist | 3 | Banyak lagu, reorder, ekspor satu lagu atau seluruh proyek ke satu PPTX; jeda antar lagu opsional |
| F10 | Local library | 3 | Simpan/buka/duplikasi/hapus lagu dan proyek; autosave; backup JSON |
| F11 | Offline | 3 | Setelah cache siap, reload dan ekspor PPTX tanpa jaringan |
| F12 | Dual screen | 4 | Jendela output terpisah dan sinkron; fallback jika popup diblokir |
| F13 | PDF/PNG, bilingual, cloud | 5 | Ditentukan setelah validasi MVP |

MVP rilis mencakup fase 1–3; fase 2 merupakan rilis Quick Create awal. AI, akun, pembayaran, pencarian katalog lirik, upload template PPTX arbitrer bukan bagian MVP.

## Persyaratan nonfungsional
- Target dari paste sampai siap ekspor <10 detik untuk 20 slide pada laptop biasa, tidak termasuk pencarian lirik; ukur sebelum klaim.
- Desktop-first, keyboard accessible, tablet responsif, mobile untuk Quick Create.
- Default 16:9, opsi 4:3 setelah pengujian; font default Arial, teks putih pada hitam.
- Tidak mengirim lirik ke server; tanpa tracking isi lirik.
- Lirik dimasukkan pengguna; jelaskan tanggung jawab izin penayangan dan distribusi; aset template harus original atau berlisensi.
- Data lokal dapat hilang; backup/restore dengan validasi dan versi skema.

## Metrik keberhasilan
Uji 10 operator: waktu median paste-to-ready, persentase berhasil tanpa bantuan, jumlah kasus overflow, tingkat keberhasilan buka PPTX pada PowerPoint Windows. Target awal 90% menyelesaikan alur utama tanpa bantuan; belum divalidasi.

## Keputusan terbuka
Nama/domain/merek, lisensi distribusi, kebutuhan 4:3, prioritas bilingual, model pendanaan. Tidak ada komitmen monetisasi. Tanggal/teknologi internal Lyslide belum diverifikasi.
