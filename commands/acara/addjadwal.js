import fs from 'fs';

export async function addjadwal(sock, msg, remoteJid, isGroup, isSenderAdmin, isBotAdmin, args) {
    if (!isGroup) return;
    if (!isSenderAdmin) {
        return await sock.sendMessage(remoteJid, { text: '❌ Hanya Admin/Divisi Acara yang bisa mengubah rundown!' });
    }

    const isiPesan = args.join(' ');
    const parts = isiPesan.split('|');

    if (parts.length < 2) {
        return await sock.sendMessage(remoteJid, { 
            text: '⚠️ Format salah!\n\nContoh yang benar:\n*!addjadwal 08:00 | Pembukaan dan Tilawah*' 
        });
    }

    const waktu = parts[0].trim();
    const acara = parts[1].trim();

    // Validasi Format Jam (HH:MM) menggunakan Regex
    const cekJam = /^([01]\d|2[0-3]):([0-5]\d)$/.test(waktu);
    if (!cekJam) {
        return await sock.sendMessage(remoteJid, { 
            text: '⚠️ Format waktu tidak valid!\nPastikan menggunakan format 24 Jam (JJ:MM).\nContoh: 08:00 atau 15:30' 
        });
    }

    const dbPath = './db_rundown.json';
    let dbRundown = [];
    if (fs.existsSync(dbPath)) {
        dbRundown = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    }

    // Cek apakah di jam tersebut sudah ada acara
    const cekWaktu = dbRundown.findIndex(r => r.waktu === waktu);
    if (cekWaktu !== -1) {
        // Jika sudah ada, kita Update acaranya
        dbRundown[cekWaktu].acara = acara;
    } else {
        // Jika belum ada, kita masukkan sebagai acara baru
        dbRundown.push({
            waktu: waktu,
            acara: acara
        });
    }

    // MANTAP: Otomatis mengurutkan jadwal berdasarkan jam (dari pagi ke malam)
    dbRundown.sort((a, b) => a.waktu.localeCompare(b.waktu));

    fs.writeFileSync(dbPath, JSON.stringify(dbRundown, null, 2));

    await sock.sendMessage(remoteJid, { 
        text: `✅ *JADWAL DITAMBAHKAN*\n\n⏰ Jam: ${waktu} WIB\n📌 Acara: ${acara}\n\n_Ketik *!rundown* untuk melihat seluruh susunan acara._` 
    });
}