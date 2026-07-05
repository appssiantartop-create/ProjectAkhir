// =============================================================================
// utils.js — Utilitas Umum
// Fungsi-fungsi pembantu murni (pure functions) tanpa efek samping.
// =============================================================================

/**
 * Mengubah teks markdown sederhana menjadi HTML yang aman (XSS-safe).
 *
 * Mendukung:
 *  - **teks**     → <strong>
 *  - *teks*       → <em>
 *  - - item / • item  → <li> dalam <ul>
 *  - \n\n         → pergantian paragraf
 *  - \n           → <br>
 *
 * @param  {string} raw  Teks mentah dari API
 * @returns {string}     HTML yang aman
 */
export function formatText(raw) {
    return raw
        .replace(/&/g,            '&amp;')
        .replace(/</g,            '&lt;')
        .replace(/>/g,            '&gt;')
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g,     '<em>$1</em>')
        .replace(/^[-•]\s(.+)$/gm, '<li>$1</li>')
        .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
        .replace(/\n\n/g,          '</p><p>')
        .replace(/\n/g,            '<br>');
}

/**
 * Escape karakter HTML berbahaya agar teks aman dimasukkan ke innerHTML.
 * Digunakan untuk menampilkan input pengguna tanpa risiko XSS.
 *
 * @param  {string} text
 * @returns {string}
 */
export function escapeHtml(text) {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br>');
}
