import fs from 'fs'; // Library bawaan Node.js untuk membaca & menulis file

export async function addPanitia(sock, msg, remoteJid, isGroup, isSenderAdmin) {
    // 1. Validasi Keamanan
    if (!isGroup) return; // Hanya bisa di grup
    if (!isSenderAdmin) {
        return await sock.sendMessage(remoteJid, { text: '❌ Hanya Admin/Sekretaris yang bisa mendaftarkan panitia!' });
    }

    // 2. Mengecek Tag (Mention)
    const mentionedJid = msg.message.extendedTextMessage?.contextInfo?.mentionedJid || [];
    if (mentionedJid.length === 0) {
        return await sock.sendMessage(remoteJid, { text: '⚠️ Format salah!\nContoh: !addpanitia @orang | Fulan | Perlengkapan' });
    }

    const targetJid = mentionedJid[0]; // Mengambil nomor orang yang di-tag
    
    // 3. Mengambil dan Membedah Teks Pesan
    const teksPesan = msg.message.extendedTextMessage?.text || "";
    
    // Memecah teks berdasarkan tanda "|"
    const parts = teksPesan.split('|');
    
    // Jika tidak ada tanda "|" atau kurang, bot akan menolak
    if (parts.length < 3) {
        return await sock.sendMessage(remoteJid, { text: '⚠️ Format pemisah salah!\nPastikan menggunakan tanda garis tegak (|)\nContoh: !addpanitia @orang | Fulan | Perlengkapan' });
    }

    // Membersihkan spasi di awal/akhir kata
    const nama = parts[1].trim(); 
    const divisi = parts[2].trim();

    // ==========================================
    // 4. PROSES DATABASE (BACA & TULIS)
    // ==========================================
    const dbPath = './db_panitia.json'; // Lokasi file buku catatan
    let dbPanitia = [];
    
    try {
        // Membaca isi file db_panitia.json
        if (fs.existsSync(dbPath)) {
            const data = fs.readFileSync(dbPath, 'utf8');
            if (data) dbPanitia = JSON.parse(data); // Mengubah teks JSON menjadi array JavaScript
        }

        // Cek apakah orang ini sudah terdaftar sebelumnya
        const cekIndex = dbPanitia.findIndex(p => p.jid === targetJid);
        
        if (cekIndex !== -1) {
            // Jika sudah ada, kita Update (Perbarui) datanya
            dbPanitia[cekIndex].nama = nama;
            dbPanitia[cekIndex].divisi = divisi;
        } else {
            // Jika belum ada, kita Create (Buat) data baru
            dbPanitia.push({ 
                jid: targetJid, 
                nama: nama, 
                divisi: divisi 
            });
        }

        // Menyimpan dan menimpa file JSON dengan data terbaru
        fs.writeFileSync(dbPath, JSON.stringify(dbPanitia, null, 2));

        // 5. Konfirmasi ke Grup
        await sock.sendMessage(remoteJid, { 
            text: `✅ Data Panitia Berhasil Disimpan!\n\n👤 Nama: ${nama}\n🏢 Divisi: ${divisi}`,
            mentions: [targetJid] // Agar nama orangnya otomatis berwarna biru/ter-tag di WA
        });

    } catch (error) {
        console.log("Error saat menyimpan database panitia: ", error);
        await sock.sendMessage(remoteJid, { text: '❌ Terjadi kesalahan pada sistem database bot.' });
    }
}