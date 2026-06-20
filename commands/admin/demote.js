export async function demote(sock, msg, remoteJid, isGroup, isSenderAdmin, isBotAdmin) {
    if (!isGroup) return;
    if (!isSenderAdmin) return await sock.sendMessage(remoteJid, { text: '❌ Kamu bukan Admin!' });
    if (!isBotAdmin) return await sock.sendMessage(remoteJid, { text: '❌ Bot harus jadi Admin dulu!' });

    const mentionedJid = msg.message.extendedTextMessage?.contextInfo?.mentionedJid || [];
    if (mentionedJid.length === 0) return await sock.sendMessage(remoteJid, { text: '⚠️ Tag orangnya! Contoh: !demote @orang' });

    for (let target of mentionedJid) {
        await sock.groupParticipantsUpdate(remoteJid, [target], "demote"); // Cabut Admin
    }
    await sock.sendMessage(remoteJid, { text: '✅ Berhasil menurunkan jabatan (Admin dicabut).' });
}