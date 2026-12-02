// scan-qr-snippet.js — Silent Line 3.0
// Pemindai QR via @capacitor-mlkit/barcode-scanning (lihat PATCH-SCAN-QR.md).
// File ini INERT sampai plugin terpasang & file dimuat dari www/app.html.
// Di web/pratinjau (plugin tidak ada) fungsi melempar error eksplisit agar UI
// jatuh ke input PIN manual — JANGAN menangkap error ini secara diam-diam.

(function () {
  async function SLScanQR() {
    var mod = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.BarcodeScanner;
    if (!mod) {
      throw new Error('SCAN_QR_UNAVAILABLE: plugin @capacitor-mlkit/barcode-scanning belum terpasang — gunakan input PIN manual.');
    }
    // Minta izin kamera lewat plugin
    var perm = await mod.requestPermissions();
    if (perm && perm.camera !== 'granted') {
      throw new Error('SCAN_QR_NO_PERMISSION: izin kamera ditolak.');
    }
    var result = await mod.scan({ formats: ['QR_CODE'] });
    var barcodes = (result && result.barcodes) || [];
    if (!barcodes.length) throw new Error('SCAN_QR_EMPTY: tidak ada QR terbaca.');
    var raw = barcodes[0].rawValue || barcodes[0].displayValue || '';
    // Validasi format PIN Silent Line: SL- + 8 karakter
    var m = String(raw).trim().match(/SL-[A-HJ-NP-Z2-9]{8}/i);
    if (!m) throw new Error('SCAN_QR_NOT_PIN: QR terbaca bukan PIN Silent Line: ' + raw);
    return m[0].toUpperCase();
  }
  window.SLScanQR = SLScanQR;
})();
