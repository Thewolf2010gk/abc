const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, makeCacheableSignalKeyStore, Browsers } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs');
const path = require('path');
const config = require('../settings');

class WhatsAppConnection {
    constructor() {
        this.sock = null;
        this.qr = null;
        this.sessionPath = path.join(__dirname, '../session');
    }

    async connect() {
        try {
            // Ensure session directory exists
            if (!fs.existsSync(this.sessionPath)) {
                fs.mkdirSync(this.sessionPath, { recursive: true });
            }

            // Load auth state
            const { state, saveCreds } = await useMultiFileAuthState(this.sessionPath);
            
            // Get latest Baileys version
            const { version, isLatest } = await fetchLatestBaileysVersion();
            console.log(`📱 Using WA v${version.join('.')}, isLatest: ${isLatest}`);

            // Create socket connection
            this.sock = makeWASocket({
                version,
                logger: pino({ level: 'silent' }),
                printQRInTerminal: true,
                browser: Browsers.ubuntu('Chrome'),
                auth: {
                    creds: state.creds,
                    keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'silent' }))
                },
                getMessage: async (key) => {
                    return { conversation: '' };
                },
                generateHighQualityLinkPreview: true,
                syncFullHistory: false,
                markOnlineOnConnect: true
            });

            // Save credentials on update
            this.sock.ev.on('creds.update', saveCreds);

            // Connection update handler
            this.sock.ev.on('connection.update', async (update) => {
                const { connection, lastDisconnect, qr } = update;

                if (qr) {
                    this.qr = qr;
                    console.log('📱 QR Code generated. Scan with WhatsApp.');
                }

                if (connection === 'close') {
                    const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
                    console.log('❌ Connection closed. Reconnecting:', shouldReconnect);
                    
                    if (shouldReconnect) {
                        setTimeout(() => this.connect(), 3000);
                    } else {
                        console.log('🚪 Logged out. Please delete session and scan QR again.');
                    }
                } else if (connection === 'open') {
                    console.log('✅ Connected to WhatsApp successfully!');
                    console.log('🤖 Bot is now online and ready!');
                }
            });

            return this.sock;
        } catch (error) {
            console.error('❌ Connection error:', error);
            setTimeout(() => this.connect(), 5000);
        }
    }

    getSocket() {
        return this.sock;
    }

    async sendMessage(jid, content, options = {}) {
        try {
            return await this.sock.sendMessage(jid, content, options);
        } catch (error) {
            console.error('Error sending message:', error);
            throw error;
        }
    }

    async sendText(jid, text, options = {}) {
        return await this.sendMessage(jid, { text }, options);
    }

    async sendImage(jid, imageBuffer, caption = '', options = {}) {
        return await this.sendMessage(jid, {
            image: imageBuffer,
            caption
        }, options);
    }

    async sendVideo(jid, videoBuffer, caption = '', options = {}) {
        return await this.sendMessage(jid, {
            video: videoBuffer,
            caption
        }, options);
    }

    async sendAudio(jid, audioBuffer, options = {}) {
        return await this.sendMessage(jid, {
            audio: audioBuffer,
            mimetype: 'audio/mp4'
        }, options);
    }

    async sendDocument(jid, documentBuffer, filename, mimetype, options = {}) {
        return await this.sendMessage(jid, {
            document: documentBuffer,
            fileName: filename,
            mimetype
        }, options);
    }

    async sendSticker(jid, stickerBuffer, options = {}) {
        return await this.sendMessage(jid, {
            sticker: stickerBuffer
        }, options);
    }

    async downloadMediaMessage(message) {
        try {
            const buffer = await downloadMediaMessage(
                message,
                'buffer',
                {},
                {
                    logger: pino({ level: 'silent' }),
                    reuploadRequest: this.sock.updateMediaMessage
                }
            );
            return buffer;
        } catch (error) {
            console.error('Error downloading media:', error);
            return null;
        }
    }

    async groupMetadata(jid) {
        try {
            return await this.sock.groupMetadata(jid);
        } catch (error) {
            console.error('Error getting group metadata:', error);
            return null;
        }
    }

    async groupParticipantsUpdate(jid, participants, action) {
        try {
            return await this.sock.groupParticipantsUpdate(jid, participants, action);
        } catch (error) {
            console.error('Error updating group participants:', error);
            return null;
        }
    }

    async groupUpdateSubject(jid, subject) {
        try {
            return await this.sock.groupUpdateSubject(jid, subject);
        } catch (error) {
            console.error('Error updating group subject:', error);
            return null;
        }
    }

    async groupUpdateDescription(jid, description) {
        try {
            return await this.sock.groupUpdateDescription(jid, description);
        } catch (error) {
            console.error('Error updating group description:', error);
            return null;
        }
    }

    async groupSettingUpdate(jid, setting) {
        try {
            return await this.sock.groupSettingUpdate(jid, setting);
        } catch (error) {
            console.error('Error updating group settings:', error);
            return null;
        }
    }

    async updateProfileStatus(status) {
        try {
            return await this.sock.updateProfileStatus(status);
        } catch (error) {
            console.error('Error updating profile status:', error);
            return null;
        }
    }

    async updateProfileName(name) {
        try {
            return await this.sock.updateProfileName(name);
        } catch (error) {
            console.error('Error updating profile name:', error);
            return null;
        }
    }

    async blockUser(jid) {
        try {
            return await this.sock.updateBlockStatus(jid, 'block');
        } catch (error) {
            console.error('Error blocking user:', error);
            return null;
        }
    }

    async unblockUser(jid) {
        try {
            return await this.sock.updateBlockStatus(jid, 'unblock');
        } catch (error) {
            console.error('Error unblocking user:', error);
            return null;
        }
    }
}

module.exports = WhatsAppConnection;
