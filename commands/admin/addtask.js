import fs from 'fs';

export async function addtask(sock, msg, remoteJid, isGroup, isSenderAdmin, isBotAdmin, args) {
    // 1. Validasi Keamanan
    if (!isGroup) return;
    if (!isSenderAdmin) {
        return await sock.sendMessage(remoteJid, { text: '❌ Hanya Admin/Sekretaris yang bisa memberikan tugas!' });
    }

    // 2. Mengecek Tag (Mention)
    const mentionedJid = msg.message.extendedTextMessage?.contextInfo?.mentionedJid || [];
    if (mentionedJid.length === 0) {
        return await sock.sendMessage(remoteJid, { text: '⚠️ Format salah!\nContoh: !addtask @orang Beli perlengkapan lomba' });
    }

    const targetJid = mentionedJid[0]; // ID WhatsApp panitia yang ditugaskan

    // 3. Memisahkan Teks Tugas dari Command & Tag
    const teksPesan = msg.message.extendedTextMessage?.text || "";
    const prefixIndex = teksPesan.indexOf(' ');
    
    if (prefixIndex === -1) return; 
    
    // Mengambil teks asli, lalu membuang nomor yang di-tag (menggunakan Regex)
    let deskripsiTugas = teksPesan.substring(prefixIndex).trim();
    deskripsiTugas = deskripsiTugas.replace(/@[0-9]+/g, '').trim();

    if (!deskripsiTugas) {
         return await sock.sendMessage(remoteJid, { text: '⚠️ Deskripsi tugas tidak boleh kosong!' });
    }

    // ==========================================
    // 4. CEK DATABASE PANITIA (Untuk ambil nama & divisi)
    // ==========================================
    let namaPanitia = "Panitia";
    let divisiPanitia = "-";
    
    if (fs.existsSync('./db_panitia.json')) {
        const dataPanitia = JSON.parse(fs.readFileSync('./db_panitia.json', 'utf8'));
        const panitia = dataPanitia.find(p => p.jid === targetJid);
        
        if (panitia) {
            namaPanitia = panitia.nama;
            divisiPanitia = panitia.divisi;
        } else {
            // Tolak jika orang tersebut belum didaftarkan sebagai panitia
            return await sock.sendMessage(remoteJid, { text: '⚠️ Orang ini belum terdaftar di sistem panitia!\nDaftarkan dulu dengan perintah !addpanitia' });
        }
    }

    // ==========================================
    // 5. SIMPAN KE DATABASE TUGAS
    // ==========================================
    const dbPath = './db_tugas.json';
    let dbTugas = [];
    
    if (fs.existsSync(dbPath)) {
        const data = fs.readFileSync(dbPath, 'utf8');
        if (data) dbTugas = JSON.parse(data);
    }

    // Membuat ID Tugas Baru secara urut (Auto-Increment)
    let newId = 1;
    if (dbTugas.length > 0) {
        const maxId = Math.max(...dbTugas.map(t => t.id));
        newId = maxId + 1;
    }

    // Menyimpan data
    dbTugas.push({
        id: newId,
        jid: targetJid,
        nama: namaPanitia,
        tugas: deskripsiTugas,
        status: 'pending',
        tanggal: new Date().toLocaleDateString('id-ID'),
        groupId: remoteJid
    });

    fs.writeFileSync(dbPath, JSON.stringify(dbTugas, null, 2));

    // ==========================================
    // 6. BOT MERESPON (Di Grup & Via PC)
    // ==========================================
    
    // A. Lapor di Grup
    await sock.sendMessage(remoteJid, { 
        text: `✅ *TUGAS DITAMBAHKAN*\n\n🆔 ID Tugas: ${newId}\n👤 Penerima: @${targetJid.split('@')[0]}\n📌 Tugas: ${deskripsiTugas}\n\n_Instruksi detail telah dikirimkan via PC ke panitia bersangkutan._`,
        mentions: [targetJid]
    });

    // B. Kirim PC (Japri) langsung ke target
    const pesanPC = `🔔 *TUGAS BARU KEPANITIAAN* 🔔

Halo *${namaPanitia}* (Divisi ${divisiPanitia}),
Anda mendapat tugas baru dari Sekretaris Panitia:

📌 *Tugas:* ${deskripsiTugas}
🆔 *ID Tugas:* ${newId}

Jika tugas ini sudah diselesaikan, silakan balas pesan ini dengan mengetik:
*!selesai ${newId}*

_Semangat mengemban amanah!_ 💪`;

    // Menggunakan targetJid agar bot mengirim jalur pribadi, bukan ke grup
    await sock.sendMessage(targetJid, { text: pesanPC });
}