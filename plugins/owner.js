const database = require('../lib/database');
const { exec } = require('child_process');
const util = require('util');

module.exports = {
    category: 'owner',
    commands: [
        {
            pattern: 'ban',
            alias: ['banuser'],
            description: 'Ban a user from using the bot (Owner only)',
            permission: 'owner',
            handler: async (context) => {
                const { args, reply, msg } = context;
                
                try {
                    let userJid;
                    
                    if (msg.message?.extendedTextMessage?.contextInfo?.participant) {
                        userJid = msg.message.extendedTextMessage.contextInfo.participant;
                    } else if (args.length > 0) {
                        userJid = args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net';
                    } else {
                        return await reply('❌ Please mention or reply to a user!');
                    }

                    await database.banUser(userJid);
                    await reply(`✅ User @${userJid.split('@')[0]} has been banned!`);
                } catch (error) {
                    console.error('Ban error:', error);
                    await reply('❌ Error banning user: ' + error.message);
                }
            }
        },
        {
            pattern: 'unban',
            alias: ['unbanuser'],
            description: 'Unban a user (Owner only)',
            permission: 'owner',
            handler: async (context) => {
                const { args, reply, msg } = context;
                
                try {
                    let userJid;
                    
                    if (msg.message?.extendedTextMessage?.contextInfo?.participant) {
                        userJid = msg.message.extendedTextMessage.contextInfo.participant;
                    } else if (args.length > 0) {
                        userJid = args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net';
                    } else {
                        return await reply('❌ Please mention or reply to a user!');
                    }

                    await database.unbanUser(userJid);
                    await reply(`✅ User @${userJid.split('@')[0]} has been unbanned!`);
                } catch (error) {
                    console.error('Unban error:', error);
                    await reply('❌ Error unbanning user: ' + error.message);
                }
            }
        },
        {
            pattern: 'broadcast',
            alias: ['bc', 'announce'],
            description: 'Broadcast message to all groups (Owner only)',
            permission: 'owner',
            handler: async (context) => {
                const { args, reply, sock } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a message to broadcast!\n\nExample: .broadcast Hello everyone!');
                }

                const message = args.join(' ');
                await reply('📢 Broadcasting message...');

                try {
                    const groups = await sock.groupFetchAllParticipating();
                    const groupIds = Object.keys(groups);
                    
                    let successCount = 0;
                    let failCount = 0;

                    for (const groupId of groupIds) {
                        try {
                            await sock.sendMessage(groupId, {
                                text: `╭━━━『 *BROADCAST* 』━━━╮\n\n${message}\n\n╰━━━━━━━━━━━━━━━━━━╯`
                            });
                            successCount++;
                        } catch (error) {
                            failCount++;
                        }
                    }

                    await reply(`✅ Broadcast complete!\n\n✅ Success: ${successCount}\n❌ Failed: ${failCount}`);
                } catch (error) {
                    console.error('Broadcast error:', error);
                    await reply('❌ Error broadcasting message: ' + error.message);
                }
            }
        },
        {
            pattern: 'block',
            alias: ['blockuser'],
            description: 'Block a user (Owner only)',
            permission: 'owner',
            handler: async (context) => {
                const { args, reply, sock, msg } = context;
                
                try {
                    let userJid;
                    
                    if (msg.message?.extendedTextMessage?.contextInfo?.participant) {
                        userJid = msg.message.extendedTextMessage.contextInfo.participant;
                    } else if (args.length > 0) {
                        userJid = args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net';
                    } else {
                        return await reply('❌ Please mention or reply to a user!');
                    }

                    await sock.updateBlockStatus(userJid, 'block');
                    await reply(`✅ User @${userJid.split('@')[0]} has been blocked!`);
                } catch (error) {
                    console.error('Block error:', error);
                    await reply('❌ Error blocking user: ' + error.message);
                }
            }
        },
        {
            pattern: 'unblock',
            alias: ['unblockuser'],
            description: 'Unblock a user (Owner only)',
            permission: 'owner',
            handler: async (context) => {
                const { args, reply, sock, msg } = context;
                
                try {
                    let userJid;
                    
                    if (msg.message?.extendedTextMessage?.contextInfo?.participant) {
                        userJid = msg.message.extendedTextMessage.contextInfo.participant;
                    } else if (args.length > 0) {
                        userJid = args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net';
                    } else {
                        return await reply('❌ Please mention or reply to a user!');
                    }

                    await sock.updateBlockStatus(userJid, 'unblock');
                    await reply(`✅ User @${userJid.split('@')[0]} has been unblocked!`);
                } catch (error) {
                    console.error('Unblock error:', error);
                    await reply('❌ Error unblocking user: ' + error.message);
                }
            }
        },
        {
            pattern: 'stats',
            alias: ['statistics', 'botstats'],
            description: 'Get bot statistics (Owner only)',
            permission: 'owner',
            handler: async (context) => {
                const { reply, sock } = context;

                try {
                    const commandStats = await database.getCommandStats();
                    const groups = await sock.groupFetchAllParticipating();
                    const groupCount = Object.keys(groups).length;

                    let text = `╭━━━『 *BOT STATISTICS* 』━━━╮\n\n`;
                    text += `📊 *Total Groups:* ${groupCount}\n`;
                    text += `⏱️ *Uptime:* ${Math.floor(process.uptime() / 3600)}h ${Math.floor((process.uptime() % 3600) / 60)}m\n`;
                    text += `💾 *Memory:* ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB\n\n`;
                    text += `📈 *Top Commands:*\n`;

                    commandStats.slice(0, 5).forEach((stat, i) => {
                        text += `${i + 1}. ${stat.command}: ${stat.count} uses\n`;
                    });

                    text += `\n╰━━━━━━━━━━━━━━━━━━╯`;

                    await reply(text);
                } catch (error) {
                    console.error('Stats error:', error);
                    await reply('❌ Error getting statistics: ' + error.message);
                }
            }
        },
        {
            pattern: 'eval',
            alias: ['exec', 'run'],
            description: 'Execute JavaScript code (Owner only)',
            permission: 'owner',
            handler: async (context) => {
                const { args, reply } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide code to execute!');
                }

                const code = args.join(' ');

                try {
                    let result = eval(code);
                    if (typeof result === 'object') {
                        result = util.inspect(result);
                    }
                    await reply(`✅ *Result:*\n\`\`\`${result}\`\`\``);
                } catch (error) {
                    await reply(`❌ *Error:*\n\`\`\`${error.message}\`\`\``);
                }
            }
        },
        {
            pattern: 'shell',
            alias: ['sh', 'terminal'],
            description: 'Execute shell commands (Owner only)',
            permission: 'owner',
            handler: async (context) => {
                const { args, reply } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a command to execute!');
                }

                const command = args.join(' ');

                try {
                    exec(command, (error, stdout, stderr) => {
                        if (error) {
                            return reply(`❌ *Error:*\n\`\`\`${error.message}\`\`\``);
                        }
                        if (stderr) {
                            return reply(`⚠️ *Stderr:*\n\`\`\`${stderr}\`\`\``);
                        }
                        reply(`✅ *Output:*\n\`\`\`${stdout || 'Command executed successfully'}\`\`\``);
                    });
                } catch (error) {
                    await reply(`❌ *Error:*\n\`\`\`${error.message}\`\`\``);
                }
            }
        },
        {
            pattern: 'setbio',
            alias: ['setstatus', 'bio'],
            description: 'Set bot status/bio (Owner only)',
            permission: 'owner',
            handler: async (context) => {
                const { args, reply, sock } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a status message!\n\nExample: .setbio Available 24/7');
                }

                const status = args.join(' ');

                try {
                    await sock.updateProfileStatus(status);
                    await reply(`✅ Status updated to: ${status}`);
                } catch (error) {
                    console.error('Set bio error:', error);
                    await reply('❌ Error updating status: ' + error.message);
                }
            }
        },
        {
            pattern: 'setname',
            alias: ['botname'],
            description: 'Set bot name (Owner only)',
            permission: 'owner',
            handler: async (context) => {
                const { args, reply, sock } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a name!\n\nExample: .setname ASITHA-MD');
                }

                const name = args.join(' ');

                try {
                    await sock.updateProfileName(name);
                    await reply(`✅ Bot name updated to: ${name}`);
                } catch (error) {
                    console.error('Set name error:', error);
                    await reply('❌ Error updating name: ' + error.message);
                }
            }
        },
        {
            pattern: 'restart',
            alias: ['reboot'],
            description: 'Restart the bot (Owner only)',
            permission: 'owner',
            handler: async (context) => {
                const { reply } = context;
                
                await reply('🔄 Restarting bot...');
                
                setTimeout(() => {
                    process.exit(0);
                }, 2000);
            }
        }
    ]
};
