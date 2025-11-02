const axios = require('axios');

module.exports = {
    category: 'fun',
    commands: [
        {
            pattern: 'meme',
            alias: ['memes', 'randommeme'],
            description: 'Get random memes',
            permission: 'all',
            handler: async (context) => {
                const { reply, sock, from, msg } = context;
                
                await reply('😂 Fetching meme...');

                try {
                    const response = await axios.get('https://meme-api.com/gimme');
                    const data = response.data;

                    await sock.sendMessage(from, {
                        image: { url: data.url },
                        caption: `😂 *${data.title}*\n\n👍 ${data.ups} upvotes\n📱 r/${data.subreddit}`
                    }, { quoted: msg });
                } catch (error) {
                    console.error('Meme error:', error);
                    await reply('❌ Error fetching meme!');
                }
            }
        },
        {
            pattern: 'dog',
            alias: ['randomdog', 'dogpic'],
            description: 'Get random dog images',
            permission: 'all',
            handler: async (context) => {
                const { reply, sock, from, msg } = context;

                try {
                    const response = await axios.get('https://dog.ceo/api/breeds/image/random');
                    const imageUrl = response.data.message;

                    await sock.sendMessage(from, {
                        image: { url: imageUrl },
                        caption: '🐕 *Random Dog*\n\n💝 *ASITHA-MD*'
                    }, { quoted: msg });
                } catch (error) {
                    console.error('Dog error:', error);
                    await reply('❌ Error fetching dog image!');
                }
            }
        },
        {
            pattern: 'cat',
            alias: ['randomcat', 'catpic'],
            description: 'Get random cat images',
            permission: 'all',
            handler: async (context) => {
                const { reply, sock, from, msg } = context;

                try {
                    const response = await axios.get('https://api.thecatapi.com/v1/images/search');
                    const imageUrl = response.data[0].url;

                    await sock.sendMessage(from, {
                        image: { url: imageUrl },
                        caption: '🐱 *Random Cat*\n\n💝 *ASITHA-MD*'
                    }, { quoted: msg });
                } catch (error) {
                    console.error('Cat error:', error);
                    await reply('❌ Error fetching cat image!');
                }
            }
        },
        {
            pattern: 'anime',
            alias: ['animepic', 'waifu'],
            description: 'Get random anime images',
            permission: 'all',
            handler: async (context) => {
                const { reply, sock, from, msg } = context;

                try {
                    const response = await axios.get('https://api.waifu.pics/sfw/waifu');
                    const imageUrl = response.data.url;

                    await sock.sendMessage(from, {
                        image: { url: imageUrl },
                        caption: '🎌 *Random Anime*\n\n💝 *ASITHA-MD*'
                    }, { quoted: msg });
                } catch (error) {
                    console.error('Anime error:', error);
                    await reply('❌ Error fetching anime image!');
                }
            }
        },
        {
            pattern: 'truth',
            alias: ['truthgame'],
            description: 'Get truth questions',
            permission: 'all',
            handler: async (context) => {
                const { reply } = context;

                try {
                    const response = await axios.get('https://api.truthordarebot.xyz/v1/truth');
                    const question = response.data.question;

                    await reply(`╭━━━『 *TRUTH* 』━━━╮\n\n❓ ${question}\n\n╰━━━━━━━━━━━━━━━━━━╯`);
                } catch (error) {
                    console.error('Truth error:', error);
                    await reply('❌ Error fetching truth question!');
                }
            }
        },
        {
            pattern: 'dare',
            alias: ['daregame'],
            description: 'Get dare challenges',
            permission: 'all',
            handler: async (context) => {
                const { reply } = context;

                try {
                    const response = await axios.get('https://api.truthordarebot.xyz/v1/dare');
                    const challenge = response.data.question;

                    await reply(`╭━━━『 *DARE* 』━━━╮\n\n🎯 ${challenge}\n\n╰━━━━━━━━━━━━━━━━━━╯`);
                } catch (error) {
                    console.error('Dare error:', error);
                    await reply('❌ Error fetching dare challenge!');
                }
            }
        },
        {
            pattern: 'flip',
            alias: ['coinflip', 'coin'],
            description: 'Flip a coin',
            permission: 'all',
            handler: async (context) => {
                const { reply } = context;

                const result = Math.random() < 0.5 ? 'Heads' : 'Tails';
                await reply(`🪙 *Coin Flip*\n\nResult: *${result}*`);
            }
        },
        {
            pattern: 'dice',
            alias: ['roll', 'rolldice'],
            description: 'Roll a dice',
            permission: 'all',
            handler: async (context) => {
                const { reply } = context;

                const result = Math.floor(Math.random() * 6) + 1;
                await reply(`🎲 *Dice Roll*\n\nResult: *${result}*`);
            }
        },
        {
            pattern: '8ball',
            alias: ['eightball', 'magic8ball'],
            description: 'Ask the magic 8 ball',
            permission: 'all',
            handler: async (context) => {
                const { args, reply } = context;

                if (args.length === 0) {
                    return await reply('❌ Please ask a question!\n\nExample: .8ball Will I be rich?');
                }

                const responses = [
                    'Yes, definitely!',
                    'It is certain.',
                    'Without a doubt.',
                    'You may rely on it.',
                    'As I see it, yes.',
                    'Most likely.',
                    'Outlook good.',
                    'Yes.',
                    'Signs point to yes.',
                    'Reply hazy, try again.',
                    'Ask again later.',
                    'Better not tell you now.',
                    'Cannot predict now.',
                    'Concentrate and ask again.',
                    'Don\'t count on it.',
                    'My reply is no.',
                    'My sources say no.',
                    'Outlook not so good.',
                    'Very doubtful.'
                ];

                const answer = responses[Math.floor(Math.random() * responses.length)];
                const question = args.join(' ');

                await reply(`╭━━━『 *MAGIC 8 BALL* 』━━━╮\n\n❓ *Question:* ${question}\n\n🔮 *Answer:* ${answer}\n\n╰━━━━━━━━━━━━━━━━━━╯`);
            }
        },
        {
            pattern: 'ship',
            alias: ['love', 'lovecalc'],
            description: 'Calculate love percentage',
            permission: 'all',
            handler: async (context) => {
                const { args, reply } = context;

                if (args.length < 2) {
                    return await reply('❌ Please provide two names!\n\nExample: .ship John Mary');
                }

                const name1 = args[0];
                const name2 = args[1];
                const percentage = Math.floor(Math.random() * 101);

                let message = '';
                if (percentage < 30) {
                    message = 'Not a good match! 💔';
                } else if (percentage < 60) {
                    message = 'There\'s potential! 💛';
                } else if (percentage < 80) {
                    message = 'Great match! 💚';
                } else {
                    message = 'Perfect match! 💖';
                }

                await reply(`╭━━━『 *LOVE CALCULATOR* 』━━━╮\n\n💑 ${name1} + ${name2}\n\n💕 *Love Percentage:* ${percentage}%\n\n${message}\n\n╰━━━━━━━━━━━━━━━━━━╯`);
            }
        },
        {
            pattern: 'hack',
            alias: ['hacking'],
            description: 'Fake hacking prank',
            permission: 'all',
            handler: async (context) => {
                const { reply, args } = context;

                const target = args[0] || 'target';

                await reply(`🔴 Initializing hack on ${target}...`);
                await new Promise(resolve => setTimeout(resolve, 1000));
                await reply(`🟡 Connecting to server...`);
                await new Promise(resolve => setTimeout(resolve, 1000));
                await reply(`🟢 Bypassing firewall...`);
                await new Promise(resolve => setTimeout(resolve, 1000));
                await reply(`🔵 Accessing database...`);
                await new Promise(resolve => setTimeout(resolve, 1000));
                await reply(`🟣 Downloading data...`);
                await new Promise(resolve => setTimeout(resolve, 1000));
                await reply(`✅ Hack complete!\n\n📱 Phone: ${Math.floor(Math.random() * 9000000000) + 1000000000}\n📧 Email: ${target}@email.com\n🔐 Password: ********\n\n⚠️ Just kidding! This is a prank 😄`);
            }
        }
    ]
};
