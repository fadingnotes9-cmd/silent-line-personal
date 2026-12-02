# QA RESPONSIF — Silent Line 3.0 (Paket Responsif)

Tanggal uji: 2 Des 2026 · Syarat Bagus: "pastikan tampilan UI aman di semua jenis HP Android"
File diuji: `app-v5.1-3.0.html` (99.819 byte) — kloningan `app-v5-3.0.html` + perbaikan responsif.
Pagar dipatuhi: 100% lokal, tanpa push GitHub, tanpa deploy Firebase, file lama tidak ditimpa.

## Jaminan tanpa perubahan logika (terverifikasi terprogram)

- Seluruh blok `<script>` v5.1 **identik bit-per-bit** dengan v5 (5 blok skrip dibandingkan persis).
- Markup di luar `<style>` identik dengan v5, **satu-satunya pengecualian**: atribut `interactive-widget=resizes-content` ditambahkan ke meta viewport (presentasi keyboard, lihat perubahan #1).
- Semua perbaikan lain adalah **satu blok CSS tambahan** di akhir `<style>` berlabel "v5.1 — RESPONSIVE PASS".

## Metode uji

Render headless (chrome-headless-shell Playwright) lewat CDP, mode `?preview=home|chat` + klik DOM untuk Kontak/Profil/Ruang, layar Aktivasi dari alur default. Pengukuran terprogram per ukuran: `scrollWidth <= innerWidth` (overflow horizontal), rect elemen kritis (PIN, QR, tab, bubble, komposer, tombol), tinggi target sentuh, dan rasio lebar bubble. Total **30 skenario uji: 30 LOLOS, 0 GAGAL**. Screenshot dibaca balik & diperiksa visual lewat satu lembar kontak.

Catatan metode: modul Firebase dimuat dari CDN — di VM ini perlu proxy penerus lokal + `--ignore-certificate-errors` pada harness uji saja (bukan bagian dari file aplikasi). `camera.js` 404 saat uji lokal — kondisi sama seperti v4/v5, bukan temuan baru.

## Hasil per ukuran

| Ukuran (CSS px) | Layar | Hasil | Bukti ukur utama |
|---|---|---|---|
| 320x568 (HP kecil lama) | Beranda | ✅ LOLOS | Overflow 0 (scrollWidth 320 = innerWidth 320); PIN terbaca penuh (sw=cw 155); hero menumpuk rapi — QR 84px di bawah teks, tanpa tumpang tindih; tab 44px; tombol Salin/Bagikan utuh ≥44px |
| 320x568 | Chat | ✅ LOLOS | Bubble maks 0,77 dari lebar area pesan (≤0,82); komposer menempel dasar persis (bottom 568/568); PING 46px, lampiran/kirim 44px, semua di dalam layar; nama pengirim kartu PING kini `rgb(255,255,255)` |
| 320x568 | Kontak | ✅ LOLOS | Terima/Tolak tidak terpotong (sw=cw), tinggi 44px |
| 320x568 | Profil | ✅ LOLOS | PIN profil terbaca penuh; QR besar (128px) di dalam layar |
| 320x568 | Ruang | ✅ LOLOS | Overflow 0; tombol Buat Grup utuh |
| 320x568 | Aktivasi | ✅ LOLOS | Overflow 0; tombol Aktivasi ≥44px; wrap bisa scroll |
| 360x640 | Beranda | ✅ LOLOS | Semua kriteria Beranda lolos |
| 360x740 (umum) | Beranda + Chat | ✅ LOLOS | Semua kriteria lolos |
| 375x667 | Beranda | ✅ LOLOS | Semua kriteria lolos |
| 390x844 | Beranda | ✅ LOLOS | Semua kriteria lolos |
| 412x915 (Pixel) | Beranda + Chat | ✅ LOLOS | Bubble maks 0,76; komposer bottom 915/915 |
| 412x915 | Kontak/Profil/Ruang | ✅ LOLOS | Sama seperti 320 |
| 432x960 (layar besar) | Beranda | ✅ LOLOS | Semua kriteria lolos |
| 600x960 (fold/tablet kecil) | Beranda | ✅ LOLOS | Konten dibatasi 520px & terpusat (kontainer mulai x=40, tab 52→548) — tidak melebar penuh |
| 740x360 landscape | Beranda + Chat + Aktivasi | ✅ LOLOS | Header ramping (aturan max-height 480px); komposer terlihat penuh; area pesan scroll |
| 915x412 landscape | Beranda | ✅ LOLOS | Terpusat 520px, overflow 0 |

### Kondisi tambahan

| Kondisi | Cara uji | Hasil |
|---|---|---|
| Font sistem 125% | Suntik skala font elemen kunci x1,25 (simulasi textZoom WebView) @360x740 | ✅ Beranda & Chat: overflow 0, PIN terbaca, bubble ≤82%, komposer utuh |
| Font sistem 150% | Sama, x1,5 | ✅ Lolos semua kriteria yang sama |
| DPR 2 & 3 | `deviceScaleFactor` 2 dan 3 @360 CSS px | ✅ Layout CSS px tidak berubah (innerWidth tetap 360), overflow 0 — logika layout kebal rasio piksel |
| Safe-area notch | Verifikasi statis: `env(safe-area-inset-*)` dipakai di header (atas/kiri/kanan), komposer (bawah/kiri/kanan), panel, login-wrap, offline-banner + simulasi padding setara notch 30px atas/24px bawah di Chat | ✅ Judul header tetap di dalam header, komposer tetap menempel dasar |
| Keyboard Android terbuka | Simulasi viewport menyusut 360x740 → 360x400 di Chat + `interactive-widget=resizes-content` di meta viewport + tinggi layar `100dvh/100svh` | ✅ Komposer tetap terlihat menempel dasar (bottom 400/400), area pesan tetap bisa scroll |

## Daftar perubahan persisnya (semua di v5.1, tidak ada di v5)

1. **Meta viewport**: tambah `interactive-widget=resizes-content` — saat keyboard Android membuka, layout viewport mengecil sehingga komposer naik bersama keyboard (perilaku standar Chrome/WebView modern).
2. **Tinggi layar**: `html/body/.screen` ditegaskan `100dvh`, dengan `@supports` naik ke `100svh` — layar mengikuti tinggi visual yang benar saat chrome/keyboard berubah.
3. **Lebar maks konten**: `.container` & `.sheet` 500px → **520px**, tetap terpusat (layar ≥600px tidak melebar).
4. **Safe-area samping**: `.panel` dan `.offline-banner` kini menambah `env(safe-area-inset-left/right)` (header & komposer sudah memakainya sejak v5).
5. **Target sentuh ≥44px**: `.hbtn` 36px → **44x44px**; tombol tab `.navtabs button` `min-height:44px`; `.chip-btn` & `.mini-btn` `min-height:44px` + `white-space:nowrap` (teks Salin/Bagikan/Terima/Tolak tidak melipat/terpotong); `.sheet-item` `min-height:48px`; saklar privasi `.tgl` area sentuh 52x44px dengan rel visual tetap 27px di tengah.
6. **Bubble**: `.msg` max-width 80% → **82%** (batas kriteria), teks pengirim bisa membungkus (`overflow-wrap:anywhere`).
7. **PERBAIKAN CACAT LAMA — kartu PING**: `.msg.ping-card .sender` kini **putih tegas** (`#FFFFFF`, opacity .97) dan `.meta`-nya putih 88% — sebelumnya biru muda di atas biru (kontras rendah).
8. **PIN hero anti-tumpang-tindih**: anak-anak `.pin-hero` `min-width:0`, `.pin-code`/`.prof-pin` `overflow-wrap:anywhere`.
9. **Media query ≤380px**: header lebih ramping (avatar 36px, judul 15px), hero padding 13px & QR 70px, PIN 18,5px, panel/messages padding menyempit, tombol lampiran/kirim 44px, QR profil 128px, logo aktivasi 68px.
10. **Media query ≤340px**: `.pin-hero` berubah **menumpuk vertikal** (teks PIN di atas, QR 84px terpusat di bawahnya) dan tab mengecil — tata letak yang terverifikasi di 320px.
11. **Media query landscape `max-height:480px`**: header atas/bawah 6px, QR hero 56px, logo aktivasi 52px, padding area pesan dikurangi — header + komposer tetap terlihat, pesan scroll.
12. **Komposer anti-menyempit**: `.input-row{flex-wrap:nowrap}` + `textarea{min-width:0}` — kolom teks yang menyerah, bukan tombol PING/lampiran/kirim.

## Bukti

Folder `~/workspace/silent-line-work/shots-v3-responsif/`:

- `beranda-320x568.png`, `beranda-360x740.png`, `beranda-412x915.png`, `beranda-600x960.png`, `beranda-740x360-landscape.png`
- `chat-320x568.png`, `chat-412x915.png`
- `responsif-kontak.png` — lembar kontak gabungan berlabel ukuran (1092x2275), sudah dibaca balik & diperiksa visual: hero 320px menumpuk rapi, 600px terpusat, kartu PING terbaca putih tegas, komposer utuh di semua ukuran.

## Kekurangan tersisa (jujur — batas uji emulator)

- **Keyboard WebView Capacitor sungguhan** tidak bisa dibuktikan dari headless Chrome: perilaku `interactive-widget` + `100dvh` di WebView Android versi lama (pra-Chromium 108 di WebView) bisa berbeda; perlu satu kali cek fisik saat integrasi APK (Paket Bangun 2) — buka chat, tap kolom, pastikan komposer terangkat.
- **Notch/punch-hole perangkat tertentu** hanya diverifikasi lewat `env()` statis + simulasi padding, bukan perangkat fisik ber-notch asimetris; risiko tersisa kecil karena semua tepi kritis sudah memakai `env()`.
- **Font sistem 125%/150%** disimulasikan dengan menskalakan font elemen-elemen kunci, bukan textZoom WebView asli; hasil lolos memberi keyakinan tinggi tapi bukan bukti 1:1.
- Mode pratinjau memakai data contoh; daftar chat nyata yang sangat panjang/ nama kontak sangat panjang belum diuji dengan data sungguhan (nama memakai ellipsis satu baris secara desain).
- `camera.js` tidak ada di folder kerja (404) — sama seperti kondisi v4/v5, di luar cakupan paket ini.
