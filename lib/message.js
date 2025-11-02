const fs = require('fs');
const path = require('path');
const config = require('../settings');
const database = require('./database');

class MessageHandler {
    constructor(sock) {
        this.sock = sock;
        this.commands = new Map();
        this.prefix = process.env.PREFIX || '.';
        this.ownerNumber = process.env.OWNER_NUMBER || '94701629707';
        this.loadCommands();
    }

    loadCommands() {
        const pluginsPath = path.join(__dirname, '../plugins');
        
        if (!fs.existsSync(pluginsPath)) {
            console.log('⚠️ Plugins directory not found');
            return;
        }

        const pluginFiles = fs.readdirSync(pluginsPath).filter(file => file.endsWith('.js'));
        
        for (const file of pluginFiles) {
            try {
                const plugin = require(path.join(pluginsPath, file));
                if (plugin.commands && Array.isArray(plugin.commands)) {
                    plugin.commands.forEach(cmd => {
                        this.commands.set(cmd.pattern, {
                            ...cmd,
                            category: plugin.category || 'misc',
                            handler: cmd.handler
                        });
                    });
                    console.log(`✅ Loaded plugin: ${file}`);
                }
            } catch (error) {
                console.error(`❌ Error loading plugin ${file}:`, error);
            }
        }

        console.log(`📦 Total commands loaded: ${this.commands.size}`);
    }

    async handleMessage(message) {
        try {
            if (!message.messages || !message.messages[0]) return;

            const msg = message.messages[0];
            
            // Ignore if message is from bot itself
            if (msg.key.fromMe) return;

            // Extract message info
            const messageType = Object.keys(msg.message || {})[0];
            const from = msg.key.remoteJid;
            const sender = msg.key.participant || msg.key.remoteJid;
            const isGroup = from.endsWith('@g.us');
            const body = this.getMessageBody(msg);
            
            if (!body) return;

            // Check if message starts with prefix
            const hasPrefix = body.startsWith(this.prefix);
            if (!hasPrefix) return;

            // Parse command and args
            const args = body.slice(this.prefix.length).trim().split(/ +/);
            const commandName = args.shift().toLowerCase();
            
            // Find command
            let command = null;
            for (const [pattern, cmd] of this.commands) {
                if (pattern === commandName || (cmd.alias && cmd.alias.includes(commandName))) {
                    command = cmd;
                    break;
                }
            }

            if (!command) return;

            // Check permissions
            const hasPermission = await this.checkPermission(sender, from, command.permission);
            if (!hasPermission) {
                await this.sock.sendMessage(from, { 
                    text: '❌ You don\'t have permission to use this command!' 
                }, { quoted: msg });
                return;
            }

            // Check if user is banned
            const user = await database.getUser(sender);
            if (user && user.is_banned) {
                await this.sock.sendMessage(from, { 
                    text: '🚫 You are banned from using this bot!' 
                }, { quoted: msg });
                return;
            }

            // Log command usage
            await database.logCommand(sender, commandName, isGroup ? from : null);

            // Create message context
            const context = {
                sock: this.sock,
                msg,
                from,
                sender,
                isGroup,
                body,
                args,
                command: commandName,
                quoted: msg.message?.extendedTextMessage?.contextInfo?.quotedMessage,
                reply: async (text) => {
                    return await this.sock.sendMessage(from, { text }, { quoted: msg });
                },
                send: async (content) => {
                    return await this.sock.sendMessage(from, content);
                },
                react: async (emoji) => {
                    return await this.sock.sendMessage(from, {
                        react: { text: emoji, key: msg.key }
                    });
                }
            };

            // Execute command
            try {
                await context.react('⏳');
                await command.handler(context);
                await context.react('✅');
            } catch (error) {
                console.error(`Error executing command ${commandName}:`, error);
                await context.react('❌');
                await context.reply(`❌ Error: ${error.message}`);
            }

        } catch (error) {
            console.error('Error handling message:', error);
        }
    }

    getMessageBody(msg) {
        try {
            const messageType = Object.keys(msg.message || {})[0];
            
            if (messageType === 'conversation') {
                return msg.message.conversation;
            } else if (messageType === 'extendedTextMessage') {
                return msg.message.extendedTextMessage.text;
            } else if (messageType === 'imageMessage') {
                return msg.message.imageMessage.caption || '';
            } else if (messageType === 'videoMessage') {
                return msg.message.videoMessage.caption || '';
            }
            
            return '';
        } catch (error) {
            return '';
        }
    }

    async checkPermission(sender, from, requiredPermission) {
        if (!requiredPermission || requiredPermission === 'all') return true;

        const senderNumber = sender.split('@')[0];
        const isOwner = senderNumber === this.ownerNumber;

        if (requiredPermission === 'owner') {
            return isOwner;
        }

        if (requiredPermission === 'admin') {
            if (isOwner) return true;
            
            if (from.endsWith('@g.us')) {
                try {
                    const groupMetadata = await this.sock.groupMetadata(from);
                    const participant = groupMetadata.participants.find(p => p.id === sender);
                    return participant && (participant.admin === 'admin' || participant.admin === 'superadmin');
                } catch (error) {
                    return false;
                }
            }
            return false;
        }

        return true;
    }

    getCommandList(category = null) {
        const commandList = {};
        
        for (const [pattern, cmd] of this.commands) {
            const cat = cmd.category || 'misc';
            
            if (category && cat !== category) continue;
            
            if (!commandList[cat]) {
                commandList[cat] = [];
            }
            
            commandList[cat].push({
                pattern,
                description: cmd.description || 'No description',
                alias: cmd.alias || []
            });
        }
        
        return commandList;
    }

    formatHelp() {
        const commandList = this.getCommandList();
        let helpText = `╭━━━『 *${process.env.BOT_NAME || 'ASITHA-MD'}* 』━━━╮\n\n`;
        helpText += `📱 *Command List*\n`;
        helpText += `🔰 Prefix: ${this.prefix}\n\n`;

        for (const [category, commands] of Object.entries(commandList)) {
            helpText += `┏━━━━━━━━━━━━━━━━━━\n`;
            helpText += `┃ 📂 *${category.toUpperCase()}*\n`;
            helpText += `┗━━━━━━━━━━━━━━━━━━\n`;
            
            commands.forEach(cmd => {
                helpText += `┃ ▸ ${this.prefix}${cmd.pattern}\n`;
                helpText += `┃   ${cmd.description}\n`;
                if (cmd.alias.length > 0) {
                    helpText += `┃   Alias: ${cmd.alias.join(', ')}\n`;
                }
                helpText += `┃\n`;
            });
            helpText += `\n`;
        }

        helpText += `╰━━━━━━━━━━━━━━━━━━╯\n\n`;
        helpText += `💝 *Powered by ${process.env.OWNER_NAME || 'ASITHA-MD'}*`;
        
        return helpText;
    }
}

module.exports = MessageHandler;
