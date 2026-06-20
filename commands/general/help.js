export async function help(sock, msg, remoteJid, isGroup, isSenderAdmin, isBotAdmin, args) {
    if (args.length === 0) {
        return await sock.sendMessage(remoteJid, { 
            text: '⚠️ Masukkan nama perintah yang ingin dijelaskan!\n\nContoh: *!help addpanitia*\n_Ketik *!menu* untuk melihat daftar perintah._' 
        });
    }

    let commandDicari = args[0].toLowerCase();
    if (commandDicari.startsWith('!')) {
        commandDicari = commandDicari.slice(1);
    }

    // KAMUS PANDUAN PERINTAH SUPER LENGKAP
    const kamusPanduan = {
        // ===================================
        // MANAJEMEN TUGAS & PANITIA
        // ===================================
        "addpanitia": {
            fungsi: "Mendaftarkan anggota ke dalam sistem database bot agar bisa diberi tugas dan menerima pesan siaran (broadcast).",
            pengguna: "👑 Admin Grup",
            contoh: "!addpanitia @tag_orang | Nama Lengkap | Divisi Acara"
        },
        "addtask": {
            fungsi: "Memberikan tugas spesifik kepada panitia. Bot akan otomatis mengirimkan detail tugas via Jalur Pribadi (PC) ke panitia tersebut.",
            pengguna: "👑 Admin Grup",
            contoh: "!addtask @tag_orang Segera sewa sound system untuk besok"
        },
        "selesai": {
            fungsi: "Menandai bahwa tugas yang diberikan sudah diselesaikan. Bot akan otomatis melapor ke grup bahwa tugas telah rampung.",
            pengguna: "👤 Panitia yang ditugaskan (via PC) & 👑 Admin",
            contoh: "!selesai 1"
        },
        "listtugas": {
            fungsi: "Menampilkan rekap seluruh tugas panitia yang masih berstatus 'pending' (belum selesai).",
            pengguna: "👥 Semua Anggota Grup",
            contoh: "!listtugas"
        },
        "progres": {
            fungsi: "Menampilkan grafik persentase kesiapan acara Akhirussannah berdasarkan jumlah tugas yang sudah diselesaikan.",
            pengguna: "👥 Semua Anggota Grup",
            contoh: "!progres"
        },
        "hapustugas": {
            fungsi: "Menghapus tugas yang salah input dari database berdasarkan ID tugas.",
            pengguna: "👑 Admin Grup",
            contoh: "!hapustugas 1"
        },

        // ===================================
        // MANAJEMEN LOMBA
        // ===================================
        "buatalomba": {
            fungsi: "Membuka kategori pendaftaran lomba baru di dalam sistem.",
            pengguna: "👑 Admin Grup",
            contoh: "!buatalomba Lomba Cerdas Cermat"
        },
        "daftar": {
            fungsi: "Mendaftarkan diri atau perwakilan kamar sebagai peserta ke dalam suatu lomba.",
            pengguna: "👥 Semua Anggota Grup",
            contoh: "!daftar cerdascermat | Grup Al-Fath Kamar 2"
        },
        "listpeserta": {
            fungsi: "Jika diketik tanpa kode, menampilkan rekap semua lomba. Jika memakai kode lomba, menampilkan daftar nama peserta dan juaranya.",
            pengguna: "👥 Semua Anggota Grup",
            contoh: "!listpeserta  (atau)  !listpeserta cerdascermat"
        },
        "inputjuara": {
            fungsi: "Menetapkan juara 1, 2, dan 3 berdasarkan NOMOR URUT peserta di daftar !listpeserta.",
            pengguna: "👑 Admin Grup",
            contoh: "!inputjuara cerdascermat 4 1 7\n_(Artinya: Juara 1 peserta no. 4, dst)_"
        },

        // ===================================
        // RUNDOWN ACARA
        // ===================================
        "addjadwal": {
            fungsi: "Menambahkan susunan acara ke dalam sistem Rundown. Bot akan otomatis mengurutkannya berdasarkan jam.",
            pengguna: "👑 Admin Grup",
            contoh: "!addjadwal 08:00 | Pembukaan Akhirussannah"
        },
        "rundown": {
            fungsi: "Menampilkan seluruh susunan acara yang telah diurutkan dari pagi hingga malam.",
            pengguna: "👥 Semua Anggota Grup",
            contoh: "!rundown"
        },
        "now": {
            fungsi: "Mendeteksi jam saat ini dan memberitahu acara apa yang sedang berlangsung beserta acara selanjutnya.",
            pengguna: "👥 Semua Anggota Grup",
            contoh: "!now"
        },
        "hapusjadwal": {
            fungsi: "Menghapus acara dari rundown berdasarkan jam pelaksanaannya.",
            pengguna: "👑 Admin Grup",
            contoh: "!hapusjadwal 08:00"
        },

        // ===================================
        // BROADCAST & ADMIN GRUP
        // ===================================
        "bcpanitia": {
            fungsi: "Mengirimkan pesan pengumuman massal (Broadcast) via Jalur Pribadi (PC) ke seluruh panitia yang terdaftar.",
            pengguna: "👑 Admin Grup",
            contoh: "!bcpanitia Rapat evaluasi akan dimulai 10 menit lagi di aula!"
        },
        "kick": {
            fungsi: "Mengeluarkan (kick) anggota dari grup secara otomatis.",
            pengguna: "👑 Admin Grup",
            contoh: "!kick @tag_orang"
        },
        "promote": {
            fungsi: "Menaikkan jabatan anggota biasa menjadi Admin Grup.",
            pengguna: "👑 Admin Grup",
            contoh: "!promote @tag_orang"
        },
        "demote": {
            fungsi: "Menurunkan jabatan Admin menjadi anggota biasa.",
            pengguna: "👑 Admin Grup",
            contoh: "!demote @tag_admin"
        },
        "close": {
            fungsi: "Menutup setelan grup agar hanya Admin yang bisa mengirim pesan (Mode Pengumuman).",
            pengguna: "👑 Admin Grup",
            contoh: "!close"
        },
        "open": {
            fungsi: "Membuka kembali setelan grup agar semua anggota bisa mengirim pesan.",
            pengguna: "👑 Admin Grup",
            contoh: "!open"
        },

        // ===================================
        // FITUR UMUM
        // ===================================
        "ping": {
            fungsi: "Mengecek apakah server bot sedang aktif (online) dan merespon dengan cepat.",
            pengguna: "👥 Semua Anggota Grup",
            contoh: "!ping"
        },
        "menu": {
            fungsi: "Menampilkan daftar seluruh perintah yang tersedia di dalam bot.",
            pengguna: "👥 Semua Anggota Grup",
            contoh: "!menu"
        },
        "help": {
            fungsi: "Menampilkan panduan detail, fungsi, dan cara penggunaan dari sebuah perintah spesifik.",
            pengguna: "👥 Semua Anggota Grup",
            contoh: "!help addtask"
        }
    };

    const hasil = kamusPanduan[commandDicari];

    if (!hasil) {
        return await sock.sendMessage(remoteJid, { 
            text: `❌ Panduan untuk perintah *!${commandDicari}* tidak ditemukan.\nPastikan nama perintah dieja dengan benar sesuai di *!menu*.` 
        });
    }

    const pesanBantuan = `📖 *PANDUAN PERINTAH BOT* 📖
    
Perintah: *!${commandDicari}*
👤 *Hak Akses:* ${hasil.pengguna}

📌 *Fungsi:*
${hasil.fungsi}

💡 *Cara Penggunaan:*
${hasil.contoh}`;

    await sock.sendMessage(remoteJid, { text: pesanBantuan });
}