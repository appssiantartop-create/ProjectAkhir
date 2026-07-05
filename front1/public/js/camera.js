// =============================================================================
// camera.js — Modal Kamera
// Mengelola akses kamera perangkat, pengambilan foto, dan penutupan modal.
// =============================================================================

import * as R          from './refs.js';
import { state }       from './state.js';
import { showToast }   from './toast.js';
import { handleFile }  from './upload.js';

// ── Helper Internal ───────────────────────────────────────────────────────────

/** Hentikan semua track stream kamera dan bersihkan tampilan video */
function stopCameraStream() {
    if (state.cameraStream) {
        state.cameraStream.getTracks().forEach(track => track.stop());
        state.cameraStream = null;
    }
    R.cameraVideo.srcObject = null;
    R.cameraVideo.classList.add('hidden');
    R.captureBtn.classList.add('hidden');
}

// ── Inisialisasi ──────────────────────────────────────────────────────────────

/**
 * Daftarkan semua event listener untuk modal kamera.
 * Dipanggil sekali dari app.js.
 */
export function initCamera() {

    // Tombol kamera di dock → buka modal dan aktifkan kamera
    document.getElementById('camera-btn').addEventListener('click', async () => {
        R.cameraModal.classList.remove('hidden');

        try {
            state.cameraStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' }, // kamera belakang di mobile
            });
            R.cameraVideo.srcObject = state.cameraStream;
            R.cameraVideo.classList.remove('hidden');
            R.captureBtn.classList.remove('hidden');
        } catch {
            showToast('⚠️ Kamera tidak tersedia. Gunakan tombol Unggah Gambar.');
            R.cameraModal.classList.add('hidden');
        }
    });

    // Tombol ambil foto → capture frame dari video ke canvas → jadikan File
    R.captureBtn.addEventListener('click', () => {
        R.captureCanvas.width  = R.cameraVideo.videoWidth;
        R.captureCanvas.height = R.cameraVideo.videoHeight;
        R.captureCanvas.getContext('2d').drawImage(R.cameraVideo, 0, 0);

        R.captureCanvas.toBlob((blob) => {
            const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' });
            handleFile(file);
            stopCameraStream();
            R.cameraModal.classList.add('hidden');
            R.chatPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 'image/jpeg', 0.9);
    });

    // Tombol Tutup di dalam modal
    R.closeCameraBtn.addEventListener('click', () => {
        stopCameraStream();
        R.cameraModal.classList.add('hidden');
    });

    // Klik di luar modal (backdrop) → tutup modal
    R.cameraModal.addEventListener('click', (e) => {
        if (e.target === R.cameraModal) {
            stopCameraStream();
            R.cameraModal.classList.add('hidden');
        }
    });
}
