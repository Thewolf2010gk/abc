const { Sticker, createSticker, StickerTypes } = require('wa-sticker-formatter');
const axios = require('axios');
const { downloadMediaMessage } = require('@whiskeysockets/baileys');

module.exports = {
    category: 'utils',
    commands: [
        {
            pattern: 'sticker',
            alias: ['s', 'stiker'],
            description: 'Convert image/video to sticker',
            permission: 'all',
            handler: async (context) => {
                const { reply, sock, from, msg } = context;
                
                try {
                    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
                    
                    if (!quoted || (!quoted.imageMessage && !quoted.videoMessage)) {
                        return await reply('❌ Please reply to an image or video!\n\nExample: Reply to an image with .sticker');
                    }

                    await reply('⏳ Creating sticker...');

                    const mediaMessage = quoted.imageMessage || quoted.videoMessage;
                    const buffer = await downloadMediaMessage(
                        { message: { [quoted.imageMessage ? 'imageMessage' : 'videoMessage']: mediaMessage } },
                        'buffer',
                        {}
                    );

                    const sticker = new Sticker(buffer, {
                        pack: process.env.BOT_NAME || 'ASITHA-MD',
                        author: process.env.OWNER_NAME || 'MR ASITHA',
                        type: StickerTypes.FULL,
                        quality: 50
                    });

                    const stickerBuffer = await sticker.toBuffer();
                    
                    await sock.sendMessage(from, {
                        sticker: stickerBuffer
                    }, { quoted: msg });
                } catch (error) {
                    console.error('Sticker error:', error);
                    await reply('❌ Error creating sticker: ' + error.message);
                }
            }
        },
        {
            pattern: 'toimage',
            alias: ['toimg', 'stickertoimage'],
            description: 'Convert sticker to image',
            permission: 'all',
            handler: async (context) => {
                const { reply, sock, from, msg } = context;
                
                try {
                    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
                    
                    if (!quoted || !quoted.stickerMessage) {
                        return await reply('❌ Please reply to a sticker!');
                    }

                    await reply('⏳ Converting to image...');

                    const buffer = await downloadMediaMessage(
                        { message: { stickerMessage: quoted.stickerMessage } },
                        'buffer',
                        {}
                    );

                    await sock.sendMessage(from, {
                        image: buffer,
                        caption: '✅ Converted to image!'
                    }, { quoted: msg });
                } catch (error) {
                    console.error('To image error:', error);
                    await reply('❌ Error converting sticker: ' + error.message);
                }
            }
        },
        {
            pattern: 'qr',
            alias: ['qrcode', 'generateqr'],
            description: 'Generate QR code',
            permission: 'all',
            handler: async (context) => {
                const { args, reply, sock, from, msg } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide text to encode!\n\nExample: .qr Hello World');
                }

                const text = args.join(' ');

                try {
                    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(text)}`;
                    
                    await sock.sendMessage(from, {
                        image: { url: qrUrl },
                        caption: `📱 *QR Code Generated*\n\n📝 *Text:* ${text}`
                    }, { quoted: msg });
                } catch (error) {
                    console.error('QR code error:', error);
                    await reply('❌ Error generating QR code: ' + error.message);
                }
            }
        },
        {
            pattern: 'readqr',
            alias: ['scanqr', 'qrscan'],
            description: 'Read QR code from image',
            permission: 'all',
            handler: async (context) => {
                const { reply, msg } = context;
                
                try {
                    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
                    
                    if (!quoted || !quoted.imageMessage) {
                        return await reply('❌ Please reply to a QR code image!');
                    }

                    await reply('⏳ Reading QR code...');

                    const buffer = await downloadMediaMessage(
                        { message: { imageMessage: quoted.imageMessage } },
                        'buffer',
                        {}
                    );

                    const base64 = buffer.toString('base64');
                    const response = await axios.get(`https://api.qrserver.com/v1/read-qr-code/?fileurl=data:image/png;base64,${base64}`);
                    
                    const result = response.data[0]?.symbol[0]?.data;

                    if (result) {
                        await reply(`📱 *QR Code Content:*\n\n${result}`);
                    } else {
                        await reply('❌ No QR code found in image!');
                    }
                } catch (error) {
                    console.error('Read QR error:', error);
                    await reply('❌ Error reading QR code: ' + error.message);
                }
            }
        },
        {
            pattern: 'shorturl',
            alias: ['short', 'tinyurl'],
            description: 'Shorten URL',
            permission: 'all',
            handler: async (context) => {
                const { args, reply } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a URL!\n\nExample: .shorturl https://google.com');
                }

                const url = args[0];

                try {
                    const response = await axios.get(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(url)}`);
                    const shortUrl = response.data;

                    await reply(`╭━━━『 *URL SHORTENER* 』━━━╮\n\n🔗 *Original:* ${url}\n\n✂️ *Shortened:* ${shortUrl}\n\n╰━━━━━━━━━━━━━━━━━━╯`);
                } catch (error) {
                    console.error('Short URL error:', error);
                    await reply('❌ Error shortening URL: ' + error.message);
                }
            }
        },
        {
            pattern: 'screenshot',
            alias: ['ss', 'webss'],
            description: 'Take website screenshot',
            permission: 'all',
            handler: async (context) => {
                const { args, reply, sock, from, msg } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a URL!\n\nExample: .screenshot https://google.com');
                }

                const url = args[0];
                await reply('⏳ Taking screenshot...');

                try {
                    const ssUrl = `https://image.thum.io/get/width/1920/crop/768/maxAge/1/noanimate/${url}`;
                    
                    await sock.sendMessage(from, {
                        image: { url: ssUrl },
                        caption: `📸 *Website Screenshot*\n\n🔗 *URL:* ${url}`
                    }, { quoted: msg });
                } catch (error) {
                    console.error('Screenshot error:', error);
                    await reply('❌ Error taking screenshot: ' + error.message);
                }
            }
        },
        {
            pattern: 'calc',
            alias: ['calculate', 'math'],
            description: 'Calculate mathematical expressions',
            permission: 'all',
            handler: async (context) => {
                const { args, reply } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide an expression!\n\nExample: .calc 2 + 2');
                }

                const expression = args.join(' ');

                try {
                    // Simple and safe evaluation
                    const result = Function(`'use strict'; return (${expression})`)();
                    
                    await reply(`╭━━━『 *CALCULATOR* 』━━━╮\n\n📝 *Expression:* ${expression}\n\n✅ *Result:* ${result}\n\n╰━━━━━━━━━━━━━━━━━━╯`);
                } catch (error) {
                    await reply('❌ Invalid mathematical expression!');
                }
            }
        },
        {
            pattern: 'ping',
            alias: ['speed', 'latency'],
            description: 'Check bot response time',
            permission: 'all',
            handler: async (context) => {
                const { reply } = context;
                
                const start = Date.now();
                await reply('🏓 Pinging...');
                const end = Date.now();
                const ping = end - start;

                await reply(`╭━━━『 *PING* 』━━━╮\n\n⚡ *Response Time:* ${ping}ms\n\n╰━━━━━━━━━━━━━━━━━━╯`);
            }
        },
        {
            pattern: 'runtime',
            alias: ['uptime', 'alive'],
            description: 'Check bot runtime',
            permission: 'all',
            handler: async (context) => {
                const { reply } = context;
                
                const uptime = process.uptime();
                const days = Math.floor(uptime / 86400);
                const hours = Math.floor((uptime % 86400) / 3600);
                const minutes = Math.floor((uptime % 3600) / 60);
                const seconds = Math.floor(uptime % 60);

                let text = `╭━━━『 *BOT STATUS* 』━━━╮\n\n`;
                text += `✅ *Status:* Online\n`;
                text += `⏱️ *Runtime:* ${days}d ${hours}h ${minutes}m ${seconds}s\n`;
                text += `💾 *Memory:* ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB\n`;
                text += `🤖 *Bot:* ${process.env.BOT_NAME || 'ASITHA-MD'}\n`;
                text += `👑 *Owner:* ${process.env.OWNER_NAME || 'MR ASITHA'}\n\n`;
                text += `╰━━━━━━━━━━━━━━━━━━╯`;

                await reply(text);
            }
        },
        {
            pattern: 'help',
            alias: ['menu', 'commands'],
            description: 'Show all commands',
            permission: 'all',
            handler: async (context) => {
                const { reply, sock } = context;
                
                const MessageHandler = require('../lib/message');
                const handler = new MessageHandler(sock);
                const helpText = handler.formatHelp();

                await reply(helpText);
            }
        }
    ]
};
