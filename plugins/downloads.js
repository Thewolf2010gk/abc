const axios = require('axios');
const yts = require('yt-search');
const { ytdown } = require('nayan-media-downloader');
const fg = require('api-dylux');

module.exports = {
    category: 'downloads',
    commands: [
        {
            pattern: 'song',
            alias: ['play', 'music', 'yta'],
            description: 'Download audio from YouTube',
            permission: 'all',
            handler: async (context) => {
                const { args, reply, send, sock, from, msg } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a song name or URL!\n\nExample: .song Faded');
                }

                const query = args.join(' ');
                await reply('🔍 Searching for song...');

                try {
                    const search = await yts(query);
                    const video = search.videos[0];

                    if (!video) {
                        return await reply('❌ No results found!');
                    }

                    const info = `╭━━━『 *SONG DOWNLOAD* 』━━━╮\n\n`;
                    const details = `📌 *Title:* ${video.title}\n`;
                    const duration = `⏱️ *Duration:* ${video.timestamp}\n`;
                    const views = `👁️ *Views:* ${video.views}\n`;
                    const channel = `📺 *Channel:* ${video.author.name}\n`;
                    const url = `🔗 *URL:* ${video.url}\n\n`;
                    const footer = `⏳ Downloading audio...\n\n╰━━━━━━━━━━━━━━━━━━╯`;

                    await reply(info + details + duration + views + channel + url + footer);

                    const result = await ytdown(video.url);
                    
                    if (result && result.data && result.data.audio) {
                        await sock.sendMessage(from, {
                            audio: { url: result.data.audio },
                            mimetype: 'audio/mpeg',
                            fileName: `${video.title}.mp3`
                        }, { quoted: msg });
                    } else {
                        await reply('❌ Failed to download audio!');
                    }
                } catch (error) {
                    console.error('Song download error:', error);
                    await reply('❌ Error downloading song: ' + error.message);
                }
            }
        },
        {
            pattern: 'video',
            alias: ['ytv', 'ytvideo'],
            description: 'Download video from YouTube',
            permission: 'all',
            handler: async (context) => {
                const { args, reply, send, sock, from, msg } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a video name or URL!\n\nExample: .video Faded');
                }

                const query = args.join(' ');
                await reply('🔍 Searching for video...');

                try {
                    const search = await yts(query);
                    const video = search.videos[0];

                    if (!video) {
                        return await reply('❌ No results found!');
                    }

                    await reply(`📹 *Downloading:* ${video.title}\n⏱️ *Duration:* ${video.timestamp}\n\n⏳ Please wait...`);

                    const result = await ytdown(video.url);
                    
                    if (result && result.data && result.data.video) {
                        await sock.sendMessage(from, {
                            video: { url: result.data.video },
                            caption: `📹 *${video.title}*\n\n⏱️ Duration: ${video.timestamp}\n👁️ Views: ${video.views}\n📺 Channel: ${video.author.name}`,
                            fileName: `${video.title}.mp4`
                        }, { quoted: msg });
                    } else {
                        await reply('❌ Failed to download video!');
                    }
                } catch (error) {
                    console.error('Video download error:', error);
                    await reply('❌ Error downloading video: ' + error.message);
                }
            }
        },
        {
            pattern: 'tiktok',
            alias: ['tt', 'ttdl'],
            description: 'Download TikTok videos',
            permission: 'all',
            handler: async (context) => {
                const { args, reply, sock, from, msg } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a TikTok URL!\n\nExample: .tiktok https://vm.tiktok.com/xxxxx');
                }

                const url = args[0];
                
                if (!url.includes('tiktok.com')) {
                    return await reply('❌ Invalid TikTok URL!');
                }

                await reply('⏳ Downloading TikTok video...');

                try {
                    const { tiktokdl } = require('@mrnima/tiktok-downloader');
                    const result = await tiktokdl(url);

                    if (result && result.video) {
                        await sock.sendMessage(from, {
                            video: { url: result.video },
                            caption: `🎵 *TikTok Download*\n\n${result.title || 'TikTok Video'}\n\n💝 *ASITHA-MD*`
                        }, { quoted: msg });
                    } else {
                        await reply('❌ Failed to download TikTok video!');
                    }
                } catch (error) {
                    console.error('TikTok download error:', error);
                    await reply('❌ Error downloading TikTok video: ' + error.message);
                }
            }
        },
        {
            pattern: 'fb',
            alias: ['facebook', 'fbdl'],
            description: 'Download Facebook videos',
            permission: 'all',
            handler: async (context) => {
                const { args, reply, sock, from, msg } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a Facebook video URL!\n\nExample: .fb https://facebook.com/xxxxx');
                }

                const url = args[0];
                
                if (!url.includes('facebook.com') && !url.includes('fb.watch')) {
                    return await reply('❌ Invalid Facebook URL!');
                }

                await reply('⏳ Downloading Facebook video...');

                try {
                    const { fbdown } = require('@mrnima/facebook-downloader');
                    const result = await fbdown(url);

                    if (result && result.hd) {
                        await sock.sendMessage(from, {
                            video: { url: result.hd },
                            caption: `📘 *Facebook Download*\n\n${result.title || 'Facebook Video'}\n\n💝 *ASITHA-MD*`
                        }, { quoted: msg });
                    } else if (result && result.sd) {
                        await sock.sendMessage(from, {
                            video: { url: result.sd },
                            caption: `📘 *Facebook Download*\n\n${result.title || 'Facebook Video'}\n\n💝 *ASITHA-MD*`
                        }, { quoted: msg });
                    } else {
                        await reply('❌ Failed to download Facebook video!');
                    }
                } catch (error) {
                    console.error('Facebook download error:', error);
                    await reply('❌ Error downloading Facebook video: ' + error.message);
                }
            }
        },
        {
            pattern: 'ig',
            alias: ['instagram', 'insta', 'igdl'],
            description: 'Download Instagram media',
            permission: 'all',
            handler: async (context) => {
                const { args, reply, sock, from, msg } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide an Instagram URL!\n\nExample: .ig https://instagram.com/p/xxxxx');
                }

                const url = args[0];
                
                if (!url.includes('instagram.com')) {
                    return await reply('❌ Invalid Instagram URL!');
                }

                await reply('⏳ Downloading Instagram media...');

                try {
                    const result = await fg.igdl(url);

                    if (result && result.url_list && result.url_list.length > 0) {
                        for (let i = 0; i < Math.min(result.url_list.length, 5); i++) {
                            const mediaUrl = result.url_list[i];
                            
                            if (mediaUrl.includes('.jpg') || mediaUrl.includes('.png')) {
                                await sock.sendMessage(from, {
                                    image: { url: mediaUrl },
                                    caption: `📸 *Instagram Download*\n\n💝 *ASITHA-MD*`
                                }, { quoted: msg });
                            } else {
                                await sock.sendMessage(from, {
                                    video: { url: mediaUrl },
                                    caption: `📸 *Instagram Download*\n\n💝 *ASITHA-MD*`
                                }, { quoted: msg });
                            }
                        }
                    } else {
                        await reply('❌ Failed to download Instagram media!');
                    }
                } catch (error) {
                    console.error('Instagram download error:', error);
                    await reply('❌ Error downloading Instagram media: ' + error.message);
                }
            }
        },
        {
            pattern: 'twitter',
            alias: ['tw', 'x', 'twdl'],
            description: 'Download Twitter/X videos',
            permission: 'all',
            handler: async (context) => {
                const { args, reply, sock, from, msg } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a Twitter/X URL!\n\nExample: .twitter https://twitter.com/xxxxx');
                }

                const url = args[0];
                
                if (!url.includes('twitter.com') && !url.includes('x.com')) {
                    return await reply('❌ Invalid Twitter/X URL!');
                }

                await reply('⏳ Downloading Twitter video...');

                try {
                    const result = await fg.twitter(url);

                    if (result && result.HD) {
                        await sock.sendMessage(from, {
                            video: { url: result.HD },
                            caption: `🐦 *Twitter Download*\n\n💝 *ASITHA-MD*`
                        }, { quoted: msg });
                    } else if (result && result.SD) {
                        await sock.sendMessage(from, {
                            video: { url: result.SD },
                            caption: `🐦 *Twitter Download*\n\n💝 *ASITHA-MD*`
                        }, { quoted: msg });
                    } else {
                        await reply('❌ Failed to download Twitter video!');
                    }
                } catch (error) {
                    console.error('Twitter download error:', error);
                    await reply('❌ Error downloading Twitter video: ' + error.message);
                }
            }
        },
        {
            pattern: 'mediafire',
            alias: ['mfire', 'mf'],
            description: 'Download files from MediaFire',
            permission: 'all',
            handler: async (context) => {
                const { args, reply, sock, from, msg } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a MediaFire URL!\n\nExample: .mediafire https://mediafire.com/xxxxx');
                }

                const url = args[0];
                
                if (!url.includes('mediafire.com')) {
                    return await reply('❌ Invalid MediaFire URL!');
                }

                await reply('⏳ Downloading from MediaFire...');

                try {
                    const { mediafiredl } = require('mfiredlcore-vihangayt');
                    const result = await mediafiredl(url);

                    if (result && result.link) {
                        const fileSize = result.size || 'Unknown';
                        const fileName = result.filename || 'file';

                        await reply(`📁 *MediaFire Download*\n\n📌 *Name:* ${fileName}\n📊 *Size:* ${fileSize}\n\n⏳ Uploading...`);

                        await sock.sendMessage(from, {
                            document: { url: result.link },
                            fileName: fileName,
                            mimetype: result.mimetype || 'application/octet-stream'
                        }, { quoted: msg });
                    } else {
                        await reply('❌ Failed to download from MediaFire!');
                    }
                } catch (error) {
                    console.error('MediaFire download error:', error);
                    await reply('❌ Error downloading from MediaFire: ' + error.message);
                }
            }
        }
    ]
};
