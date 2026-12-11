# LirikSlide — Product Requirements Document

> Paste. Generate. Present.

- Versi: 1.0
- Status: Draft perencanaan
- Jenis produk: Web application / micro SaaS
- Bahasa awal: Bahasa Indonesia
- Target platform: Desktop browser, responsif untuk perangkat lain

## 1. Latar belakang

Operator multimedia sering menerima permintaan lagu mendadak ketika acara berlangsung. Pembuatan PowerPoint secara manual membutuhkan waktu untuk menyalin lirik, membagi bait, mengatur font, memilih background, dan menyiapkan presentasi.

LirikSlide mengubah lirik yang ditempel pengguna menjadi presentasi multi-slide yang dapat langsung ditayangkan atau diunduh sebagai file PPTX.

## 2. Tujuan produk

- Mengurangi waktu persiapan slide lagu menjadi target kurang dari 10 detik untuk input normal (di luar waktu mencari lirik dan membuka aplikasi eksternal).
- Membuat presentasi yang terbaca jelas di proyektor.
- Memungkinkan penggunaan tanpa login, tanpa AI, dan tanpa backend pada MVP.
- Menyediakan PPTX yang dapat diedit di PowerPoint.
- Menjaga pemrosesan lirik di perangkat pengguna.

## 3. Target pengguna

- Operator multimedia gereja dan tempat ibadah.
- Operator proyektor acara pernikahan, sekolah, gathering, seminar, dan komunitas.
- Tim live music dan event organizer.
- Pengguna umum yang ingin membuat slide lirik dengan cepat.

## 4. User journey

1. Pengguna membuka website.
2. Memasukkan judul lagu (opsional) dan menempelkan lirik.
3. Sistem membagi lirik otomatis menjadi beberapa slide.
4. Pengguna memilih template atau menggunakan default terakhir.
5. Pengguna meninjau dan mengedit hasil bila diperlukan.
6. Pengguna memilih Download PPTX atau Present Now.

Emergency Mode adalah alur singkat: paste → preview otomatis → download/present. Tidak ada wizard, login, atau konfirmasi yang tidak diperlukan.

## 5. Ruang lingkup MVP

| ID | Fitur | Prioritas |
|---|---|---|
| F01 | Input judul dan lirik | P0 |
| F02 | Auto split berdasarkan bait dan jumlah baris | P0 |
| F03 | Enam template dasar | P0 |
| F04 | Live preview dan thumbnail slide | P0 |
| F05 | Edit teks, tambah, hapus, dan urutkan slide | P0 |
| F06 | Pengaturan font, warna, ukuran, alignment | P0 |
| F07 | Auto-fit teks dan peringatan overflow | P0 |
| F08 | Export PPTX editable | P0 |
| F09 | Presentasi fullscreen langsung | P0 |
| F10 | Simpan preferensi lokal | P0 |
| F11 | Upload background sendiri | P1 |
| F12 | PWA dan penggunaan offline setelah pemuatan awal | P1 |
| F13 | Export/import proyek JSON | P1 |
| F14 | Dual-screen operator dan proyektor | P2 |
| F15 | Setlist dan bulk generate banyak lagu | P2 |
| F16 | Remote control melalui HP | P2 |
| F17 | Template PPTX milik pengguna | P2 |

P0 = wajib MVP; P1 = setelah MVP stabil; P2 = pengembangan lanjutan. Satu lagu menghasilkan satu deck PPTX berisi beberapa slide, bukan satu file per bait.

## 6. Functional requirements

### 6.1 Editor lirik

- Judul lagu opsional; lirik wajib sebelum export/present.
- Mendukung multiline paste, Unicode, tanda baca, dan bahasa Indonesia.
- Jumlah baris per slide dapat dipilih 2, 3, 4, atau 6; default 4.
- Baris kosong menandai batas bait.
- Opsi slide judul, slide kosong pembuka/penutup, dan nomor slide; default nonaktif.
- Tampilkan jumlah karakter dan slide.
- Perubahan input memperbarui preview secara otomatis selama belum ada edit manual. Setelah edit manual, perubahan input menandai hasil perlu diregenerasi; pengguna harus menyetujui regenerasi agar edit manual tidak hilang.

### 6.2 Algoritma pembagian lirik

1. Normalisasi CRLF/CR menjadi LF.
2. Trim whitespace awal/akhir tiap baris; jangan mengubah isi kata.
3. Pisahkan bait menggunakan satu atau beberapa baris kosong.
4. Untuk setiap bait, kelompokkan baris sesuai maxLinesPerSlide, dengan tetap mempertahankan urutan.
5. Jangan menggabungkan sisa baris dari bait berbeda secara default.
6. Pertahankan pengulangan reff dan bait sesuai input. Jangan mengarang atau melengkapi lirik.
7. Label seperti `[Verse 1]`, `[Chorus]`, `[Reff]`, dan `[Bridge]` dapat dikenali sebagai metadata jika opsi sembunyikan label aktif; default nonaktif agar teks tidak terhapus tanpa izin. Jangan otomatis menafsirkan baris biasa sebagai label.
8. Tampilkan peringatan jika label tersembunyi menghasilkan bait tanpa teks; jangan menghasilkan slide kosong tidak disengaja.
9. Jika input kosong atau whitespace saja, hasil adalah array kosong.

Pseudocode:

```ts
function splitLyrics(input: string, maxLines = 4): string[][] {
  if (!Number.isInteger(maxLines) || maxLines < 1) throw new Error('Invalid maxLines');
  const normalized = input.replace(/\r\n?/g, '\n').trim();
  if (!normalized) return [];
  return normalized.split(/\n[\t ]*\n(?:[\t ]*\n)*/).flatMap(stanza => {
    const lines = stanza.split('\n').map(s => s.trim()).filter(Boolean);
    const result: string[][] = [];
    for (let i = 0; i < lines.length; i += maxLines) {
      result.push(lines.slice(i, i + maxLines));
    }
    return result;
  });
}
```

Contoh input (lirik orisinal untuk pengujian):

```text
Di bawah langit yang cerah
Kita melangkah bersama
Menyambut hari yang indah
Dengan senyum dan bahagia

Mari bernyanyi bersama
Satukan hati dan suara
Kenangan indah tercipta
Untuk kita selamanya
```

Dengan dua baris per slide, output adalah empat slide, masing-masing dua baris, dalam urutan yang sama. Jika batas empat baris dipilih, output dua slide.

### 6.3 Template dan pengaturan visual

| Template | Background | Teks |
|---|---|---|
| Classic Black (default) | #101010 | #FFFFFF |
| Minimal White | #FFFFFF | #222222 |
| Modern Blue | #132E60 | #FFFFFF |
| Elegant Wedding | #F1E4D2 | #614C38 |
| Nature Worship | #234B3B | #F1F6DC |
| Concert Night | #381554 | #FFFFFF |

Template MVP menggunakan warna solid agar konsisten, ringan, dan mudah diekspor. Gambar/gradient premium dapat ditambahkan kemudian dengan aset orisinal atau berlisensi.

- Aspect ratio 16:9 default; opsi 4:3.
- Default font Arial Bold, 44 pt, rata tengah horizontal dan vertikal.
- Safe area minimum 7% pada semua sisi.
- Rentang ukuran font yang disarankan 28–72 pt.
- Auto-fit: ukur teks sesuai lebar area, hitung wrapping dan tinggi, turunkan ukuran secara bertahap sampai muat. Jika minimum tercapai tetapi tidak muat, tampilkan peringatan dan sarankan membagi slide; jangan memotong teks diam-diam.
- Preview memakai hasil layout yang sama dengan export; perbedaan font antar aplikasi harus diuji.
- Pengaturan global berlaku pada seluruh slide; override per slide dapat ditambahkan setelah MVP.

### 6.4 Preview dan editing

- Preview utama menampilkan slide aktif.
- Thumbnail memperlihatkan urutan slide dan status aktif.
- Navigasi sebelumnya/berikutnya, klik thumbnail, serta indikator posisi.
- Edit teks slide, tambah, duplikat, hapus, dan reorder (drag/drop atau tombol naik/turun yang aksesibel).
- Gunakan stable ID setiap slide.
- Undo/redo minimal untuk perubahan daftar slide (disarankan); bila belum tersedia, konfirmasi penghapusan dan regenerasi yang menghilangkan edit manual.
- Preview diperbarui saat template berubah tanpa menghapus edit manual.

### 6.5 Download PPTX

- Gunakan PptxGenJS di browser, tanpa layanan konversi eksternal.
- Output satu file `.pptx` yang berisi seluruh slide sesuai urutan hasil edit.
- Nama file: judul lagu yang disanitasi, fallback `LirikSlide.pptx`.
- Lirik merupakan text box editable, bukan screenshot.
- Background, ukuran kanvas, alignment, dan font mengikuti konfigurasi.
- Gunakan layout wide (13.333 × 7.5 inci) atau standard (10 × 7.5 inci).
- Ubah warna hex ke format yang diterima library, dan gunakan koordinat dalam inci.
- Nonaktifkan export untuk input kosong, atau slide overflow yang belum ditangani.
- Tampilkan status saat generate dan pesan error jika gagal; izinkan retry.
- Uji file nyata pada Microsoft PowerPoint dan LibreOffice Impress.

### 6.6 Present Now

- Tampilkan slide aktif dalam mode presentasi tanpa elemen editor.
- Fullscreen API dipanggil dari klik pengguna; jika ditolak, gunakan tampilan presentasi biasa.
- Keyboard: ArrowRight/Down, Space, PageDown untuk maju; ArrowLeft/Up dan PageUp untuk mundur; Home/End untuk awal/akhir; B untuk toggle layar hitam; Escape untuk keluar.
- Jangan menangkap shortcut ketika pengguna sedang mengetik di input editor.
- Jangan melewati batas slide. Slide terakhir tetap tampil sampai operator keluar.
- MVP menggunakan satu layar; dual-screen bukan bagian wajib.

### 6.7 Preferensi lokal

- Simpan template terakhir, jumlah baris, aspect ratio, dan pengaturan teks via localStorage dengan schema version.
- Lirik tidak disimpan permanen secara default. Jika fitur pemulihan draft ditambahkan, berikan opsi opt-in dan hapus draft.
- Tangani storage tidak tersedia atau data rusak dengan fallback default.

## 7. Desain UI/UX

### Halaman utama `/`

```text
+----------------------------------------------------------------+
| LirikSlide               [Reset] [Present Now] [Download PPTX] |
+---------------------------+------------------------------------+
| Judul lagu (opsional)     | Preview slide aktif                |
|                           | +--------------------------------+ |
| Paste lirik               | |                                | |
| +-----------------------+ | |         Lirik lagu             | |
| |                       | | |         baris kedua            | |
| |                       | | +--------------------------------+ |
| +-----------------------+ | [Prev]     1 / 6      [Next]      |
| Baris/slide [2][3][4][6]   | [01] [02] [03] [04] [05] [06]     |
| Font / Size / Alignment   | [Edit slide] [Tambah] [Hapus]      |
+---------------------------+------------------------------------+
| Template: [Black] [White] [Blue] [Wedding] [Nature] [Concert]  |
+----------------------------------------------------------------+
```

Prinsip desain: desktop-first, tindakan utama terlihat, kontras tinggi, antarmuka ringkas, label berbahasa Indonesia, navigasi keyboard, focus indicator, dan layout satu kolom di perangkat kecil. Tidak perlu halaman dashboard/login pada MVP.

## 8. Technical architecture

### Stack yang disarankan

| Teknologi | Fungsi |
|---|---|
| React + TypeScript + Vite | Frontend SPA |
| Tailwind CSS | Styling |
| PptxGenJS | Export PPTX |
| Canvas/TextMetrics + DOM | Pengukuran dan preview teks |
| React state atau Zustand | State aplikasi |
| localStorage | Preferensi |
| Vitest + React Testing Library | Unit/component testing |
| Playwright | End-to-end testing |
| Vercel / Cloudflare Pages | Static hosting |

Gunakan versi stabil yang kompatibel saat implementasi. Kunci dependency melalui lockfile. Tidak perlu API key, database, AI API, atau server aplikasi pada MVP.

```mermaid
flowchart TD
  A[Input lirik] --> B[Normalize dan split]
  B --> C[Deck state]
  D[Template dan settings] --> C
  E[Manual editing] --> C
  C --> F[Shared layout engine]
  F --> G[Live preview]
  F --> H[PPTX export]
  F --> I[Presentation mode]
  D --> J[localStorage preferences]
```

### Struktur folder

```text
lirikslide/
  src/
    components/
      LyricsEditor.tsx
      TemplatePicker.tsx
      StyleSettings.tsx
      SlidePreview.tsx
      SlideThumbnails.tsx
      SlideEditor.tsx
      ExportButton.tsx
      PresentationMode.tsx
    lib/
      splitLyrics.ts
      layoutEngine.ts
      generatePptx.ts
      storage.ts
      validation.ts
    data/templates.ts
    hooks/useDeck.ts
    types/index.ts
    tests/
    App.tsx
    main.tsx
  e2e/
  public/
  package.json
  README.md
```

### Model data

```ts
type AspectRatio = '16:9' | '4:3';
type Slide = {
  id: string;
  type: 'lyrics' | 'title' | 'blank';
  lines: string[];
};
type Template = {
  id: string;
  name: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  bold: boolean;
};
type DeckSettings = {
  templateId: string;
  aspectRatio: AspectRatio;
  maxLinesPerSlide: number;
  fontFamily: string;
  fontSizePt: number;
  minFontSizePt: number;
  textColor: string;
  backgroundColor: string;
  bold: boolean;
  alignment: 'left' | 'center' | 'right';
  autoFit: boolean;
  hideSectionLabels: boolean;
  includeTitle: boolean;
  includeOpeningBlank: boolean;
  includeClosingBlank: boolean;
  showSlideNumbers: boolean;
};
type Deck = {
  schemaVersion: 1;
  id: string;
  title: string;
  rawLyrics: string;
  slides: Slide[];
  settings: DeckSettings;
};
```

Hasil layout harus menjadi turunan dari Deck, bukan sumber data kedua yang dapat berbeda dari slide. Simpan activeSlideId, dirty/manual edit state, error, dan export status sebagai state UI terpisah.

### Kontrak modul

- `splitLyrics(input, maxLines)` → kelompok baris berurutan.
- `buildDeck(rawLyrics, settings)` → slide dengan stable IDs dan slide opsional.
- `layoutSlide(slide, settings)` → ukuran font, posisi, wrapped lines, overflow flag.
- `generatePptx(deck)` → file/Blob atau download browser, dengan error handling.
- `loadPreferences()` / `savePreferences(settings)` → preferensi tervalidasi.

## 9. Non-functional requirements

- Target performa: preview input normal (< 5.000 karakter) diperbarui dalam 300 ms pada laptop pengujian; export 20 slide ditargetkan < 3 detik. Angka ini target, bukan hasil benchmark.
- Batasi input awal secara wajar (misalnya 100.000 karakter dan 500 slide), tampilkan pesan jika terlampaui.
- Gunakan rendering teks aman; jangan gunakan HTML dari lirik atau `dangerouslySetInnerHTML`.
- Tidak mengirim lirik ke analytics, server, atau API pihak ketiga.
- Gunakan HTTPS dan dependency yang terawat.
- Kompatibilitas utama: Chrome, Edge, Firefox, dan Safari versi modern; fullscreen dan download harus memiliki fallback jika API tidak tersedia.
- Aksesibilitas: label form, keyboard navigation, focus management, kontras memadai, dan status error yang jelas.
- Offline penuh bukan janji MVP; PWA fase berikutnya harus cache seluruh aset dan dependency yang dibutuhkan.

## 10. Hak cipta dan privasi

- MVP tidak menyediakan katalog lirik, scraping, atau pencarian lirik otomatis.
- Pengguna memasukkan lirik sendiri dan bertanggung jawab memastikan izin penggunaan yang diperlukan.
- Tampilkan pemberitahuan singkat tentang hak cipta; penggunaan pribadi tidak otomatis memberi izin untuk penayangan publik.
- Gunakan aset template dan font dengan lisensi yang sesuai.
- Tidak diperlukan akun atau pengumpulan data pribadi untuk fitur dasar.
- Jika analytics, pembayaran, atau akun ditambahkan, evaluasi ulang kebijakan privasi dan kepatuhan.

## 11. Acceptance criteria dan pengujian

| Test | Hasil yang diharapkan |
|---|---|
| Input kosong / spasi | Tidak ada slide; export/present nonaktif |
| 8 baris, 2 per slide | 4 slide dalam urutan asli |
| Bait 3 baris + bait 1 baris, batas 4 | 2 slide, batas bait dipertahankan |
| CRLF dan baris kosong berulang | Hasil setara input LF normal |
| Reff yang berulang | Tidak dihapus atau dideduplikasi |
| Label section | Dipertahankan secara default; tersembunyi hanya saat opsi aktif |
| Teks sangat panjang | Auto-fit atau peringatan; tidak terpotong diam-diam |
| Edit dan reorder | Preview, present, dan PPTX mengikuti hasil edit |
| Ubah template setelah edit | Teks manual tetap utuh |
| Ubah raw lyrics setelah edit | Regenerasi tidak menghilangkan edit tanpa persetujuan |
| Export dua aspect ratio | File PPTX valid dengan dimensi yang sesuai |
| Export Unicode | Teks tidak rusak; editable di PowerPoint |
| Presentasi | Keyboard, layar hitam, batas slide, dan keluar berfungsi |
| Fullscreen ditolak | Tampilan presentasi fallback tetap tersedia |
| localStorage rusak/diblokir | Aplikasi berjalan dengan default |
| Input mirip HTML/script | Dirender sebagai teks, tidak dieksekusi |

Definition of Done MVP: seluruh P0 berjalan; test penting lulus; file PPTX nyata telah diperiksa; tidak ada kehilangan teks diam-diam; build produksi sukses; README berisi cara menjalankan, build, test, dan deploy.

## 12. Roadmap pengembangan

### Fase 1 — Fondasi dan generator

- Setup project, model data, template default, parser lirik, dan unit test.
- Buat editor, state deck, dan preview responsif.

### Fase 2 — Penyelesaian MVP

- Tambahkan layout engine, pengaturan visual, editing/reorder slide.
- Implementasikan export PPTX, presentasi, shortcut, dan preferensi lokal.
- Uji integrasi, aksesibilitas, dan kompatibilitas PPTX; deploy static hosting.

### Fase 3 — Fitur lanjutan

- Custom background (validasi file dan batas ukuran), PWA offline, proyek JSON.
- Dual-screen presenter, setlist, bulk generate.
- Remote HP membutuhkan desain koneksi dan keamanan tambahan; jangan diasumsikan bisa hanya dengan localStorage.
- Upload template PPTX arbitrer membutuhkan riset karena PptxGenJS bukan editor/importer PPTX umum.

### Fase 4 — Monetisasi (opsional)

- Free: generator inti, template dasar, export tanpa watermark, presentasi.
- Pro: template premium, branding, setlist, dan fitur operator lanjutan.
- Hipotesis harga Rp19.000–49.000/bulan; validasi pasar sebelum implementasi pembayaran.
- Backend, autentikasi, entitlement, dan pembayaran baru dipertimbangkan pada fase ini.

## 13. Indikator keberhasilan

- Waktu median dari paste hingga slide siap ditayangkan.
- Persentase export yang berhasil dibuka dan digunakan.
- Jumlah langkah yang diperlukan dalam Emergency Mode.
- Persentase slide dengan masalah overflow.
- Umpan balik operator setelah menggunakan prototipe di acara nyata.

Validasi awal melalui uji penggunaan sukarela; tidak perlu analytics invasif.

## 14. Prompt untuk AI coding assistant

```text
Bangun aplikasi web bernama LirikSlide berdasarkan PRD ini.
Gunakan React, TypeScript, Vite, Tailwind CSS, dan PptxGenJS.

Fokus pada fitur P0, tanpa backend, login, database, atau AI API.
Implementasikan parser lirik sebagai pure function dan tulis unit test.
Buat shared deck state dan layout engine yang dipakai preview, presentasi,
dan export. Pastikan perubahan template tidak menghapus edit manual.
Output harus berupa PPTX valid dengan teks editable, bukan screenshot.

Gunakan UI desktop-first yang sederhana dan responsif. Default bahasa
Indonesia, template Classic Black, rasio 16:9, dan empat baris per slide.
Sediakan Present Now, Download PPTX, navigasi slide, dan keyboard shortcuts.
Jaga seluruh pemrosesan lirik tetap lokal di browser.

Mulai dari fase 1, lanjutkan fase 2 setelah fondasi teruji. Jangan membuat
fitur berbayar atau backend pada MVP. Jalankan test dan production build,
periksa hasil export nyata, dokumentasikan keterbatasan yang ditemukan,
dan buat README dengan instruksi setup, test, build, serta deploy.
Jangan mengklaim test berhasil jika belum dijalankan.
```

## 15. Keputusan sementara yang perlu divalidasi

- Nama LirikSlide belum diperiksa ketersediaan domain atau mereknya.
- Default empat baris, font 44 pt, enam template solid, dan rasio 16:9 merupakan usulan awal yang dapat diubah.
- Target performa belum diuji; perlu benchmark pada laptop operator.
- Prioritas awal adalah penggunaan satu lagu dan satu layar. Kebutuhan dual-screen/offline perlu divalidasi dengan operator.
- Produk ini masih berupa spesifikasi; belum ada implementasi atau hasil pengujian.
