# UJI ENKRIPSI — Paket Bangun 2, Jalur A (E2E DM 1-lawan-1)

**Tanggal:** Rabu, 2 Desember 2026 (±18.07 WIB)
**File diuji:** `~/workspace/silent-line-work/app-v5.2-3.0.html` (109.376 byte; kloning v5.1 99.819 byte, v5.1 tidak ditimpa)
**Lingkup:** semua lokal — tanpa push, tanpa deploy, tanpa perubahan rules Firebase live.

## Desain yang diterapkan (persis)

- **Kunci per perangkat:** ECDH P-256 (WebCrypto bawaan, tanpa dependensi eksternal baru), dibuat saat aktivasi (`activateLicense`) atau saat masuk dengan aktivasi lama (`initV3` → `authReady`), lewat `e2eLoadOrCreateKeyPair()`. Kunci publik diterbitkan ke `users/{uid}/pubkey` sebagai `{alg:'ECDH-P-256', jwk:{kty,crv,x,y}, updatedAt}` oleh `e2ePublishPubKey()`. Kunci privat disimpan sebagai JWK di localStorage perangkat (`sl3_e2e_keypair_v1`).
- **Kunci sesi per pasangan kontak:** ECDH `deriveBits` 256 → HKDF-SHA-256 (salt = dua PIN terurut digabung `_`, info = `silent-line-3.0-dm-v1`) → AES-GCM 256. Di-cache per PIN kontak.
- **Enkripsi pesan:** hanya di titik pasang yang disiapkan v5.1 — `deliverMessage()` → `encodeOutgoing(payload, convPath)` dan `decodeIncoming(raw)` di `listenMessages` (kini async). Berlaku hanya bila `convPath` berawalan `dm/`; pin lawan diturunkan dari dmId (dua PIN terurut), sehingga broadcast DM ikut terenkripsi per penerima.
- **Format payload Firebase (teks DM):** field `text` menjadi `enc1:<base64url(iv 12 byte acak)>:<base64url(ciphertext)>`, plus penanda `enc:'enc1'`. Isi ciphertext = JSON `{text, replyTo}` — cuplikan balasan ikut terenkripsi dan field `replyTo` plaintext dihapus dari payload tersimpan. Metadata `timestamp, deviceId, senderPin, senderName, type` tetap plaintext agar urutan pesan, D/R, dan deteksi PING tetap bekerja. `senderPin` ditambahkan ke payload `sendMessage`/`sendPhotoMessage` (sebelumnya tidak ada) agar penerima bisa memilih kunci sesi yang benar.
- **Kompatibilitas mundur:** `decodeIncoming` mengembalikan apa adanya setiap pesan yang `text`-nya tidak berawalan `enc1:` → pesan lama plaintext tetap terbaca. Bila dekripsi gagal (kunci tidak ada/salah), pesan ditampilkan sebagai `🔒 Pesan terenkripsi — tidak bisa didekripsi di perangkat ini`, bukan ciphertext mentah dan bukan crash.
- **Pratinjau daftar chat** (`watchUnreadDm`): pesan `enc1:` ditampilkan sebagai `🔒 Pesan terenkripsi`, bukan potongan ciphertext.
- **GRUP (`rooms/...`): TIDAK berubah** — tetap plaintext persis seperti v5.1, dan tidak diklaim terenkripsi di UI mana pun. Info percakapan DM kini menyatakan jujur: "teks DM terenkripsi E2E (enc1) bila kontak sudah menerbitkan kunci; foto belum terenkripsi".
- **Fallback jujur:** bila kunci publik kontak belum ada (kontak masih memakai versi lama), teks DM dikirim plaintext dengan `console.warn` — tidak diklaim terenkripsi.
- **CSS v5.1 utuh:** blok `<style>` v5.2 terverifikasi identik byte-per-byte dengan v5.1 (`diff` bersih) — QA responsif tidak dirusak; semua perubahan ada di blok `<script type="module">`.

## Hasil uji terprogram (Node 24, WebCrypto bawaan Node)

Kode yang diuji adalah blok `E2E CORE` yang **diekstrak langsung dari file produksi v5.2** (bukan salinan tangan), dijalankan di Node:

| Skenario | Hasil | Bukti |
|---|---|---|
| (a) A & B menurunkan kunci sesi yang sama | ✅ LOLOS | Bit rahasia ECDH identik dua arah (`713b6bb83b57653d…` = `713b6bb83b57653d…`); enkripsi dengan kunci sesi A berhasil didekripsi kunci sesi B ("probe-kunci-sama") |
| (b) Enkripsi → dekripsi pulih utuh | ✅ LOLOS | "Rapat digeser ke jam 19.30, bawa berkas Sukabumi!" pulih persis, termasuk `replyTo` ("Siap?" / "Sinta") yang berada di dalam ciphertext |
| (b+) IV acak per pesan | ✅ LOLOS | Dua enkripsi teks yang sama menghasilkan ciphertext berbeda |
| (c) Kunci pihak ketiga acak GAGAL dekripsi | ✅ LOLOS | AES-GCM menolak: `OperationError: The operation failed for an operation-specific reason` (tag autentikasi tidak cocok) |
| (d) Payload tersimpan tidak memuat teks asli | ✅ LOLOS | JSON payload contoh tidak mengandung "Rapat digeser", "Sukabumi", maupun "Siap?"; `text` = `enc1:ulud8PMYS2raZXJS:co-p1PU2jrgSdq8Snfs7rD…` (total 205 karakter, format `enc1:<iv>:<ct>`) |
| Kompatibilitas plaintext lama | ✅ LOLOS | Predikat `e2eIsEncryptedText('halo biasa') === false`, `('enc1:…') === true` |

**`node --check`:** skrip modul yang diekstrak dari v5.2 (`/tmp/v52-module.mjs`) — **LOLOS** (sintaks valid).

## Verifikasi tampilan (chrome-headless-shell via CDP + proxy penerus lokal, mode `?preview`)

Screenshot 360×740 dari file baru, dibaca balik & diperiksa visual:

- **Beranda** (`shots-v3-e2e/beranda-360x740.png`): layar Home aktif, PIN hero `SL-K7M9QX2P` terbaca penuh & tidak tumpang-tindih QR, tab Chat/Kontak/Ruang rapi, daftar kontak tampil. Pengukuran: `scrollWidth = 360 = innerWidth` (overflow horizontal 0).
- **Chat** (`shots-v3-e2e/chat-360x740.png`): 4 bubble tampil (termasuk kartu PING dan status D/R), rasio lebar bubble maks 0,774 ≤ 0,82, komposer menempel di dasar (`bottom = 740`). Overflow horizontal 0.

## Status foto DM — JUJUR

**Foto DM TIDAK terenkripsi pada tahap ini.** Payload foto (`sendPhotoMessage` → `photoUrl` berisi dataUrl gambar) sengaja dibiarkan persis seperti v5.1 (`encodeOutgoing` melewatkan payload ber-`photoUrl` apa adanya), sesuai instruksi: tidak diubah diam-diam, dicatat di sini dan di komentar kode + info percakapan dalam aplikasi. Artinya dataUrl foto masih tersimpan plaintext di Firebase untuk DM maupun grup. Bila ingin foto ikut E2E, itu pekerjaan terpisah (enkripsi ArrayBuffer sebelum dijadikan dataUrl + dekripsi saat render) yang perlu persetujuan eksplisit.

## Kekurangan jujur

1. **Belum diuji ujung-ke-ujung di Firebase live/emulator** — uji di sini membuktikan kriptografi + integrasi kode + tampilan; alur nyata dua akun (terbitkan pubkey → ambil pubkey kontak → kirim/terima) belum dijalankan karena deploy/akses live di luar pagar tugas ini. Jalur B (uji emulator rules & E2E lokal) masih perlu membuktikan sisi Firebase-nya.
2. **Kunci privat disimpan sebagai JWK plaintext di localStorage** WebView — cukup untuk tahap ini, tetapi belum memakai penyimpanan non-extractable (IndexedDB) atau Android Keystore; perangkat yang ter-root/diambil alih bisa membaca kunci itu.
3. **Tidak ada verifikasi kunci / safety number** — pengguna tidak bisa memverifikasi bahwa kunci publik kontak tidak diganti pihak ketiga (MITM oleh server tetap mungkin secara teori). Tidak ada pertukaran kunci terverifikasi tahap ini.
4. **Metadata tetap plaintext** (siapa bicara dengan siapa, kapan, nama samaran, tipe PING) — yang terenkripsi hanya isi teks + cuplikan balasan.
5. **Rotasi kunci tidak ada** — satu pasangan kunci per perangkat selama lisensi hidup; pindah HP lewat vendor membuat pasangan kunci baru (riwayat DM lama di HP baru tidak bisa didekripsi bila kunci lama hilang — perilaku ini belum diuji di perangkat).
6. **Fallback plaintext** bila kontak belum menerbitkan kunci publik (masih versi lama) — disengaja demi kompatibilitas, ditandai `console.warn`, bukan kegagalan diam-diam, tetapi berarti masa transisi campuran tidak 100% terenkripsi.
7. **DRAF rules Firebase belum memuat aturan khusus `users/{uid}/pubkey`** — penulisan pubkey memakai jalur `update(users/{uid})` yang sudah ada; kesesuaian dengan rules live belum diverifikasi (di luar pagar tugas ini).
