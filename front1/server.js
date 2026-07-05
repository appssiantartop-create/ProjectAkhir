//Dany Dwi Wahyu Wicaksono
//05 July 2026
//081555984984
// di buat dari IBM BOB

import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.static(join(__dirname, 'public')));

// Fallback to index.html for SPA
app.get('/{*path}', (req, res) => {
    res.sendFile(join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Frontend server running at http://localhost:${PORT}`);
});
