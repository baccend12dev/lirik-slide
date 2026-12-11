# Technology stack & decisions

| Layer | Pilihan | Alasan |
|---|---|---|
| Frontend | React + TypeScript + Vite | SPA client-side, modular |
| UI | Tailwind CSS + shadcn/ui + Lucide | Komponen accessible, desain sendiri |
| State | Zustand | State editor terpisah dari persistence |
| Export | PptxGenJS | PPTX native dari browser |
| Preview | HTML/CSS | Teks selectable, satu layout model |
| Storage | IndexedDB + Dexie | Proyek dan blob gambar lokal |
| Validation | Zod | Validasi import dan migrasi |
| Reorder | dnd-kit | Keyboard dan pointer |
| Offline | vite-plugin-pwa | Service worker dan precache |
| Testing | Vitest + Playwright | Unit dan E2E |
| Hosting | Cloudflare Pages | Static deployment |
| Dual screen | BroadcastChannel API | Komunikasi same-origin |

## ADR
- ADR-01: SPA statis tanpa backend. Next.js/Laravel belum diperlukan; cloud sync bisa ditambahkan melalui adapter.
- ADR-02: native editable text, bukan screenshot. Browser dan PowerPoint bisa berbeda; uji font metrics dan line breaks.
- ADR-03: local-first, IndexedDB untuk data, localStorage hanya preferensi kecil. Jangan menyimpan blob besar di localStorage.
- ADR-04: lazy-load exporter saat diperlukan, tetapi precache chunk untuk offline. Cache aset lokal, bukan CDN runtime.
- ADR-05: gunakan versi stabil kompatibel saat inisialisasi proyek, lockfile dan audit dependency; versi spesifik belum diverifikasi.

Referensi implementasi: https://vite.dev/ • https://react.dev/ • https://gitbrent.github.io/PptxGenJS/ • https://dexie.org/ • https://vite-pwa-org.netlify.app/ • https://developers.cloudflare.com/pages/

Hosting build `npm run build`, output `dist`, HTTPS; fallback SPA ke index.html; paket gratis mengikuti batas provider. Tidak ada estimasi biaya terjamin.
