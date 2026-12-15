---
name: Pusat Informasi Pidana
description: Prototipe editorial hukum pidana dengan identitas Fasad Arsip Romawi.
colors:
  background: "#e4e9f8"
  surface: "oklch(1 0 0)"
  foreground: "#15146e"
  muted: "oklch(0.46 0.07 281)"
  muted-foreground: "oklch(0.46 0.07 281)"
  primary: "#160cf4"
  primary-hover: "#160dbb"
  on-primary: "oklch(1 0 0)"
  primary-foreground: "oklch(1 0 0)"
  secondary: "#fbefbd"
  secondary-foreground: "#15146e"
  accent: "#fbefbd"
  accent-foreground: "#15146e"
  popover: "oklch(1 0 0)"
  popover-foreground: "#15146e"
  card: "oklch(1 0 0)"
  card-foreground: "#15146e"
  destructive: "oklch(0.58 0.22 26)"
  destructive-foreground: "oklch(1 0 0)"
  footer: "#0e0e70"
  subtle: "oklch(0.90 0.04 269)"
  border: "oklch(0.82 0.045 269)"
  control-border: "oklch(0.55 0.06 281)"
  focus: "#160cf4"
  ring: "#160cf4"
  ring-offset: "oklch(1 0 0)"
typography:
  display:
    fontFamily: "Manrope Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Manrope Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Manrope Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.5
  body:
    fontFamily: "Manrope Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.75
  label:
    fontFamily: "Manrope Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  control: "0.375rem"
  panel: "0.75rem"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "5": "1.25rem"
  "6": "1.5rem"
  "7": "1.75rem"
  "8": "2rem"
  "9": "2.25rem"
  "10": "2.5rem"
  "12": "3rem"
  "14": "3.5rem"
  "16": "4rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1rem"
    height: "min-height: 44px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1rem"
    height: "min-height: 44px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.control}"
    padding: "0.5rem 0.75rem"
    height: "min-height: 44px"
  panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.panel}"
    padding: "1.25rem"
---

# Design System: Pusat Informasi Pidana

## Overview

**Creative North Star: “Fasad Arsip Romawi.”** Arah Beranda yang disetujui memberi prototipe referensi hukum ini tanda arsitektural yang tenang: fasad Romawi terbuka berukuran besar, digambar dengan bentuk piksel yang lebar dan renggang, tanpa teks di dalam ilustrasi. Aksen kuning hangat pada bangunan diteruskan ke navigasi aktif, hover dan penekanan sekunder antarmuka bersama; kanvas tetap biru pucat, aksi utama biru elektrik, dan tinta biru tua.

Halaman bersama menerjemahkan arah itu menjadi sistem editorial yang tertahan. Manrope, kanvas biru pucat, hierarki dokumen yang jelas, dan provenans yang terlihat menjaga keterbacaan prototipe informasi publik. Tata letak mengutamakan navigasi langsung dan rekaman yang mudah dibaca; garis tepi dan perbedaan rona menandai kelompok konten.

**Key Characteristics:**
- Latar halaman biru pucat, permukaan baca putih, dan teks biru tua.
- Aksi, tautan, dan indikator fokus biru elektrik.
- Manrope Variable berbobot 400 dan 500; bobot judul dibatasi pada 500.
- Fasad Arsip Romawi adalah arah ilustrasi Beranda, bukan pola latar berulang.
- Label yang jelas membedakan contoh, rekaman sintetis, dan informasi hukum yang belum diverifikasi.

## Colors

Palet bersama memakai kanvas biru dingin bertint ringan, permukaan kerja putih, aksi biru elektrik, dan teks biru tua; mode kontras tinggi mengganti warna semantik utama pada elemen root.

### Primary
- **Biru elektrik** (`--color-primary`, `#160cf4`): Aksi utama, tautan, keadaan terpilih, dan fokus keyboard.
- **Biru elektrik saat hover** (`--color-primary-hover`, `#160dbb`): Keadaan hover pada tombol utama yang aktif.
- **Putih di atas warna utama** (`--color-on-primary`, `oklch(1 0 0)`): Teks dan ikon pada aksi utama.
- **Cincin fokus** (`--color-focus` dan `--color-ring`, `#160cf4`): Fokus keyboard yang terlihat pada kontrol native dan komponen Radix.

### Neutral
- **Latar biru pucat** (`--color-background`, `#e4e9f8`): Kanvas situs dan latar halaman.
- **Permukaan putih** (`--color-surface`, `oklch(1 0 0)`): Formulir, panel, kartu, dan permukaan terbuka.
- **Tinta biru tua** (`--color-foreground`, `#15146e`): Teks utama.
- **Biru tua redup** (`--color-muted`, `oklch(0.46 0.07 281)`): Teks pendukung dan label sekunder.
- **Biru tua pekat** (`--color-footer`, `#0e0e70`): Latar footer bersama.
- **Garis tepi biru-abu** (`--color-border`, `oklch(0.82 0.045 269)`): Pembatas dan garis luar panel.
- **Garis tepi kontrol biru tua** (`--color-control-border`, `oklch(0.55 0.06 281)`): Garis luar kolom formulir.
- **Permukaan biru lembut** (`--color-subtle`, `oklch(0.90 0.04 269)`): Catatan, hover tombol sekunder, dan pemberitahuan tenang.
- **Warna semantik putih dan biru tua** (`--color-secondary`, `--color-accent`, `--color-popover`, `--color-card` beserta foreground-nya): Permukaan sekunder, menu, kartu, dan teks di atasnya.

### Named Rules

**The Pale Ground Rule.** Jaga agar warna aksi biru tetap berbeda dari kanvas biru pucat dan teks biru tua. Gunakan kuning hangat (#f2d263) dan permukaan kuning pucat (#fbefbd) sebagai aksen bersama untuk navigasi aktif, hover, sorotan bacaan dan fokus entitas; aksi utama tetap biru.

Mode kontras tinggi adalah palet semantik alternatif, bukan tema komponen kedua: kanvas dan permukaan menjadi putih, teks hampir hitam, warna utama dan fokus menjadi biru pekat, dan garis tepi menjadi abu-abu gelap.

## Typography

**Font Display / Body / Label:** Manrope Variable (`Manrope Variable, ui-sans-serif, system-ui, sans-serif`). Font variabel disertakan secara lokal untuk hosting statis. Teks isi dan kontrol memakai bobot 400; judul memakai bobot 500.

### Hierarchy
- **Display** (500, 36px / 1.25, tracking -0.025em): Judul halaman besar; turun ke 30px pada ukuran dasar seluler.
- **Headline** (500, 30px / 1.25, tracking -0.025em): Judul halaman dan bagian.
- **Title** (500, 20px / 1.5): Judul bagian dan rekaman.
- **Body** (400, 16px / 1.75 untuk teks panjang; 14px / 1.5 untuk teks pendukung padat): Teks pembaca dan penjelasan.
- **Label** (400 atau 500, 14px / 1.5): Kontrol formulir, filter, dan metadata.
- **Caption** (400 atau 500, 12px / 1.5): Penanda status, metadata tabel, dan petunjuk ringkas.

**The 500 Ceiling Rule.** Pertahankan bobot judul pada 500. Token utilitas bersama `font-semibold` dan `font-bold` sengaja dipetakan ke 500, sehingga hierarki dibentuk oleh ukuran, tinggi baris, dan jarak, bukan bobot huruf yang lebih tebal.

## Layout

Shell bersama memusatkan konten hingga lebar 80rem; halaman fitur umumnya dibatasi pada 72rem dan prosa dijaga sekitar 60–72 karakter per baris. Gutter seluler 1.25rem dan melebar menjadi 2rem pada breakpoint `sm`. Sebagian besar konten dimulai dengan padding vertikal 2.25rem di seluler dan 3–4rem pada layar lebih lebar. Irama jarak yang dapat digunakan ulang mengikuti skala seperempat rem Tailwind.

Breakpoint responsif yang teramati adalah `sm` 40rem (640px), `md` 48rem (768px), `lg` 64rem (1024px), dan `xl` 80rem (1280px). Pada layar sempit, navigasi utama beralih ke sheet; grid halaman menjadi satu kolom dan tabel data tetap dapat digeser mendatar di dalam region berlabel.

**The Reader’s Measure Rule.** Jaga penjelasan panjang dan prosa konteks hukum di sekitar 70ch; lebarkan hanya untuk rekaman terstruktur, tabel, dan tata letak navigasi.

## Elevation & Depth

Sebagian besar konten halaman bersifat datar: garis tepi penuh dan bidang putih atau tint lembut membatasi permukaan. Menu dan sheet navigasi memakai lapisan Tailwind `shadow-md` atau `shadow-lg`; overlay sheet memakai scrim hitam 50%. Tab hanya memakai bayangan tipis pada varian Radix default; varian garis pada halaman pembaca tetap datar.

### Shadow Vocabulary
- **Menu dan sheet:** Tailwind `shadow-md` (`0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)`) atau `shadow-lg` (`0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)`).
- **Grup tab default:** Tailwind `shadow-sm` (`0 1px 2px 0 rgb(0 0 0 / 0.05)`).
- **Tab pembaca dan panel konten:** Tanpa bayangan; gunakan garis tepi dan rona permukaan.

## Shapes

Kontrol memakai radius 6px; panel halaman yang dapat digunakan ulang memakai 12px. Penanda status berbentuk pil penuh. Kolom formulir dan panel mempertahankan outline atau garis tepi penuh, bukan garis berwarna di satu sisi. Motif fasad menjadi bagian dari ilustrasi Beranda yang disetujui; jangan tiru dengan grid CSS berulang atau pola kartu generik.

## Components

**Tombol.** Tombol utama adalah aksi dengan tinggi minimum 44px, padding horizontal 16px, sudut 6px, isian biru elektrik, dan teks putih. Varian sekunder memakai isian putih, teks biru tua, dan garis kontrol yang terlihat. Hover tombol utama yang aktif menggelapkan isian; kedua varian mempertahankan fokus keyboard dan opasitas nonaktif.

**Kolom isian.** `Input` adalah kolom putih dengan tinggi minimum 44px, radius 6px, garis kontrol 1px, padding horizontal 12px, dan teks biru tua. `TextField` memasangkannya dengan label terlihat dan deskripsi opsional; formulir halaman memakai pola label native yang sama untuk textarea, select, dan checkbox.

**Navigasi.** Header bersama merapikan merek dan tautan utama dalam kontainer tengah selebar 80rem. Pada `xl`, header menampilkan navigasi penuh dan menu “Lainnya”; pada ukuran lebih kecil, pemicu menu setinggi 44px membuka sheet Radix dari kanan dengan tautan utama dan sekunder. Tautan aktif bergaris bawah dan fokus keyboard tetap terlihat.

**Permukaan dan kartu.** Permukaan baca publik memakai latar putih, sudut 12px, dan garis tepi penuh. Catatan memakai permukaan biru lembut. Baris daftar dan rekaman editorial sering memakai pembatas alih-alih kartu bertingkat.

**Chip status.** Label status dan provenans ringkas memakai bentuk pil, garis tepi penuh, dan teks 12px. Label menyebutkan status demo, draft, sintetis, atau verifikasi dengan kata-kata.

**Tab pembaca.** Pembaca memakai tab Radix dengan satu tab terpilih, panel terkait, perpindahan tombol panah, dan varian garis bawah datar. Tab membungkus pada layar sempit dan memakai cincin fokus biru bersama.

**Tabel data.** Tabel data mempertahankan struktur tabel native dan caption. Pada layar kecil, tabel berada di region geser mendatar yang berlabel alih-alih mengecilkan teks kolom.

## Do's and Don'ts

### Do:
- **Do** gunakan variabel warna semantik bersama dan Manrope Variable; hindari palet khusus halaman atau ketergantungan font dari jaringan.
- **Do** pertahankan tinggi minimum kontrol interaktif 44px, label terlihat, dan fokus keyboard.
- **Do** gunakan mode kontras tinggi dan kontrol ukuran teks root sebagaimana dirancang; pertahankan warna semantik saat pengaturan berubah.
- **Do** tampilkan status sampel, sintetis, dan hukum belum terverifikasi secara jelas saat pengguna membaca atau menerbitkan rekaman.
- **Do** gunakan karya Fasad Arsip Romawi hanya sebagai identitas Beranda yang disetujui; simpan komposisinya di brief permukaan Beranda.

### Don't:
- **Don't** naikkan bobot judul di atas 500 atau gunakan font display terpisah.
- **Do** gunakan aksen kuning untuk penekanan sekunder yang konsisten; pertahankan tombol utama biru.
- **Don't** perlakukan metadata demo, anotasi, struktur sampel, atau status simulasi sebagai konten hukum terverifikasi.
- **Don't** ganti sheet navigasi seluler atau region geser tabel dengan konten horizontal yang terpotong.
- **Don't** buat skala bayangan atau radius kedua saat garis tepi bersama, radius kontrol 6px, dan radius panel 12px sudah membatasi permukaan.

### Aksen kuning bersama
Atas arahan pengguna, warna kuning fasad kini menjadi aksen seluruh aplikasi. Token highlight (#f2d263) memakai tinta biru tua; accent dan secondary (#fbefbd) untuk permukaan interaksi. Subtle tetap biru untuk catatan netral. Kuning bukan status peringatan. Footer memakai kuning pada judul kelompok.

Navigasi utama: sesuai koreksi pengguna, item aktif dan hover memakai teks bergaris bawah tanpa latar kuning. Pada kanvas terang gunakan highlight-ink (#806014); footer gelap tetap memakai highlight (#f2d263). Permukaan accent kuning pucat tetap tersedia bagi komponen sekunder lainnya.

Koreksi swatch pengguna: highlight kini #f3cf53, diambil dari piksel kuning dominan pada crop fasad yang diberikan. Navigasi aktif/hover memakai kuning yang sama melalui highlight-ink, tanpa versi keemasan gelap dan tanpa latar kuning.

Penyesuaian kontras navigasi: kuning gambar #f3cf53 dipertahankan untuk aksen dan footer gelap. Teks navigasi pada latar terang kembali memakai highlight-ink #806014 (kontras 4.81:1 terhadap #e4e9f8), sesuai umpan balik keterbacaan pengguna. Tanpa latar kuning.
