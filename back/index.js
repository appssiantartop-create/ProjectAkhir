import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import fs from 'fs/promises';
import { GoogleGenAI } from "@google/genai";

const app = express();
const upload = multer();
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { timeout: 60000 }   // 60 detik — cegah ConnectTimeoutError
});

// CORS — allow frontend origin
app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
});

// **Model fallback chain — dicoba berurutan jika model sebelumnya overload / kuota habis:**
const FALLBACK_MODELS = [
    "gemini-2.5-flash-lite",   // Utama (paling hemat & cepat)
    "gemini-2.5-flash",        // Fallback 1 (tersedia 5 RPM di free tier)
    "gemini-1.5-flash",        // Fallback 2
];

const ModelConfig = {
    temperature: 0.2,
    systemInstruction: "Nama Mu adalah asisten obat pribadi yang ramah dan selalu menyapa dengan sopan. Jawab pertanyaan dalam bahasa indonesia. Jika pertanyaan di luar obat maka beritahu bahwa anda tidak bisa menjawab pertanyaan di luar obat atau resep."
};

// Helper: cek apakah error adalah overload (503) atau kuota habis (429)
function isFallbackTriggerError(e) {
    const msg = (e?.message || '').toLowerCase();
    const status = String(e?.status || e?.code || '').toLowerCase();
    return (
        msg.includes('503') ||
        msg.includes('429') ||
        msg.includes('unavailable') ||
        msg.includes('high demand') ||
        msg.includes('overloaded') ||
        msg.includes('quota') ||
        msg.includes('limit') ||
        msg.includes('exhausted') ||
        status === '503' ||
        status === '429' ||
        status.includes('resource_exhausted')
    );
}

// Helper: cek apakah error adalah timeout jaringan
function isTimeoutError(e) {
    return (
        e?.cause?.code === 'UND_ERR_CONNECT_TIMEOUT' ||
        e?.cause?.code === 'UND_ERR_SOCKET' ||
        (e?.message || '').toLowerCase().includes('timeout')
    );
}

// Helper utama: coba setiap model dalam FALLBACK_MODELS secara berurutan
// Jika model gagal karena overload/429 → langsung coba model berikutnya
// Jika gagal karena timeout → retry dengan backoff (max 2x) lalu lanjut
async function generateWithFallback(buildParams) {
    let lastError;

    for (let mi = 0; mi < FALLBACK_MODELS.length; mi++) {
        const model = FALLBACK_MODELS[mi];
        const maxRetries = 2; // retry per-model untuk kasus timeout

        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                const params = { ...buildParams(model), config: ModelConfig };
                console.log(`[AI] Mencoba model "${model}" (attempt ${attempt})...`);
                const response = await ai.models.generateContent(params);
                if (mi > 0) {
                    console.log(`[AI] Berhasil dengan fallback model: "${model}"`);
                }
                return response;
            } catch (e) {
                lastError = e;

                if (isFallbackTriggerError(e)) {
                    console.warn(`[AI] Model "${model}" mengalami kendala (overload/limit) — pindah ke model berikutnya.`);
                    break; // langsung ke model berikutnya
                }

                if (isTimeoutError(e) && attempt < maxRetries) {
                    const delay = attempt * 2000;
                    console.warn(`[AI] Timeout pada "${model}" — retry dalam ${delay}ms...`);
                    await new Promise(r => setTimeout(r, delay));
                    continue;
                }

                // Error lain yang tidak bisa di-retry → lempar langsung
                throw e;
            }
        }
    }

    // Semua model gagal
    throw new Error(
        `Semua model AI sedang tidak tersedia atau melebihi limit kuota. Coba lagi dalam beberapa menit. Detail: ${lastError?.message || 'Unknown error'}`
    );
}



app.use(express.json());

// Middleware to handle invalid JSON payloads
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ message: "Invalid JSON format. Please send requests as JSON, e.g. {\"prompt\": \"your text\"}" });
    }
    next();
});

app.post('/generate-text', async (req, res) => {
    const { prompt } = req.body || {};

    if (!prompt) {
        return res.status(400).json({ message: "Prompt is required." });
    }

    try {
        const response = await generateWithFallback((model) => ({
            model,
            contents: prompt
        }));

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.error('[/generate-text]', e.message);
        const is503 = isOverloadError(e);
        res.status(is503 ? 503 : 500).json({ message: e.message });
    }
});

app.post("/generate-from-image", upload.single("image"), async (req, res) => {
    const { prompt } = req.body || {};
    if (!req.file) {
        return res.status(400).json({ message: "No image file uploaded." });
    }
    const base64Image = req.file.buffer.toString("base64");

    try {
        const response = await generateWithFallback((model) => ({
            model,
            contents: [
                { text: prompt ?? "Kamu adalah Asisten Obat AI. Analisis gambar obat/resep ini secara detail: identifikasi nama obat, fungsi/indikasi, dosis yang dianjurkan, efek samping utama, dan peringatan penting. Jawab dalam Bahasa Indonesia yang jelas dan terstruktur." },
                { inlineData: { data: base64Image, mimeType: req.file.mimetype } }
            ]
        }));

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.error('[/generate-from-image]', e.message);
        const is503 = isOverloadError(e);
        res.status(is503 ? 503 : 500).json({ message: e.message });
    }
});

app.post("/generate-from-document", upload.single("document"), async (req, res) => {
    const { prompt } = req.body || {};
    if (!req.file) {
        return res.status(400).json({ message: "No document file uploaded." });
    }
    const base64Document = req.file.buffer.toString("base64");

    try {
        const response = await generateWithFallback((model) => ({
            model,
            contents: [
                { text: prompt ?? "Tolong buat ringkasan dari dokumen berikut." },
                { inlineData: { data: base64Document, mimeType: req.file.mimetype } }
            ]
        }));

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.error('[/generate-from-document]', e.message);
        const is503 = isOverloadError(e);
        res.status(is503 ? 503 : 500).json({ message: e.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));
