// =============================================================================
// chat.js — Panel Chat & Pesan
// Mengelola tampilan pesan (user/AI/error/gambar), indikator typing,
// status loading, animasi scan, dan visibilitas panel chat.
// =============================================================================

import * as R                  from './refs.js';
import { state }               from './state.js';
import { escapeHtml }          from './utils.js';
import { updateHistoryBadge }  from './history.js';

// ── Scroll & Visibilitas Panel ────────────────────────────────────────────────

/** Scroll panel chat ke pesan paling bawah */
export function scrollChat() {
    R.chatPanel.scrollTop = R.chatPanel.scrollHeight;
}

/**
 * Pastikan panel chat wrap & card keduanya terlihat.
 * Dipanggil setiap kali ada pesan baru agar panel otomatis terbuka.
 */
export function ensureChatPanelVisible() {
    R.chatPanelWrap.classList.remove('hidden');
    R.chatPanelCard.classList.remove('hidden');
    R.toggleHistoryBtn.classList.add('panel-open');

    const dockH = document.getElementById('chat-dock').offsetHeight;
    R.chatPanelWrap.style.paddingBottom = (dockH + 8) + 'px';
}

// ── Indikator Typing ──────────────────────────────────────────────────────────

/** Tampilkan animasi "AI sedang mengetik..." */
export function showTyping() {
    R.typingBubble.classList.remove('hidden');
    scrollChat();
}

/** Sembunyikan animasi typing */
export function hideTyping() {
    R.typingBubble.classList.add('hidden');
}

// ── Status Loading ────────────────────────────────────────────────────────────

/**
 * Aktifkan / nonaktifkan mode loading.
 * Menonaktifkan input dan memberi efek visual pada tombol kirim.
 *
 * @param {boolean} active
 */
export function setLoading(active) {
    state.isLoading          = active;
    R.sendBtn.classList.toggle('btn-loading', active);
    R.chatInput.disabled     = active;
}

// ── Animasi Scan ──────────────────────────────────────────────────────────────

/** Jalankan animasi laser scan pada scanner card selama 1,8 detik */
export function startScanAnimation() {
    R.scannerCard.classList.add('scanning');
    setTimeout(() => R.scannerCard.classList.remove('scanning'), 1800);
}

// ── Bubble Pesan ─────────────────────────────────────────────────────────────

/**
 * Tambahkan bubble pesan dari pengguna ke panel chat.
 * @param {string} text Teks yang diketik pengguna
 */
export function appendUserMessage(text) {
    ensureChatPanelVisible();

    const wrap = document.createElement('div');
    wrap.className = 'flex justify-end fade-in';
    wrap.innerHTML = `
        <div class="chat-user-bubble">
            ${escapeHtml(text)}
        </div>`;

    R.typingBubble.before(wrap);
    scrollChat();
    updateHistoryBadge();
}

/**
 * Tambahkan bubble jawaban dari AI ke panel chat.
 * @param {string} html     HTML yang sudah diformat (dari formatText)
 * @param {string} rawText  Teks mentah untuk fitur copy
 */
export function appendAIMessage(html, rawText = '') {
    ensureChatPanelVisible();
    state.lastAIRawText = rawText;

    const wrap = document.createElement('div');
    wrap.className = 'flex justify-start fade-in';
    wrap.innerHTML = `
        <div class="chat-ai-bubble reveal-stagger">
            <div class="flex items-center gap-2 mb-2">
                <span class="inline-flex items-center justify-center w-6 h-6
                             rounded-full text-white text-[10px] font-bold shadow"
                      style="background:#0F62FE">AI</span>
                <span class="text-[10px] font-semibold text-slate-400">Asisten Obat AI</span>
            </div>
            <div>${html}</div>
        </div>`;

    R.typingBubble.before(wrap);
    scrollChat();
    lucide.createIcons(); // perbarui ikon Lucide di dalam bubble baru
    updateHistoryBadge();
}

/**
 * Tambahkan pratinjau gambar yang dikirim pengguna ke panel chat.
 * @param {string} src Data URL gambar
 */
export function appendImageBubble(src) {
    ensureChatPanelVisible();

    const wrap = document.createElement('div');
    wrap.className = 'flex justify-end fade-in';
    wrap.innerHTML = `
        <div class="max-w-[70%]">
            <div class="rounded-2xl rounded-br-md overflow-hidden shadow-lg
                        border border-white/10 bg-slate-900/60 p-1.5">
                <img src="${src}" class="w-40 h-40 object-cover rounded-xl"
                     alt="Gambar yang dikirim">
            </div>
            <p class="text-right text-[10px] text-slate-400 mt-1">📎 Gambar dikirim</p>
        </div>`;

    R.typingBubble.before(wrap);
    scrollChat();
}

/**
 * Tambahkan bubble pesan error ke panel chat.
 * @param {string} msg Pesan error
 */
export function appendError(msg) {
    const wrap = document.createElement('div');
    wrap.className = 'flex justify-start fade-in';
    wrap.innerHTML = `
        <div class="error-bubble">
            ⚠️ ${msg.replace(/</g, '&lt;')}
        </div>`;

    R.typingBubble.before(wrap);
    scrollChat();
}

// ── Alias & Stub ──────────────────────────────────────────────────────────────

/**
 * Alias untuk appendAIMessage.
 * Dipertahankan agar kode lama tetap kompatibel.
 */
export const showAIPopup = appendAIMessage;

/**
 * Tutup AI popup (stub — popup sudah digantikan oleh panel chat).
 * Dipertahankan untuk mencegah ReferenceError dari event listener lama.
 */
export function closeAIPopup() {
    if (R.aiPopup && !R.aiPopup.classList.contains('hidden')) {
        R.aiPopup.classList.add('hidden');
    }
}
