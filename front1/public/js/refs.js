// =============================================================================
// refs.js — Referensi Elemen DOM
// Semua getElementById dipusatkan di sini agar mudah dicari dan diubah.
// Karena script type="module" selalu deferred, DOM pasti sudah siap saat
// modul ini dieksekusi.
// =============================================================================

// ── Scanner ───────────────────────────────────────────────────────────────────
export const scannerCard       = document.getElementById('scanner-card');

// ── Panel Riwayat Chat ────────────────────────────────────────────────────────
export const chatPanelWrap     = document.getElementById('chat-panel-wrap');
export const chatPanel         = document.getElementById('chat-panel');
export const chatPanelCard     = document.getElementById('chat-panel-card');
export const closeChatBtn      = document.getElementById('close-chat-btn');
export const typingBubble      = document.getElementById('typing-bubble');

// ── Toggle Riwayat di Dock ────────────────────────────────────────────────────
export const toggleHistoryBtn  = document.getElementById('toggle-history-btn');
export const toggleHistoryBadge = document.getElementById('toggle-history-badge');

// ── Dock Input ────────────────────────────────────────────────────────────────
export const chatInput         = document.getElementById('chat-input');
export const sendBtn           = document.getElementById('send-btn');
export const fileInput         = document.getElementById('file-input');
export const inputGlow         = document.getElementById('input-glow');

// ── Toast Notifikasi ──────────────────────────────────────────────────────────
export const toastWrap         = document.getElementById('toast');
export const toastContent      = document.getElementById('toast-content');

// ── Pratinjau Gambar ──────────────────────────────────────────────────────────
export const previewCont       = document.getElementById('preview-container');
export const previewImg        = document.getElementById('preview-img');
export const clearPreviewBtn   = document.getElementById('clear-preview');
export const uploadPlaceholder = document.getElementById('upload-placeholder');

// ── Modal Kamera ──────────────────────────────────────────────────────────────
export const cameraModal       = document.getElementById('camera-modal');
export const cameraVideo       = document.getElementById('camera-video');
export const captureBtn        = document.getElementById('capture-btn');
export const closeCameraBtn    = document.getElementById('close-camera');
export const captureCanvas     = document.getElementById('capture-canvas');

// ── AI Popup (stub — tidak aktif, hanya mencegah runtime error) ───────────────
export const aiPopup           = document.getElementById('ai-popup');
export const aiPopupClose      = document.getElementById('ai-popup-close');
export const aiPopupBackdrop   = document.getElementById('ai-popup-backdrop');
export const aiPopupCopy       = document.getElementById('ai-popup-copy');
export const aiPopupAskMore    = document.getElementById('ai-popup-ask-more');
