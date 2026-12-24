# Rakit — PC Builder
 
Aplikasi web untuk menyusun rekomendasi rakitan PC berdasarkan budget dan kebutuhan, lengkap dengan cek kompatibilitas, analisis AI, dan tautan belanja Shopee.
 
**Live Demo:** https://pc-builder-ten-eta.vercel.app/
 
## Fitur Utama
 
- **Rekomendasi rakitan otomatis.** Beam search memilih 7 komponen: CPU, motherboard, GPU, RAM, PSU, penyimpanan, dan casing. Pencarian berjalan di browser saat tombol **Temukan rakitan** diklik (budget minimal Rp1.000.000).
- **Pilihan kebutuhan.** Gaming, Editing, Coding, dan Office.
- **Cek kompatibilitas.** Socket CPU dan motherboard, tipe RAM, daya PSU (TDP CPU + TDP GPU + 50 W), dan panjang GPU terhadap casing. Pencarian juga memastikan casing mendukung ukuran motherboard.
- **Ringkasan biaya.** Harga per komponen, total estimasi, persentase dari budget, dan sisa budget.
- **Analisis AI (opsional).** Ringkasan dan saran berbahasa Indonesia melalui Groq API.
- **Tautan Shopee.** Tautan afiliasi bila dikonfigurasi, dengan cadangan tautan pencarian Shopee.
- **Tema gelap dan terang.** Pilihan tema tidak disimpan setelah halaman dimuat ulang.
 
## Tech Stack
 
| Bagian | Teknologi |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19 |
| Bahasa | TypeScript |
| Styling | Tailwind CSS 4 |
| AI | Groq API (endpoint chat completions) |
| Afiliasi | Shopee Affiliate Open API (opsional) |
| Hosting | Vercel |
 
Data komponen disimpan di dalam kode, sehingga tidak diperlukan database.
 
## Struktur Folder
 
```text
.
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── recommend/route.ts    # Analisis AI (Groq)
│   │   │   └── shopee-link/route.ts  # Pembuatan tautan Shopee
│   │   ├── globals.css               # Tailwind dan tema terang
│   │   ├── layout.tsx                # Layout dan metadata
│   │   └── page.tsx                  # Antarmuka utama
│   ├── data/pc-components.ts         # Katalog komponen dan tipe data
│   └── lib/
│       ├── builder.ts                # Beam search dan kompatibilitas
│       └── marketplace.ts            # Klien tautan Shopee
├── Project_PC_Builder/               # Arsip versi lama (Python dan PHP)
├── README-legacy.md                  # Dokumentasi versi lama
└── package.json
```
 
## Katalog Komponen
 
Harga di katalog adalah estimasi statis, bukan harga pasar terkini.
 
| Kategori | Jumlah entri | Susunan |
| --- | ---: | --- |
| CPU | 22 | 22 model Intel dan AMD |
| GPU | 60 | 10 model × 6 merek |
| Motherboard | 40 | 10 model × 4 merek |
| RAM | 30 | 5 spesifikasi × 6 merek |
| PSU | 30 | 5 spesifikasi × 6 merek |
| Penyimpanan | 30 | 5 spesifikasi × 6 merek |
| Casing | 24 | 4 tipe × 6 merek |
| **Total** | **236** | |
 
## Cara Kerja Rekomendasi
 
1. Varian merek dengan model dan spesifikasi yang dikenali sama digabung, lalu diambil yang termurah. Setiap kategori dibatasi 24 kandidat.
2. Komponen dipilih berurutan: CPU, motherboard, GPU, RAM, PSU, penyimpanan, casing.
3. Kombinasi yang tidak kompatibel, atau yang tidak mungkin muat dalam budget, dibuang.
4. Maksimal 48 kombinasi sementara dipertahankan di setiap langkah.
 
Kebutuhan **Editing** mengecualikan CPU dan GPU kelas `low`. **Gaming**, **Coding**, dan **Office** saat ini menghasilkan rekomendasi yang sama.
 
## Menjalankan Secara Lokal
 
Prasyarat: Node.js 20 atau lebih baru dan npm.
 
1. Pasang dependensi dari folder yang berisi `package.json`:
 
   ```bash
   npm install
   ```
 
2. Buat file `.env.local` di folder yang sama. Repository ini belum menyediakan `.env.example`. Semua variabel bersifat opsional untuk menjalankan pencarian rakitan.
 
   ```dotenv
   GROQ_API_KEY=
   GROQ_MODEL=openai/gpt-oss-120b
   NEXT_PUBLIC_SHOPEE_AFFILIATE_ID=
   SHOPEE_AFFILIATE_APP_ID=
   SHOPEE_AFFILIATE_SECRET=
   ```
 
3. Jalankan server pengembangan, lalu buka http://localhost:3000:
 
   ```bash
   npm run dev
   ```
 
### Script
 
| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi, termasuk pemeriksaan tipe |
| `npm run start` | Menjalankan hasil build |
| `npm run lint` | ESLint |
 
## Environment Variables
 
| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `GROQ_API_KEY` | Untuk analisis AI | API key Groq. Hanya dibaca di server. |
| `GROQ_MODEL` | Disarankan | ID model Groq. Nilai bawaan di kode adalah `llama-3.3-70b-versatile`, yang [dihentikan Groq pada 16 Agustus 2026](https://console.groq.com/docs/deprecations) untuk paket Free dan Developer. Gunakan pengganti seperti `openai/gpt-oss-120b`. |
| `NEXT_PUBLIC_SHOPEE_AFFILIATE_ID` | Opsional | Membungkus tautan pencarian dengan redirect afiliasi. Terlihat di browser dan ditanam saat build. |
| `SHOPEE_AFFILIATE_APP_ID` | Opsional | App ID Shopee Affiliate Open API. Hanya dibaca di server. |
| `SHOPEE_AFFILIATE_SECRET` | Opsional | Secret Shopee Affiliate Open API. Hanya dibaca di server. |
 
Jangan commit `.env.local` atau nilai rahasia apa pun.
 
### Urutan Tautan Shopee
 
1. `shopeeAffiliateUrl` manual pada data komponen, jika berupa URL HTTPS Shopee Indonesia (saat ini belum ada komponen yang mengisinya).
2. Penawaran dari Shopee Affiliate Open API, jika App ID dan Secret tersedia. Rentang harga ditampilkan bila diberikan API.
3. Tautan pencarian Shopee sebagai cadangan.
 
## Deploy ke Vercel
 
1. Push repository ke GitHub.
2. Di Vercel, pilih **Add New → Project**, lalu impor repository.
3. Pastikan **Framework Preset** adalah Next.js dan **Root Directory** mengarah ke folder yang berisi `package.json`.
4. Tambahkan environment variables yang diperlukan di **Settings → Environment Variables**.
5. Klik **Deploy**. Setelah mengubah environment variables, lakukan **Redeploy**.
 
## Keterbatasan yang Diketahui
 
- Hasil pencarian belum tentu memanfaatkan budget secara maksimal. Budget yang lebih besar dapat menghasilkan rakitan yang lebih murah.
- Harga katalog dapat berbeda dari harga di Shopee.
- Kompatibilitas hanya mencakup pemeriksaan yang disebutkan di atas. Periksa kembali spesifikasi produk sebelum membeli.
 
## Arsip Versi Lama
 
Folder `Project_PC_Builder/` berisi versi lama aplikasi dan tidak digunakan oleh aplikasi Next.js ini.
 