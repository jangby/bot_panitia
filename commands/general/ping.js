// Tambahkan 'msg' di antara sock dan remoteJid
export async function ping(sock, msg, remoteJid) {
    await sock.sendMessage(remoteJid, { text: 'Pong! 🤖 Sistem bot panitia siap digunakan.' });
}