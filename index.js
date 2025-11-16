const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason
} = require("@whiskeysockets/baileys")

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState("./auth")
    const sock = makeWASocket({
        printQRInTerminal: true,
        auth: state
    })

    sock.ev.on("creds.update", saveCreds)

    sock.ev.on("messages.upsert", async (m) => {
        const msg = m.messages[0]
        if (!msg.message) return

        const text = msg.message.conversation || msg.message.extendedTextMessage?.text

        if (text === ".tagall") {
            const group = await sock.groupMetadata(msg.key.remoteJid)
            let participants = group.participants.map(p => "@" + p.id.split("@")[0]).join(" ")

            await sock.sendMessage(msg.key.remoteJid, {
                text: participants,
                mentions: group.participants.map(p => p.id)
            })
        }
    })
}

startBot()
