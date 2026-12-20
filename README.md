# DermaForge Multi-Agent Skincare Studio

**DermaForge Multi-Agent Skincare Studio** adalah aplikasi web interaktif (*single-page app*) untuk mensimulasikan dan menjalankan alur kerja pengembangan produk skincare dari tahap ide konsep hingga draf dokumen siap diskusi dengan tim R&D atau pabrik maklon.

Aplikasi ini menggunakan **Gemini API** (diakses melalui backend server-side `Express` dengan `@google/genai` Interactions API) untuk menggerakkan **5 Agen AI spesialis** yang bekerja secara berurutan berdasarkan parameter brief produk pengguna.

---

## Alur Kerja 5 Agen AI Spesialis

Setiap agen menerima konteks dari brief pengguna serta hasil analisis dari agen sebelumnya agar rekomendasi tetap selaras dari hulu ke hilir:

1. **Agen 01 — Analis Pasar & Tren Kecantikan (*Beauty Market & Trend Researcher*)**
   - Menganalisis peluang pasar skincare Indonesia, demografi target, *product positioning*, *Unique Selling Proposition (USP)*, dan kelayakan bisnis sesuai segmen harga.
   - Merekomendasikan **2–3 bahan aktif utama (*hero ingredients*)** beserta manfaat klinis, daya tarik pasar, dan kisaran penggunaan.

2. **Agen 02 — Arsitek Konsep Formula (*Cosmetic Formulation & R&D Architect*)**
   - Menyusun draf kerangka formula awal untuk pabrik maklon lengkap dengan fase formulasi, nama bahan, **INCI Name**, fungsi, rentang persentase, target pH, serta profil tekstur, aroma, dan warna.
   - Memberikan estimasi tingkat kompleksitas produksi dan kisaran **HPP / COGS per unit** (dalam Rupiah).

3. **Agen 03 — Pemeriksa Keamanan & Regulasi BPOM (*Regulatory & Safety Compliance Reviewer*)**
   - Mengevaluasi potensi iritasi kulit (termasuk kulit sensitif, berjerawat, atau batasan khusus seperti *bumil-friendly*), kompatibilitas antar-bahan aktif, serta daftar pengujian laboratorium wajib.
   - Memisahkan **Klaim Pemasaran Aman** dan **Klaim Dilarang / Berisiko BPOM**.

4. **Agen 04 — Pengarah Kemasan & Identitas Visual (*Packaging & Visual Identity Director*)**
   - Menentukan jenis kemasan fungsional yang melindungi stabilitas bahan aktif (misalnya *airless pump*, botol kaca UV-protected, atau tube buram), spesifikasi material, palet warna, dan arahan tipografi.
   - Menyusun draf teks **label depan & belakang** serta **prompt gambar AI** siap salin (untuk Imagen / Nano Banana) guna memvisualisasikan mockup kemasan.

5. **Agen 05 — Ahli Strategi Peluncuran & Pemasaran (*Go-To-Market & Launch Strategist*)**
   - Menyatukan seluruh hasil Agen 01–04 menjadi nama produk final, tagline, *elevator pitch*, narasi edukasi cara pakai, dan panduan *layering*.
   - Merumuskan strategi **Harga Jual (SRP) dibanding HPP** beserta **3 angle konten peluncuran** untuk TikTok, Instagram, dan Marketplace dengan klaim yang aman BPOM.

---

## Fitur Utama

- **Panel Brief Produk Interaktif:** Mengatur target masalah kulit (beserta preset cepat), jenis produk, target segmen harga (*Ekonomis / Mass Market*, *Menengah / Masstige*, *Premium*), volume netto, target HPP, batasan bahan (*Fragrance-free*, *Alcohol-free*, *Bumil-friendly*, dll.), serta catatan khusus.
- **Contoh Brief Cepat:** Tersedia 3 preset skenario produk untuk langsung menguji alur kerja multi-agent.
- **Stepper Pipeline 5 Tahap Real-Time:** Memantau status tiap agen (*Menunggu*, *Memproses*, *Selesai*, *Gagal*), berpindah tab untuk membaca detail hasil tiap tahap, menghentikan proses di tengah jalan, atau mengulang satu agen spesifik (*Ulangi Agen Ini*).
- **Panel Hasil Akhir & Ekspor:**
  - Kompilasi otomatis **Product Brief Lengkap** dengan pilihan tampilan **Ringkasan** atau pratinjau **Markdown**.
  - Tombol **Salin Brief Produk**, **Unduh `.md`**, dan **Unduh `.txt`**.
  - Kotak **Disclaimer Laboratorium & BPOM** yang selalu menyertai dokumen hasil.
- **Katalog Bahan Aktif Referensi:** Tabel acuan yang dapat dicari dan difilter berdasarkan kategori untuk melihat rentang umum serta pH ideal bahan aktif populer.
- **Riwayat Konsep Lokal:** Konsep yang telah dijalankan tersimpan otomatis di `localStorage` browser sehingga dapat dibuka kembali atau dihapus kapan saja.

---

## Arsitektur & Teknologi

| Lapisan | Teknologi |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, `lucide-react` |
| Tipografi | `Fraunces` (display), `Plus Jakarta Sans` (body), `IBM Plex Mono` (data tabel & numerik) |
| Backend | Node.js, Express (`server.ts`) dengan integrasi Vite middleware pada mode pengembangan |
| AI SDK | `@google/genai` (Interactions API via `ai.interactions.create` dengan keluaran JSON terstruktur) |
| Model AI | `gemini-helium` (dipanggil server-side) |
| Penyimpanan | `localStorage` browser untuk riwayat konsep |

---

## Struktur Proyek

```text
├── server.ts                         # Server Express + endpoint POST /api/agents/run & GET /api/health
├── index.html                        # Entry point HTML & pemuatan Google Fonts
├── package.json                      # Skrip npm dan dependensi
├── .env.example                      # Template variabel lingkungan
└── src/
    ├── main.tsx                      # Mount aplikasi React
    ├── index.css                     # Konfigurasi tema Tailwind v4 (clean white & soft sage)
    ├── types.ts                      # Definisi tipe TypeScript untuk brief & output 5 agen
    ├── App.tsx                       # Orkestrasi pipeline berurutan, pembatalan, retry, & riwayat
    ├── lib/
    │   └── agentsMeta.ts             # Metadata agen, preset brief, katalog bahan, & generator Markdown
    ├── components/
    │   ├── StudioHeader.tsx          # Navigasi atas (Studio, Katalog Bahan, Riwayat, Brief Baru)
    │   ├── PipelineStepper.tsx       # Stepper 5 tahap real-time & tab agen
    │   ├── BriefSidebar.tsx          # Panel kiri input Brief Produk & tombol eksekusi
    │   ├── AgentOutputView.tsx       # Tampilan awal studio & detail terstruktur hasil Agen 01–05
    │   ├── ExportSummaryPanel.tsx    # Panel kanan Product Brief Lengkap, disclaimer, & ekspor
    │   └── SecondaryViews.tsx        # Halaman Katalog Bahan & Riwayat Konsep
    └── assets/images/                # Aset visual editorial studio
```

---

## Endpoint API Backend

- `GET /api/health` — Pemeriksaan kesehatan server (`{ "ok": true }`).
- `POST /api/agents/run` — Menjalankan satu agen spesialis secara berurutan dengan payload:
  ```json
  {
    "agentId": 1,
    "brief": {
      "skinConcern": "Jerawat & Kemerahan",
      "productType": "Serum",
      "priceTier": "Menengah / Masstige",
      "volumeMl": "20",
      "targetCogsIdr": "22000",
      "specialNotes": "Cepat meresap untuk iklim tropis.",
      "constraints": ["Fragrance-free", "Alcohol-free", "Non-comedogenic"]
    },
    "context": {}
  }
  ```
  Respons mengembalikan keluaran JSON terstruktur sesuai skema agen, `durationMs`, dan `completedAt`. Seluruh panggilan Gemini API dilakukan di sisi server sehingga `GEMINI_API_KEY` tidak pernah dikirim ke browser.

---

## Konfigurasi Lingkungan

Salin `.env.example` menjadi `.env` lalu atur variabel berikut:

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
```

---

## Menjalankan Secara Lokal

1. Pasang dependensi:
   ```bash
   npm install
   ```
2. Jalankan server pengembangan (Express + Vite middleware pada port `3000`):
   ```bash
   npm run dev
   ```
3. Pemeriksaan tipe TypeScript dan build produksi:
   ```bash
   npm run lint
   npm run build
   ```
4. Menjalankan server setelah build:
   ```bash
   npm start
   ```

---

## Disclaimer Klinis & Regulasi

Seluruh draf formula, rentang persentase bahan, estimasi HPP/SRP, dan saran klaim pemasaran yang dihasilkan oleh **DermaForge Multi-Agent Skincare Studio** bersifat konseptual untuk membantu riset awal dan diskusi pra-maklon. Setiap formula wajib melalui uji coba fisik di laboratorium (uji stabilitas, kompatibilitas, mikrobiologi/challenge test, dan keamanan kulit) oleh apoteker atau formulator kosmetik bersertifikat serta didaftarkan melalui proses notifikasi resmi **BPOM** sebelum diproduksi maupun dipasarkan secara massal.
