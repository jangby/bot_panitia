import fs from 'fs';

export async function hapustugas(sock, msg, remoteJid, isGroup, isSenderAdmin) {
    if (!isGroup) return;
    if (!isSenderAdmin) return await sock.sendMessage(remoteJid, { text: '❌ Hanya Admin yang bisa menghapus tugas!' });
    if (args.length === 0) return await sock.sendMessage(remoteJid, { text: '⚠️ Masukkan ID Tugas!\nContoh: !hapustugas 1' });

    const idTugas = parseInt(args[0]);
    const dbPath = './db_tugas.json';
    
    if (!fs.existsSync(dbPath)) return await sock.sendMessage(remoteJid, { text: '📭 Database kosong.' });
    
    let dbTugas = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    const index = dbTugas.findIndex(t => t.id === idTugas);
    
    if (index === -1) return await sock.sendMessage(remoteJid, { text: `❌ Tugas ID #${idTugas} tidak ditemukan.` });

    // Menghapus data dari array
    dbTugas.splice(index, 1);
    fs.writeFileSync(dbPath, JSON.stringify(dbTugas, null, 2));

    await sock.sendMessage(remoteJid, { text: `🗑️ ✅ Tugas ID #${idTugas} berhasil dihapus dari sistem.` });
}