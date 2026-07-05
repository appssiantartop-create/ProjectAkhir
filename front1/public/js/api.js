// =============================================================================
// api.js — Panggilan ke Backend AI
// Mengelola semua komunikasi fetch ke server Express.
// Setiap fungsi menangani siklus penuh: loading → request → response → UI.
// =============================================================================

import { API_BASE }                                     from './config.js';
import { formatText }                                   from './utils.js';
import {
    setLoading,
    showTyping,
    hideTyping,
    startScanAnimation,
    showAIPopup,
    appendError,
} from './chat.js';

// ── Kirim Teks ────────────────────────────────────────────────────────────────

/**
 * Kirim pertanyaan teks ke endpoint /generate-text.
 * Menampilkan jawaban AI langsung di panel chat.
 *
 * @param {string} prompt Teks pertanyaan dari pengguna (sudah mentah, belum di-prefix)
 */
export async function sendText(prompt) {
    setLoading(true);
    showTyping();

    try {
        const res = await fetch(`${API_BASE}/generate-text`, {
            method  : 'POST',
            headers : { 'Content-Type': 'application/json' },
            body    : JSON.stringify({
                prompt :
                    'Kamu adalah Asisten Obat AI yang membantu pengguna mengenali obat, ' +
                    'dosis, fungsi, efek samping, dan interaksi obat. ' +
                    `Jawab dalam Bahasa Indonesia yang ramah dan jelas.\n\nPertanyaan: ${prompt}`,
            }),
        });

        const data = await res.json();
        hideTyping();

        if (!res.ok) throw new Error(data.message || 'Gagal mendapat respons.');
        showAIPopup(formatText(data.result), data.result);

    } catch (err) {
        hideTyping();
        appendError(err.message || 'Terjadi kesalahan. Pastikan server backend berjalan.');
    } finally {
        setLoading(false);
    }
}

// ── Kirim Gambar ──────────────────────────────────────────────────────────────

/**
 * Kirim gambar (dengan teks opsional) ke endpoint /generate-from-image.
 * Menjalankan animasi scan selama proses berlangsung.
 *
 * @param {File}   file        File gambar yang akan dianalisis
 * @param {string} userPrompt  Pertanyaan tambahan dari pengguna (boleh kosong)
 */
export async function sendImage(file, userPrompt) {
    setLoading(true);
    startScanAnimation();
    showTyping();

    const form = new FormData();
    form.append('image', file);

    const promptText = userPrompt
        ? `Kamu adalah Asisten Obat AI. Analisis gambar obat/resep ini dan jawab ` +
          `pertanyaan berikut dalam Bahasa Indonesia: ${userPrompt}`
        : `Kamu adalah Asisten Obat AI. Analisis gambar ini secara detail: ` +
          `identifikasi nama obat, fungsi/indikasi, dosis yang dianjurkan, ` +
          `efek samping utama, dan peringatan penting. ` +
          `Jawab dalam Bahasa Indonesia yang jelas dan terstruktur.`;

    form.append('prompt', promptText);

    try {
        const res = await fetch(`${API_BASE}/generate-from-image`, {
            method : 'POST',
            body   : form,
        });

        const data = await res.json();
        hideTyping();

        if (!res.ok) throw new Error(data.message || 'Gagal menganalisis gambar.');
        showAIPopup(formatText(data.result), data.result);

    } catch (err) {
        hideTyping();
        appendError(err.message || 'Terjadi kesalahan. Pastikan server backend berjalan.');
    } finally {
        setLoading(false);
    }
}
