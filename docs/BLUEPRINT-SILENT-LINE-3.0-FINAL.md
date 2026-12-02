# Blueprint Final — Silent Line 3.0 — PIN Edition

- **Tanggal:** 2 Desember 2026
- **Status dokumen:** FINAL — terkunci, menggantikan `BLUEPRINT-SILENT-LINE-3.0-PIN-EDITION.md`
- **Catatan penggantian:** Blueprint lama gugur. Konsep varian harga, paket masa aktif, dan tier lisensi yang sempat dibahas di dalamnya **tidak berlaku lagi** dan tidak disalin ke dokumen ini. Model jual yang sah adalah yang tertulis di Bagian 6 dokumen ini.

---

## 1. Identitas Produk

- **Nama:** Silent Line 3.0 — PIN Edition (naik dari versi 2.2.1). "Hybrid" hanyalah nama sandi internal, bukan nama rilis.
- **Konsep:** Aplikasi chat rahasia yang tersamar sebagai kalkulator. Tampilan dan fungsi kalkulator di lapisan luar **tidak berubah**.
- **Ikon baru:** Ikon kalkulator oranye mengikuti referensi yang dikirim Bagus — persegi bulat hitam, grid 2×2 gelap dengan simbol + × ÷ putih, kuadran kanan-bawah oranye dengan tanda = putih. Aset: `mockup-v3/icon-kalkulator-baru.png` (ditambah versi 512 px). Pemasangan ikon ke APK menunggu tahap integrasi (Paket Bangun 2).

## 2. UI Hybrid — Struktur BBM, Kulit Modern Premium

Arah tampilan yang dikunci: **struktur dan fitur BBM** (PIN, kontak, PING, tanda D/R) dengan **kulit modern premium** — bukan nostalgia BBM klasik total, bukan modern polos ala Signal/Telegram.

Token visual:

| Elemen | Nilai |
|---|---|
| Latar (background) | `#0F141B` (dark slate) |
| Permukaan kartu (surface) | `#171E27` |
| Aksen | Biru elektrik `#2E9BFF` |
| Radius sudut | 16–20 px |

### Mockup 5 Layar — LOLOS

Mockup 5 layar di `mockup-v3/` (HTML `mockup-silent-line-3.html` + lembar PNG) **sudah lolos vonis Bagus pada 2 Desember 2026 pukul 16:26** ("oke tampilannya"). Kelima layar:

1. **Beranda / Daftar Chat** — kartu PIN hero di atas, daftar chat dengan status pin/unread/D-R, tombol panik berupa ikon kalkulator.
2. **Kontak** — daftar kontak PIN, permintaan kontak masuk, dan scan QR.
3. **Chat 1-lawan-1** — percakapan dengan kartu PING beraksen penuh dan tanda D (terkirim) / R (dibaca).
4. **Profil & PIN Saya** — kartu PIN + QR, saklar privasi, dan info lisensi bertuliskan **"Permanen · Sekali Beli"**.
5. **Ruang Grup** — maksimal 3 ruang, masing-masing dengan kode undangan 8 digit.

## 3. Model Chat — 1-lawan-1 Utama, Room Turun Jadi Ruang Grup

- **Chat 1-lawan-1 adalah jalur utama**, dibangun dari kontak PIN.
- Alur kontak: kirim permintaan kontak → penerima **approve / tolak** → bisa **blokir**.
- Konsep room lama **turun status** menjadi **Ruang Grup**: maksimal **3 ruang**, dan kode 8 digit yang dulu menjadi kode room kini berfungsi sebagai **kode undangan grup**.

## 4. PIN

- **Format:** `SL-` + 8 karakter kapital, **tanpa** karakter ambigu `0`/`O` dan `1`/`I`.
- **Terbit saat aktivasi** lisensi pertama.
- **Tampil sebagai kartu + QR** di layar Profil & PIN Saya, dan sebagai kartu hero di Beranda.
- **PIN tetap ikut lisensi saat pindah HP** — PIN dan kontak tidak berubah ketika lisensi dipindahkan (bukan menempel ke perangkat seperti BBM lama).

## 5. PING dan Fitur Rilis Pertama

### PING — Kuat tapi Sopan

- Tampil sebagai **kartu aksen penuh** di dalam chat.
- **Getar panjang 3×** + bunyi khas, dan chat **naik ke posisi atas** daftar.
- **Cooldown 60 detik per chat** agar tidak disalahgunakan.
- Penerima bisa **mute PING per kontak** tanpa harus memblokir.

### Masuk Rilis Pertama

- Profil tersembunyi + **saklar privasi** (last seen, tanda R).
- Daftar chat dengan **pin / unread / D-R yang tegas**.
- **Broadcast** ke maksimal **20 kontak**.
- **Tarik pesan** (unsend).
- **Tombol panik** kembali ke kalkulator + **FLAG_SECURE** — bagian ini adalah integrasi APK/Capacitor dan dikerjakan sebagai paket lanjutan (Paket Bangun 2), bukan bagian dari file web lokal Paket Bangun 1.

### Ditunda Sengaja (Tidak Masuk Rilis Pertama)

- Pesan suara.
- Pesan hilang otomatis (menunggu enkripsi).
- Status foto 24 jam.
- Kode umpan (nasibnya dibahas lagi sebelum tahap bangun fitur tersebut).

## 6. Model Jual Final — Kunci Lisensi, Permanen, Sekali Beli

Ini keputusan final dan terkunci. Tidak ada varian lain.

- **Yang dijual adalah KUNCI LISENSI, bukan APK.** APK boleh tersebar bebas; tanpa lisensi yang sah, aplikasi hanya berfungsi sebagai kalkulator.
- **Harga: Rp79.000 per lisensi.** Sepasang pengguna berarti 2 lisensi = Rp158.000.
- **Permanen, sekali beli.** Tanpa varian/paket, **tanpa masa habis, tanpa perpanjangan**. Di sistem 3.0 lisensi diberi status permanen sungguhan — bukan sekadar angka hari yang besar di panel lama.
- **Satu kode = satu HP, dikunci keras di sistem** — penegakannya ada di kode dan server, bukan tergantung pada isian panel.

### Prinsip Verifikasi: Cukup Sekali

- **Verifikasi hanya terjadi SEKALI, saat pembelian/aktivasi pertama.** Setelah itu pembeli **tidak boleh direpotkan lagi**.
- Token aktivasi tersimpan aman di HP; aplikasi langsung terbuka tanpa memasukkan kode lagi.
- **Tidak ada** layar validasi berkala, layar kedaluwarsa, atau layar perpanjangan yang mengunci pengguna.
- Pemeriksaan lanjutan hanya berjalan **diam-diam di latar saat online** dan **tidak pernah memblokir** selama lisensi sah.
- Satu-satunya penghentian yang boleh terjadi: **penangguhan oleh vendor karena penyalahgunaan / kunci disebarluaskan**.

### Penegakan di Server

- Penegakan utama berada di **server Firebase rules** — bukan hanya di UI aplikasi.
- Draf rules disiapkan sebagai dokumen terpisah pada Paket Bangun 1 dan **belum dideploy**.

### Pindah HP — Gratis

- **Pindah HP gratis** lewat verifikasi vendor (**Unbind** di panel vendor).
- Bukan "1× gratis lalu berbayar", bukan beli lisensi baru.
- **PIN & kontak ikut pindah** bersama lisensi.

### Refund

- **Refund penuh HANYA bila APK gagal dipasang** setelah dibantu vendor sampai tuntas.
- **Tidak ada refund** bila lisensi sudah diaktivasi & dipakai.

## 7. Enkripsi — Bertahap

- **Paket Bangun 1** menyiapkan arsitektur siap enkripsi: satu fungsi enkapsulasi untuk kirim/terima pesan, sehingga jalur pesan melewati satu titik yang kelak diisi enkripsi.
- **Enkripsi end-to-end chat 1-lawan-1 yang sungguhan** dikerjakan pada paket khusus **sebelum rilis jual** versi Hybrid.
- Enkripsi grup menyusul setelah 1-lawan-1.
- **DILARANG mengklaim aplikasi sudah terenkripsi** pada tahap mana pun sebelum enkripsi 1-lawan-1 benar-benar terpasang dan teruji.

## 8. Pagar Pelaksanaan

- Semua tahap bangun dikerjakan **lokal dulu** dan dilaporkan ke Bagus sebelum melangkah.
- **Tanpa push GitHub, tanpa deploy rules Firebase live, tanpa publikasi** — masing-masing memerlukan persetujuan Bagus secara terpisah.
- File produksi lama tidak ditimpa; versi 3.0 dibangun sebagai file kerja kloningan baru (lihat `AUDIT-BANGUN-1.md`).

## 9. Sisa Menggantung

- **Nomor WA support** — belum ditentukan. Ini menggantung **sebelum listing/jualan dibuka**, bukan sebelum tahap bangun.

## 10. Urutan Pembangunan

### Paket Bangun 1 (berjalan)

1. Blueprint final (dokumen ini).
2. Audit salinan kerja lokal (`AUDIT-BANGUN-1.md`).
3. File kerja baru **app-v5-3.0** lokal, dikloning dari app-v4 sebagai sumber kebenaran.
4. Draf Firebase rules untuk model lisensi permanen & PIN (belum dideploy).
5. Set ikon baru disiapkan sebagai aset.

### Paket Bangun 2 (berikutnya, perlu persetujuan terpisah per langkah luar)

1. Uji ujung-ke-ujung dengan Firebase.
2. Deploy rules.
3. Enkripsi end-to-end chat 1-lawan-1.
4. Integrasi Capacitor / FLAG_SECURE + pemasangan ikon baru ke APK.
5. Panel vendor untuk lisensi permanen & PIN (termasuk fungsi Unbind untuk pindah HP gratis).
