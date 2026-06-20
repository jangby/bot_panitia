import fs from 'fs';

export async function selesai(sock, msg, remoteJid, isGroup, isSenderAdmin, isBotAdmin, args) {
    // 1. Validasi Input ID Tugas
    if (args.length === 0) {
        return await sock.sendMessage(remoteJid, { text: '⚠️ Masukkan ID Tugas!\nContoh: !selesai 1' });
    }

    const idTugas = parseInt(args[0]);
    if (isNaN(idTugas)) {
        return await sock.sendMessage(remoteJid, { text: '⚠️ ID Tugas harus berupa angka!' });
    }

    // 2. Buka Buku Catatan (Database) Tugas
    const dbPath = './db_tugas.json';
    if (!fs.existsSync(dbPath)) {
        return await sock.sendMessage(remoteJid, { text: '⚠️ Belum ada data tugas di sistem.' });
    }

    let dbTugas = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

    // 3. Cari Tugas Berdasarkan ID
    const indexTugas = dbTugas.findIndex(t => t.id === idTugas);

    if (indexTugas === -1) {
        return await sock.sendMessage(remoteJid, { text: `⚠️ Tugas dengan ID #${idTugas} tidak ditemukan!` });
    }

    const tugas = dbTugas[indexTugas];

    // 4. Validasi Keamanan (Agar orang iseng tidak bisa asal selesai)
    // Mengecek nomor asli yang mengirim pesan (baik di grup maupun di PC)
    const pengirim = msg.key.participant || msg.key.remoteJid; 
    const nomorPengirim = pengirim.split('@')[0].split(':')[0];
    const nomorTarget = tugas.jid.split('@')[0].split(':')[0];

    // Jika yang mencoba menyelesaikan BUKAN orang yang ditugaskan, dan BUKAN Admin
    if (nomorPengirim !== nomorTarget && !isSenderAdmin) {
        return await sock.sendMessage(remoteJid, { text: '❌ Anda tidak berhak menyelesaikan tugas orang lain!' });
    }

    if (tugas.status === 'selesai') {
        return await sock.sendMessage(remoteJid, { text: '⚠️ Tugas ini sudah ditandai selesai sebelumnya.' });
    }

    // ==========================================
    // 5. UPDATE STATUS DI DATABASE
    // ==========================================
    dbTugas[indexTugas].status = 'selesai';
    fs.writeFileSync(dbPath, JSON.stringify(dbTugas, null, 2));

    // ==========================================
    // 6. BOT MEMBERIKAN RESPON & LAPORAN
    // ==========================================
    
    // A. Balas pesan ke orang yang mengetik perintah (Bisa di PC atau di Grup)
    await sock.sendMessage(remoteJid, { text: `🎉 Mantap! Tugas ID #${idTugas} berhasil ditandai selesai.\nTerima kasih atas kerja kerasnya!` });

    // B. Lapor ke Grup (Jika perintah dikirim dari PC/Jalur Pribadi)
    // Bot membaca 'groupId' yang tadi kita tambahkan di addtask.js
    if (tugas.groupId && !isGroup) {
        await sock.sendMessage(tugas.groupId, { 
            text: `✅ *UPDATE TUGAS (SELESAI)* ✅\n\n👤 Panitia: ${tugas.nama}\n🆔 ID Tugas: ${tugas.id}\n📌 Tugas: ${tugas.tugas}\n\n_Alhamdulillah tugas telah diselesaikan. Semangat untuk divisi lainnya!_`
        });
    }
}