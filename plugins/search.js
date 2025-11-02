const axios = require('axios');
const cheerio = require('cheerio');
const yts = require('yt-search');
const wiki = require('wikipedia');

module.exports = {
    category: 'search',
    commands: [
        {
            pattern: 'google',
            alias: ['search', 'gsearch'],
            description: 'Search on Google',
            permission: 'all',
            handler: async (context) => {
                const { args, reply } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a search query!\n\nExample: .google JavaScript tutorial');
                }

                const query = args.join(' ');
                await reply('🔍 Searching on Google...');

                try {
                    const url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
                    const response = await axios.get(url, {
                        headers: {
                            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                        }
                    });

                    const $ = cheerio.load(response.data);
                    const results = [];

                    $('.g').slice(0, 5).each((i, element) => {
                        const title = $(element).find('h3').text();
                        const link = $(element).find('a').attr('href');
                        const description = $(element).find('.VwiC3b').text();

                        if (title && link) {
                            results.push({ title, link, description });
                        }
                    });

                    if (results.length === 0) {
                        return await reply('❌ No results found!');
                    }

                    let text = `╭━━━『 *GOOGLE SEARCH* 』━━━╮\n\n`;
                    text += `🔍 *Query:* ${query}\n\n`;

                    results.forEach((result, i) => {
                        text += `*${i + 1}. ${result.title}*\n`;
                        text += `🔗 ${result.link}\n`;
                        if (result.description) {
                            text += `📝 ${result.description.substring(0, 100)}...\n`;
                        }
                        text += `\n`;
                    });

                    text += `╰━━━━━━━━━━━━━━━━━━╯`;

                    await reply(text);
                } catch (error) {
                    console.error('Google search error:', error);
                    await reply('❌ Error searching on Google: ' + error.message);
                }
            }
        },
        {
            pattern: 'wiki',
            alias: ['wikipedia'],
            description: 'Search on Wikipedia',
            permission: 'all',
            handler: async (context) => {
                const { args, reply } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a search query!\n\nExample: .wiki Artificial Intelligence');
                }

                const query = args.join(' ');
                await reply('📚 Searching on Wikipedia...');

                try {
                    const page = await wiki.page(query);
                    const summary = await page.summary();

                    let text = `╭━━━『 *WIKIPEDIA* 』━━━╮\n\n`;
                    text += `📌 *Title:* ${summary.title}\n\n`;
                    text += `📝 *Summary:*\n${summary.extract}\n\n`;
                    text += `🔗 *URL:* ${summary.content_urls.desktop.page}\n\n`;
                    text += `╰━━━━━━━━━━━━━━━━━━╯`;

                    await reply(text);
                } catch (error) {
                    console.error('Wikipedia error:', error);
                    await reply('❌ No Wikipedia article found for: ' + query);
                }
            }
        },
        {
            pattern: 'yts',
            alias: ['ytsearch', 'youtube'],
            description: 'Search videos on YouTube',
            permission: 'all',
            handler: async (context) => {
                const { args, reply } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a search query!\n\nExample: .yts Faded');
                }

                const query = args.join(' ');
                await reply('🔍 Searching on YouTube...');

                try {
                    const search = await yts(query);
                    const videos = search.videos.slice(0, 5);

                    if (videos.length === 0) {
                        return await reply('❌ No results found!');
                    }

                    let text = `╭━━━『 *YOUTUBE SEARCH* 』━━━╮\n\n`;
                    text += `🔍 *Query:* ${query}\n\n`;

                    videos.forEach((video, i) => {
                        text += `*${i + 1}. ${video.title}*\n`;
                        text += `⏱️ Duration: ${video.timestamp}\n`;
                        text += `👁️ Views: ${video.views}\n`;
                        text += `📺 Channel: ${video.author.name}\n`;
                        text += `🔗 ${video.url}\n\n`;
                    });

                    text += `╰━━━━━━━━━━━━━━━━━━╯`;

                    await reply(text);
                } catch (error) {
                    console.error('YouTube search error:', error);
                    await reply('❌ Error searching on YouTube: ' + error.message);
                }
            }
        },
        {
            pattern: 'lyrics',
            alias: ['lyric', 'songlyrics'],
            description: 'Get song lyrics',
            permission: 'all',
            handler: async (context) => {
                const { args, reply } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a song name!\n\nExample: .lyrics Faded');
                }

                const query = args.join(' ');
                await reply('🎵 Searching for lyrics...');

                try {
                    const response = await axios.get(`https://api.lyrics.ovh/v1/${encodeURIComponent(query)}`);
                    const lyrics = response.data.lyrics;

                    if (!lyrics) {
                        return await reply('❌ Lyrics not found!');
                    }

                    // Split lyrics if too long
                    const maxLength = 4000;
                    if (lyrics.length > maxLength) {
                        const parts = lyrics.match(new RegExp(`.{1,${maxLength}}`, 'g'));
                        for (let i = 0; i < parts.length; i++) {
                            await reply(`╭━━━『 *LYRICS* (${i + 1}/${parts.length}) 』━━━╮\n\n${parts[i]}\n\n╰━━━━━━━━━━━━━━━━━━╯`);
                        }
                    } else {
                        await reply(`╭━━━『 *LYRICS* 』━━━╮\n\n🎵 *Song:* ${query}\n\n${lyrics}\n\n╰━━━━━━━━━━━━━━━━━━╯`);
                    }
                } catch (error) {
                    console.error('Lyrics error:', error);
                    await reply('❌ Lyrics not found for: ' + query);
                }
            }
        },
        {
            pattern: 'weather',
            alias: ['temp', 'temperature'],
            description: 'Get weather information',
            permission: 'all',
            handler: async (context) => {
                const { args, reply } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a city name!\n\nExample: .weather London');
                }

                const city = args.join(' ');
                await reply('🌤️ Getting weather information...');

                try {
                    const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=060a6bcfa19809c2cd4d97a212b19273&units=metric`);
                    const data = response.data;

                    let text = `╭━━━『 *WEATHER* 』━━━╮\n\n`;
                    text += `📍 *Location:* ${data.name}, ${data.sys.country}\n`;
                    text += `🌡️ *Temperature:* ${data.main.temp}°C\n`;
                    text += `🌡️ *Feels Like:* ${data.main.feels_like}°C\n`;
                    text += `📊 *Min/Max:* ${data.main.temp_min}°C / ${data.main.temp_max}°C\n`;
                    text += `💧 *Humidity:* ${data.main.humidity}%\n`;
                    text += `🌪️ *Wind Speed:* ${data.wind.speed} m/s\n`;
                    text += `☁️ *Condition:* ${data.weather[0].main}\n`;
                    text += `📝 *Description:* ${data.weather[0].description}\n\n`;
                    text += `╰━━━━━━━━━━━━━━━━━━╯`;

                    await reply(text);
                } catch (error) {
                    console.error('Weather error:', error);
                    await reply('❌ City not found or error occurred!');
                }
            }
        },
        {
            pattern: 'news',
            alias: ['latestnews', 'headlines'],
            description: 'Get latest news headlines',
            permission: 'all',
            handler: async (context) => {
                const { args, reply } = context;
                
                const country = args[0] || 'us';
                await reply('📰 Fetching latest news...');

                try {
                    const response = await axios.get(`https://newsapi.org/v2/top-headlines?country=${country}&apiKey=4e4648b5e1a14b8d9e0e6c5d5c5e5c5e`);
                    const articles = response.data.articles.slice(0, 5);

                    if (articles.length === 0) {
                        return await reply('❌ No news found!');
                    }

                    let text = `╭━━━『 *LATEST NEWS* 』━━━╮\n\n`;

                    articles.forEach((article, i) => {
                        text += `*${i + 1}. ${article.title}*\n`;
                        text += `📝 ${article.description || 'No description'}\n`;
                        text += `🔗 ${article.url}\n`;
                        text += `📅 ${new Date(article.publishedAt).toLocaleDateString()}\n\n`;
                    });

                    text += `╰━━━━━━━━━━━━━━━━━━╯`;

                    await reply(text);
                } catch (error) {
                    console.error('News error:', error);
                    await reply('❌ Error fetching news!');
                }
            }
        },
        {
            pattern: 'movie',
            alias: ['film', 'imdb'],
            description: 'Search movie information',
            permission: 'all',
            handler: async (context) => {
                const { args, reply, sock, from, msg } = context;
                
                if (args.length === 0) {
                    return await reply('❌ Please provide a movie name!\n\nExample: .movie Inception');
                }

                const query = args.join(' ');
                await reply('🎬 Searching for movie...');

                try {
                    const response = await axios.get(`http://www.omdbapi.com/?t=${encodeURIComponent(query)}&apikey=742b2d09`);
                    const data = response.data;

                    if (data.Response === 'False') {
                        return await reply('❌ Movie not found!');
                    }

                    let text = `╭━━━『 *MOVIE INFO* 』━━━╮\n\n`;
                    text += `🎬 *Title:* ${data.Title}\n`;
                    text += `📅 *Year:* ${data.Year}\n`;
                    text += `⭐ *Rating:* ${data.imdbRating}/10\n`;
                    text += `🎭 *Genre:* ${data.Genre}\n`;
                    text += `⏱️ *Runtime:* ${data.Runtime}\n`;
                    text += `🎬 *Director:* ${data.Director}\n`;
                    text += `🎭 *Actors:* ${data.Actors}\n`;
                    text += `📝 *Plot:* ${data.Plot}\n`;
                    text += `🏆 *Awards:* ${data.Awards}\n\n`;
                    text += `╰━━━━━━━━━━━━━━━━━━╯`;

                    if (data.Poster && data.Poster !== 'N/A') {
                        await sock.sendMessage(from, {
                            image: { url: data.Poster },
                            caption: text
                        }, { quoted: msg });
                    } else {
                        await reply(text);
                    }
                } catch (error) {
                    console.error('Movie search error:', error);
                    await reply('❌ Error searching for movie!');
                }
            }
        }
    ]
};
