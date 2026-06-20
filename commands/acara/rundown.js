import fs from 'fs';

export async function rundown(sock, msg, remoteJid, isGroup) {
    if (!isGroup) return;

    const dbPath = './db_rundown.json';
    if (!fs.existsSync(dbPath)) {
        return await sock.sendMessage(remoteJid, { text: '📭 Jadwal acara belum dibuat.' });
    }

    const dbRundown = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

    if (dbRundown.length === 0) {
        return await sock.sendMessage(remoteJid, { text: '📭 Jadwal acara masih kosong.' });
    }

    // Merangkai teks rundown
    let teksRundown = `📜 *RUNDOWN ACARA AKHIRUSSANNAH* 📜\n\n`;

    dbRundown.forEach((item, index) => {
        teksRundown += `⏰ *${item.waktu} WIB*\n`;
        teksRundown += `▶️ ${item.acara}\n`;
        
        // Menambahkan garis pemisah kecuali untuk acara terakhir
        if (index < dbRundown.length - 1) {
            teksRundown += `   |\n`;
        }
    });

    teksRundown += `\n_Catatan: Jadwal dapat berubah sewaktu-waktu sesuai kondisi di lapangan._`;

    await sock.sendMessage(remoteJid, { text: teksRundown });
}