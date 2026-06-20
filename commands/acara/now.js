import fs from 'fs';

export async function now(sock, msg, remoteJid, isGroup) {
    if (!isGroup) return;
    const dbPath = './db_rundown.json';
    if (!fs.existsSync(dbPath)) return await sock.sendMessage(remoteJid, { text: '📭 Jadwal belum dibuat.' });
    
    let dbRundown = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    if (dbRundown.length === 0) return await sock.sendMessage(remoteJid, { text: '📭 Jadwal acara masih kosong.' });
    
    // Mengambil jam saat ini (Format WIB)
    const nowTime = new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' }).replace('.', ':');
    
    let acaraSekarang = null;
    let acaraSelanjutnya = null;

    // Logika pencarian acara berdasarkan jam
    for (let i = 0; i < dbRundown.length; i++) {
        if (nowTime >= dbRundown[i].waktu) {
            acaraSekarang = dbRundown[i];
            if (i + 1 < dbRundown.length) {
                acaraSelanjutnya = dbRundown[i + 1];
            } else {
                acaraSelanjutnya = { acara: "Acara Bebas / Selesai", waktu: "-" };
            }
        } else {
            if (!acaraSekarang) {
                acaraSekarang = { acara: "Belum ada acara (Persiapan)", waktu: "-" };
                acaraSelanjutnya = dbRundown[0];
            }
            break; 
        }
    }

    await sock.sendMessage(remoteJid, {
        text: `🕰️ *STATUS ACARA SAAT INI* 🕰️\n\n⏰ Jam Sekarang: *${nowTime} WIB*\n\n▶️ *Sedang Berlangsung:*\n${acaraSekarang.acara} (Mulai: ${acaraSekarang.waktu})\n\n⏭️ *Acara Selanjutnya:*\n${acaraSelanjutnya.acara} (Jam: ${acaraSelanjutnya.waktu})`
    });
}