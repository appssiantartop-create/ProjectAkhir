// =============================================================================
// app.js — Entry Point Aplikasi
// Titik masuk utama. Menginisialisasi semua sub-modul dan mendaftarkan
// event listener global yang tidak dimiliki oleh modul spesifik.
//
// Urutan inisialisasi:
//   1. Lucide Icons
//   2. Sub-modul: history, camera, upload
//   3. Dock: input, kirim, quick chips
//   4. Mobile menu
//   5. AI Popup stubs (tidak aktif, hanya mencegah error)
// =============================================================================

import * as R             from './refs.js';
import { state }          from './state.js';
import { showToast }      from './toast.js';
import { closeAIPopup }   from './chat.js';
import { initHistory }    from './history.js';
import { initCamera }     from './camera.js';
import { initUpload }     from './upload.js';
import { handleSend }     from './send.js';

// ── 1. Inisialisasi Ikon Lucide ───────────────────────────────────────────────
lucide.createIcons();

// ── 2. Inisialisasi Sub-modul ─────────────────────────────────────────────────
initHistory(); // toggle panel riwayat + tombol tutup header
initCamera();  // modal kamera
initUpload();  // upload file & pratinjau gambar

// ── 3. Dock: Textarea Input ───────────────────────────────────────────────────

// Auto-grow textarea & glow indicator saat mengetik
R.chatInput.addEventListener('input', () => {
    const hasText = R.chatInput.value.trim().length > 0;
    R.inputGlow.classList.toggle('hidden', !hasText);

    // Sesuaikan tinggi textarea sesuai konten (max 96px)
    R.chatInput.style.height = 'auto';
    R.chatInput.style.height = Math.min(R.chatInput.scrollHeight, 96) + 'px';
});

// Sembunyikan glow saat textarea kehilangan fokus
R.chatInput.addEventListener('blur', () => {
    R.inputGlow.classList.add('hidden');
});

// Enter tanpa Shift → kirim; Shift+Enter → baris baru
R.chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
    }
});

// Tombol Kirim di dock
R.sendBtn.addEventListener('click', handleSend);

// ── 4. Quick Chips (pertanyaan cepat) ────────────────────────────────────────
document.querySelectorAll('.quick-question').forEach((btn) => {
    btn.addEventListener('click', () => {
        // Hapus emoji/simbol di awal teks chip sebelum diisi ke textarea
        R.chatInput.value = btn.textContent.replace(/^[^\w]+ /, '');
        R.chatInput.focus();
    });
});

// ── 5. Mobile Menu ────────────────────────────────────────────────────────────
document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    document.getElementById('mobile-nav').classList.toggle('hidden');
});

// Tutup mobile menu saat salah satu link diklik
document.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => {
        document.getElementById('mobile-nav').classList.add('hidden');
    });
});

// ── 6. AI Popup Stubs (tidak aktif) ──────────────────────────────────────────
// Popup AI sudah digantikan oleh panel chat langsung.
// Event listener ini dipertahankan agar tidak ada ReferenceError.

R.aiPopupClose.addEventListener('click', closeAIPopup);
R.aiPopupBackdrop.addEventListener('click', closeAIPopup);

R.aiPopupAskMore.addEventListener('click', () => {
    closeAIPopup();
    setTimeout(() => R.chatInput.focus(), 400);
});

// Tombol copy di popup (stub)
R.aiPopupCopy.addEventListener('click', async () => {
    if (!state.lastAIRawText) return;
    try {
        await navigator.clipboard.writeText(state.lastAIRawText);
        R.aiPopupCopy.innerHTML = '<i data-lucide="check" style="width:13px;height:13px;"></i> Disalin!';
        lucide.createIcons({ nodes: [R.aiPopupCopy] });
        setTimeout(() => {
            R.aiPopupCopy.innerHTML = '<i data-lucide="copy" style="width:13px;height:13px;"></i> Salin';
            lucide.createIcons({ nodes: [R.aiPopupCopy] });
        }, 2000);
    } catch {
        showToast('⚠️ Tidak bisa menyalin teks.');
    }
});

// Escape key → tutup popup (jika terbuka)
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !R.aiPopup.classList.contains('hidden')) {
        closeAIPopup();
    }
});
