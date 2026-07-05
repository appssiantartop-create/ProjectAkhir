// =============================================================================
// upload.js — Unggah Gambar & Pratinjau
// Mengelola pemilihan file, tampilan pratinjau, dan pembersihan state gambar.
// =============================================================================

import * as R        from './refs.js';
import { state }     from './state.js';
import { showToast } from './toast.js';

// ── Logika Inti ───────────────────────────────────────────────────────────────

/**
 * Proses file gambar yang dipilih:
 * simpan ke state, tampilkan pratinjau, dan berikan feedback ke pengguna.
 *
 * @param {File} file File gambar yang dipilih
 */
export function handleFile(file) {
    if (!file) return;

    state.pendingImageFile = file;

    const reader = new FileReader();
    reader.onload = (e) => {
        R.previewImg.src = e.target.result;
        R.previewCont.classList.remove('hidden');
        R.uploadPlaceholder.classList.add('hidden');
    };
    reader.readAsDataURL(file);

    R.chatInput.placeholder = 'Tambahkan pertanyaan tentang gambar ini (opsional) lalu tekan Kirim…';
    R.chatInput.focus();
    showToast('📎 Gambar siap! Tekan Kirim atau ketik pertanyaan terlebih dahulu.');
}

/**
 * Hapus gambar yang menunggu dan reset tampilan pratinjau ke kondisi awal.
 */
export function clearPendingImage() {
    state.pendingImageFile  = null;
    R.previewImg.src        = '';
    R.previewCont.classList.add('hidden');
    R.uploadPlaceholder.classList.remove('hidden');
    R.fileInput.value       = '';
    R.chatInput.placeholder = 'Tanyakan sesuatu tentang obat... (contoh: Apa fungsi Paracetamol?)';
}

// ── Inisialisasi ──────────────────────────────────────────────────────────────

/**
 * Daftarkan event listener untuk tombol upload, file input, dan tombol hapus pratinjau.
 * Dipanggil sekali dari app.js.
 */
export function initUpload() {
    // Tombol unggah gambar di dock → buka dialog file
    document.getElementById('upload-btn').addEventListener('click', () => {
        R.fileInput.click();
    });

    // File dipilih dari dialog
    R.fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) handleFile(file);
    });

    // Tombol ✕ untuk hapus pratinjau gambar
    R.clearPreviewBtn.addEventListener('click', clearPendingImage);
}
