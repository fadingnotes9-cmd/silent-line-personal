# Laporan Uji Paket Bangun 2 — Bagian B: Rules & Uji Ujung-ke-Ujung (Emulator/Lokal)

- **Tanggal:** 2 Desember 2026
- **Jalur:** B (rules & uji) — file terpisah agar tidak bentrok dengan jalur lain.
- **Status:** SELESAI di lokal. **Tidak ada deploy ke Firebase live, tidak ada login ke akun live, tidak ada push GitHub.** Semua uji berjalan di komputer ini dengan proyek demo emulator (`demo-silentline`).

---

## 1. Hasil akhir (ringkasan)

| Item | Hasil |
|---|---|
| Rules final | `RULES-3.0-FINAL.json` — 9.224 byte, JSON valid (lolos `json.load`), 8 jalur akar: `users`, `pins`, `licenses`, `invites`, `contacts`, `blocked`, `dm`, `rooms` |
| Email admin | **Ditemukan di file proyek** (bukan placeholder): `fadingnotes9@gmail.com` — sumber: `~/workspace/silent-line-work/personal/admin.html:387`, `~/workspace/silent-line-work/personal/admin-v2.html:431`, `~/workspace/audit-silent-line/SESSION-NOTES.md:144`, juga disebut di `AUDIT-KESELURUHAN-SILENT-LINE.md`. Muncul 4× di rules final (baca daftar lisensi, tulis lisensi, field `status`, `$other`). |
| Firebase Emulator (resmi) | **JALAN** — RTDB emulator v4.11.2 + Auth emulator, firebase-tools 15.37.0, Java Temurin 21 lokal. Suite REST + ID token asli dari Auth emulator: **53/53 skenario sesuai harapan** (`bukti-emulator.log`). |
| Simulator rules lokal (Python, evaluator ekspresi sendiri) | **57/57 skenario sesuai harapan** (`bukti-simulator.log`) — verifikasi silang independen terhadap file yang sama. |
| Skenario wajib tugas | Aktivasi sah ✅ · klaim PIN ✅ · kontak + approve ✅ · DM hanya antar anggota ✅ · perangkat kedua ditolak ✅ · tanpa lisensi ditolak menulis pesan ✅ (detail di §4) |

Artefak uji (dapat dijalankan ulang): `~/workspace/silent-line-work/rules-test-3.0/` — berisi `firebase.json`, `database.rules.json` (salinan identik rules final, terverifikasi `diff`), `e2e-rest.mjs` + `rest-lib.mjs` (suite emulator), `e2e-test.mjs` (percobaan SDK websocket — lihat kekurangan §6), `sim/` (simulator + skenario), `bukti-*.log`, dan JRE 21 lokal.

---

## 2. Metode uji

1. **Emulator resmi (utama).** firebase-tools dipasang lokal (`npm i firebase-tools firebase`), Java Temurin JRE 21 diunduh sebagai tarball lokal — tanpa akun, tanpa login. Proyek emulator `demo-silentline` (mode demo; mustahil menyentuh proyek live). Rules dimuat ke emulator, pengguna dibuat di Auth emulator (1 akun email admin + 4 pengguna anonim), dan 53 operasi dijalankan lewat REST RTDB dengan `auth=<ID token>` asli: HTTP 200 = diizinkan, 401 = ditolak rules.
2. **Simulator terprogram (verifikasi silang).** Evaluator ekspresi rules RTDB ditulis khusus (Python, tanpa dependensi): memodelkan cascade `.write`/`.read` dari leluhur, `.validate` di jalur + subtree, penulisan multi-path atomik terhadap snapshot sebelum-tulis, `root` = data lama, dan fungsi `child/val/exists/hasChildren/isString/isNumber/isBoolean/matches`. 57 skenario dievaluasi terhadap file rules yang sama persis.
3. Kedua metode memberi vonis yang sama pada semua skenario yang tumpang tindih.

### Jebakan emulator yang ditemukan & diatasi (penting untuk pengulang uji)

- firebase-tools 15.x menuntut **Java ≥ 21** (JRE 17 ditolak).
- `/tmp` di mesin ini tmpfs 512 MB — ekstraksi JRE + `node_modules` memenuhi disk; folder kerja dipindah ke `~/workspace`.
- **Push rules otomatis oleh firebase-tools bisa hilang** bila namespace RTDB belum aktif: emulator sempat berjalan dengan rules bawaan permisif `{".read": true, ".write": true}` sehingga semua permintaan REST menjawab 200. Terdeteksi lewat `GET /.settings/rules.json?access_token=owner` (menampilkan rules bawaan, bukan rules kami). Diatasi dengan push ulang rules **setelah** namespace aktif (`PUT /.settings/rules.json?ns=…&access_token=owner` → `{"status":"ok"}`), lalu diverifikasi rules aktif = rules kami dan PUT tanpa login → **401**. Semua hasil 53/53 di atas diperoleh **setelah** perbaikan ini, dari data yang di-reset bersih.
- Emulator RTDB menganggap token Bearer tak dikenal sebagai token service-account ("assuming ownership") — karena itu uji REST **wajib** memakai ID token asli dari Auth emulator, bukan token sembarang. Uji tanpa token dan dengan token asli sama-sama dicakup.
- Percobaan suite lewat SDK klien (websocket) macet/timeout di lingkungan ini; suite REST dipakai sebagai jalur emulator resmi (mekanisme yang sama dipakai `@firebase/rules-unit-testing` di balik layar untuk konteks auth).

---

## 3. Perubahan dari DRAF-RULES-3.0.md → RULES-3.0-FINAL.json

Draf diselaraskan dengan **perilaku nyata aplikasi basis `app-v5.1-3.0.html`** (draf lama akan menolak sebagian besar operasi aplikasi sendiri):

1. **Lisensi:** field ikatan aplikasi adalah `boundDeviceId` (draf hanya mengenal `deviceId`/`boundUid`). Final: `boundDeviceId`, `deviceId`, `boundUid`, `pin`, `boundAt` semuanya **tulis-satu-kali**; `permanent` hanya boleh diset `true` (idempoten — temuan simulator: bila admin menulis `permanent` lebih dulu, update aktivasi aplikasi yang menulis ulang field itu akan gagal atomik); `status` + `$other` khusus admin; admin juga bisa membaca seluruh daftar `licenses` (panel vendor) dan membuat/menghapus node lisensi utuh.
2. **Anti-tanam perangkat kedua:** jalur lama `deviceId` kini juga ditolak bila `boundDeviceId` sudah terisi (aplikasi membaca `boundDeviceId || deviceId`, panel lama memakai `deviceId`).
3. **Profil:** aplikasi menulis `name` dan `privacy` (bukan `nama`/`privasi`) — keduanya didukung; field aktivasi `pin`/`licenseKey`/`deviceId` divalidasi format PIN `SL-` + 8 karakter dan tulis-satu-kali.
4. **Pesan:** validasi disesuaikan ke bentuk pesan aplikasi yang sebenarnya — `hasChildren(['text','timestamp','deviceId','senderName'])` (draf menuntut `fromPin/type/ts` yang **tidak pernah dikirim aplikasi** → semua pesan aplikasi akan ditolak draf lama). `type` bila ada dibatasi `text|ping|image`.
5. **Jalur yang hilang di draf ditambahkan:** `blocked/{uid}/{peerUid}` (dipakai fitur blokir aplikasi), `presence/` di DM & rooms (dipakai aplikasi), `dm/{id}/meta` (update `lastActivityAt` saat kirim pesan), `rooms/{code}/devices` sebagai **objek** `{name, joinedAt, lastSeen, blocked}` (draf menganggap string → akan ditolak emulator).
6. **Invites:** penerima kini boleh **menghapus** invite (alur approve aplikasi menghapus invite, bukan hanya mengubah status) dan pengirim boleh membatalkan; pengiriman duplikat tetap ditolak.
7. **Kontak diperketat:** penulis harus berlisensi dan PIN dalam entri kontak harus sama dengan PIN terdaftar milik uid yang dideskripsikan (mencegah sisip kontak palsu).
8. **Anggota DM diperketat:** memasukkan PIN orang lain ke `dm/.../members` hanya boleh bila orang itu **kontak yang sudah disetujui** (`contacts/{uid}` ada) — menutup celah DM tanpa persetujuan kontak. PIN sendiri selalu boleh dimasukkan.
9. **Rooms:** model aplikasi berbasis `devices/{deviceId}` (bukan `members/{uid}`) diakomodasi; `members/{uid}` tetap didukung untuk build mendatang. Baca `meta` dibuka untuk pengguna berlisensi (alur gabung grup membaca meta sebelum jadi anggota).

---

## 4. Hasil per skenario

### 4.1 Skenario wajib dari tugas (vonis emulator resmi; simulator sepakat)

| Skenario | Hasil |
|---|---|
| Aktivasi lisensi sah (admin buat lisensi → pengguna ikat `boundDeviceId` via satu `update()` persis seperti aplikasi → klaim PIN → tulis profil) | ✅ DIIZINKAN semua langkah (R1a, R2a–R2c) |
| Klaim PIN (PIN belum ada → ditulis pemilik; PIN stabil dari lisensi) | ✅ DIIZINKAN (R2b); klaim ulang oleh orang lain DITOLAK (R3c) |
| Permintaan kontak + approve (kirim invite → duplikat ditolak → penerima baca inbox → approve = tulis kontak timbal-balik + hapus invite) | ✅ (R4a–R4e); inbox orang lain tidak bisa dibaca (R4d DITOLAK) |
| DM hanya antar anggota (anggota baca/tulis/PING ✅; non-anggota baca & tulis ❌; pesan rusak/tanpa `timestamp` ❌; `type` di luar daftar ❌) | ✅ semua sesuai (R5a–R5i) |
| Kunci yang sama di perangkat kedua (timpa `boundDeviceId` ❌; jalur lama `deviceId` ❌; pemilik sendiri pun tidak bisa mengganti ❌ — versi simulator S3c) | ✅ DITOLAK semua (R3a, R3b) |
| Pengguna tanpa lisensi menulis pesan (buat members DM ❌; buat meta rooms ❌; kirim pesan grup ❌; sisip kontak ❌) | ✅ DITOLAK semua (R6a, R6b, R7f, R4f) |
| Perangkat kedua versi grup/anggota: pengguna berlisensi tapi **bukan kontak** memasukkan PIN korban ke DM | ✅ DITOLAK (R5k-3) |
| Suspend & pindah HP (non-admin suspend ❌; admin suspend ✅; admin unbind ✅; aktivasi ulang di HP baru setelah unbind ✅) | ✅ (R8a–R8d) |
| Tanpa login sama sekali (baca/tulis pins) | ✅ DITOLAK 401 (R0a, R0b) |
| Grup (buat meta ✅; daftar device ✅; gabung ✅; baca meta untuk alur gabung ✅; pesan grup oleh anggota ✅) | ✅ (R7a–R7e) |
| Profil & privasi (ubah nama/privasi sendiri ✅; orang lain ubah ❌; privasi non-boolean ❌; blokir ✅) | ✅ (R9a–R9e) |

**Total emulator: 53/53. Total simulator: 57/57** (simulator mencakup 4 skenario tambahan: pemilik mengganti ikatannya sendiri, DM sepihak oleh non-kontak berlisensi, dan varian baca daftar lisensi).

### 4.2 Temuan yang diperbaiki selama pengujian (bukan sekadar lolos)

1. Simulator menangkap tabrakan `permanent` (§3.1) sebelum rules final dikunci.
2. Putaran pertama simulator menangkap 2 celah — tanam `deviceId` lama (S3b) dan sisip kontak tanpa lisensi (S4g) — keduanya ditutup di rules final dan **terbukti tertutup juga di emulator** (R3b, R4f).

---

## 5. Kekurangan & batas jujur

1. **Grup belum seketat DM.** Keanggotaan rooms di aplikasi berbasis `deviceId` yang tidak ada di token auth, jadi rules tidak bisa membuktikan "device ini anggota grup ini". Gerbang rooms di rules = *berlisensi + meta grup ada*; batas **maks 3 grup ditegakkan klien** (sama seperti catatan draf). Klien modifikasi berlisensi bisa menulis ke grup yang bukan miliknya bila tahu kodenya. Penguatan: migrasi ke `members/{uid}` (sudah didukung rules) atau Cloud Functions.
2. **DM sepihak oleh non-kontak berlisensi** masih bisa dibuat (ia hanya bisa memasukkan PIN-nya sendiri — R5k-4). Dampak kecil: aplikasi korban tidak pernah menampilkan DM itu (daftar chat berbasis kontak; PIN korban tidak bisa ditambahkan tanpa persetujuan kontak). Tetap dicatat sebagai sisa risiko.
3. **Tarik pesan di DM:** rules mengizinkan anggota menghapus pesan apa pun di DM itu (rules tidak bisa mencocokkan `deviceId` pengirim dengan pemanggil — identitas pesan berbasis device, bukan uid). Untuk DM 2 orang risiko ini diterima; aplikasi hanya menawarkan tarik untuk pesan sendiri.
4. **Ikatan perangkat bersifat balapan-sempit:** dua aktivasi *serentak* pada lisensi yang sama-sama belum terikat tidak bisa dibedakan rules (tulis-satu-kali menang untuk yang pertama commit; aplikasi membaca ikatan sebelum menulis). Risiko praktis kecil; penegakan keras penuh butuh Cloud Functions.
5. **Cooldown PING 60 detik & mute PING** tetap penegakan klien (tidak bisa ditegakkan rules RTDB) — sama seperti catatan draf.
6. **Lisensi yang di-suspend** tidak otomatis memutus penulisan pesan di rules (rules memeriksa *keberadaan* `licenseKey` di profil, bukan status lisensi, karena lookup lintas-node terbatas). Aplikasi melakukan pemeriksaan latar senyap; penegakan server penuh butuh penduplikasian status ke profil atau Cloud Functions. **Ini batas paling penting untuk diketahui sebelum jualan.**
7. Suite SDK websocket (`e2e-test.mjs`) tidak dipakai: koneksinya macet di lingkungan VM ini. Suite REST menjalankan skenario yang sama terhadap emulator yang sama dan lolos penuh; tetap disarankan menjalankan suite SDK/rules-unit-testing sekali di mesin pengembang saat tahap deploy.
8. Uji ini **belum** mencakup aplikasi utuh di HP (alur klik) — itu uji ujung-ke-ujung perangkat, di luar jalur B.

---

## 6. Skenario WAJIB dijalankan ulang saat deploy nanti (gerbang deploy)

Rules final ini **belum dideploy** dan tidak boleh dideploy tanpa persetujuan terpisah Bagus. Saat deploy disetujui, urutannya:

1. Backup rules live lama.
2. Pasang `RULES-3.0-FINAL.json` ke **proyek uji/staging dulu** (bukan langsung live), ganti tidak ada placeholder — email admin sudah final dari file proyek.
3. Jalankan ulang suite di `~/workspace/silent-line-work/rules-test-3.0/` melawan staging: reset data uji → push rules → verifikasi `GET /.settings/rules.json` menampilkan rules kami (pelajaran jebakan §2) → `node e2e-rest.mjs` harus 53/53.
4. Uji perangkat nyata 2 HP: aktivasi lisensi yang sama di HP kedua harus gagal di aplikasi; pindah HP lewat Unbind panel → aktivasi ulang berhasil dengan PIN yang sama; kirim DM + PING antar kontak yang sudah approve; akun tanpa lisensi tidak bisa mengirim apa pun.
5. Uji panel vendor versi 3.0 (jalur panel, bukan jalur B): buat lisensi → suspend → unbind, sambil memastikan panel menulis field `boundDeviceId` (panel lama menulis `deviceId` — rules mendukung keduanya, tetapi panel 3.0 harus memakai `boundDeviceId`).
6. Baru setelah 3–5 lolos: deploy ke live atas persetujuan Bagus.

---

## 7. Bukti

- `~/workspace/silent-line-work/rules-test-3.0/bukti-emulator.log` — keluaran penuh suite emulator (53/53).
- `~/workspace/silent-line-work/rules-test-3.0/bukti-simulator.log` — keluaran penuh simulator (57/57).
- `~/workspace/silent-line-work/rules-test-3.0/firebase-debug.log` — jejak push rules oleh firebase-tools + peringatan token service-account.
- Rules yang diuji = byte-identik dengan `RULES-3.0-FINAL.json` (terverifikasi `diff` atas bentuk ter-normalisasi JSON).
