export async function kick(sock, msg, remoteJid, isGroup, isSenderAdmin, isBotAdmin) {
    if (!isGroup) return await sock.sendMessage(remoteJid, { text: '❌ Perintah ini hanya bisa dipakai di Grup!' });
    if (!isSenderAdmin) return await sock.sendMessage(remoteJid, { text: '❌ Kamu bukan Admin grup ini!' });
    if (!isBotAdmin) return await sock.sendMessage(remoteJid, { text: '❌ Bot harus dijadikan Admin terlebih dahulu!' });

    // Mengambil data anggota yang di-tag (mention)
    const mentionedJid = msg.message.extendedTextMessage?.contextInfo?.mentionedJid || [];
    
    if (mentionedJid.length === 0) {
        return await sock.sendMessage(remoteJid, { text: '⚠️ Tag anggota yang ingin dikeluarkan!\nContoh: !kick @orang' });
    }

    for (let target of mentionedJid) {
        // Action remove/kick
        await sock.groupParticipantsUpdate(remoteJid, [target], "remove");
    }
    await sock.sendMessage(remoteJid, { text: '✅ Anggota berhasil dikeluarkan dari grup kepanitiaan.' });
}