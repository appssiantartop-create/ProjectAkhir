// =============================================================================
// toast.js — Notifikasi Toast
// Menampilkan pesan singkat sementara di bagian bawah layar.
// =============================================================================

import { toastWrap, toastContent } from './refs.js';

/** Timer aktif untuk menyembunyikan toast */
let toastTimer;

/**
 * Tampilkan toast notification.
 *
 * @param {string} msg        Pesan yang ditampilkan
 * @param {number} durationMs Durasi tampil dalam ms (default 2800)
 */
export function showToast(msg, durationMs = 2800) {
    toastContent.textContent = msg;
    toastWrap.classList.remove('hidden');
    toastWrap.classList.add('toast-show');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toastWrap.classList.remove('toast-show');
        toastWrap.classList.add('hidden');
    }, durationMs);
}
