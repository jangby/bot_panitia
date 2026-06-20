import fs from 'fs';

// Fungsi khusus untuk memberikan jeda (delay) antar pesan
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function bcpanitia(sock, msg, remoteJid, isGroup, isSenderAdmin, isBotAdmin, args) {
    // 1. Validasi Keamanan
    if (!isGroup) return;
    if (!isSenderAdmin) {
        return await sock.sendMessage(remoteJid, { text: '❌ Hanya Admin/Sekretaris yang bisa mengirim pesan Broadcast!' });
    }

    // 2. Mengecek apakah ada pesan yang ingin dikirim
    const pesanBroadcast = args.join(' ').trim();
    if (!pesanBroadcast) {
        return await sock.sendMessage(remoteJid, { text: '⚠️ Pesan broadcast tidak boleh kosong!\nContoh: *!bcpanitia Kumpul di aula utama jam 20:00 WIB.*' });
    }

    // 3. Membuka Database Panitia
    const dbPath = './db_panitia.json';
    if (!fs.existsSync(dbPath)) {
        return await sock.sendMessage(remoteJid, { text: '📭 Belum ada data panitia di sistem. Daftarkan dulu menggunakan perintah !addpanitia.' });
    }

    const dbPanitia = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    if (dbPanitia.length === 0) {
        return await sock.sendMessage(remoteJid, { text: '📭 Daftar panitia masih kosong.' });
    }

    // 4. Konfirmasi Proses Berjalan
    await sock.sendMessage(remoteJid, { 
        text: `⏳ *MEMPROSES BROADCAST...*\nBot sedang mengirim pesan japri/PC ke *${dbPanitia.length}* panitia.\n\n_Mohon tunggu sebentar agar tidak terdeteksi spam..._` 
    });

    let sukses = 0;
    let gagal = 0;

    // ==========================================
    // 5. PROSES PENGIRIMAN MASSAL (LOOPING)
    // ==========================================
    for (const panitia of dbPanitia) {
        try {
            // Merangkai isi pesan PC yang elegan
            const textBc = `📢 *PENGUMUMAN PANITIA AKHIRUSSANNAH* 📢\n\nHalo *${panitia.nama}* (Divisi ${panitia.divisi}),\nAda informasi penting dari Ketua/Sekretaris panitia:\n\n💬 _"${pesanBroadcast}"_\n\n_Mohon dibaca dan diperhatikan. Terima kasih!_`;
            
            // Kirim ke nomor masing-masing panitia
            await sock.sendMessage(panitia.jid, { text: textBc });
            sukses++;
            
            // Beri jeda 1,5 detik (1500 milidetik) setiap kali selesai kirim 1 orang
            await delay(1500); 
            
        } catch (error) {
            console.log(`❌ Gagal mengirim broadcast ke ${panitia.nama}: `, error);
            gagal++;
        }
    }

    // 6. Laporan Selesai ke Grup
    await sock.sendMessage(remoteJid, { 
        text: `✅ *BROADCAST SELESAI* ✅\n\nPesan Anda telah disiarkan!\n📊 *Total Target:* ${dbPanitia.length} orang\n✅ *Sukses:* ${sukses}\n❌ *Gagal:* ${gagal}` 
    });
}