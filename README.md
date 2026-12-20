# Hari Raya Istimewa — Undangan Istiwa & Hanggar (`undangan-ih`)

Undangan pernikahan digital untuk **Istiwa Ahlul Kafi, S.Tr.Gz.** & **Hanggar Cahyo Nugroho, S.Pd.** dibangun dengan **Astro**, **Tailwind CSS**, **Vercel**, dan **Neon PostgreSQL**.

## Konfigurasi Cepat

1. Salin `.env.example` menjadi `.env` lalu isi:
   - `DATABASE_URL`: connection string PostgreSQL dari Neon Console.
   - `ADMIN_PASSWORD`: password untuk membuka `/admin`.
   - `ADMIN_SESSION_SECRET`: string acak minimal 32 karakter.
   - `PUBLIC_SITE_URL`: domain akhir di Vercel (untuk generator link WA di `/admin`).

2. Pasang link embed & musik di `src/config/wedding.ts`:
   - `media.videoEmbedUrl`: URL embed video (mis. `https://www.youtube.com/embed/...`).
   - `media.mapsEmbedUrl`: URL `src` dari iframe Google Maps.
   - Letakkan file musik latar di `public/audio/bgm.mp3`.

3. Jalankan lokal:
   ```bash
   pnpm dev
   ```

4. Deploy ke Vercel:
   - Push repo ke GitHub dan import ke Vercel.
   - Tambahkan environment variables (`DATABASE_URL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `PUBLIC_SITE_URL`) di Project Settings > Environment Variables.
   - Sambungkan custom domain di Vercel Domains.
   - Tabel `guests` dan `rsvps` otomatis dibuat saat pertama kali endpoint diakses (atau jalankan `db/schema.sql` manual di Neon SQL Editor).

## Konversi Ulang Aset WebP

Jika ada pembaruan PNG di folder `ELEMENTS/`, jalankan:

```bash
pnpm convert:webp
```
