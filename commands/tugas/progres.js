import fs from 'fs';

export async function progres(sock, msg, remoteJid, isGroup) {
    if (!isGroup) {
        return await sock.sendMessage(remoteJid, { text: '⚠️ Perintah ini hanya bisa digunakan di dalam grup.' });
    }

    const dbPath = './db_tugas.json';
    if (!fs.existsSync(dbPath)) {
        return await sock.sendMessage(remoteJid, { text: '📭 Belum ada data tugas sama sekali di sistem. Kesiapan acara: 0%' });
    }

    const dbTugas = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    const totalTugas = dbTugas.length;

    if (totalTugas === 0) {
        return await sock.sendMessage(remoteJid, { text: '📭 Belum ada data tugas sama sekali di sistem. Kesiapan acara: 0%' });
    }

    // 1. Proses Perhitungan Statistik
    const tugasSelesai = dbTugas.filter(t => t.status === 'selesai').length;
    const tugasPending = dbTugas.filter(t => t.status === 'pending').length;
    const persentase = Math.round((tugasSelesai / totalTugas) * 100);

    // ==========================================
    // 2. MERENDER GAMBAR GRAFIK (Via QuickChart API)
    // ==========================================
    // Kita buat konfigurasi desain grafiknya
    const chartConfig = {
        type: 'doughnut',
        data: {
            labels: ['Selesai', 'Pending'],
            datasets: [{
                data: [tugasSelesai, tugasPending],
                backgroundColor: ['#28a745', '#dc3545'], // Warna: Hijau (Selesai), Merah (Pending)
                borderWidth: 2
            }]
        },
        options: {
            plugins: {
                // Konfigurasi teks persentase di tengah donat
                doughnutlabel: {
                    labels: [
                        { text: `${persentase}%`, font: { size: 40, weight: 'bold' } },
                        { text: 'Kesiapan' }
                    ]
                },
                legend: { position: 'bottom' }
            }
        }
    };

    // Mengubah konfigurasi di atas menjadi URL Gambar (API)
    const chartUrl = `https://quickchart.io/chart?c=${encodeURIComponent(JSON.stringify(chartConfig))}&w=500&h=300`;

    // ==========================================
    // 3. MERANGKAI CAPTION (TEKS BAWAH GAMBAR)
    // ==========================================
    let motivasi = "";
    if (persentase === 100) motivasi = "🎉 LUAR BIASA! Semua persiapan telah selesai 100%!";
    else if (persentase >= 75) motivasi = "🔥 Sedikit lagi selesai! Ayo semangat tim panitia!";
    else if (persentase >= 50) motivasi = "🚀 Persiapan setengah jalan. Kejar target divisi!";
    else motivasi = "💪 Mari tingkatkan koordinasi dan selesaikan tugas pending!";

    const captionProgres = `📊 *PROGRES KESIAPAN AKHIRUSSANNAH* 📊

📝 *Statistik Detail:*
▪️ Total Tugas: ${totalTugas}
✅ Selesai: ${tugasSelesai}
⏳ Pending: ${tugasPending}

_💡 ${motivasi}_

Ketik *!listtugas* untuk melihat tugas yang belum selesai.`;

    // ==========================================
    // 4. KIRIM GAMBAR KE WHATSAPP
    // ==========================================
    await sock.sendMessage(remoteJid, { 
        image: { url: chartUrl }, // Meminta bot mengunduh gambar dari URL dan mengirimkannya
        caption: captionProgres   // Memasukkan teks sebagai caption gambar
    });
}