import fs from 'fs';

export async function buatalomba(sock, msg, remoteJid, isGroup, isSenderAdmin) {
    if (!isGroup) return;
    if (!isSenderAdmin) {
        return await sock.sendMessage(remoteJid, { text: '❌ Hanya Admin yang bisa membuat kategori lomba!' });
    }

    // Mengambil nama lomba dari pesan
    const teksPesan = msg.message.extendedTextMessage?.text || msg.message.conversation || "";
    const argsLomba = teksPesan.split(' ').slice(1).join(' ').trim();

    if (!argsLomba) {
        return await sock.sendMessage(remoteJid, { text: '⚠️ Masukkan nama lomba!\nContoh: !buatalomba Pidato Bahasa Arab' });
    }

    const dbPath = './db_lomba.json';
    let dbLomba = [];
    if (fs.existsSync(dbPath)) {
        dbLomba = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    }

    // Membuat ID Lomba yang unik (huruf kecil semua tanpa spasi agar gampang dicari)
    const idLomba = argsLomba.toLowerCase().replace(/[^a-z0-9]/g, '');

    // Cek apakah lomba ini sudah ada
    const cekLomba = dbLomba.find(l => l.id === idLomba);
    if (cekLomba) {
        return await sock.sendMessage(remoteJid, { text: `⚠️ Lomba *${argsLomba}* sudah pernah dibuat!` });
    }

    // Simpan ke database
    dbLomba.push({
        id: idLomba,
        nama: argsLomba,
        peserta: [] // <-- Array kosong, siap diisi nama peserta nanti
    });

    fs.writeFileSync(dbPath, JSON.stringify(dbLomba, null, 2));

    await sock.sendMessage(remoteJid, { 
        text: `✅ *KATEGORI LOMBA DIBUKA*\n\nLomba *${argsLomba}* telah ditambahkan ke sistem.\n\n_Untuk mendaftar, ketik:_ \n*!daftar ${idLomba} | Nama Peserta - Kamar/Konsulat*` 
    });
}