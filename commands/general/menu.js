export async function menu(sock, msg, remoteJid, isGroup) {
    const textMenu = `🤖 *BOT PANITIA AKHIRUSSANNAH* 🤖

Berikut adalah daftar perintah yang bisa digunakan:

👥 *MANAJEMEN PANITIA & TUGAS*
▪️ *!addpanitia @tag | Nama | Divisi* (Daftar panitia)
▪️ *!addtask @tag [Tugas]* (Beri tugas)
▪️ *!selesai [ID]* (Selesaikan tugas)
▪️ *!listtugas* (Rekap tugas pending)
▪️ *!progres* (Grafik kesiapan acara)
▪️ *!hapustugas [ID]* (Hapus tugas)

🏆 *MANAJEMEN LOMBA*
▪️ *!buatalomba [Nama]* (Buka lomba)
▪️ *!daftar [Kode] | Nama - Kamar* (Daftar lomba)
▪️ *!listpeserta [Kode]* (Cek peserta & juara)
▪️ *!inputjuara [Kode] [no1] [no2] [no3]* (Set juara)

📅 *RUNDOWN ACARA*
▪️ *!addjadwal HH:MM | Acara* (Tambah jadwal)
▪️ *!rundown* (Lihat semua jadwal)
▪️ *!now* (Status acara saat ini)
▪️ *!hapusjadwal HH:MM* (Hapus jadwal)

📢 *BROADCAST & ADMIN*
▪️ *!bcpanitia [Pesan]* (PC ke semua panitia)
▪️ *!close* / *!open* (Tutup/Buka grup)
▪️ *!kick @tag* (Keluarkan anggota)
▪️ *!promote* / *!demote* (Set Admin)

_Gunakan bot ini dengan bijak untuk kelancaran acara kita!_ 💪`;

    await sock.sendMessage(remoteJid, { text: textMenu });
}