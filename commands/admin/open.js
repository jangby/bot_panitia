// Tambahkan 'msg' sebagai parameter kedua
export async function openGroup(sock, msg, remoteJid, isGroup, isSenderAdmin, isBotAdmin) {
    if (!isGroup) return;
    if (!isSenderAdmin) return await sock.sendMessage(remoteJid, { text: '❌ Kamu bukan Admin!' });
    if (!isBotAdmin) return await sock.sendMessage(remoteJid, { text: '❌ Bot harus jadi Admin dulu!' });

    await sock.groupSettingUpdate(remoteJid, 'not_announcement');
    await sock.sendMessage(remoteJid, { text: '🔓 Grup telah dibuka. Semua anggota dapat mengirim pesan.' });
}