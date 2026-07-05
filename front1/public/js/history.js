// =============================================================================
// history.js — Toggle Panel Riwayat Chat
// Mengelola tampil/sembunyi panel riwayat dan badge penghitung pesan baru.
// =============================================================================

import * as R    from './refs.js';
import { state } from './state.js';

// ── Helper internal ───────────────────────────────────────────────────────────

/** Cek apakah panel riwayat chat sedang terbuka */
function isPanelOpen() {
    return !R.chatPanelWrap.classList.contains('hidden')
        && !R.chatPanelCard.classList.contains('hidden');
}

/** Buka panel riwayat chat */
function openPanel() {
    R.chatPanelWrap.classList.remove('hidden');
    R.chatPanelCard.classList.remove('hidden');
    R.toggleHistoryBtn.classList.add('panel-open');

    // Reset badge setelah panel dibuka
    state.msgCount = 0;
    R.toggleHistoryBadge.classList.add('hidden');

    // Sesuaikan padding agar panel tidak tertutup oleh dock
    const dockH = document.getElementById('chat-dock').offsetHeight;
    R.chatPanelWrap.style.paddingBottom = (dockH + 8) + 'px';
}

/** Tutup panel riwayat chat */
function closePanel() {
    R.chatPanelCard.classList.add('hidden');
    R.chatPanelWrap.classList.add('hidden');
    R.toggleHistoryBtn.classList.remove('panel-open');
}

// ── API publik ────────────────────────────────────────────────────────────────

/**
 * Tambah hitungan badge pesan baru.
 * Badge hanya muncul saat panel sedang tersembunyi.
 * Dipanggil oleh chat.js setiap kali ada pesan baru masuk.
 */
export function updateHistoryBadge() {
    if (isPanelOpen()) return; // pengguna sedang melihat chat → tidak perlu badge

    state.msgCount++;
    R.toggleHistoryBadge.textContent = state.msgCount > 99 ? '99+' : state.msgCount;
    R.toggleHistoryBadge.classList.remove('hidden');

    // Ulangi animasi pop agar badge "bergerak" tiap pesan baru
    R.toggleHistoryBadge.style.animation = 'none';
    requestAnimationFrame(() => { R.toggleHistoryBadge.style.animation = ''; });
}

/**
 * Inisialisasi event listener untuk toggle panel dan tombol tutup di header.
 * Dipanggil sekali dari app.js saat halaman dimuat.
 */
export function initHistory() {
    // Tombol toggle di dock (ikon chat kecil di sebelah kiri)
    R.toggleHistoryBtn.addEventListener('click', () => {
        isPanelOpen() ? closePanel() : openPanel();
    });

    // Tombol ✕ di header panel riwayat
    R.closeChatBtn.addEventListener('click', closePanel);
}

// Ekspor openPanel agar ensureChatPanelVisible di chat.js bisa sinkron
export { openPanel };
