# Rakit — PC Builder

<p align="left">
  <img src="https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/AI-Groq_API-F55036?style=flat-square" alt="Groq API" />
  <img src="https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
</p>

Aplikasi web full-stack untuk menyusun rekomendasi rakitan PC secara otomatis berdasarkan budget dan kebutuhan penggunaan, lengkap dengan validasi kompatibilitas komponen, analisis rakitan berbasis AI, serta tautan belanja afiliasi Shopee.

- **Live Demo:** [pc-builder-ten-eta.vercel.app](https://pc-builder-ten-eta.vercel.app/)
- **Repository:** [github.com/RIFKY26/Pc_Builder](https://github.com/RIFKY26/Pc_Builder)
- **Status:** Active & Deployed on Vercel (migrasi dari arsip versi Python/PHP)

## Mengapa Proyek Ini Dibuat

Merakit PC sering menyulitkan pemula karena harus mencocokkan socket, tipe memori, daya PSU, hingga dimensi fisik secara manual agar sesuai budget. **Rakit** menggabungkan pencarian kombinasi teroptimasi di sisi browser, pemeriksaan kompatibilitas otomatis, opini kedua dari AI, dan tautan belanja langsung dalam satu alur kerja tanpa membutuhkan database eksternal.

## Fitur Utama

- **Rekomendasi Rakitan Otomatis (Beam Search):** Memilih 7 komponen sekaligus (CPU, motherboard, GPU, RAM, PSU, penyimpanan, dan casing) dengan budget minimal Rp1.000.000 langsung di browser saat tombol **Temukan rakitan** diklik.
- **Preset Kebutuhan:** Mendukung pilihan **Gaming**, **Editing**, **Coding**, dan **Office** (preset Editing otomatis menyaring CPU dan GPU kelas `low`).
- **Validasi Kompatibilitas Sistem:** Memeriksa kesesuaian socket CPU dan motherboard, tipe RAM, estimasi kebutuhan daya PSU (`TDP CPU + TDP GPU + 50 W`), panjang GPU terhadap ruang casing, serta kecocokan ukuran motherboard dengan casing.
- **Ringkasan Biaya Real-Time:** Menampilkan harga per komponen, total estimasi rakitan, persentase pemakaian budget, dan sisa anggaran.
- **Analisis AI (Opsional):** Menghasilkan ulasan ringkas berbahasa Indonesia seputar kekuatan rakitan, kecocokan kebutuhan, dan saran upgrade melalui integrasi Groq API.
- **Tautan Afiliasi Shopee (3-Tier Fallback):** Menghasilkan tautan pembelian otomatis untuk setiap komponen dengan mekanisme cadangan agar tombol belanja tetap berfungsi dengan atau tanpa akses Open API.
- **Tema Gelap & Terang:** Mendukung pergantian mode tampilan untuk kenyamanan membaca.

## Tech Stack

| Lapisan | Teknologi | Peran dalam Aplikasi |
| --- | --- | --- |
| Framework | Next.js 15 (App Router), React 19 | Routing UI, Server API Routes, dan rendering komponen |
| Bahasa | TypeScript | Type-safety untuk katalog komponen, hasil rakitan, dan payload API |
| Styling | Tailwind CSS 4 | Tata letak responsif, tema gelap dan terang |
| Mesin AI | Groq API (Chat Completions) | Pembuatan analisis dan saran rakitan berbahasa Indonesia |
| Afiliasi | Shopee Affiliate Open API & Redirect | Penawaran produk beserta fallback tautan pencarian ber-ID afiliasi |
| Data | Katalog Statis (`src/data/pc-components.ts`) | 236 entri komponen tanpa ketergantungan database |
| Hosting | Vercel | Hosting produksi & auto-deploy dari branch `main` |

## Arsitektur & Cara Kerja Integrasi

```text
Browser (Next.js Client - src/app/page.tsx)
 ├── 1. Pencarian & Validasi Lokal (src/lib/builder.ts)
 │      └─ Bounded Beam Search langsung di browser (tanpa beban server)
 │
 ├── 2. Analisis AI ──► POST /api/recommend (Server Route)
 │                      └─ Memanggil Groq API (GROQ_API_KEY & GROQ_MODEL)
 │                      └─ Mengembalikan ringkasan & saran berbahasa Indonesia
 │
 └── 3. Tautan Belanja ──► /api/shopee-link (Server Route + src/lib/marketplace.ts)
                           ├─ Prioritas 1: URL afiliasi manual per komponen
                           ├─ Prioritas 2: Shopee Affiliate Open API (App ID & Secret)
                           └─ Prioritas 3: Redirect pencarian Shopee (Affiliate ID)
```

### 1. Integrasi AI — Groq API (`src/app/api/recommend/route.ts`)

- Seluruh komunikasi ke Groq dilakukan di sisi **server** melalui Next.js API Route agar `GROQ_API_KEY` tidak pernah terekspos ke browser pengguna.
- Saat tombol **Minta analisis AI** diklik, frontend mengirim data rakitan (komponen, total harga, dan kategori kebutuhan) ke `/api/recommend`.
- Server meneruskan prompt terstruktur ke endpoint Chat Completions milik Groq menggunakan model dari variabel `GROQ_MODEL` (misalnya `openai/gpt-oss-120b`), lalu mengembalikan hasil analisis beserta penanganan error yang eksplisit jika layanan sedang bermasalah atau limit tercapai.
- Fitur utama rakitan dan pengecekan kompatibilitas tetap dapat berjalan penuh meski integrasi AI tidak diaktifkan.

### 2. Integrasi E-Commerce — Shopee Affiliate (`src/app/api/shopee-link/route.ts` & `src/lib/marketplace.ts`)

Pengambilan tautan pembelian menggunakan skema **3 tingkat fallback** agar tetap reliabel dalam berbagai konfigurasi:

1. **Tautan Manual (`shopeeAffiliateUrl`):** Diprioritaskan jika komponen di katalog sudah memiliki URL HTTPS Shopee Indonesia secara langsung (saat ini belum diisi).
2. **Shopee Affiliate Open API:** Aktif otomatis jika `SHOPEE_AFFILIATE_APP_ID` dan `SHOPEE_AFFILIATE_SECRET` dikonfigurasi di server, sehingga aplikasi dapat menarik penawaran dan rentang harga produk resmi.
3. **Fallback Tautan Pencarian Afiliasi:** Jika akses Open API belum tersedia, aplikasi otomatis membentuk tautan pencarian Shopee yang dibungkus redirect afiliasi menggunakan `NEXT_PUBLIC_SHOPEE_AFFILIATE_ID`.

### 3. Optimasi Algoritma Pencarian (`src/lib/builder.ts`)

Untuk menjaga antarmuka tetap responsif dengan ratusan variasi komponen:

- Varian merek dengan model dan spesifikasi identik diringkas dengan memilih harga termurah, lalu dibatasi maksimal **24 kandidat per kategori**.
- Pencarian **bounded beam search** berjalan berurutan (`CPU → Motherboard → GPU → RAM → PSU → Penyimpanan → Casing`), memangkas kombinasi yang melebihi budget atau tidak kompatibel sejak tahap awal, serta mempertahankan maksimal **48 kandidat parsial** di tiap langkah (~8.064 ekspansi maksimum).
- Pengujian benchmark pada budget Rp6–30 juta menunjukkan waktu pencarian terlama hanya **~2,05 ms** di sisi klien.

## Katalog Komponen

Total terdapat **236 entri** komponen dengan harga estimasi statis yang dikelola langsung di `src/data/pc-components.ts`:

| Kategori | Jumlah Entri | Susunan Katalog |
| --- | ---: | --- |
| CPU | 22 | 22 model Intel dan AMD |
| GPU | 60 | 10 model × 6 merek |
| Motherboard | 40 | 10 model × 4 merek |
| RAM | 30 | 5 spesifikasi × 6 merek |
| PSU | 30 | 5 spesifikasi × 6 merek |
| Penyimpanan | 30 | 5 spesifikasi × 6 merek |
| Casing | 24 | 4 tipe × 6 merek |
| **Total** | **236** | |

## Struktur Folder

```text
.
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── recommend/route.ts    # Endpoint server untuk analisis Groq AI
│   │   │   └── shopee-link/route.ts  # Endpoint server untuk tautan Shopee Affiliate
│   │   ├── globals.css               # Konfigurasi Tailwind & styling tema
│   │   ├── layout.tsx                # Layout root & metadata
│   │   └── page.tsx                  # Antarmuka utama & alur builder
│   ├── data/
│   │   └── pc-components.ts          # Katalog komponen & definisi tipe
│   └── lib/
│       ├── builder.ts                # Beam search & validasi kompatibilitas
│       └── marketplace.ts            # Utilitas klien tautan Shopee
├── Project_PC_Builder/               # Arsip versi lama (Python & PHP)
├── README-legacy.md                  # Dokumentasi versi lama
└── package.json
```

## Menjalankan Secara Lokal

Prasyarat: **Node.js 20+** dan **npm**.

1. Clone repository dan pasang dependensi:

   ```bash
   git clone [https://github.com/RIFKY26/Pc_Builder.git](https://github.com/RIFKY26/Pc_Builder.git)
   cd Pc_Builder
   npm install
   ```

2. Buat file `.env.local` di root proyek (seluruh variabel bersifat opsional untuk menjalankan pencarian rakitan dasar):

   ```dotenv
   GROQ_API_KEY=
   GROQ_MODEL=openai/gpt-oss-120b
   NEXT_PUBLIC_SHOPEE_AFFILIATE_ID=
   SHOPEE_AFFILIATE_APP_ID=
   SHOPEE_AFFILIATE_SECRET=
   ```

3. Jalankan server pengembangan dan buka `http://localhost:3000`:

   ```bash
   npm run dev
   ```

| Script | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan lokal |
| `npm run build` | Mem-build aplikasi produksi beserta pengecekan tipe TypeScript |
| `npm run start` | Menjalankan hasil build produksi |
| `npm run lint` | Menjalankan pemeriksaan kode ESLint |

## Environment Variables

| Variabel | Wajib | Deskripsi |
| --- | --- | --- |
| `GROQ_API_KEY` | Untuk fitur AI | API key Groq. Hanya diakses di sisi server. |
| `GROQ_MODEL` | Disarankan | ID model Groq. Default di kode adalah `llama-3.3-70b-versatile` yang [dihentikan Groq pada 16 Agustus 2026](https://console.groq.com/docs/deprecations) untuk tier Free dan Developer—gunakan model aktif seperti `openai/gpt-oss-120b`. |
| `NEXT_PUBLIC_SHOPEE_AFFILIATE_ID` | Opsional | ID Shopee Affiliate untuk membungkus tautan pencarian fallback. |
| `SHOPEE_AFFILIATE_APP_ID` | Opsional | App ID Shopee Affiliate Open API (server-only). |
| `SHOPEE_AFFILIATE_SECRET` | Opsional | Secret Key Shopee Affiliate Open API (server-only). |

## Deployment

Aplikasi ini sudah aktif di produksi melalui Vercel di [pc-builder-ten-eta.vercel.app](https://pc-builder-ten-eta.vercel.app/), dan setiap pembaruan yang dikirim ke branch `main` akan otomatis di-deploy ulang.

Untuk men-deploy salinan proyek ini ke akun Vercel sendiri:

1. Fork repository ini ke akun GitHub kamu.
2. Di dashboard Vercel, pilih **Add New → Project** lalu impor repository.
3. Pastikan **Framework Preset** adalah **Next.js** dan **Root Directory** mengarah ke folder yang berisi `package.json`.
4. Tambahkan variabel lingkungan yang dibutuhkan pada **Settings → Environment Variables**.
5. Klik **Deploy** (lakukan **Redeploy** setiap kali ada perubahan variabel lingkungan).

## Keterbatasan yang Diketahui

- Hasil beam search berfokus pada kecepatan dan kelayakan kompatibilitas, sehingga belum selalu memaksimalkan sisa budget pada kombinasi tertentu.
- Preset **Gaming**, **Coding**, dan **Office** saat ini menggunakan bobot rekomendasi yang sama.
- Harga komponen di katalog merupakan estimasi statis dan dapat berbeda dari harga aktual di Shopee.
- Validasi kompatibilitas mencakup socket, tipe RAM, estimasi daya PSU, panjang GPU, dan form factor motherboard—pengguna tetap disarankan memeriksa detail dimensi cooler/produk sebelum membeli.

## Arsip Versi Lama

Folder `Project_PC_Builder/` menyimpan implementasi awal aplikasi berbasis Python dan PHP sebagai arsip riwayat pengembangan dan tidak ikut dijalankan oleh versi Next.js ini.

## Pengembang

**Rifky Fadhillah Akbar** — [GitHub @RIFKY26](https://github.com/RIFKY26)
