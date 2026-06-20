import fs from 'fs';

export async function listtugas(sock, msg, remoteJid, isGroup) {
    // 1. Validasi
    if (!isGroup) {
        return await sock.sendMessage(remoteJid, { text: '⚠️ Perintah ini hanya bisa digunakan di dalam grup.' });
    }

    // 2. Buka Buku Catatan
    const dbPath = './db_tugas.json';
    if (!fs.existsSync(dbPath)) {
        return await sock.sendMessage(remoteJid, { text: '📭 Belum ada data tugas sama sekali di sistem.' });
    }

    const dbTugas = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

    // 3. Saring (Filter) tugas yang statusnya masih 'pending'
    const tugasPending = dbTugas.filter(t => t.status === 'pending');

    // Jika kosong (semua sudah selesai)
    if (tugasPending.length === 0) {
        return await sock.sendMessage(remoteJid, { 
            text: '🎉 *ALHAMDULILLAH!*\nSemua tugas kepanitiaan saat ini sudah selesai dikerjakan! Kerja bagus semuanya.' 
        });
    }

    // 4. Merangkai Pesan (Jika ada yang belum selesai)
    let pesanList = `📋 *REKAP TUGAS BELUM SELESAI* 📋\n\n`;

    // Loop (mengulang) untuk setiap tugas yang pending
    tugasPending.forEach(t => {
        pesanList += `🆔 *ID:* ${t.id}\n`;
        pesanList += `👤 *Panitia:* ${t.nama}\n`;
        pesanList += `📌 *Tugas:* ${t.tugas}\n`;
        pesanList += `📅 *Ditambahkan:* ${t.tanggal}\n`;
        pesanList += `--------------------------\n`;
    });

    pesanList += `\n_Catatan: Jika sudah selesai, silakan balas chat PC Bot dengan mengetik !selesai [ID]_`;

    // 5. Kirim pesan ke grup
    await sock.sendMessage(remoteJid, { text: pesanList });
}