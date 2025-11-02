const database = require('../lib/database');

module.exports = {
    category: 'group',
    commands: [
        {
            pattern: 'add',
            alias: ['invite'],
            description: 'Add members to group (Admin only)',
            permission: 'admin',
            handler: async (context) => {
                const { args, reply, sock, from, isGroup } = context;
                
                if (!isGroup) {
                    return await reply('❌ This command can only be used in groups!');
                }

                if (args.length === 0) {
                    return await reply('❌ Please provide phone number(s)!\n\nExample: .add 94701629707');
                }

                try {
                    const numbers = args.map(num => num.replace(/[^0-9]/g, '') + '@s.whatsapp.net');
                    await sock.groupParticipantsUpdate(from, numbers, 'add');
                    await reply('✅ Successfully added member(s)!');
                } catch (error) {
                    console.error('Add member error:', error);
                    await reply('❌ Error adding member(s): ' + error.message);
                }
            }
        },
        {
            pattern: 'kick',
            alias: ['remove', 'ban'],
            description: 'Remove members from group (Admin only)',
            permission: 'admin',
            handler: async (context) => {
                const { args, reply, sock, from, isGroup, msg } = context;
                
                if (!isGroup) {
                    return await reply('❌ This command can only be used in groups!');
                }

                try {
                    let participants = [];
                    
                    // Check if message is a reply
                    if (msg.message?.extendedTextMessage?.contextInfo?.participant) {
                        participants.push(msg.message.extendedTextMessage.contextInfo.participant);
                    } else if (args.length > 0) {
                        participants = args.map(num => num.replace(/[^0-9]/g, '') + '@s.whatsapp.net');
                    } else {
                        return await reply('❌ Please mention or reply to a user!\n\nExample: .kick @user or reply to a message');
                    }

                    await sock.groupParticipantsUpdate(from, participants, 'remove');
                    await reply('✅ Successfully removed member(s)!');
                } catch (error) {
                    console.error('Kick member error:', error);
                    await reply('❌ Error removing member(s): ' + error.message);
                }
            }
        },
        {
            pattern: 'promote',
            alias: ['admin'],
            description: 'Promote member to admin (Admin only)',
            permission: 'admin',
            handler: async (context) => {
                const { args, reply, sock, from, isGroup, msg } = context;
                
                if (!isGroup) {
                    return await reply('❌ This command can only be used in groups!');
                }

                try {
                    let participants = [];
                    
                    if (msg.message?.extendedTextMessage?.contextInfo?.participant) {
                        participants.push(msg.message.extendedTextMessage.contextInfo.participant);
                    } else if (args.length > 0) {
                        participants = args.map(num => num.replace(/[^0-9]/g, '') + '@s.whatsapp.net');
                    } else {
                        return await reply('❌ Please mention or reply to a user!');
                    }

                    await sock.groupParticipantsUpdate(from, participants, 'promote');
                    await reply('✅ Successfully promoted to admin!');
                } catch (error) {
                    console.error('Promote error:', error);
                    await reply('❌ Error promoting member: ' + error.message);
                }
            }
        },
        {
            pattern: 'demote',
            alias: ['unadmin'],
            description: 'Demote admin to member (Admin only)',
            permission: 'admin',
            handler: async (context) => {
                const { args, reply, sock, from, isGroup, msg } = context;
                
                if (!isGroup) {
                    return await reply('❌ This command can only be used in groups!');
                }

                try {
                    let participants = [];
                    
                    if (msg.message?.extendedTextMessage?.contextInfo?.participant) {
                        participants.push(msg.message.extendedTextMessage.contextInfo.participant);
                    } else if (args.length > 0) {
                        participants = args.map(num => num.replace(/[^0-9]/g, '') + '@s.whatsapp.net');
                    } else {
                        return await reply('❌ Please mention or reply to a user!');
                    }

                    await sock.groupParticipantsUpdate(from, participants, 'demote');
                    await reply('✅ Successfully demoted from admin!');
                } catch (error) {
                    console.error('Demote error:', error);
                    await reply('❌ Error demoting member: ' + error.message);
                }
            }
        },
        {
            pattern: 'groupinfo',
            alias: ['ginfo', 'groupdetails'],
            description: 'Get group information',
            permission: 'all',
            handler: async (context) => {
                const { reply, sock, from, isGroup } = context;
                
                if (!isGroup) {
                    return await reply('❌ This command can only be used in groups!');
                }

                try {
                    const metadata = await sock.groupMetadata(from);
                    
                    let info = `╭━━━『 *GROUP INFO* 』━━━╮\n\n`;
                    info += `📌 *Name:* ${metadata.subject}\n`;
                    info += `🆔 *ID:* ${metadata.id}\n`;
                    info += `👥 *Members:* ${metadata.participants.length}\n`;
                    info += `👑 *Owner:* @${metadata.owner.split('@')[0]}\n`;
                    info += `📝 *Description:* ${metadata.desc || 'No description'}\n`;
                    info += `🔒 *Restricted:* ${metadata.restrict ? 'Yes' : 'No'}\n`;
                    info += `📢 *Announce:* ${metadata.announce ? 'Yes' : 'No'}\n`;
                    info += `📅 *Created:* ${new Date(metadata.creation * 1000).toLocaleDateString()}\n\n`;
                    info += `╰━━━━━━━━━━━━━━━━━━╯`;

                    await reply(info);
                } catch (error) {
                    console.error('Group info error:', error);
                    await reply('❌ Error getting group info: ' + error.message);
                }
            }
        },
        {
            pattern: 'tagall',
            alias: ['everyone', 'all'],
            description: 'Tag all group members (Admin only)',
            permission: 'admin',
            handler: async (context) => {
                const { args, reply, sock, from, isGroup } = context;
                
                if (!isGroup) {
                    return await reply('❌ This command can only be used in groups!');
                }

                try {
                    const metadata = await sock.groupMetadata(from);
                    const message = args.join(' ') || 'Attention everyone!';
                    
                    let text = `╭━━━『 *TAG ALL* 』━━━╮\n\n`;
                    text += `📢 *Message:* ${message}\n\n`;
                    
                    const mentions = [];
                    metadata.participants.forEach(participant => {
                        mentions.push(participant.id);
                        text += `👤 @${participant.id.split('@')[0]}\n`;
                    });
                    
                    text += `\n╰━━━━━━━━━━━━━━━━━━╯`;

                    await sock.sendMessage(from, { text, mentions });
                } catch (error) {
                    console.error('Tag all error:', error);
                    await reply('❌ Error tagging members: ' + error.message);
                }
            }
        },
        {
            pattern: 'setname',
            alias: ['groupname'],
            description: 'Change group name (Admin only)',
            permission: 'admin',
            handler: async (context) => {
                const { args, reply, sock, from, isGroup } = context;
                
                if (!isGroup) {
                    return await reply('❌ This command can only be used in groups!');
                }

                if (args.length === 0) {
                    return await reply('❌ Please provide a new group name!\n\nExample: .setname My Awesome Group');
                }

                const newName = args.join(' ');

                try {
                    await sock.groupUpdateSubject(from, newName);
                    await reply(`✅ Group name changed to: ${newName}`);
                } catch (error) {
                    console.error('Set name error:', error);
                    await reply('❌ Error changing group name: ' + error.message);
                }
            }
        },
        {
            pattern: 'setdesc',
            alias: ['groupdesc', 'description'],
            description: 'Change group description (Admin only)',
            permission: 'admin',
            handler: async (context) => {
                const { args, reply, sock, from, isGroup } = context;
                
                if (!isGroup) {
                    return await reply('❌ This command can only be used in groups!');
                }

                if (args.length === 0) {
                    return await reply('❌ Please provide a new description!\n\nExample: .setdesc Welcome to our group!');
                }

                const newDesc = args.join(' ');

                try {
                    await sock.groupUpdateDescription(from, newDesc);
                    await reply('✅ Group description updated!');
                } catch (error) {
                    console.error('Set description error:', error);
                    await reply('❌ Error changing group description: ' + error.message);
                }
            }
        },
        {
            pattern: 'lock',
            alias: ['close', 'closegroup'],
            description: 'Lock group (Admin only)',
            permission: 'admin',
            handler: async (context) => {
                const { reply, sock, from, isGroup } = context;
                
                if (!isGroup) {
                    return await reply('❌ This command can only be used in groups!');
                }

                try {
                    await sock.groupSettingUpdate(from, 'announcement');
                    await reply('🔒 Group locked! Only admins can send messages.');
                } catch (error) {
                    console.error('Lock group error:', error);
                    await reply('❌ Error locking group: ' + error.message);
                }
            }
        },
        {
            pattern: 'unlock',
            alias: ['open', 'opengroup'],
            description: 'Unlock group (Admin only)',
            permission: 'admin',
            handler: async (context) => {
                const { reply, sock, from, isGroup } = context;
                
                if (!isGroup) {
                    return await reply('❌ This command can only be used in groups!');
                }

                try {
                    await sock.groupSettingUpdate(from, 'not_announcement');
                    await reply('🔓 Group unlocked! Everyone can send messages.');
                } catch (error) {
                    console.error('Unlock group error:', error);
                    await reply('❌ Error unlocking group: ' + error.message);
                }
            }
        },
        {
            pattern: 'leave',
            alias: ['exit'],
            description: 'Bot leaves the group (Owner only)',
            permission: 'owner',
            handler: async (context) => {
                const { reply, sock, from, isGroup } = context;
                
                if (!isGroup) {
                    return await reply('❌ This command can only be used in groups!');
                }

                try {
                    await reply('👋 Goodbye everyone! Bot is leaving...');
                    await sock.groupLeave(from);
                } catch (error) {
                    console.error('Leave group error:', error);
                    await reply('❌ Error leaving group: ' + error.message);
                }
            }
        }
    ]
};
