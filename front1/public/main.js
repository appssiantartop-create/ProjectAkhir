//Dany Dwi Wahyu Wicaksono
//05 July 2026
//081555984984
// di buat dari IBM BOB

'use strict';

// ─── Config ──────────────────────────────────────────────────────────────────
const API_BASE = 'http://localhost:3000';

// ─── DOM refs ─────────────────────────────────────────────────────────────────
const scannerCard    = document.getElementById('scanner-card');
const chatPanelWrap  = document.getElementById('chat-panel-wrap');
const chatPanel      = document.getElementById('chat-panel');
const chatPanelCard  = document.getElementById('chat-panel-card');
const closeChatBtn   = document.getElementById('close-chat-btn');
const toggleHistoryBtn  = document.getElementById('toggle-history-btn');
const toggleHistoryIcon = document.getElementById('toggle-history-icon');
const toggleHistoryBadge = document.getElementById('toggle-history-badge');
const typingBubble   = document.getElementById('typing-bubble');
const fileInput      = document.getElementById('file-input');
const chatInput      = document.getElementById('chat-input');
const sendBtn        = document.getElementById('send-btn');
const inputGlow      = document.getElementById('input-glow');
const toastWrap      = document.getElementById('toast');
const toastContent   = document.getElementById('toast-content');
const previewCont    = document.getElementById('preview-container');
const previewImg     = document.getElementById('preview-img');
const clearPreview   = document.getElementById('clear-preview');
const uploadPlaceholder = document.getElementById('upload-placeholder');
const cameraModal    = document.getElementById('camera-modal');
const cameraVideo    = document.getElementById('camera-video');
const captureBtn     = document.getElementById('capture-btn');
const closeCameraBtn = document.getElementById('close-camera');
const captureCanvas  = document.getElementById('capture-canvas');
// AI Popup
const aiPopup        = document.getElementById('ai-popup');
const aiPopupBody    = document.getElementById('ai-popup-body');
const aiPopupClose   = document.getElementById('ai-popup-close');
const aiPopupBackdrop= document.getElementById('ai-popup-backdrop');
const aiPopupCopy    = document.getElementById('ai-popup-copy');
const aiPopupAskMore = document.getElementById('ai-popup-ask-more');

// ─── State ────────────────────────────────────────────────────────────────────
let pendingImageFile  = null;
let cameraStream      = null;
let isLoading         = false;
let lastAIRawText     = '';   // plain text of last AI answer for copy
let msgCount          = 0;    // jumlah pesan untuk badge

// ─── Init ─────────────────────────────────────────────────────────────────────
lucide.createIcons();

// ─── Utility: show toast ──────────────────────────────────────────────────────
let toastTimer;
function showToast(msg, durationMs = 2800) {
    toastContent.textContent = msg;
    toastWrap.classList.remove('hidden');
    toastWrap.classList.add('toast-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toastWrap.classList.remove('toast-show');
        toastWrap.classList.add('hidden');
    }, durationMs);
}

// ─── Utility: scroll chat to bottom ──────────────────────────────────────────
function scrollChat() {
    chatPanel.scrollTop = chatPanel.scrollHeight;
}

// ─── Tampilkan chat panel wrap saat pertama ada pesan ────────────────────────
function ensureChatPanelVisible() {
    chatPanelWrap.classList.remove('hidden');
    chatPanelCard.classList.remove('hidden');
    toggleHistoryBtn.classList.add('panel-open');
    // sesuaikan bottom offset dock agar tidak menimpa panel
    const dockH = document.getElementById('chat-dock').offsetHeight;
    chatPanelWrap.style.paddingBottom = (dockH + 8) + 'px';
}

// ─── Utility: format markdown-ish text ───────────────────────────────────────
function formatText(raw) {
    return raw
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/^[-•]\s(.+)$/gm, '<li>$1</li>')
        .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
        .replace(/\n\n/g, '</p><p>')
        .replace(/\n/g, '<br>');
}

// ─── Update badge count on toggle button ─────────────────────────────────────
// Badge hanya naik saat panel sedang tersembunyi (pengguna tidak sedang melihat)
function updateHistoryBadge() {
    const isPanelVisible = !chatPanelWrap.classList.contains('hidden')
                        && !chatPanelCard.classList.contains('hidden');
    if (isPanelVisible) return; // panel terbuka → tidak perlu badge
    msgCount++;
    toggleHistoryBadge.textContent = msgCount > 99 ? '99+' : msgCount;
    toggleHistoryBadge.classList.remove('hidden');
    // Re-trigger badge pop animation
    toggleHistoryBadge.style.animation = 'none';
    requestAnimationFrame(() => {
        toggleHistoryBadge.style.animation = '';
    });
}

// ─── Append user message bubble ──────────────────────────────────────────────
function appendUserMessage(text) {
    ensureChatPanelVisible();
    const wrap = document.createElement('div');
    wrap.className = 'flex justify-end fade-in';
    wrap.innerHTML = `
        <div class="chat-user-bubble">
            ${text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>')}
        </div>`;
    typingBubble.before(wrap);
    scrollChat();
    updateHistoryBadge();
}

// ─── Append AI message bubble — langsung di chat panel ───────────────────────
function appendAIMessage(html, rawText = '') {
    ensureChatPanelVisible();
    lastAIRawText = rawText;
    const wrap = document.createElement('div');
    wrap.className = 'flex justify-start fade-in';
    wrap.innerHTML = `
        <div class="chat-ai-bubble reveal-stagger">
            <div class="flex items-center gap-2 mb-2">
                <span class="inline-flex items-center justify-center w-6 h-6 rounded-full text-white text-[10px] font-bold shadow" style="background:#0F62FE">AI</span>
                <span class="text-[10px] font-semibold text-slate-400">Asisten Obat AI</span>
            </div>
            <div>${html}</div>
        </div>`;
    typingBubble.before(wrap);
    scrollChat();
    lucide.createIcons();
    updateHistoryBadge();
}

// ─── showAIPopup alias — sekarang tampil di chat, popup tidak dipakai ─────────
function showAIPopup(html, rawText = '') {
    appendAIMessage(html, rawText);
}

// ─── Append image preview bubble (user side) ─────────────────────────────────
function appendImageBubble(src) {
    ensureChatPanelVisible();
    const wrap = document.createElement('div');
    wrap.className = 'flex justify-end fade-in';
    wrap.innerHTML = `
        <div class="max-w-[70%]">
            <div class="rounded-2xl rounded-br-md overflow-hidden shadow-lg border border-white/10 bg-slate-900/60 p-1.5">
                <img src="${src}" class="w-40 h-40 object-cover rounded-xl" alt="Gambar yang dikirim">
            </div>
            <p class="text-right text-[10px] text-slate-400 mt-1">📎 Gambar dikirim</p>
        </div>`;
    typingBubble.before(wrap);
    scrollChat();
}

// ─── Append error bubble ──────────────────────────────────────────────────────
function appendError(msg) {
    const wrap = document.createElement('div');
    wrap.className = 'flex justify-start fade-in';
    wrap.innerHTML = `
        <div class="error-bubble">
            ⚠️ ${msg.replace(/</g,'&lt;')}
        </div>`;
    typingBubble.before(wrap);
    scrollChat();
}

// ─── Scan simulation (laser effect) ──────────────────────────────────────────
function startScanAnimation() {
    scannerCard.classList.add('scanning');
    setTimeout(() => scannerCard.classList.remove('scanning'), 1800);
}

// ─── Show / hide typing indicator ────────────────────────────────────────────
function showTyping()  { typingBubble.classList.remove('hidden'); scrollChat(); }
function hideTyping()  { typingBubble.classList.add('hidden'); }

// ─── Set loading state ────────────────────────────────────────────────────────
function setLoading(state) {
    isLoading = state;
    sendBtn.classList.toggle('btn-loading', state);
    chatInput.disabled = state;
}

// ─── Handle image upload & preview ───────────────────────────────────────────
function handleFile(file) {
    if (!file) return;
    pendingImageFile = file;

    const reader = new FileReader();
    reader.onload = (e) => {
        previewImg.src = e.target.result;
        previewCont.classList.remove('hidden');
        uploadPlaceholder.classList.add('hidden');
    };
    reader.readAsDataURL(file);

    chatInput.placeholder = 'Tambahkan pertanyaan tentang gambar ini (opsional) lalu tekan Kirim…';
    chatInput.focus();
    showToast('📎 Gambar siap! Tekan Kirim atau ketik pertanyaan terlebih dahulu.');
}

// ─── Clear pending image ──────────────────────────────────────────────────────
function clearPendingImage() {
    pendingImageFile = null;
    previewImg.src = '';
    previewCont.classList.add('hidden');
    uploadPlaceholder.classList.remove('hidden');
    fileInput.value = '';
    chatInput.placeholder = 'Tanyakan sesuatu tentang obat... (contoh: Apa fungsi Paracetamol?)';
}

// ─── Send text-only message ───────────────────────────────────────────────────
async function sendText(prompt) {
    setLoading(true);
    showTyping();

    try {
        const res = await fetch(`${API_BASE}/generate-text`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: `Kamu adalah Asisten Obat AI yang membantu pengguna mengenali obat, dosis, fungsi, efek samping, dan interaksi obat. Jawab dalam Bahasa Indonesia yang ramah dan jelas.\n\nPertanyaan: ${prompt}` })
        });
        const data = await res.json();
        hideTyping();
        if (!res.ok) throw new Error(data.message || 'Gagal mendapat respons.');
        showAIPopup(formatText(data.result), data.result);
    } catch (e) {
        hideTyping();
        appendError(e.message || 'Terjadi kesalahan. Pastikan server backend berjalan.');
    } finally {
        setLoading(false);
    }
}

// ─── Send image + optional text message ──────────────────────────────────────
async function sendImage(file, userPrompt) {
    setLoading(true);
    startScanAnimation();
    showTyping();

    const form = new FormData();
    form.append('image', file);
    const promptText = userPrompt
        ? `Kamu adalah Asisten Obat AI. Analisis gambar obat/resep ini dan jawab pertanyaan berikut dalam Bahasa Indonesia: ${userPrompt}`
        : 'Kamu adalah Asisten Obat AI. Analisis gambar ini secara detail: identifikasi nama obat, fungsi/indikasi, dosis yang dianjurkan, efek samping utama, dan peringatan penting. Jawab dalam Bahasa Indonesia yang jelas dan terstruktur.';
    form.append('prompt', promptText);

    try {
        const res = await fetch(`${API_BASE}/generate-from-image`, {
            method: 'POST',
            body: form
        });
        const data = await res.json();
        hideTyping();
        if (!res.ok) throw new Error(data.message || 'Gagal menganalisis gambar.');
        showAIPopup(formatText(data.result), data.result);
    } catch (e) {
        hideTyping();
        appendError(e.message || 'Terjadi kesalahan. Pastikan server backend berjalan.');
    } finally {
        setLoading(false);
        clearPendingImage();
    }
}

// ─── Main send handler ────────────────────────────────────────────────────────
async function handleSend() {
    if (isLoading) return;
    const text = chatInput.value.trim();

    if (!pendingImageFile && !text) {
        showToast('⚠️ Ketik pertanyaan atau unggah gambar terlebih dahulu.');
        return;
    }

    // Show welcome-msg removal after first message
    const welcomeMsg = document.getElementById('welcome-msg');
    if (welcomeMsg) welcomeMsg.remove();

    if (pendingImageFile) {
        // Image (+ optional text caption)
        if (text) appendUserMessage(text);
        const previewSrc = previewImg.src;
        appendImageBubble(previewSrc);
        chatInput.value = '';
        await sendImage(pendingImageFile, text);
    } else {
        // Text only
        appendUserMessage(text);
        chatInput.value = '';
        await sendText(text);
    }
}

// ─── Event listeners ──────────────────────────────────────────────────────────

// Input glow on typing
chatInput.addEventListener('input', () => {
    if (chatInput.value.trim()) {
        inputGlow.classList.remove('hidden');
    } else {
        inputGlow.classList.add('hidden');
    }
    // auto-grow
    chatInput.style.height = 'auto';
    chatInput.style.height = Math.min(chatInput.scrollHeight, 96) + 'px';
});

chatInput.addEventListener('blur', () => inputGlow.classList.add('hidden'));

// Send button click
sendBtn.addEventListener('click', handleSend);

// Enter key (Shift+Enter = newline)
chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
    }
});

// Upload button
document.getElementById('upload-btn').addEventListener('click', () => fileInput.click());

// File input change
fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
});

// Clear preview
clearPreview.addEventListener('click', clearPendingImage);

// Quick question chips
document.querySelectorAll('.quick-question').forEach(btn => {
    btn.addEventListener('click', () => {
        chatInput.value = btn.textContent.replace(/^[^\w]+ /, '');
        chatInput.focus();
    });
});

// Mobile menu toggle
document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    const nav = document.getElementById('mobile-nav');
    nav.classList.toggle('hidden');
});

// Close mobile nav on link click
document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', () => {
        document.getElementById('mobile-nav').classList.add('hidden');
    });
});

// ─── Camera modal ─────────────────────────────────────────────────────────────
document.getElementById('camera-btn').addEventListener('click', async () => {
    cameraModal.classList.remove('hidden');

    try {
        cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        cameraVideo.srcObject = cameraStream;
        cameraVideo.classList.remove('hidden');
        captureBtn.classList.remove('hidden');
    } catch {
        showToast('⚠️ Kamera tidak tersedia. Gunakan tombol Unggah Gambar.');
        cameraModal.classList.add('hidden');
    }
});

captureBtn.addEventListener('click', () => {
    captureCanvas.width  = cameraVideo.videoWidth;
    captureCanvas.height = cameraVideo.videoHeight;
    captureCanvas.getContext('2d').drawImage(cameraVideo, 0, 0);

    captureCanvas.toBlob((blob) => {
        const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' });
        handleFile(file);
        closeCameraStream();
        cameraModal.classList.add('hidden');
        chatPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 'image/jpeg', 0.9);
});

closeCameraBtn.addEventListener('click', () => {
    closeCameraStream();
    cameraModal.classList.add('hidden');
});

function closeCameraStream() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(t => t.stop());
        cameraStream = null;
    }
    cameraVideo.srcObject = null;
    cameraVideo.classList.add('hidden');
    captureBtn.classList.add('hidden');
}

// Close modal on backdrop click
cameraModal.addEventListener('click', (e) => {
    if (e.target === cameraModal) {
        closeCameraStream();
        cameraModal.classList.add('hidden');
    }
});

// ─── closeAIPopup — popup sudah tidak aktif, fungsi ini adalah no-op ────────
function closeAIPopup() {
    // AI popup sudah digantikan oleh chat panel; tidak ada yang perlu ditutup
    if (aiPopup && !aiPopup.classList.contains('hidden')) {
        aiPopup.classList.add('hidden');
    }
}

// ─── AI Popup events ──────────────────────────────────────────────────────────

// Close button
aiPopupClose.addEventListener('click', closeAIPopup);

// Backdrop click → close
aiPopupBackdrop.addEventListener('click', closeAIPopup);

// Escape key → close
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !aiPopup.classList.contains('hidden')) {
        closeAIPopup();
    }
});

// Copy button
aiPopupCopy.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(lastAIRawText);
        aiPopupCopy.innerHTML = '<i data-lucide="check" style="width:13px;height:13px;"></i> Disalin!';
        lucide.createIcons({ nodes: [aiPopupCopy] });
        setTimeout(() => {
            aiPopupCopy.innerHTML = '<i data-lucide="copy" style="width:13px;height:13px;"></i> Salin';
            lucide.createIcons({ nodes: [aiPopupCopy] });
        }, 2000);
    } catch {
        showToast('⚠️ Tidak bisa menyalin teks.');
    }
});

// Ask more → close popup, focus input
aiPopupAskMore.addEventListener('click', () => {
    closeAIPopup();
    setTimeout(() => chatInput.focus(), 400);
});

// ─── Tutup panel via tombol ✕ di header riwayat ──────────────────────────────
closeChatBtn.addEventListener('click', () => {
    // sembunyikan KEDUANYA agar toggle button bisa mendeteksi status tertutup
    chatPanelCard.classList.add('hidden');
    chatPanelWrap.classList.add('hidden');
    toggleHistoryBtn.classList.remove('panel-open');
});

// ─── Toggle History Button (dock) ────────────────────────────────────────────
toggleHistoryBtn.addEventListener('click', () => {
    // Sumber kebenaran tunggal: panel dianggap terbuka hanya jika
    // chatPanelWrap DAN chatPanelCard keduanya visible
    const isPanelOpen = !chatPanelWrap.classList.contains('hidden')
                     && !chatPanelCard.classList.contains('hidden');

    if (isPanelOpen) {
        // ── Tutup panel ──
        chatPanelCard.classList.add('hidden');
        chatPanelWrap.classList.add('hidden');
        toggleHistoryBtn.classList.remove('panel-open');
    } else {
        // ── Buka panel ──
        chatPanelWrap.classList.remove('hidden');
        chatPanelCard.classList.remove('hidden');
        toggleHistoryBtn.classList.add('panel-open');
        // Reset badge setelah dibuka
        msgCount = 0;
        toggleHistoryBadge.classList.add('hidden');
        const dockH = document.getElementById('chat-dock').offsetHeight;
        chatPanelWrap.style.paddingBottom = (dockH + 8) + 'px';
        scrollChat();
    }
});
