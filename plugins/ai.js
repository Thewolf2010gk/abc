const { GoogleGenerativeAI } = require('@google/generative-ai');
const axios = require('axios');

module.exports = {
    category: 'ai',
    commands: [
        {
            pattern: 'ai',
            alias: ['gpt', 'chatgpt', 'gemini'],
            description: 'Chat with AI (Google Gemini)',
            permission: 'all',
            handler: async (context) => {
                const { args, reply } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a question!\n\nExample: .ai What is JavaScript?');
                }

                const question = args.join(' ');
                await reply('🤖 Thinking...');

                try {
                    const apiKey = process.env.GEMINI_API_KEY || 'AIzaSyDOMJJDRYz8vY_amZ8Eea3ZnGFYKlxWUxM';
                    const genAI = new GoogleGenerativeAI(apiKey);
                    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

                    const result = await model.generateContent(question);
                    const response = result.response;
                    const text = response.text();

                    const aiResponse = `╭━━━『 *AI RESPONSE* 』━━━╮\n\n`;
                    const answer = `${text}\n\n`;
                    const footer = `╰━━━━━━━━━━━━━━━━━━╯\n\n💝 *Powered by Google Gemini*`;

                    await reply(aiResponse + answer + footer);
                } catch (error) {
                    console.error('AI error:', error);
                    await reply('❌ Error getting AI response: ' + error.message);
                }
            }
        },
        {
            pattern: 'imagine',
            alias: ['img-ai', 'aiimage'],
            description: 'Generate AI images',
            permission: 'all',
            handler: async (context) => {
                const { args, reply, sock, from, msg } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a description!\n\nExample: .imagine a beautiful sunset over mountains');
                }

                const prompt = args.join(' ');
                await reply('🎨 Generating image...');

                try {
                    // Using a free AI image generation API
                    const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=1024&nologo=true`;

                    await sock.sendMessage(from, {
                        image: { url: imageUrl },
                        caption: `🎨 *AI Generated Image*\n\n📝 *Prompt:* ${prompt}\n\n💝 *ASITHA-MD*`
                    }, { quoted: msg });
                } catch (error) {
                    console.error('Image generation error:', error);
                    await reply('❌ Error generating image: ' + error.message);
                }
            }
        },
        {
            pattern: 'translate',
            alias: ['tr', 'trans'],
            description: 'Translate text to any language',
            permission: 'all',
            handler: async (context) => {
                const { args, reply } = context;
                
                if (args.length < 2) {
                    return await reply('❌ Usage: .translate <language> <text>\n\nExample: .translate spanish Hello World');
                }

                const targetLang = args[0].toLowerCase();
                const text = args.slice(1).join(' ');

                await reply('🌐 Translating...');

                try {
                    const translate = require('translate-google-api');
                    const result = await translate(text, { to: targetLang });

                    const response = `╭━━━『 *TRANSLATION* 』━━━╮\n\n`;
                    const original = `📝 *Original:* ${text}\n`;
                    const translated = `🌐 *Translated:* ${result}\n`;
                    const lang = `🗣️ *Language:* ${targetLang}\n\n`;
                    const footer = `╰━━━━━━━━━━━━━━━━━━╯`;

                    await reply(response + original + translated + lang + footer);
                } catch (error) {
                    console.error('Translation error:', error);
                    await reply('❌ Error translating text: ' + error.message);
                }
            }
        },
        {
            pattern: 'define',
            alias: ['dictionary', 'meaning'],
            description: 'Get word definitions',
            permission: 'all',
            handler: async (context) => {
                const { args, reply } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a word!\n\nExample: .define beautiful');
                }

                const word = args[0];
                await reply('📖 Searching dictionary...');

                try {
                    const response = await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
                    const data = response.data[0];

                    let definition = `╭━━━『 *DICTIONARY* 』━━━╮\n\n`;
                    definition += `📝 *Word:* ${data.word}\n`;
                    definition += `🔊 *Phonetic:* ${data.phonetic || 'N/A'}\n\n`;

                    data.meanings.slice(0, 2).forEach((meaning, i) => {
                        definition += `*${i + 1}. ${meaning.partOfSpeech}*\n`;
                        meaning.definitions.slice(0, 2).forEach((def, j) => {
                            definition += `   ${j + 1}. ${def.definition}\n`;
                            if (def.example) {
                                definition += `      Example: "${def.example}"\n`;
                            }
                        });
                        definition += `\n`;
                    });

                    definition += `╰━━━━━━━━━━━━━━━━━━╯`;

                    await reply(definition);
                } catch (error) {
                    console.error('Dictionary error:', error);
                    await reply('❌ Word not found or error occurred!');
                }
            }
        },
        {
            pattern: 'quote',
            alias: ['quotes', 'inspire'],
            description: 'Get random inspirational quotes',
            permission: 'all',
            handler: async (context) => {
                const { reply } = context;

                try {
                    const response = await axios.get('https://api.quotable.io/random');
                    const data = response.data;

                    const quote = `╭━━━『 *QUOTE* 』━━━╮\n\n`;
                    const content = `💭 "${data.content}"\n\n`;
                    const author = `✍️ *- ${data.author}*\n\n`;
                    const footer = `╰━━━━━━━━━━━━━━━━━━╯`;

                    await reply(quote + content + author + footer);
                } catch (error) {
                    console.error('Quote error:', error);
                    await reply('❌ Error fetching quote!');
                }
            }
        },
        {
            pattern: 'fact',
            alias: ['facts', 'randomfact'],
            description: 'Get random interesting facts',
            permission: 'all',
            handler: async (context) => {
                const { reply } = context;

                try {
                    const response = await axios.get('https://uselessfacts.jsph.pl/random.json?language=en');
                    const data = response.data;

                    const fact = `╭━━━『 *RANDOM FACT* 』━━━╮\n\n`;
                    const content = `🧠 ${data.text}\n\n`;
                    const footer = `╰━━━━━━━━━━━━━━━━━━╯`;

                    await reply(fact + content + footer);
                } catch (error) {
                    console.error('Fact error:', error);
                    await reply('❌ Error fetching fact!');
                }
            }
        },
        {
            pattern: 'joke',
            alias: ['jokes', 'funny'],
            description: 'Get random jokes',
            permission: 'all',
            handler: async (context) => {
                const { reply } = context;

                try {
                    const response = await axios.get('https://official-joke-api.appspot.com/random_joke');
                    const data = response.data;

                    const joke = `╭━━━『 *JOKE* 』━━━╮\n\n`;
                    const setup = `😄 ${data.setup}\n\n`;
                    const punchline = `😂 ${data.punchline}\n\n`;
                    const footer = `╰━━━━━━━━━━━━━━━━━━╯`;

                    await reply(joke + setup + punchline + footer);
                } catch (error) {
                    console.error('Joke error:', error);
                    await reply('❌ Error fetching joke!');
                }
            }
        }
    ]
};
