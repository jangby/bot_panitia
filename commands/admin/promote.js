export async function promote(sock, msg, remoteJid, isGroup, isSenderAdmin, isBotAdmin) {
    if (!isGroup) return;
    if (!isSenderAdmin) return await sock.sendMessage(remoteJid, { text: '❌ Kamu bukan Admin!' });
    if (!isBotAdmin) return await sock.sendMessage(remoteJid, { text: '❌ Bot harus jadi Admin dulu!' });

    const mentionedJid = msg.message.extendedTextMessage?.contextInfo?.mentionedJid || [];
    if (mentionedJid.length === 0) return await sock.sendMessage(remoteJid, { text: '⚠️ Tag orangnya! Contoh: !promote @orang' });

    for (let target of mentionedJid) {
        await sock.groupParticipantsUpdate(remoteJid, [target], "promote"); // Jadikan Admin
    }
    await sock.sendMessage(remoteJid, { text: '✅ Berhasil menaikkan jabatan menjadi Admin.' });
}