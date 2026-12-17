# VOSS — Prompt AI Studio untuk Layar Camp yang Belum Ada

> File ini melanjutkan `voss-aistudio-prompt.md`. Isinya **24 prompt siap tempel** untuk layar camp yang ada di konsep tetapi belum tampil di design repo `viqri19/Voss_desain_refernsi`.
>
> **Revisi 2 (17 Des 2026):** tambah grup sidebar **Master Camp** (6 layar: Lahan, Spot, Kavling, Paket, Fasilitas, Voucher) dan grup **Pengaturan** (9 layar: Pengaturan Reservasi, Pengaturan Tampilan, Pengaturan Toko, Pengguna, Peran & Izin, Template Pesan Toko, Pengaturan Laporan, Pengaturan Pembayaran, Pengaturan Notifikasi). Prompt lama dipecah mengikuti struktur baru: `Katalog Camp` → 6 prompt Master Camp, `Promo` → `Voucher`, `Staf & Peran` → `Pengguna` + `Peran & Izin`, `Flow Booking` → `Alur Booking`, `Pengaturan Outlet` → 6 layar Pengaturan.
>
> **Cara pakai:**
> 1. Buka project AI Studio hasil prompt utama, atau buat project baru.
> 2. Tempel **BLOK 0** di awal percakapan (konteks + design system ringkas).
> 3. Tempel **satu** bagian `PROMPT n — …`, kirim, tunggu jadi.
> 4. Cocokkan dengan **Checklist penerimaan** di akhir tiap prompt. Kalau meleset, pakai **Kalimat perbaikan**.
> 5. Kalau percakapan mulai berantakan, buka percakapan baru → tempel BLOK 0 → tempel prompt berikutnya.
>
> **Urutan yang disarankan:** 1–6 (Master Camp) → 7–15 (Pengaturan) → 16–20 (operasional & keuangan) → 21–24 (pelengkap publik).
> Prinsipnya sama dengan prompt utama: flat biru-putih, data dummy, tanpa backend, tanpa gambar eksternal.

---

# BLOK 0 — Konteks bersama (tempel di awal percakapan)

Kamu melanjutkan prototipe **VOSS (Virtual One-Stop System)** — aplikasi React + TypeScript + Tailwind CSS, state React, tanpa backend/API/auth, semua data dummy, semua teks Bahasa Indonesia, tanpa emoji.

Aplikasi yang sudah ada (jangan diubah kecuali diminta):
- Admin: Dashboard, Reservasi (kartu/tabel + drawer detail + modal reservasi baru + modal tiket), Scan QR & Check-in, Antrean Refund.
- Placeholder `Segera`: Kasir POS, Stok & Gudang, Verifikasi Pembayaran, Laporan, Pengaturan.
- Publik: Booking (1 halaman), Pembayaran QRIS, E-tiket.
- Sidebar admin: gradient navy vertikal `#091D4A → #0D2A6B → #123788`, lebar 236px, item aktif putih + teks `#0B235A` + ikon `#1D4ED8`.
- Tanggal "hari ini" = **16 Juni 2026**. Outlet = **Lembayung Pinus, Cikole**. Admin = **Adi Pratama (Admin outlet)**; Finance = **Rina Kartika**.
- Data kavling: Pinus 01 (Lahan Pinus · Spot A, kapasitas 4, Rp450.000/malam, sisa 2), Pinus 02 (Lahan Pinus · Spot A, kapasitas 4, Rp420.000/malam, sisa 1), Cemara 03 (Lahan Cemara · Spot B, kapasitas 6, Rp380.000/malam, sisa 3), Ground A (Lahan Ground · Spot C, kapasitas 8, Rp300.000/malam, sisa 0).
- Data paket: Paket Tenda Lengkap (Rp150.000/malam), Bawa Tenda Sendiri (Rp0), Paket Glamping (Rp350.000/malam). Add-on: Extra Bed (Rp75.000/malam), Paket BBQ (Rp125.000/paket).

## Sidebar admin — target akhir 5 grup (urut dari atas ke bawah)

1. **Operasional** — Dashboard, Reservasi (badge 1), Scan QR & Check-in, Harga & Kalender Harga, Kasir POS (Segera), Stok & Gudang (Segera)
2. **Master Camp** — Lahan, Spot, Kavling, Paket, Fasilitas, Voucher
3. **Keuangan** — Antrean Refund (badge 2), Verifikasi Pembayaran, Laporan
4. **Lainnya** — Halaman booking publik, Pelanggan, Audit Log, Alur Booking
5. **Pengaturan** — Pengaturan Reservasi, Pengaturan Tampilan, Pengaturan Toko, Pengguna, Peran & Izin, Template Pesan Toko, Pengaturan Laporan, Pengaturan Pembayaran, Pengaturan Notifikasi

Catatan: placeholder `Pengaturan (Segera)` lama di grup Lainnya dihapus — diganti grup `Pengaturan` di atas. Setelah semua prompt selesai, placeholder `Segera` yang tersisa hanya Kasir POS dan Stok & Gudang.

## Design system (WAJIB, ringkas)

- Warna: bg `#F4F8FD` · surface `#FFFFFF` · ink `#0F1E3D` · heading `#0B1F4B` · muted `#647DA6` · secondary `#344B73` · border `#E0E9F6` · border kontrol `#DCE7F5` · border lembut `#EEF4FC` · primary `#1D4ED8` · primary hover `#1E40AF` · primary soft `#EFF6FF` · primary soft border `#C7DDFC` · navy `#0B235A` · success `#047857`/`#059669` · warning `#B45309`/`#D97706` · danger `#B91C1C`/`#DC2626` · neutral `#475569`.
- Font: **DM Sans** body 13–14px, **Plus Jakarta Sans** heading, **JetBrains Mono** untuk angka/kode/nominal (`.font-mono-tabular`, tabular-nums).
- Kartu: `bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)]`, padding 16–20px.
- Tombol utama: `inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]`.
- Tombol sekunder: `bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]`.
- Input: `h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none`.
- Badge: biru `bg-[#EFF6FF] text-[#1D4ED8] border-[#C7DDFC]`; hijau `bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]`; amber `bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]`; merah `bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]`; abu `bg-[#F4F8FE] text-[#475569] border-[#DCE7F5]`. Semua `rounded-md`, teks 11px, font-semibold.
- **Larangan**: tanpa gradient teks, tanpa `backdrop-blur`, `bg-clip-text`, `shadow-2xl`, `animate-ping`, `rounded-3xl`, blob dekoratif, glow, warna ungu/pink. Gradient hanya untuk sidebar dan **maksimal satu kartu KPI utama per layar**.
- Ikon: `lucide-react`, 14–18px, stroke 1.8–2. Tanpa gambar dari URL eksternal — ilustrasi dan QR pakai SVG.
- Header halaman admin: breadcrumb kecil `Lembayung Pinus / <Grup>` + H1 24–28px extrabold + subjudul muted + tombol aksi di kanan. Toast: kotak navy `#0F244D` kanan bawah, teks putih 12px.

Tambah item menu sidebar baru hanya sesuai yang disebut di prompt. Jangan menghapus menu yang sudah ada (kecuali placeholder `Pengaturan` lama yang diganti grup `Pengaturan`). Kalau sebuah layar memakai state yang sudah ada (reservasi, refund), sambungkan dengan state yang sama.

---

# PROMPT 1 — Lahan (grup Master Camp)

Tambahkan grup sidebar baru **Master Camp** dan layar pertamanya **Lahan**.

**Menu & header**
- Buat grup sidebar baru `Master Camp` tepat di bawah grup `Operasional` (di atas `Keuangan`). Isinya 6 item berurutan: `Lahan`, `Spot`, `Kavling`, `Paket`, `Fasilitas`, `Voucher` — ikon lucide: `Map`, `MapPin`, `BedDouble`, `Package`, `Sparkles`, `TicketPercent`.
- Layar aktif: `Lahan`. Breadcrumb `Lembayung Pinus / Master Camp / Lahan`, H1 `Lahan`, subjudul `Kelola lahan camping dan spot di dalamnya.` Kanan: tombol utama `Tambah lahan`.

**4 kartu ringkasan putih (grid 4)**
1. `Lahan` → `3 aktif`
2. `Spot` → `3`
3. `Kavling` → `4`
4. `Kapasitas` → `18`

**Toolbar**: input cari `Cari nama lahan...`, select status `Semua status`.

**Tabel `Daftar lahan`** — kolom: `Lahan` | `Luas` | `Spot` | `Kavling` | `Kapasitas` | `Status` | `Aksi`
| Lahan | Luas | Spot | Kavling | Kapasitas | Status |
|---|---|---|---|---|---|
| Lahan Pinus | 1,2 ha | 1 | 2 | 8 | Aktif |
| Lahan Cemara | 0,8 ha | 1 | 1 | 6 | Aktif |
| Lahan Ground | 1,5 ha | 1 | 1 | 8 | Aktif |
- Badge `Aktif` hijau. Angka memakai font mono, rata kanan. Aksi: ikon pensil (ubah) + ikon mata (lihat kavling).
- Klik baris → drawer kanan 420px: ilustrasi SVG placeholder, nama lahan, luas, deskripsi (Lahan Pinus: `Lahan utama dekat pintu masuk, banyak pohon pinus.`; Lahan Cemara: `Area teduh di sisi timur.`; Lahan Ground: `Area lapang untuk rombongan.`), daftar spot (nama + jumlah kavling), daftar kavling singkat, status, footer `Simpan` + `Nonaktifkan`.
- Tombol `Tambah lahan` → modal: nama, luas (ha), deskripsi, status → `Simpan` → baris baru + toast `Lahan baru disimpan.`

**Interaksi**: cari menyaring nama; toggle status mengubah badge → toast `Status Lahan Ground diubah menjadi Nonaktif.`; klik baris membuka drawer.

**Checklist penerimaan**
- [ ] Grup sidebar `Master Camp` muncul dengan 6 item; `Lahan` aktif dan layar bisa dibuka.
- [ ] Tabel lahan persis 3 baris di atas; angka memakai font mono.
- [ ] Drawer & modal berfungsi.
- [ ] Tidak ada gradient selain sidebar; tidak ada `rounded-3xl`/`backdrop-blur`.

**Kalimat perbaikan**
> Rapikan layar Lahan: tabel putih border `#E0E9F6` radius 16px, header kecil uppercase muted, angka rata kanan font mono. Drawer kanan 420px untuk detail lahan + daftar spot.

---

# PROMPT 2 — Spot (grup Master Camp)

Tambahkan layar **Spot** di grup `Master Camp`, setelah `Lahan`.

**Menu & header**
- Item sidebar `Spot` (ikon `MapPin`) sudah ada di grup `Master Camp`.
- Breadcrumb `Lembayung Pinus / Master Camp / Spot`, H1 `Spot`, subjudul `Kelompok kavling di dalam satu lahan.` Kanan: tombol utama `Tambah spot`.

**3 kartu ringkasan putih**: `Spot` → `3` · `Kavling` → `4` · `Kapasitas` → `18`.

**Toolbar**: input cari `Cari spot...`, select lahan `Semua lahan`.

**Tabel** — `Spot` | `Lahan` | `Kavling` | `Kapasitas` | `Status` | `Aksi`
| Spot | Lahan | Kavling | Kapasitas | Status |
|---|---|---|---|---|
| Spot A | Lahan Pinus | 2 kavling | 8 | Aktif |
| Spot B | Lahan Cemara | 1 kavling | 6 | Aktif |
| Spot C | Lahan Ground | 1 kavling | 8 | Aktif |
- Klik baris → drawer kanan 420px: nama spot, lahan, daftar kavling di spot itu (Pinus 01 · Pinus 02; Cemara 03; Ground A) dengan kapasitas & harga, catatan, footer `Simpan`.
- `Tambah spot` → modal: nama, lahan (select), catatan → toast `Spot baru disimpan.`

**Interaksi**: cari + filter lahan menyaring tabel; toggle status → toast.

**Checklist penerimaan**
- [ ] Layar `Spot` bisa dibuka dari grup Master Camp.
- [ ] Tabel persis 3 baris di atas; hubungan spot → lahan → kavling jelas.
- [ ] Tidak ada gradient selain sidebar.

**Kalimat perbaikan**
> Buat tabel Spot rapi: kolom `Lahan` menampilkan nama lahan sebagai teks biasa, kolom `Kavling` pakai font mono. Drawer detail berisi daftar kavling di spot itu.

---

# PROMPT 3 — Kavling (grup Master Camp)

Tambahkan layar **Kavling** di grup `Master Camp`, setelah `Spot`.

**Menu & header**
- Item sidebar `Kavling` (ikon `BedDouble`) sudah ada di grup `Master Camp`.
- Breadcrumb `Lembayung Pinus / Master Camp / Kavling`, H1 `Kavling`, subjudul `Unit kavling yang bisa dipesan tamu.` Kanan: tombol utama `Tambah kavling`.

**4 kartu ringkasan putih**: `Kavling` → `4` · `Kapasitas` → `18` · `Aktif` → `3` · `Penuh` → `1`.

**Tabel** — `Kavling` | `Lahan · Spot` | `Kapasitas` | `Harga dasar/malam` | `Sisa` | `Status` | `Aksi`
| Kavling | Lahan · Spot | Kapasitas | Harga | Sisa | Status |
|---|---|---|---|---|---|
| Pinus 01 | Lahan Pinus · Spot A | 4 | Rp450.000 | 2 | Aktif |
| Pinus 02 | Lahan Pinus · Spot A | 4 | Rp420.000 | 1 | Aktif |
| Cemara 03 | Lahan Cemara · Spot B | 6 | Rp380.000 | 3 | Aktif |
| Ground A | Lahan Ground · Spot C | 8 | Rp300.000 | 0 | Penuh |
- Badge `Aktif` hijau, `Penuh` abu. Nominal font mono, rata kanan. Aksi: ikon pensil (ubah) + toggle aktif/nonaktif.
- Klik baris → drawer kanan 420px: ilustrasi SVG placeholder, nama kavling, lahan · spot, kapasitas, harga dasar, chip fasilitas (Pinus 01: `Listrik`, `Dekat toilet`, `Api unggun`; Pinus 02: `Listrik`, `Meja piknik`, `Air bersih`; Cemara 03: `Area luas`, `View lembah`, `Parkir dekat`; Ground A: `Area luas`, `Parkir dekat`), catatan, status, footer `Simpan` + `Nonaktifkan`.
- Tombol `Tambah kavling` → modal: nama, lahan · spot (select), kapasitas, harga dasar/malam, fasilitas (checkbox dari daftar fasilitas), catatan → toast `Kavling baru disimpan.`

**Interaksi**: cari menyaring nama; toggle status mengubah badge → toast `Status Pinus 01 diubah menjadi Nonaktif.`

**Checklist penerimaan**
- [ ] Tabel kavling persis 4 baris di atas; angka & harga font mono.
- [ ] Drawer menampilkan chip fasilitas yang benar per kavling.
- [ ] Hierarki lahan → spot → kavling terlihat jelas.
- [ ] Tidak ada gradient selain sidebar.

**Kalimat perbaikan**
> Rapikan layar Kavling: semua kartu putih border `#E0E9F6` radius 16px, tanpa gradient. Tabel memakai header kecil uppercase muted, angka rata kanan font mono. Tambahkan chip fasilitas di drawer.

---

# PROMPT 4 — Paket (grup Master Camp)

Tambahkan layar **Paket** di grup `Master Camp`, setelah `Kavling`.

**Menu & header**
- Item sidebar `Paket` (ikon `Package`) sudah ada di grup `Master Camp`.
- Breadcrumb `Lembayung Pinus / Master Camp / Paket`, H1 `Paket`, subjudul `Paket perlengkapan camping yang bisa dipilih tamu.` Kanan: tombol utama `Tambah paket`.

**3 kartu sejajar**
- `Paket Tenda Lengkap` — `Rp150.000/malam` — badge `Paling diminati` — `Tenda dome 4 orang, 2 matras, sleeping bag, lampu tenda.` — daftar isi: `1 tenda dome`, `2 matras`, `2 sleeping bag`, `1 lampu tenda`.
- `Bawa Tenda Sendiri` — `Gratis` — `Hanya kavling. Cocok jika kamu sudah punya perlengkapan camping.`
- `Paket Glamping` — `Rp350.000/malam` — badge `Nyaman tanpa repot` — `Tenda bell, kasur, bantal, meja, dan kursi lipat.`
- Tiap kartu: toggle `Tampil di halaman publik` (semua aktif) + tombol `Ubah`.
- Kartu `Tambah paket` dashed di akhir grid.

**Modal Ubah paket**: nama paket, harga/malam, isi paket (daftar bisa tambah/hapus baris), deskripsi, toggle tampil → `Simpan` → toast `Paket Paket Tenda Lengkap disimpan.`

**Checklist penerimaan**
- [ ] Tiga kartu paket persis data di atas; badge benar.
- [ ] Toggle & modal berfungsi.
- [ ] Tidak ada gradient selain sidebar.

**Kalimat perbaikan**
> Buat kartu Paket putih border `#E0E9F6` radius 16px tanpa gradient; harga pakai font mono; daftar isi pakai bullet kecil; toggle `Tampil di halaman publik` di kiri bawah kartu.

---

# PROMPT 5 — Fasilitas (grup Master Camp)

Tambahkan layar **Fasilitas** di grup `Master Camp`, setelah `Paket`.

**Menu & header**
- Item sidebar `Fasilitas` (ikon `Sparkles`) sudah ada di grup `Master Camp`.
- Breadcrumb `Lembayung Pinus / Master Camp / Fasilitas`, H1 `Fasilitas`, subjudul `Fasilitas kavling, tenda, dan alat sewa.` Kanan: tombol utama `Tambah fasilitas`.

**Toolbar tab segmented**: `Fasilitas kavling` | `Tenda & Alat` + input cari `Cari nama...` di kanan.

**Tab Fasilitas kavling** — tabel: `Fasilitas` | `Dipakai di` | `Status` | `Aksi`
| Fasilitas | Dipakai di | Status |
|---|---|---|
| Listrik | 2 kavling | Aktif |
| Dekat toilet | 1 kavling | Aktif |
| Api unggun | 1 kavling | Aktif |
| Meja piknik | 1 kavling | Aktif |
| Air bersih | 1 kavling | Aktif |
| Area luas | 2 kavling | Aktif |
| View lembah | 1 kavling | Aktif |
| Parkir dekat | 2 kavling | Aktif |

**Tab Tenda & Alat** — tabel: `Nama` | `Jenis` | `Stok` | `Harga` | `Status`
| Nama | Jenis | Stok | Harga | Status |
|---|---|---|---|---|
| Tenda Dome 4P | Tenda | 12 | — | Aktif |
| Tenda Bell 2P | Tenda | 4 | — | Aktif |
| Tenda Dome 2P | Tenda | 6 | — | Aktif |
| Extra Bed | Alat sewa | 3 | Rp75.000/malam | Aktif |
| Paket BBQ | Alat sewa | 12 | Rp125.000/paket | Aktif |

- Catatan kecil di bawah tabel: `Fasilitas kavling tampil sebagai chip di drawer kavling dan halaman detail publik. Tenda & Alat dipakai di paket dan add-on.`
- `Tambah fasilitas` → modal: nama, jenis (Fasilitas kavling / Tenda / Alat sewa), stok (untuk tenda/alat), harga → toast `Fasilitas baru disimpan.`

**Interaksi**: pindah tab; cari menyaring nama di tab aktif; toggle status → toast.

**Checklist penerimaan**
- [ ] Dua tab berfungsi; data persis tabel di atas.
- [ ] `Extra Bed` dan `Paket BBQ` tetap muncul (sama dengan add-on di form booking).
- [ ] Tidak ada gradient selain sidebar.

**Kalimat perbaikan**
> Pisahkan layar Fasilitas jadi dua tab: `Fasilitas kavling` (tabel nama + dipakai di + status) dan `Tenda & Alat` (nama, jenis, stok, harga, status). Semua angka pakai font mono.

---

# PROMPT 6 — Voucher (grup Master Camp)

Tambahkan layar **Voucher** di grup `Master Camp`, setelah `Fasilitas`.

**Menu & header**
- Item sidebar `Voucher` (ikon `TicketPercent`) sudah ada di grup `Master Camp`.
- Breadcrumb `Lembayung Pinus / Master Camp / Voucher`, H1 `Voucher`, subjudul `Kelola kode voucher dan promo booking.` Kanan: tombol utama `Tambah voucher`.

**4 kartu ringkasan putih**: `Voucher aktif` → `2` · `Terpakai` → `16` · `Dijadwalkan` → `1` · `Kedaluwarsa` → `1`.

**Tab status**: `Semua 4` | `Aktif 2` | `Dijadwalkan 1` | `Kedaluwarsa 1`.

**Tabel** — `Kode` | `Nama` | `Tipe` | `Nilai` | `Min. transaksi` | `Kuota` | `Berlaku s/d` | `Status` | `Aksi`
| Kode | Nama | Tipe | Nilai | Min | Kuota | Berlaku s/d | Status |
|---|---|---|---|---|---|---|---|
| PROMO10 | Diskon 10% | Persen | 10% (maks Rp100.000) | Rp500.000 | 50 (12 terpakai) | 30 Jun 2026 | Aktif |
| WEEKEND5 | Potongan Weekend | Nominal | Rp50.000 | Rp400.000 | 30 (4 terpakai) | 28 Jun 2026 | Aktif |
| LIBURANJUNI | Promo Libur Juni | Persen | 15% (maks Rp150.000) | Rp750.000 | 20 | 1 Jul 2026 | Dijadwalkan |
| OLDPROMO | Promo Lama | Nominal | Rp25.000 | — | — | 31 Mei 2026 | Kedaluwarsa |
- Kode memakai font mono; badge status: Aktif hijau, Dijadwalkan biru, Kedaluwarsa abu.
- Tombol `Tambah voucher` → modal: kode, nama, tipe (Persen/Nominal), nilai, maksimum diskon, min transaksi, kuota, tanggal mulai–selesai, toggle `Boleh digabung`. Simpan → toast `Voucher PROMO10 disimpan.`
- Klik baris → drawer kanan 420px: ringkasan voucher + `3 pemakaian terakhir` (dummy: kode booking, tamu, nominal potongan, tanggal).

**Interaksi**: tab status & cari `Cari kode voucher...` menyaring tabel; simpan toast.

**Checklist penerimaan**
- [ ] Layar Voucher ada di grup Master Camp; tabel persis 4 baris di atas.
- [ ] Modal tambah voucher berfungsi; kode memakai font mono.
- [ ] Tidak ada gradient selain sidebar.

**Kalimat perbaikan**
> Ganti nama tab Promo menjadi Voucher; kolom `Kode` pakai font mono; badge `Aktif` hijau, `Dijadwalkan` biru, `Kedaluwarsa` abu; tombol utama `Tambah voucher`.

---

# PROMPT 7 — Pengaturan Toko (grup Pengaturan)

Buat grup sidebar baru **Pengaturan** di paling bawah (setelah grup `Lainnya`) dan layar pertamanya **Pengaturan Toko**.

**Menu & header**
- Grup sidebar baru `Pengaturan` berisi 9 item berurutan: `Pengaturan Reservasi`, `Pengaturan Tampilan`, `Pengaturan Toko`, `Pengguna`, `Peran & Izin`, `Template Pesan Toko`, `Pengaturan Laporan`, `Pengaturan Pembayaran`, `Pengaturan Notifikasi`. Ikon lucide: `CalendarCog`, `Palette`, `Store`, `Users`, `ShieldCheck`, `MessageSquareText`, `FileBarChart`, `CreditCard`, `BellRing`.
- Hapus placeholder `Pengaturan (Segera)` lama di grup `Lainnya`.
- Layar aktif: `Pengaturan Toko`. Breadcrumb `Lembayung Pinus / Pengaturan / Pengaturan Toko`, H1 `Pengaturan Toko`, subjudul `Profil usaha, alamat, dan kontak yang tampil di halaman publik.`
- Kanan: badge `Outlet Cikole` + tombol utama `Simpan perubahan` (disabled kalau belum ada perubahan).

**Kartu `Profil toko`** — form dua kolom: Nama outlet `Lembayung Pinus` · Kode outlet `CIK-01` · Alamat `Jl. Tangkuban Perahu KM 8, Cikole, Lembang` · Kota `Bandung Barat` · Provinsi `Jawa Barat` · Telepon `022-1234-5678` · Email `halo@lembayungpinus.id` · Jam operasional `08.00–20.00` · Zona waktu `Asia/Jakarta (WIB)` · Mata uang `IDR — Rupiah`.
**Kartu `Kontak & sosial`**: WhatsApp admin `0812-0000-0001`, Instagram `@lembayungpinus`.
**Kartu `Catatan publik`**: textarea `Parkir gratis. Check-in mulai 14.00 WIB.`
**Kartu `Status outlet`**: toggle `Outlet aktif` (aktif).

**Interaksi**: mengubah field memunculkan penanda kecil `Belum disimpan` di header; `Simpan perubahan` → toast `Pengaturan toko disimpan.`; validasi ringan email & telepon.

**Checklist penerimaan**
- [ ] Grup `Pengaturan` ada di paling bawah dengan 9 item; placeholder lama hilang.
- [ ] Nilai field persis seperti di atas; simpan memberi toast.
- [ ] Tidak ada gradient selain sidebar.

**Kalimat perbaikan**
> Buat layar Pengaturan Toko satu kolom kartu-kartu putih: Profil toko, Kontak & sosial, Catatan publik, Status outlet. Label field 11px uppercase muted; input tinggi 40px; tombol `Simpan perubahan` di kanan header.

---

# PROMPT 8 — Pengaturan Reservasi (grup Pengaturan)

Tambahkan layar **Pengaturan Reservasi** di grup `Pengaturan`.

**Header**: breadcrumb `Lembayung Pinus / Pengaturan / Pengaturan Reservasi`, H1 `Pengaturan Reservasi`, subjudul `Jam, kebijakan, dan aturan booking camp.` Kanan: tombol utama `Simpan perubahan`.

**Kartu `Jam & durasi`**
- Check-in `14:00` · Check-out `12:00` · Minimum stay `1 malam` · Minimum stay weekend `2 malam` · Grace keterlambatan `1×24 jam`

**Kartu `Pembayaran booking`**
- DP `50%` untuk booking > H-3 · Full payment mulai H-3 · Batas bayar DP (upload bukti) `24 jam` · Pelunasan `H-3 23:59`

**Kartu `Dokumen tamu`**
- KTP `Opsional` (select: Wajib / Opsional) · Retensi KTP `90 hari`

**Kartu `Kebijakan refund`** — tabel: `Kondisi` | `Refund`
| H-7 atau lebih | 100% |
| H-3 s/d H-6 | 50% |
| Kurang dari H-3 | 0% |
| No-show | 0% |
| Dibatalkan outlet / force majeure | 100% |
- Di bawah tabel: `Batas approval refund 2` `Rp1.000.000` · `SLA refund` `7 hari kerja`

**Interaksi**: semua field bisa diedit; `Simpan perubahan` → toast `Pengaturan reservasi disimpan.`; angka & jam pakai font mono.

**Checklist penerimaan**
- [ ] Nilai default persis di atas (DP 50%, check-in 14:00, KTP opsional, batas approval Rp1.000.000).
- [ ] Tabel refund 5 baris sesuai.
- [ ] Tidak ada gradient selain sidebar.

**Kalimat perbaikan**
> Susun Pengaturan Reservasi jadi 4 kartu putih bertumpuk: Jam & durasi, Pembayaran booking, Dokumen tamu, Kebijakan refund. Label kecil uppercase muted di atas tiap input; tombol Simpan di header.

---

# PROMPT 9 — Pengaturan Pembayaran (grup Pengaturan)

Tambahkan layar **Pengaturan Pembayaran** di grup `Pengaturan`.

**Header**: breadcrumb `Lembayung Pinus / Pengaturan / Pengaturan Pembayaran`, H1 `Pengaturan Pembayaran`, subjudul `Mode pembayaran, QRIS, dan aturan bukti bayar.` Kanan: tombol utama `Simpan perubahan`.

**Kartu `Mode pembayaran`** — dua radio card:
- `qr_proof` (terpilih, badge hijau `Aktif`) — `Tamu unggah bukti, finance verifikasi.`
- `qr_dynamic` (radio nonaktif, badge `Segera`).

**Kartu `QRIS statis`**: Nama merchant `LEMBAYUNG PINUS` · NMID `ID1026•••••` · Kode unik `3 digit` · Expiry upload bukti `24 jam` · Maks. ukuran bukti `5 MB`; kotak preview QR placeholder SVG di kanan; tombol sekunder `Unggah ulang QR`.
**Kartu `Transfer manual`** (opsional, toggle nonaktif): bank, nomor rekening, nama pemilik.
**Kotak catatan**: `Semua pembayaran diverifikasi manual oleh finance pada MVP. Setiap perubahan tercatat di payment ledger.`

**Interaksi**: pilih mode → toast; simpan → toast `Pengaturan pembayaran disimpan.`

**Checklist penerimaan**
- [ ] Mode `qr_proof` terpilih dan `qr_dynamic` berlabel `Segera`.
- [ ] Field QRIS persis di atas.
- [ ] Tidak ada gradient selain sidebar.

**Kalimat perbaikan**
> Buat kartu mode pembayaran sebagai radio card putih; yang terpilih border `#1D4ED8` 1.5px + latar `#F8FBFF`. Field QRIS dalam kartu putih biasa; preview QR pakai SVG.

---

# PROMPT 10 — Pengaturan Notifikasi (grup Pengaturan)

Tambahkan layar **Pengaturan Notifikasi** di grup `Pengaturan`.

**Header**: breadcrumb `Lembayung Pinus / Pengaturan / Pengaturan Notifikasi`, H1 `Pengaturan Notifikasi`, subjudul `Kanal WhatsApp dan email untuk pesan otomatis.` Kanan: tombol utama `Simpan perubahan`.

**Kartu `WhatsApp GOWA`**: badge hijau `Terhubung` · device `HP Pos Cikole` · nomor `0812-0000-0001` · tombol sekunder `Uji kirim`.
**Kartu `Email`**: alamat pengirim `voss@lembayungpinus.id` · toggle `Aktif` · tombol sekunder `Uji kirim`.
**Kartu `Pengingat H-1`**: jam kirim `08:00` · toggle `Aktif`.

**Tabel `Template notifikasi`** — kolom: `Template` | `WhatsApp` | `Email` | `Status`
| Booking dibuat | ✓ | ✓ | Aktif |
| Pembayaran diterima | ✓ | ✓ | Aktif |
| Pengingat H-1 | ✓ | ✓ | Aktif |
| Refund selesai | ✓ | ✓ | Aktif |
| Bukti ditolak | ✓ | — | Nonaktif |
- Di bawah tabel: tautan `Edit isi pesan → Template Pesan Toko`.

**Interaksi**: toggle kanal; `Uji kirim` → toast `Pesan uji dikirim ke 0812-0000-0001.`; simpan → toast `Pengaturan notifikasi disimpan.`

**Checklist penerimaan**
- [ ] Kartu WhatsApp, Email, Pengingat H-1 dan tabel 5 baris ada.
- [ ] Toggle & tombol uji memberi respons.
- [ ] Tidak ada gradient selain sidebar.

**Kalimat perbaikan**
> Tampilkan status GOWA sebagai badge hijau `Terhubung`; tabel template notifikasi pakai centang di kolom WhatsApp dan Email; tambahkan tautan ke Template Pesan Toko.

---

# PROMPT 11 — Template Pesan Toko (grup Pengaturan)

Tambahkan layar **Template Pesan Toko** di grup `Pengaturan`.

**Header**: breadcrumb `Lembayung Pinus / Pengaturan / Template Pesan Toko`, H1 `Template Pesan Toko`, subjudul `Isi pesan WhatsApp dan email yang dikirim otomatis.` Kanan: tombol utama `Tambah template`.

**Layout 2 kolom (280px + 1fr)**
Kiri — daftar template (kartu putih, item bisa diklik):
1. `Booking dibuat` · kode `booking_created` · aktif
2. `Pembayaran diterima` · kode `payment_received` · aktif
3. `Pengingat H-1` · kode `reminder_h1` · aktif
4. `Refund selesai` · kode `refund_done` · aktif
5. `Bukti ditolak` · kode `proof_rejected` · nonaktif

Kanan — editor template terpilih (`Booking dibuat`):
- Field: Nama template `Booking dibuat`, Kode `booking_created`, kanal checkboxes `WhatsApp` ✓ + `Email` ✓, Subjek email `Booking {{kode_booking}} diterima`.
- Textarea isi pesan:
  `Halo {{nama_tamu}}, terima kasih sudah booking di Lembayung Pinus. Kode booking kamu {{kode_booking}} untuk {{kavling}} tanggal {{checkin}}–{{checkout}}. Total {{total}}. E-tiket: {{link_e_tiket}}`
- Baris chip variabel (klik untuk menyisipkan): `{{nama_tamu}}`, `{{kode_booking}}`, `{{kavling}}`, `{{checkin}}`, `{{checkout}}`, `{{total}}`, `{{sisa_pelunasan}}`, `{{link_e_tiket}}`.
- Pratinjau gelembung WhatsApp hijau lembut di kanan bawah + pratinjau email kecil.
- Footer: tombol utama `Simpan template`, tombol sekunder `Kirim uji` → toast `Template Booking dibuat disimpan.`

**Checklist penerimaan**
- [ ] Daftar 5 template + editor berfungsi (klik item mengganti isi editor).
- [ ] Chip variabel & pratinjau tampil.
- [ ] Tidak ada gradient selain sidebar.

**Kalimat perbaikan**
> Buat Template Pesan Toko dua kolom: daftar template di kiri, editor di kanan. Chip variabel `{{nama_tamu}}` dan sejenisnya tampil sebagai badge biru lembut; pratinjau gelembung WA pakai hijau lembut `#ECFDF5`.

---

# PROMPT 12 — Pengaturan Tampilan (grup Pengaturan)

Tambahkan layar **Pengaturan Tampilan** di grup `Pengaturan`.

**Header**: breadcrumb `Lembayung Pinus / Pengaturan / Pengaturan Tampilan`, H1 `Pengaturan Tampilan`, subjudul `Branding dan tampilan halaman booking publik.` Kanan: tombol utama `Simpan perubahan`.

**Kartu `Branding`**: Nama brand `Lembayung Pinus` · Tagline `Camping nyaman, booking tanpa antre.` · Warna aksen `#1D4ED8` (swatch + hex, pilihan swatch biru `#1D4ED8`, hijau `#047857`, navy `#0B235A`) · unggah logo placeholder (SVG) · unggah favicon placeholder.
**Kartu `Halaman publik`**: Judul hero `Camping nyaman, booking tanpa antre.` · deskripsi hero `Pilih tanggal, kavling, dan paket tenda dalam satu alur. Harga langsung terlihat, pembayaran QRIS, lalu tunjukkan e-tiket saat datang.` · toggle `Tampilkan harga` (aktif) · toggle `Tampilkan sisa kavling` (aktif) · toggle `Tampilkan rating 4.9 · 320+ ulasan` (aktif).
**Kartu `Pratinjau`** — kartu kecil: header publik dengan brand, tagline, tombol aksen memakai warna terpilih.

**Interaksi**: pilih swatch warna mengubah tombol pratinjau; simpan → toast `Pengaturan tampilan disimpan.`

**Checklist penerimaan**
- [ ] Kartu Branding, Halaman publik, Pratinjau ada; nilai persis di atas.
- [ ] Warna aksen `#1D4ED8` tampil sebagai swatch.
- [ ] Tidak ada gradient selain sidebar.

**Kalimat perbaikan**
> Buat Pengaturan Tampilan dengan kartu Branding (nama brand, tagline, swatch warna aksen, logo placeholder) dan kartu Pratinjau kecil di kanan yang ikut berubah saat warna dipilih.

---

# PROMPT 13 — Pengguna (grup Pengaturan)

Tambahkan layar **Pengguna** di grup `Pengaturan`.

**Header**: breadcrumb `Lembayung Pinus / Pengaturan / Pengguna`, H1 `Pengguna`, subjudul `Kelola staf dan akun yang bisa mengakses dashboard outlet.` Kanan: tombol utama `Undang pengguna`.

**3 kartu ringkasan putih**: `5 pengguna` · `4 aktif` · `1 nonaktif`.

**Toolbar**: input cari `Cari nama atau email...`, select peran `Semua peran`, select status `Semua status`.

**Tabel** — `Nama` | `Email` | `Peran` | `Outlet` | `Status` | `Aksi`
- Adi Pratama · adi@lembayungpinus.id · Admin outlet · Cikole · Aktif
- Rina Kartika · rina@lembayungpinus.id · Finance · Semua outlet · Aktif
- Siti Rahma · siti@lembayungpinus.id · Front desk · Cikole · Aktif
- Yoga Prasetya · yoga@lembayungpinus.id · Tenant owner · Semua outlet · Aktif
- Bagus Wibowo · bagus@lembayungpinus.id · Kitchen & gudang · Cikole · Nonaktif
- Badge `Aktif` hijau, `Nonaktif` abu. Aksi: `Ubah peran` (select) + `Nonaktifkan`.
- Catatan kecil: `Hak akses tiap peran diatur di halaman Peran & Izin.`

**Modal `Undang pengguna`**: nama, email, peran (select), outlet (select), tombol `Kirim undangan` → toast `Undangan dikirim ke email staf.`

**Checklist penerimaan**
- [ ] Tabel 5 baris sesuai data; cari & filter berfungsi.
- [ ] Modal undangan berfungsi.
- [ ] Tidak ada gradient selain sidebar.

**Kalimat perbaikan**
> Buat layar Pengguna: tabel staf 5 baris dengan badge status, kolom peran berupa teks; tombol `Undang pengguna` membuka modal nama, email, peran, outlet.

---

# PROMPT 14 — Peran & Izin (grup Pengaturan)

Tambahkan layar **Peran & Izin** di grup `Pengaturan`.

**Header**: breadcrumb `Lembayung Pinus / Pengaturan / Peran & Izin`, H1 `Peran & Izin`, subjudul `Atur hak akses setiap peran pengguna.` Kanan: tombol utama `Tambah peran`.

**3 kartu ringkasan**: `5 peran` · `14 izin` · `5 pengguna`.

**Kartu `Daftar peran`** (kiri, 220px, list bisa diklik): `Tenant owner` · `Admin outlet` · `Front desk` · `Finance` · `Kitchen & gudang` — masing-masing dengan jumlah pengguna & izin.

**Matriks izin** (kartu besar, tabel centang): kolom peran `Tenant owner` · `Admin outlet` · `Front desk` · `Finance` · `Kitchen & gudang`; baris permission:
`booking.create`, `booking.cancel`, `booking.reschedule`, `checkin.scan`, `payment.verify`, `payment.reconcile`, `refund.review`, `refund.approve`, `pricing.manage`, `catalog.manage`, `flow.manage`, `staff.manage`, `report.view`, `audit.view`.
- Isi centang: `Tenant owner` semua ✓; `Admin outlet` semua ✓ kecuali `refund.approve` dan `staff.manage`; `Front desk` hanya `booking.create` dan `checkin.scan`; `Finance` hanya `payment.verify`, `payment.reconcile`, `refund.review`, `refund.approve`, `report.view`; `Kitchen & gudang` semua kosong.
- Kotak catatan di bawah: `Anti-escalation: tidak bisa memberi izin yang tidak dimiliki; owner terakhir tidak bisa diubah; aksi sensitif wajib alasan dan masuk audit.`

**Modal `Tambah peran`**: nama peran, salin izin dari (select), deskripsi → toast `Peran baru disimpan.`
**Interaksi**: klik nama peran menyorot kolomnya; toggle centang; `Simpan` → toast `Izin peran Finance disimpan.`

**Checklist penerimaan**
- [ ] Matriks izin 14 baris × 5 peran ada; centang sesuai aturan di atas.
- [ ] Kotak catatan anti-escalation tampil.
- [ ] Tidak ada gradient selain sidebar.

**Kalimat perbaikan**
> Buat matriks izin Peran & Izin: tabel centang dengan kolom peran dan baris nama izin (font mono kecil), header kolom uppercase muted. Tambahkan catatan anti-escalation di bawah kartu.

---

# PROMPT 15 — Pengaturan Laporan (grup Pengaturan)

Tambahkan layar **Pengaturan Laporan** di grup `Pengaturan`.

**Header**: breadcrumb `Lembayung Pinus / Pengaturan / Pengaturan Laporan`, H1 `Pengaturan Laporan`, subjudul `Kop laporan, periode, komponen, dan jadwal kirim.` Kanan: tombol utama `Simpan perubahan`.

**Kartu `Kop laporan`**: Nama usaha `Lembayung Pinus` · Alamat `Jl. Tangkuban Perahu KM 8, Cikole, Lembang` · Telepon `022-1234-5678` · logo placeholder SVG · catatan kaki `Laporan dibuat otomatis oleh VOSS`.
**Kartu `Periode & jadwal`**: Periode default select `Bulanan` (Harian / Mingguan / Bulanan) · Tanggal mulai `1` · Jam kirim `08:00` · Zona waktu `Asia/Jakarta (WIB)` · toggle `Kirim otomatis` (aktif) · Penerima email chips `owner@lembayungpinus.id`, `rina@lembayungpinus.id`.
**Kartu `Komponen laporan`** (checkbox): `Ringkasan pendapatan` ✓ · `Okupansi` ✓ · `Per kavling` ✓ · `Per paket` ✓ · `Sumber booking` ✓ · `Daftar refund` ☐ · `Daftar tamu` ☐.
**Kartu `Format`**: toggle `PDF` ✓ · `CSV` ✓.
**Kartu `Jadwal laporan`** — tabel: `Jadwal` | `Periode` | `Jam` | `Penerima` | `Status` → `Laporan bulanan` · `Tanggal 1` · `08:00` · `2 penerima` · `Aktif`.
**Pratinjau kop**: kotak kecil `LEMBAYUNG PINUS — Laporan Pendapatan · 1–16 Juni 2026`.

**Interaksi**: simpan → toast `Pengaturan laporan disimpan.`; toggle komponen langsung mengubah pratinjau.

**Checklist penerimaan**
- [ ] Kartu Kop laporan, Periode & jadwal, Komponen laporan, Format, Jadwal laporan ada.
- [ ] Nilai default persis di atas.
- [ ] Tidak ada gradient selain sidebar.

**Kalimat perbaikan**
> Buat Pengaturan Laporan dengan kartu `Kop laporan` (nama, alamat, logo placeholder), `Periode & jadwal`, `Komponen laporan` (checkbox), `Format` (PDF/CSV), dan tabel `Jadwal laporan`. Tambahkan pratinjau kop kecil di kanan.

---

# PROMPT 16 — Verifikasi Pembayaran (Keuangan)

Ganti placeholder `Verifikasi Pembayaran` (hapus label `Segera`) menjadi layar penuh.

**Header**
- Breadcrumb `Lembayung Pinus / Keuangan / Verifikasi Pembayaran`, H1 `Verifikasi Pembayaran`, subjudul `Periksa bukti QRIS yang diunggah tamu, cocokkan nominal, lalu terima atau tolak.`
- Kanan: badge putih border `Finance · Rina Kartika` + tombol sekunder `Ekspor CSV`.

**KPI strip (4 kartu)**
1. Kartu utama navy gradient (`from-[#0B2A6F] via-[#1342A3] to-[#1D4ED8]`, teks putih): `Menunggu verifikasi` → `Rp675.123` → `1 bukti · menunggu keputusan`.
2. Putih: `Cocok hari ini` → `3 pembayaran` → `Rp2.585.246`.
3. Putih: `Unmatched` → `1 event` → `perlu dicocokkan`.
4. Putih: `Total hari ini` → `Rp6.985.861` → `ledger vs mutasi cocok`.

**Tab status**: `Menunggu verifikasi 1` | `Riwayat` | `Rekonsiliasi` | `Unmatched 1`.

**Tab Menunggu verifikasi** — grid 2 kolom (1fr + 420px).
Kiri: daftar kartu (klik memilih):
1. `LP-2406-031` · Alya Rahmawati · `Rp675.123` · badge `DP 50%` · file `bukti-transfer-alya.jpg` · `16 Jun 2026 · 09:12` · badge `Menunggu verifikasi` · terpilih.
2. `LP-2406-034` · Rani Saputra · `Rp450.123` · `DP 50%` · `bukti-transfer-rani.png` · `16 Jun 2026 · 10:05` · `Menunggu verifikasi`.
Kanan (detail yang terpilih):
- Header: kode booking + badge status.
- Data tamu: nama, HP, kavling, tanggal, paket, add-on.
- Ringkasan pembayaran: `Total tagihan Rp1.350.123` · `Kode unik Rp123` · `Nominal harus dibayar Rp675.123` · `Dibayar menurut bukti Rp675.123` · `Selisih Rp0` badge hijau `Cocok`.
- Bukti: kotak thumbnail placeholder SVG + nama file + tombol `Lihat penuh`.
- Riwayat singkat (timeline): `Reservasi dibuat 16 Jun · 09:05`, `Bukti diunggah 16 Jun · 09:12`.
- Footer aksi: `Terima pembayaran` (utama), `Tolak` (merah lembut), `Minta bukti ulang` (sekunder).
- **Aturan prototipe**: saat `Terima pembayaran` → status reservasi menjadi `Terkonfirmasi`, tambah `paidAmount` hanya sebesar yang dibayar (`Rp675.123`), `paymentStatus` tetap `DP 50%` — **jangan** menandai `Lunas` dan jangan isi `paidAmount = totalAmount`. Toast: `Pembayaran Alya Rahmawati diterima. E-tiket dikirim via WhatsApp & email.`
- `Tolak` → modal kecil: pilihan alasan (`Nominal tidak cocok`, `Bukti tidak jelas`, `Bukan bukti QRIS`) + catatan → toast `Bukti pembayaran ditolak.`

**Tab Riwayat** — tabel: Waktu | Kode booking | Tamu | Nominal | Hasil | Petugas. 4 baris contoh: `16 Jun 09:40 · LP-2406-029 · Siti Nurhaliza · Rp1.140.123 · Diterima · Rina Kartika`, dst.

**Tab Rekonsiliasi** — kartu ringkasan `16 Jun 2026 · Ledger Rp6.985.861 · Mutasi bank Rp6.985.861 · Selisih Rp0` + badge hijau `Cocok`; tabel: `Tanggal | Ledger | Mutasi | Selisih | Status | Aksi`:
- 16 Jun 2026 · Rp6.985.861 · Rp6.985.861 · Rp0 · `Cocok`
- 15 Jun 2026 · Rp2.100.000 · Rp2.100.000 · Rp0 · `Cocok`
- 14 Jun 2026 · Rp1.650.000 · Rp1.600.000 · Rp50.000 · `Selisih` · tombol `Telusuri`
- Tombol sekunder `Impor mutasi`.

**Tab Unmatched** — 2 kartu:
- `EV-0616-004` · QRIS `Rp1.000.121` · 16 Jun · 09:40 · `Tidak ada intent cocok` → tombol `Cocokkan manual`, `Tandai penyesuaian`.
- `EV-0616-002` · QRIS `Rp500.000` · 16 Jun · 08:15 · `Nominal tidak cocok dengan LP-2406-030 (Rp1.460.123)` → tombol yang sama.
- Kotak catatan: `Unmatched = event pembayaran yang belum bisa ditautkan ke booking. Selesaikan dengan alasan; semua tindakan masuk audit.`

**Checklist penerimaan**
- [ ] Placeholder `Verifikasi Pembayaran` diganti layar penuh, badge `Segera` hilang.
- [ ] 4 tab berfungsi; memilih kartu mengganti panel detail.
- [ ] `Terima pembayaran` tidak menandai `Lunas` untuk pembayaran DP.
- [ ] Hanya satu kartu KPI gradient di layar ini.

**Kalimat perbaikan**
> Pada aksi Terima pembayaran, paidAmount hanya ditambah sebesar nominal bukti dan paymentStatus tetap `DP 50%`. Jangan ubah ke Lunas.

---

# PROMPT 17 — Harga & Kalender Harga

Tambahkan layar admin baru **Harga & Kalender Harga**.

**Menu & header**
- Item sidebar baru di grup `Operasional`, setelah `Scan QR & Check-in`: label `Harga & Kalender Harga`, ikon `BadgePercent` atau `CalendarRange`.
- Header: breadcrumb `Lembayung Pinus / Operasional / Harga`, H1 `Harga & Kalender Harga`, subjudul `Atur tarif dasar per kavling, kalender harga, dan pajak.` Kanan: tombol utama `Tambah rate plan`.
- Catatan: tab `Promo` sudah pindah ke menu `Voucher` di grup Master Camp — jangan buat tab Promo di sini.

**Toolbar tab**: `Rate plan` | `Kalender harga` | `Pajak & service`.

**Tab Rate plan** — 2 kartu:
1. `Tarif Reguler 2026` · badge hijau `Aktif` · `Semua kavling` · baris: `Weekday Rp450.000` · `Weekend Rp540.000` · `Libur Rp607.500` · `Min. stay 1 malam (weekend 2 malam)` · tombol `Ubah`.
2. `Tarif Libur Nasional` · badge hijau `Aktif` · `Semua kavling` · `Weekday Rp540.000` · `Weekend Rp600.000` · `Libur Rp650.000` · `Min. stay 2 malam` · tombol `Ubah`.
- Di bawah: kartu catatan kecil `Harga selalu dihitung server. Quote disimpan sebagai snapshot; perubahan harga tidak menimpa booking lama.`

**Tab Kalender harga** — kartu kalender bulan **Juni 2026** (Senin–Minggu), 1–30:
- Warna sel: `Weekday` putih border `#E0E9F6`; `Weekend` biru lembut `#EFF6FF`; `Hari libur` amber `#FFFBEB`; `Tanggal khusus` hijau lembut `#ECFDF5`.
- Tandai: 1 Jun `Hari Lahir Pancasila` (hari libur), 17 Jun `Tahun Baru Islam 1448 H` (hari libur); weekend = 20–21, 27–28 Jun; 16 Jun (hari ini) diberi cincin biru `#1D4ED8`.
- Legenda 4 kotak di bawah kalender.
- Panel kanan `Tanggal terpilih — Rabu, 17 Juni 2026`: `Harga Pinus 01 Rp540.000`, `Min. stay 2 malam`, catatan `Libur nasional`, tombol `Simpan harga tanggal ini`.
- Klik tanggal mana pun mengganti isi panel kanan.

**Tab Pajak & service** — form dalam kartu: `Pajak` 0% · `Service charge` 0% · toggle `Harga sudah termasuk pajak` (nonaktif) · catatan kecil `Default 0% sampai tenant mengatur.` · tombol `Simpan`.

**Interaksi**: pindah tab berfungsi; klik tanggal mengubah panel; simpan menampilkan toast.

**Checklist penerimaan**
- [ ] Kalender Juni 2026 tampil dengan 4 warna kategori + legenda.
- [ ] Tabel rate plan persis data di atas; tidak ada tab Promo.
- [ ] Tidak ada gradient selain sidebar; maksimal 0 kartu KPI gradient di layar ini.
- [ ] Angka dan kode memakai font mono.

**Kalimat perbaikan**
> Ubah warna kategori kalender: weekend `#EFF6FF`, hari libur `#FFFBEB`, tanggal khusus `#ECFDF5`, weekday putih. Jangan pakai ungu atau gradient. Panel kanan menampilkan harga tanggal terpilih.

---

# PROMPT 18 — Alur Booking (template `camp_booking_v1`)

Tambahkan layar admin **Alur Booking** di grup `Lainnya`, setelah `Audit Log`.

**Header**: H1 `Alur Booking`, subjudul `Atur urutan langkah booking camp tanpa membuat aplikasi baru.` Kanan: badge putih `camp_booking_v1 · Versi 1 · Aktif` + tombol utama `Simpan sebagai versi baru`.

**Konten (grid 1.4fr + 1fr)**

Kiri — kartu `Langkah booking` berisi daftar langkah bernomor (dengan pegangan drag, panah naik/turun, toggle aktif, badge `Wajib`/`Opsional`, dan label):
1. `Pilih produk` — `product_select` — Wajib — label `Pilih unit`
2. `Pilih tanggal` — `schedule` — Wajib — label `Kapan mau camping?`
3. `Add-on` — `addons` — Opsional
4. `Data tamu` — `guests` — Wajib — toggle `KTP wajib` (nonaktif)
5. `Kebutuhan operasional` — `fulfillment` — Opsional — `Alergi, ETA, catatan`
6. `Pembayaran` — `payment` — Wajib — `DP 50% / Full payment`
7. `Review` — `review` — Wajib
8. `Konfirmasi` — `confirmation` — Wajib

Kanan:
- Kartu `Pratinjau stepper`: `Pilih unit → Tanggal → Add-on → Data tamu → Bayar` (stepper bulat kecil).
- Kartu `Info versi`: `Berlaku untuk 10 booking aktif. Perubahan tidak mengubah booking lama. Versi lama tetap tersimpan.`

**Interaksi**: toggle langkah → toast `Langkah Add-on dinonaktifkan.`; panah naik/turun mengubah urutan; `Simpan sebagai versi baru` → toast `Versi 2 dibuat (draf).`

**Checklist penerimaan**: 8 langkah sesuai tabel; toggle & urutan berfungsi; label `camp_booking_v1` terlihat.

---

# PROMPT 19 — Laporan (pendapatan, okupansi, per kavling, per paket)

Ganti placeholder `Laporan` (hapus `Segera`) menjadi layar penuh.

**Header**: breadcrumb `Lembayung Pinus / Keuangan / Laporan`, H1 `Laporan`, subjudul `Ringkasan pendapatan, okupansi, dan sumber booking.`
Kanan: filter rentang tanggal `1–16 Jun 2026`, select outlet `Cikole`, tombol sekunder `Ekspor CSV`.

**KPI (4 kartu putih)**: `Pendapatan` → `Rp17.200.369` · `Booking` → `10` · `Tamu` → `24` · `Okupansi` → `62%`.

**Grafik**: kartu `Pendapatan harian · 10–16 Jun` — batang vertikal 7 hari (nilai 1,85 / 2,40 / 1,65 / 3,10 / 2,85 / 2,10 / 3,25 juta; batang hari ini biru `#1D4ED8`, lain `#DBEAFE`); kartu `Sumber booking` — `Public 6` vs `Front Office 4` (bar horizontal tipis).

**Tabel `Per kavling`**: `Kavling | Malam terisi | Pendapatan | Okupansi` → Pinus 01 18 · Rp4.860.000 · 70%; Pinus 02 14 · Rp3.780.000 · 62%; Cemara 03 12 · Rp2.760.000 · 55%; Ground A 0 · Rp0 · 0%.
**Tabel `Per paket`**: `Paket | Booking | Pendapatan` → Paket Tenda Lengkap 4 · Rp4.200.000; Paket Glamping 2 · Rp2.100.000; Bawa Tenda Sendiri 4 · Rp1.800.000.

**Checklist penerimaan**: filter berfungsi; angka memakai font mono; tidak ada gradient selain sidebar.

---

# PROMPT 20 — Kalender Reservasi (tampilan ketiga di menu Reservasi)

Tambahkan tampilan **Kalender** pada layar Reservasi yang sudah ada: di samping toggle `Kartu` / `Tabel` tambahkan `Kalender` (ikon `CalendarDays`). Jangan hapus tampilan lama.

**Isi tampilan Kalender**
- Bar atas: `◀ Juni 2026 ▶` · tombol `Hari ini` · select outlet `Cikole` · legend status: `Perlu verifikasi` amber, `Belum bayar` abu, `Terkonfirmasi` biru, `Check-in` hijau, `Check-out` netral, `Dibatalkan` merah.
- Grid: kolom = tanggal 1–30 (header kecil), baris = kavling `Pinus 01`, `Pinus 02`, `Cemara 03`, `Ground A`.
- Blok reservasi (rounded-md, warna lembut sesuai status, teks 10–11px, font mono untuk kode):
  - LP-2406-031 · Alya · Pinus 01 · 24–26 Jun · Perlu verifikasi
  - LP-2406-029 · Siti · Pinus 02 · 16–18 Jun · Terkonfirmasi
  - LP-2406-027 · Nadia · Cemara 03 · 16–18 Jun · Check-in
  - LP-2406-025 · Rizky · Pinus 02 · 14–16 Jun · Check-out
  - LP-2406-033 · Maya · Pinus 02 · 20–22 Jun · Terkonfirmasi
  - LP-2406-023 · Intan · Pinus 01 · 18–20 Jun · Terkonfirmasi
  - LP-2406-030 · Bagus · Cemara 03 · 19–21 Jun · Belum bayar
  - LP-2406-032 · Budi · Cemara 03 · 16–18 Jun · Belum bayar
  - LP-2406-028 · Dimas · Pinus 01 · 16–18 Jun · Terkonfirmasi
  - LP-2406-024 · Tono · Pinus 02 · 18–20 Jun · Dibatalkan
- Klik blok → buka drawer detail reservasi yang sudah ada.
- Ringkasan bawah: `Okupansi Juni 62% · 10 reservasi`.

**Checklist penerimaan**: toggle Kalender muncul dan berfungsi; blok sesuai data; klik membuka drawer; tidak ada gradient baru.

---

# PROMPT 21 — Pelanggan

Tambahkan layar admin **Pelanggan** di grup `Lainnya`, setelah `Halaman booking publik`.

**Header**: H1 `Pelanggan`, subjudul `Daftar tamu yang pernah booking di outlet ini.` Kanan: input cari `Cari nama atau nomor HP...`.

**Tabel**: `Nama` | `No. HP` | `Booking` | `Total belanja` | `Terakhir menginap` | `Status`
- Alya Rahmawati · 0812-1144-4821 · 1 · Rp1.350.123 · 24 Jun 2026 · Aktif
- Siti Nurhaliza · 0813-8821-7744 · 1 · Rp1.140.123 · 16 Jun 2026 · Aktif
- Dimas Saputra · 0812-7788-3020 · 1 · Rp1.350.123 · 16 Jun 2026 · Aktif
- Maya Lestari · 0813-2244-7781 · 1 · Rp1.140.123 · 20 Jun 2026 · Aktif
- Rizky Maulana · 0819-1002-4455 · 1 · Rp1.140.123 · 14 Jun 2026 · Aktif
- Intan Permata · 0857-3007-9912 · 1 · Rp1.350.123 · 18 Jun 2026 · Aktif
- Bagus Pratama · 0857-2290-1188 · 1 · Rp1.460.123 · 19 Jun 2026 · Aktif
- Nadia Putri · 0856-7731-2240 · 1 · Rp760.123 · 16 Jun 2026 · Aktif
- Budi Santoso · 0821-4400-9191 · 1 · Rp760.123 · 16 Jun 2026 · Aktif
- Tono Wijaya · 0812-9001-3377 · 1 · Rp1.140.123 · 18 Jun 2026 · Dibatalkan

**Drawer detail** (klik baris): nama, HP, email (dummy), total booking, total belanja, catatan, lalu daftar riwayat booking (kode, tanggal, kavling, status).
- Catatan kecil: `Data KTP tidak ditampilkan penuh dan hanya untuk peran berwenang.`

**Checklist penerimaan**: tabel 10 baris, pencarian menyaring, drawer terbuka.

---

# PROMPT 22 — Audit Log

Tambahkan layar admin **Audit Log** di grup `Lainnya`, setelah `Pelanggan`.

**Header**: H1 `Audit Log`, subjudul `Catatan siapa, kapan, apa, sebelum/sesudah, dan alasan.` Kanan: filter aktor (select `Semua aktor`, `Adi Pratama`, `Rina Kartika`), filter entitas (select), rentang tanggal, input cari.

**Tabel**: `Waktu` | `Aktor` | `Aksi` | `Entitas` | `Sebelum → Sesudah` | `Alasan`
- 16 Jun 2026 · 09:20 · Adi Pratama · Terima pembayaran · LP-2406-031 · `Perlu verifikasi → Terkonfirmasi` · `Bukti cocok`
- 16 Jun 2026 · 10:24 · Adi Pratama · Check-in · LP-2406-027 · `Terkonfirmasi → Check-in` · `Scan QR pos`
- 16 Jun 2026 · 08:55 · Rina Kartika · Setujui refund · RF-2406-018 · `Perlu ditinjau → Disetujui` · `Batal H-8`
- 15 Jun 2026 · 16:10 · Rina Kartika · Catat transfer refund · RF-2406-016 · `Disetujui → Sudah ditransfer` · `TRF-BCA-1406-092`
- 15 Jun 2026 · 14:20 · Rina Kartika · Approval 1 refund · RF-2406-017 · `Perlu ditinjau → Butuh approval 2` · `Nominal > Rp1.000.000`
- 14 Jun 2026 · 11:30 · Adi Pratama · Ubah harga kavling · Pinus 02 · `Rp400.000 → Rp420.000` · `Penyesuaian weekend`
- 14 Jun 2026 · 09:10 · Adi Pratama · Ubah status kavling · Ground A · `Aktif → Penuh` · `Kapasitas penuh`

Kotak catatan bawah: `Audit log tidak dapat dihapus pengguna biasa; akses dibatasi.`
Baris memakai font mono untuk waktu dan kode; badge kecil untuk aksi.

**Checklist penerimaan**: filter aktor/entitas menyaring baris; tabel sesuai data.

---

# PROMPT 23 — Status Booking (publik)

Tambahkan halaman publik **Cek Status Booking**. Di navigasi header publik (sebelumnya `Camping`, `E-tiket`, `Hiking (Segera)`) tambahkan `Status booking`.

**Konten (kartu max-w-2xl di tengah, latar `#F4F8FD`)**
- H1 `Cek status booking`, subjudul `Masukkan kode booking dan nomor WhatsApp pemesan.`
- Form: input `Kode booking` (placeholder `LP-2406-031`), input `Nomor WhatsApp`, tombol utama `Cek status`.
- Hasil untuk `LP-2406-031` + `0812-1144-4821`:
  - Kartu: `LP-2406-031` · badge amber `Menunggu verifikasi` · `Alya Rahmawati` · `Pinus 01 · 24–26 Jun 2026 · 2 tamu`.
  - Timeline vertikal 4 langkah: `Reservasi dibuat` (16 Jun · 09:05, centang) → `Bukti pembayaran diunggah` (16 Jun · 09:12, centang) → `Menunggu verifikasi admin` (aktif) → `E-tiket terbit` (belum).
  - Ringkasan: `Total Rp1.350.123` · `Sudah dibayar Rp675.123` · `Sisa pelunasan Rp675.000`.
  - Tombol `Lihat e-tiket` (disabled, teks kecil `Aktif setelah pembayaran terverifikasi`).
- Hasil lain: `LP-2406-030` → badge `Belum bayar` + tombol `Bayar sekarang`; `LP-2406-027` → badge hijau `Check-in`.
- Tidak ditemukan: panel merah lembut `Kode booking tidak ditemukan. Periksa kembali kode dan nomor WhatsApp.`
- Catatan bawah: `Butuh bantuan? WhatsApp admin`.

**Checklist penerimaan**: halaman tanpa login; form & 3 state hasil berfungsi.

---

# PROMPT 24 — Daftar & Detail Produk Camp (publik)

Tambahkan dua halaman publik: **Daftar produk camp** dan **Detail produk**.

**Daftar produk** (nav publik `Camping` membuka halaman ini sebelum form booking):
- Header publik sama (brand Lembayung Pinus, nav `Camping` aktif).
- H1 `Pilih kavling camping`, subjudul `4 kavling di Lembayung Pinus, Cikole.`
- Filter baris: tanggal check-in, check-out, jumlah tamu, tombol `Cari`.
- Grid 4 kartu kavling (2×2 di desktop): ilustrasi SVG placeholder, nama, `Lahan Pinus · Spot A`, kapasitas, harga `Rp450.000/malam`, badge sisa (`Tersisa 2`), chip fasilitas; kartu Ground A diberi badge `Penuh` dan tombol disabled. Tombol `Lihat detail` → halaman detail.
- Urutan kartu: Pinus 01, Pinus 02, Cemara 03, Ground A.

**Detail produk** — `Pinus 01`:
- Breadcrumb `Camping / Pinus 01`; judul `Pinus 01`, subjudul `Lahan Pinus · Spot A · Cikole, Lembang`.
- Ilustrasi besar SVG (bukan gambar URL), chip fasilitas, kapasitas 4, harga `Rp450.000/malam`.
- Kartu `Paket tersedia` (3 paket, sama dengan data) dan `Add-on` (Extra Bed, Paket BBQ).
- Tombol utama `Pilih tanggal` → kembali ke form booking dengan kavling Pinus 01 terpilih.
- Catatan kecil `Harga dihitung server saat review.`

**Checklist penerimaan**: 4 kartu sesuai data; klik detail membuka halaman detail; tombol `Pilih tanggal` membawa ke booking; tanpa gambar eksternal.

---

# Follow-up: perbaiki 5 temuan review design repo

Tempel setelah layar-layar di atas masuk (atau ke project lama):

1. **Terima pembayaran jangan dianggap Lunas**
   > Di handler terima pembayaran: `paidAmount` hanya ditambah sebesar nominal yang dibayar (DP), `paymentStatus` tetap `DP 50%`, `status` menjadi `Terkonfirmasi`. Jangan set `paidAmount = totalAmount` dan jangan ubah paymentStatus ke `Lunas`.

2. **Kode booking default bertabrakan**
   > Di form booking publik, kosongkan `bookingCode` default (jangan `LP-2406-031`). Pakai kode baru dari draft, mis. `LP-2406-034`.

3. **Badge Lunas padahal DP**
   > Di halaman pembayaran publik, badge status untuk pembayaran DP harus `DP 50%`, bukan `Lunas`. Hanya tampilkan `Lunas` kalau paidAmount = totalAmount.

4. **Tab Belum bayar hilang**
   > Tambahkan tab `Belum bayar` di daftar tab Reservasi (sebelum tab Terkonfirmasi) dan masukkan filter status yang sesuai.

5. **Header modal e-tiket masih gradient**
   > Ganti header modal e-tiket menjadi navy solid `#0B235A` tanpa gradient, seperti header e-tiket halaman publik.

6. **Validasi kecil**
   > Tambahkan validasi: check-out harus setelah check-in; jumlah tamu tidak boleh melebihi kapasitas kavling; scan QR menolak tiket yang belum tanggal check-in.
