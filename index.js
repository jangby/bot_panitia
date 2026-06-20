import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@whiskeysockets/baileys';
import qrcode from 'qrcode-terminal';
import pino from 'pino';

// Mengimpor handler pesan yang akan kita buat
import { handleMessage } from './handlers/message.js'; 

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');

    const sock = makeWASocket({
        auth: state,
        logger: pino({ level: 'silent' }), 
        printQRInTerminal: false 
    });

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) qrcode.generate(qr, { small: true });

        if (connection === 'close') {
            const alasan = lastDisconnect.error?.output?.statusCode;
            if (alasan !== DisconnectReason.loggedOut) {
                console.log('Koneksi terputus. Mencoba menyambung kembali...');
                startBot();
            } else {
                console.log('Logout! Hapus folder "auth_info_baileys" dan scan ulang.');
            }
        } 
        else if (connection === 'open') {
            console.log('✅ Bot Panitia (Modular) Berhasil Terhubung!');
        }
    });

    sock.ev.on('creds.update', saveCreds);

    // MENDETEKSI PESAN MASUK
    sock.ev.on('messages.upsert', async (m) => {
        const msg = m.messages[0];
        if (!msg.message || msg.key.fromMe) return;

        // Melempar pesan ke file handlers/message.js
        await handleMessage(sock, msg);
    });
}

startBot();