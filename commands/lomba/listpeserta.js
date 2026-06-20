import fs from 'fs';

export async function listpeserta(sock, msg, remoteJid, isGroup, isSenderAdmin, isBotAdmin, args) {
    if (!isGroup) return;

    const dbPath = './db_lomba.json';
    if (!fs.existsSync(dbPath)) return await sock.sendMessage(remoteJid, { text: '📭 Belum ada data lomba di sistem.' });

    const dbLomba = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    if (dbLomba.length === 0) return await sock.sendMessage(remoteJid, { text: '📭 Belum ada data lomba di sistem.' });

    // SKENARIO 1: REKAP SEMUA LOMBA
    if (args.length === 0) {
        let rekap = `📋 *REKAP DATA LOMBA AKHIRUSSANNAH* 📋\n\n`;
        dbLomba.forEach(l => {
            rekap += `▪️ *${l.nama}*\n`;
            rekap += `   └ KODE: ${l.id}\n`;
            rekap += `   └ Peserta: ${l.peserta.length} orang\n`;
            // Tampilkan status jika juara sudah ditentukan
            if (l.juara) rekap += `   └ Status: ✅ Selesai (Juara Telah Diumumkan)\n`;
            rekap += `\n`;
        });
        rekap += `_Ketik *!listpeserta [kode_lomba]* untuk melihat daftar peserta/juara._`;
        return await sock.sendMessage(remoteJid, { text: rekap });
    }

    // SKENARIO 2: DAFTAR NAMA PESERTA & JUARA
    const idLombaDicari = args[0].toLowerCase();
    const lomba = dbLomba.find(l => l.id === idLombaDicari);

    if (!lomba) return await sock.sendMessage(remoteJid, { text: `❌ Lomba dengan kode *${idLombaDicari}* tidak ditemukan.` });
    if (lomba.peserta.length === 0) return await sock.sendMessage(remoteJid, { text: `📭 Belum ada yang mendaftar untuk lomba *${lomba.nama}*.` });

    let listNama = `🏆 *DATA LOMBA: ${lomba.nama.toUpperCase()}* 🏆\n\n`;
    
    // Jika juara sudah diinput, tampilkan di bagian atas dengan megah!
    if (lomba.juara) {
        listNama += `🌟 *DAFTAR PEMENANG* 🌟\n`;
        listNama += `🥇 Juara 1: ${lomba.juara.satu}\n`;
        listNama += `🥈 Juara 2: ${lomba.juara.dua}\n`;
        listNama += `🥉 Juara 3: ${lomba.juara.tiga}\n`;
        listNama += `-----------------------------------\n\n`;
    }

    listNama += `👥 *Daftar Peserta (${lomba.peserta.length} Orang):*\n`;
    lomba.peserta.forEach((nama, index) => {
        listNama += `${index + 1}. ${nama}\n`;
    });

    await sock.sendMessage(remoteJid, { text: listNama });
}