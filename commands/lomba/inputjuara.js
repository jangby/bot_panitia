import fs from 'fs';

export async function inputjuara(sock, msg, remoteJid, isGroup, isSenderAdmin, isBotAdmin, args) {
    if (!isGroup) return;
    
    if (!isSenderAdmin) {
        return await sock.sendMessage(remoteJid, { text: '❌ Hanya Admin/Panitia yang bisa menginput juara lomba!' });
    }

    // Membutuhkan minimal 4 kata: [kode] [no_1] [no_2] [no_3]
    if (args.length < 4) {
        return await sock.sendMessage(remoteJid, { 
            text: '⚠️ Format salah!\n\nSilakan cek nomor urut peserta di *!listpeserta* terlebih dahulu, lalu masukkan angkanya.\n\nContoh:\n*!inputjuara lombaadzan 4 1 7*\n_(Juara 1 no. 4, Juara 2 no. 1, Juara 3 no. 7)_' 
        });
    }

    const idLomba = args[0].toLowerCase();
    
    // Mengubah input teks menjadi angka bulat
    const no1 = parseInt(args[1]);
    const no2 = parseInt(args[2]);
    const no3 = parseInt(args[3]);

    // Validasi apakah yang dimasukkan benar-benar angka
    if (isNaN(no1) || isNaN(no2) || isNaN(no3)) {
        return await sock.sendMessage(remoteJid, { text: '⚠️ Nomor juara harus berupa angka!' });
    }

    const dbPath = './db_lomba.json';
    if (!fs.existsSync(dbPath)) {
        return await sock.sendMessage(remoteJid, { text: '📭 Belum ada data lomba di sistem.' });
    }

    let dbLomba = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    const indexLomba = dbLomba.findIndex(l => l.id === idLomba);

    if (indexLomba === -1) {
        return await sock.sendMessage(remoteJid, { text: `❌ Lomba dengan kode *${idLomba}* tidak ditemukan.` });
    }

    const daftarPeserta = dbLomba[indexLomba].peserta;
    const totalPeserta = daftarPeserta.length;

    // Validasi jika pesertanya belum ada atau kurang dari 3
    if (totalPeserta < 3) {
        return await sock.sendMessage(remoteJid, { text: `⚠️ Tidak bisa menginput juara. Peserta lomba ini baru ${totalPeserta} orang.` });
    }

    // Validasi apakah nomor urut yang diinput masuk akal (tidak minus dan tidak melebihi jumlah peserta)
    if (no1 < 1 || no1 > totalPeserta || no2 < 1 || no2 > totalPeserta || no3 < 1 || no3 > totalPeserta) {
        return await sock.sendMessage(remoteJid, { text: `❌ Nomor urut tidak valid! Lomba ini hanya memiliki ${totalPeserta} peserta.` });
    }

    // Validasi duplikat (Satu orang tidak boleh mendapat 2 juara)
    if (no1 === no2 || no1 === no3 || no2 === no3) {
        return await sock.sendMessage(remoteJid, { text: '❌ Nomor urut tidak boleh sama. Satu peserta hanya bisa menempati satu posisi juara!' });
    }

    // ==========================================
    // MENGAMBIL NAMA DARI DATABASE (Index array dimulai dari 0, jadi dikurangi 1)
    // ==========================================
    const namaJuara1 = daftarPeserta[no1 - 1];
    const namaJuara2 = daftarPeserta[no2 - 1];
    const namaJuara3 = daftarPeserta[no3 - 1];

    // Memasukkan data juara ke dalam database
    dbLomba[indexLomba].juara = {
        satu: namaJuara1,
        dua: namaJuara2,
        tiga: namaJuara3
    };

    fs.writeFileSync(dbPath, JSON.stringify(dbLomba, null, 2));

    // Membuat teks pengumuman
    const pengumuman = `🎉 *PENGUMUMAN JUARA LOMBA* 🎉

Kategori: *${dbLomba[indexLomba].nama}*

🥇 *Juara 1:* ${namaJuara1}
🥈 *Juara 2:* ${namaJuara2}
🥉 *Juara 3:* ${namaJuara3}

_Barakallah kepada para pemenang! Silakan persiapkan diri untuk penyerahan hadiah pada acara puncak Akhirussannah._ 🏆`;

    await sock.sendMessage(remoteJid, { text: pengumuman });
}