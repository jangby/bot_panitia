import fs from 'fs';

export async function hapusjadwal(sock, msg, remoteJid, isGroup, isSenderAdmin, isBotAdmin, args) {
    if (!isGroup) return;
    if (!isSenderAdmin) return await sock.sendMessage(remoteJid, { text: '❌ Hanya Admin yang bisa menghapus jadwal!' });
    if (args.length === 0) return await sock.sendMessage(remoteJid, { text: '⚠️ Masukkan jam acara!\nContoh: !hapusjadwal 08:00' });

    const waktu = args[0].trim();
    const dbPath = './db_rundown.json';
    
    if (!fs.existsSync(dbPath)) return await sock.sendMessage(remoteJid, { text: '📭 Database kosong.' });
    
    let dbRundown = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    const index = dbRundown.findIndex(r => r.waktu === waktu);
    
    if (index === -1) return await sock.sendMessage(remoteJid, { text: `❌ Jadwal pada jam ${waktu} tidak ditemukan.` });

    const acaraDihapus = dbRundown[index].acara;
    
    // Menghapus data dari array
    dbRundown.splice(index, 1);
    fs.writeFileSync(dbPath, JSON.stringify(dbRundown, null, 2));

    await sock.sendMessage(remoteJid, { text: `🗑️ ✅ Jadwal jam ${waktu} (*${acaraDihapus}*) berhasil dihapus.` });
}