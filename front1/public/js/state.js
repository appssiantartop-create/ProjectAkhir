// =============================================================================
// state.js — State Aplikasi (Singleton)
// Semua state yang di-share antar modul disimpan di satu objek.
// Modul lain mengimport dan memodifikasi objek ini secara langsung.
// =============================================================================

export const state = {
    /** File gambar yang menunggu untuk dikirim ke API */
    pendingImageFile : null,

    /** MediaStream kamera yang sedang aktif */
    cameraStream     : null,

    /** Apakah sedang menunggu respons dari API */
    isLoading        : false,

    /** Teks mentah dari jawaban AI terakhir (untuk fitur copy) */
    lastAIRawText    : '',

    /** Jumlah pesan baru saat panel riwayat chat tersembunyi */
    msgCount         : 0,
};
