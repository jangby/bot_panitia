import fs from 'fs';

export async function daftar(sock, msg, remoteJid, isGroup) {
    if (!isGroup) return;

    const teksPesan = msg.message.extendedTextMessage?.text || msg.message.conversation || "";
    const isiPesan = teksPesan.substring(8).trim(); // Menghapus kata "!daftar "
    
    // Kita gunakan tanda "|" untuk memisahkan ID lomba dan nama peserta
    const parts = isiPesan.split('|');

    if (parts.length < 2) {
        return await sock.sendMessage(remoteJid, { 
            text: '⚠️ Format pendaftaran salah!\n\nContoh yang benar:\n*!daftar pidato | Fulan bin Fulan - Kamar 3*' 
        });
    }

    const idLombaDicari = parts[0].trim().toLowerCase();
    const namaPeserta = parts[1].trim();

    const dbPath = './db_lomba.json';
    if (!fs.existsSync(dbPath)) {
        return await sock.sendMessage(remoteJid, { text: '⚠️ Belum ada data lomba di sistem.' });
    }

    let dbLomba = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

    // Mencari lomba yang dimaksud
    const indexLomba = dbLomba.findIndex(l => l.id === idLombaDicari);

    if (indexLomba === -1) {
        return await sock.sendMessage(remoteJid, { text: `❌ Lomba dengan kode *${idLombaDicari}* tidak ditemukan. Cek kembali kodenya!` });
    }

    // Mengecek apakah nama tersebut sudah terdaftar di lomba ini
    const sudahDaftar = dbLomba[indexLomba].peserta.includes(namaPeserta);
    if (sudahDaftar) {
        return await sock.sendMessage(remoteJid, { text: `⚠️ Nama *${namaPeserta}* sudah terdaftar di lomba ini!` });
    }

    // Memasukkan nama peserta ke dalam array
    dbLomba[indexLomba].peserta.push(namaPeserta);
    fs.writeFileSync(dbPath, JSON.stringify(dbLomba, null, 2));

    await sock.sendMessage(remoteJid, { 
        text: `🎉 *PENDAFTARAN BERHASIL*\n\nPeserta atas nama *${namaPeserta}* resmi terdaftar pada kategori lomba *${dbLomba[indexLomba].nama}*.\n\n_Semoga mendapatkan hasil yang terbaik!_` 
    });
}