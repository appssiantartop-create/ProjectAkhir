// =============================================================================
// send.js — Orkestrasi Pengiriman Pesan
// Menggabungkan logika pengiriman teks dan gambar ke dalam satu alur terpadu.
// Dipanggil oleh tombol Kirim dan event Enter pada textarea.
// =============================================================================

import { state }                          from './state.js';
import * as R                             from './refs.js';
import { showToast }                      from './toast.js';
import { appendUserMessage, appendImageBubble } from './chat.js';
import { clearPendingImage }              from './upload.js';
import { sendText, sendImage }            from './api.js';

/**
 * Handler utama pengiriman pesan.
 *
 * Alur:
 *  1. Validasi: ada teks atau gambar
 *  2. Hapus pesan sambutan (jika masih ada)
 *  3. Jika ada gambar → kirim sebagai image + teks opsional
 *  4. Jika hanya teks → kirim sebagai teks
 */
export async function handleSend() {
    // Abaikan jika sedang menunggu respons API
    if (state.isLoading) return;

    const text = R.chatInput.value.trim();

    // Validasi: minimal ada teks atau gambar
    if (!state.pendingImageFile && !text) {
        showToast('⚠️ Ketik pertanyaan atau unggah gambar terlebih dahulu.');
        return;
    }

    // Hapus pesan sambutan setelah pesan pertama dikirim
    document.getElementById('welcome-msg')?.remove();

    if (state.pendingImageFile) {
        // ── Mode gambar (dengan teks keterangan opsional) ─────────────────────
        if (text) appendUserMessage(text);
        appendImageBubble(R.previewImg.src);
        R.chatInput.value = '';
        await sendImage(state.pendingImageFile, text);
        clearPendingImage();
    } else {
        // ── Mode teks saja ────────────────────────────────────────────────────
        appendUserMessage(text);
        R.chatInput.value = '';
        await sendText(text);
    }
}
