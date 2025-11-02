const express = require('express');
const WhatsAppConnection = require('./lib/connection');
const MessageHandler = require('./lib/message');
const database = require('./lib/database');
const config = require('./settings');

// Load environment variables
if (require('fs').existsSync('./config.env')) {
    require('dotenv').config({ path: './config.env' });
}

// Express server for health check
const app = express();
const PORT = config.PORT || 8000;

app.get('/', (req, res) => {
    res.json({
        status: 'online',
        bot: process.env.BOT_NAME || 'ASITHA-MD V5',
        version: '5.0.0',
        uptime: process.uptime(),
        message: 'Bot is running successfully!'
    });
});

app.listen(PORT, () => {
    console.log(`🌐 Server running on port ${PORT}`);
});

// Main bot function
async function startBot() {
    try {
        console.log('╭━━━━━━━━━━━━━━━━━━━━━━━━━━━╮');
        console.log('│                           │');
        console.log('│   🤖 ASITHA-MD V5 BOT    │');
        console.log('│   Professional WhatsApp   │');
        console.log('│   Multi-Functional Bot    │');
        console.log('│                           │');
        console.log('╰━━━━━━━━━━━━━━━━━━━━━━━━━━━╯');
        console.log('');
        console.log('📱 Initializing bot...');
        console.log('');

        // Create WhatsApp connection
        const connection = new WhatsAppConnection();
        const sock = await connection.connect();

        if (!sock) {
            console.error('❌ Failed to create WhatsApp connection');
            return;
        }

        // Create message handler
        const messageHandler = new MessageHandler(sock);

        // Handle incoming messages
        sock.ev.on('messages.upsert', async (messageUpdate) => {
            try {
                if (messageUpdate.type === 'notify') {
                    await messageHandler.handleMessage(messageUpdate);
                }
            } catch (error) {
                console.error('Error handling message:', error);
            }
        });

        // Handle group updates (welcome/goodbye)
        sock.ev.on('group-participants.update', async (update) => {
            try {
                const { id, participants, action } = update;

                if (!process.env.WELCOME || process.env.WELCOME !== 'true') return;

                const groupSettings = await database.getGroup(id);
                if (groupSettings && !groupSettings.welcome_enabled) return;

                const metadata = await sock.groupMetadata(id);

                for (const participant of participants) {
                    if (action === 'add') {
                        const welcomeMsg = groupSettings?.welcome_message || 
                            `👋 Welcome to *${metadata.subject}*!\n\n` +
                            `We're glad to have you here @${participant.split('@')[0]}!\n\n` +
                            `Enjoy your stay! 🎉`;

                        await sock.sendMessage(id, {
                            text: welcomeMsg,
                            mentions: [participant]
                        });
                    } else if (action === 'remove') {
                        const goodbyeMsg = groupSettings?.goodbye_message || 
                            `👋 Goodbye @${participant.split('@')[0]}!\n\n` +
                            `Thanks for being part of *${metadata.subject}*!`;

                        await sock.sendMessage(id, {
                            text: goodbyeMsg,
                            mentions: [participant]
                        });
                    }
                }
            } catch (error) {
                console.error('Error handling group update:', error);
            }
        });

        // Handle anti-delete
        if (process.env.ANTI_DELETE === 'true') {
            sock.ev.on('messages.delete', async (deleteInfo) => {
                try {
                    console.log('🗑️ Message deleted:', deleteInfo);
                    // You can implement anti-delete logic here
                } catch (error) {
                    console.error('Error handling message delete:', error);
                }
            });
        }

        // Auto read messages
        if (process.env.AUTO_READ === 'true') {
            sock.ev.on('messages.upsert', async (messageUpdate) => {
                try {
                    if (messageUpdate.type === 'notify') {
                        const messages = messageUpdate.messages;
                        for (const msg of messages) {
                            if (!msg.key.fromMe) {
                                await sock.readMessages([msg.key]);
                            }
                        }
                    }
                } catch (error) {
                    console.error('Error auto-reading messages:', error);
                }
            });
        }

        // Auto status view
        if (process.env.AUTO_STATUS_VIEW === 'true') {
            sock.ev.on('messages.upsert', async (messageUpdate) => {
                try {
                    if (messageUpdate.type === 'notify') {
                        const messages = messageUpdate.messages;
                        for (const msg of messages) {
                            if (msg.key.remoteJid === 'status@broadcast') {
                                await sock.readMessages([msg.key]);
                            }
                        }
                    }
                } catch (error) {
                    console.error('Error viewing status:', error);
                }
            });
        }

        console.log('');
        console.log('✅ Bot initialized successfully!');
        console.log('📱 Waiting for messages...');
        console.log('');
        console.log('╭━━━━━━━━━━━━━━━━━━━━━━━━━━━╮');
        console.log('│  Bot is now fully active! │');
        console.log('╰━━━━━━━━━━━━━━━━━━━━━━━━━━━╯');
        console.log('');

    } catch (error) {
        console.error('❌ Fatal error:', error);
        console.log('🔄 Restarting in 5 seconds...');
        setTimeout(startBot, 5000);
    }
}

// Handle process errors
process.on('unhandledRejection', (error) => {
    console.error('Unhandled Rejection:', error);
});

process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
});

// Start the bot
startBot();

module.exports = { startBot };
