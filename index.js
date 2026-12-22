const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys')
const pino = require('pino')
const config = require('./config')

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session')
  const sock = makeWASocket({ auth: state, logger: pino({level:'silent'}), printQRInTerminal: true })
  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('connection.update', (u) => {
    if(u.connection === 'open') console.log('CENTRAL-BOT CONNECTE')
    if(u.connection === 'close') start()
  })

  sock.ev.on('messages.upsert', async ({messages}) => {
    const m = messages[0]
    if(!m.message || m.key.fromMe) return
    const from = m.key.remoteJid
    const body = m.message.conversation || m.message.extendedTextMessage?.text || ""
    if(!body.startsWith(config.prefix)) return
    const parts = body.slice(1).trim().split(' ')
    const cmd = parts[0].toLowerCase()
    const sender = m.key.participant || m.key.remoteJid
    const isOwner = sender.includes(config.ownerNumber)

    if(cmd === 'menu'){
      await sock.sendMessage(from, {text: `*${config.botName}*\n\n.menu - Voir menu\n.alive - Bot en vie\n.sticker - Faire sticker\n.play - Musique\n.tagall - Tag tout le monde\n.kick - Virer quelqu'un\n\nPatron: ${config.ownerName}`})
    }
    if(cmd === 'alive'){
      await sock.sendMessage(from, {text: `✅ ${config.botName} est en ligne patron !`})
    }
    if(cmd === 'tagall'){
      if(!isOwner) return sock.sendMessage(from, {text: 'Seul le patron peut utiliser ça.'})
      await sock.sendMessage(from, {text: 'Commande tagall prête patron.'})
    }
    if(cmd === 'kick'){
      if(!isOwner) return sock.sendMessage(from, {text: 'Seul le patron.'})
      await sock.sendMessage(from, {text: 'Commande kick prête patron.'})
    }
    if(cmd === 'sticker'){
      await sock.sendMessage(from, {text: 'Envoie une image avec .sticker'})
    }
    if(cmd === 'play'){
      await sock.sendMessage(from, {text: 'Commande play bientôt patron.'})
    }
  })
}
start()