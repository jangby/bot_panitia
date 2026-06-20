import { areJidsSameUser } from '@whiskeysockets/baileys';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

// Persiapan untuk membaca lokasi folder
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1. TEMPAT MENYIMPAN SEMUA PERINTAH OTOMATIS
const commandsMap = new Map();

// 2. MESIN PEMBACA FOLDER (Membaca sampai ke dalam sub-folder)
async function loadCommands(dir) {
    const files = fs.readdirSync(dir);
    
    for (const file of files) {
        const fullPath = path.join(dir, file);
        
        // Jika ini adalah folder (misal: folder 'admin'), maka buka folder itu
        if (fs.statSync(fullPath).isDirectory()) {
            await loadCommands(fullPath); 
        } 
        // Jika ini adalah file javascript, masukkan ke dalam memori bot
        else if (file.endsWith('.js')) {
            const fileUrl = pathToFileURL(fullPath).href; // Format khusus untuk Windows/Mac
            const module = await import(fileUrl);
            
            const cmdName = file.replace('.js', ''); // Nama file jadi nama perintah (contoh: ping.js -> ping)
            
            // Mencari fungsi utama di dalam file tersebut
            const cmdFunction = module[cmdName] || module.default || Object.values(module)[0];
            
            if (cmdFunction) {
                commandsMap.set(cmdName, cmdFunction);
            }
        }
    }
}

// Jalankan mesin pembaca folder saat bot baru dinyalakan
const commandsDir = path.join(__dirname, '../commands');
loadCommands(commandsDir).then(() => {
    console.log(`\n🚀 SISTEM OTOMATIS: Berhasil memuat ${commandsMap.size} fitur perintah!`);
});

// =========================================================

export async function handleMessage(sock, msg) {
    try {
        const pesan = msg.message.conversation || msg.message.extendedTextMessage?.text || "";
        if (!pesan.startsWith('!')) return;

        const args = pesan.slice(1).trim().split(/ +/);
        const command = args.shift().toLowerCase();

        const remoteJid = msg.key.remoteJid;
        const isGroup = remoteJid.endsWith('@g.us');
        const pengirim = msg.key.participant || remoteJid;

        let isSenderAdmin = false;
        let isBotAdmin = false;

        if (isGroup) {
            const groupMetadata = await sock.groupMetadata(remoteJid);
            const participants = groupMetadata.participants;
            
            const nomorPengirim = pengirim.split('@')[0].split(':')[0];
            const nomorBot = sock.user.id.split('@')[0].split(':')[0];

            const senderData = participants.find(p => p.id.includes(nomorPengirim));
            const botData = participants.find(p => p.id.includes(nomorBot));

            isSenderAdmin = senderData?.admin === 'admin' || senderData?.admin === 'superadmin';
            
            if (botData) {
                isBotAdmin = botData.admin === 'admin' || botData.admin === 'superadmin';
            } else {
                isBotAdmin = true; // Paksa admin (Jalan pintas Grup Komunitas)
            }

            // Log yang tidak bikin panik
            console.log(`\n[Info Grup] ${command} | Pengirim Admin: ${isSenderAdmin} | Bot Admin: ${isBotAdmin}`);
        }

        // ==========================================
        // 3. EKSEKUSI PERINTAH SECARA AJAIB
        // ==========================================
        if (commandsMap.has(command)) {
            const jalankanFitur = commandsMap.get(command);
            
            // Kita suapi fitur tersebut dengan semua data yang mungkin dia butuhkan
            await jalankanFitur(sock, msg, remoteJid, isGroup, isSenderAdmin, isBotAdmin, args);
        }

    } catch (error) {
        console.log("Error di handleMessage: ", error);
    }
}