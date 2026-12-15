# Demo Pusat Informasi Pidana

Demo menggunakan React, Vite, Tailwind CSS v4, Manrope lokal, dan komponen shadcn. Katalog Peraturan, pembaca KUHP/KUHAP, Data Pidana, Studio Editorial, serta Peta Relevansi menggunakan konten contoh untuk demonstrasi tender.

## Pengembangan lokal

Gunakan Node.js 24 seperti pada GitHub Actions.

```sh
cd site
npm ci
npm run dev
```

Buka `http://localhost:5173/pusat-informasi-pidana-demo/`. Gunakan `npm run build` untuk membangun `site/dist/` dan `npm run preview` untuk melihat hasil build di port 4173.

Gunakan `#/peraturan`, `#/kuhp`, `#/kuhap`, `#/data`, `#/cms`, dan `#/peta-relevansi` untuk membuka alur demo langsung. Publikasi dan dataset sintetis Studio Editorial tersimpan di browser tempat pengujian.

Token warna, tipografi, radius, dan fokus ada di `site/src/theme.css` dan didokumentasikan di [DESIGN.md](DESIGN.md). Komponen bersama ada di `site/src/components/`. GitHub Actions membangun dan menerbitkan `site/dist/` ke GitHub Pages.
