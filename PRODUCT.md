# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React, Vite, dan Tailwind CSS v4. Hasil build berupa situs statis untuk path proyek yang sudah digunakan di GitHub Pages.

## Users

Pengguna utama adalah reviewer tender yang perlu mencoba alur demo dari awal hingga akhir. Reviewer ingin menjalankan skenario secara mandiri, memeriksa hasil setiap tindakan, dan memahami batas simulasi selama evaluasi.

## Product Purpose

Pusat Informasi Pidana adalah prototipe web independen untuk demonstrasi tender. Demo memperlihatkan bagaimana pengguna menemukan peraturan, membaca metadata dan contoh struktur dokumennya, serta menuju katalog sumber yang tersedia. Reviewer juga perlu dapat menelusuri data, mencoba penerbitan contoh, dan memeriksa dasar hubungan antarperaturan.

## Operating Context

PRD proyek menetapkan skenario evaluasi berikut.

- Cari KUHP atau KUHAP dari Beranda, buka metadata, lalu temukan pembaca terstruktur dan tautan katalog. Buka ulang tautan langsung ke bagian dan salin kutipan yang berlabel demo.
- Saring Data Pidana dan periksa bahwa jumlah hasil, tabel, grafik jika tersedia, serta CSV memakai kumpulan baris yang sama.
- Buat dan pratinjau draf fiktif di Studio Editorial. Terbitkan atau tarik kembali, lalu periksa dampaknya pada tampilan publik di browser yang sama.
- Jalankan contoh dan pertanyaan lanjutan di Peta Relevansi. Periksa simpul, arah hubungan, label bukti, dan sumber melalui grafik atau penjelajah teks.
- Gunakan Panduan dan Jadwal & Uji untuk mengetahui skenario dan tahapan evaluasi yang direncanakan.

## Capabilities and Constraints

- Gunakan bahasa Indonesia yang jelas untuk menjelaskan contoh struktur dokumen, data sintetis, hasil editorial fiktif, dan hubungan yang disimulasikan.
- Tampilkan provenans dan status verifikasi di dekat hasil yang dibaca. Tautan katalog yang tersedia menjadi rujukan untuk menelusuri sumber. Tampilkan teks pasal, perubahan, atau status hukum sebagai terverifikasi hanya jika tersedia bukti yang sesuai.
- Pertahankan identitas dan ID contoh serta tautan katalog yang tercatat di proyek. Tautan bagian dan filter yang dapat dibagikan harus berfungsi setelah halaman dimuat ulang.
- Simpan perubahan editorial fiktif di browser yang sama. Minta pengguna menghindari data perkara nyata dan informasi pribadi saat memasukkan teks. Peta Relevansi memakai contoh deterministik dan menyimpan prompt hanya selama sesi halaman berjalan.

## Evidence on Hand

PRD lokal di `docs/PRD.md` mencatat skenario dan kriteria penerimaan demo. Arsip Git memuat implementasi demo sebelumnya beserta data contoh dan tautan katalog yang menjadi rujukan untuk pembangunan ulang.

## Product Principles

- Jadikan setiap skenario bisa diikuti dari titik masuk sampai hasil yang bisa diperiksa reviewer.
- Perlihatkan provenans dan batas simulasi pada titik reviewer membaca atau menggunakan hasil.
- Pastikan hasil dapat diuji ulang lewat tautan langsung, keluaran yang konsisten, dan status lokal yang terlihat.

## Accessibility & Inclusion

Target PRD adalah WCAG 2.2 AA. Alur evaluasi perlu mendukung perangkat seluler, navigasi keyboard, pembaca layar, pembesaran teks, preferensi gerak yang dikurangi, dan kontras tinggi. Tautan ke bagian dokumen menempatkan fokus pada judul bagian. Hubungan dalam Peta Relevansi juga dapat dieksplorasi sebagai teks lewat keyboard.

## Completion update — December 2026

People with disabilities are primary users across catalogue, reader, data, and editorial journeys. The demo supplies persistent large text and high contrast preferences, keyboard navigation, visible focus, reduced motion, result announcements, responsive reflow and text alternatives to charts. WCAG 2.2 AA is the target; this does not claim certification or disability participant testing. The approved inventory and optional reader contracts are recorded in the local PRD at `docs/PRD.md`.
