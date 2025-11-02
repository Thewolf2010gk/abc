# 🤖 ASITHA-MD V5 - Professional WhatsApp Bot

## 📋 Features

### 🎵 Downloads (7 commands)
- **song/play** - Download audio from YouTube
- **video** - Download video from YouTube
- **tiktok** - Download TikTok videos
- **fb** - Download Facebook videos
- **ig** - Download Instagram media
- **twitter** - Download Twitter/X videos
- **mediafire** - Download files from MediaFire

### 🤖 AI Features (7 commands)
- **ai/gpt** - Chat with Google Gemini AI
- **imagine** - Generate AI images
- **translate** - Translate text to any language
- **define** - Get word definitions
- **quote** - Get inspirational quotes
- **fact** - Get random facts
- **joke** - Get random jokes

### 👥 Group Management (11 commands)
- **add** - Add members to group
- **kick** - Remove members from group
- **promote** - Promote member to admin
- **demote** - Demote admin to member
- **groupinfo** - Get group information
- **tagall** - Tag all group members
- **setname** - Change group name
- **setdesc** - Change group description
- **lock** - Lock group (admin only messages)
- **unlock** - Unlock group
- **leave** - Bot leaves the group

### 🔍 Search (7 commands)
- **google** - Search on Google
- **wiki** - Search on Wikipedia
- **yts** - Search videos on YouTube
- **lyrics** - Get song lyrics
- **weather** - Get weather information
- **news** - Get latest news headlines
- **movie** - Search movie information

### 🛠️ Utils (10 commands)
- **sticker** - Convert image/video to sticker
- **toimage** - Convert sticker to image
- **qr** - Generate QR code
- **readqr** - Read QR code from image
- **shorturl** - Shorten URL
- **screenshot** - Take website screenshot
- **calc** - Calculate mathematical expressions
- **ping** - Check bot response time
- **runtime** - Check bot runtime
- **help** - Show all commands

### 🎮 Fun (11 commands)
- **meme** - Get random memes
- **dog** - Get random dog images
- **cat** - Get random cat images
- **anime** - Get random anime images
- **truth** - Get truth questions
- **dare** - Get dare challenges
- **flip** - Flip a coin
- **dice** - Roll a dice
- **8ball** - Ask the magic 8 ball
- **ship** - Calculate love percentage
- **hack** - Fake hacking prank

### 👑 Owner Commands (11 commands)
- **ban** - Ban a user from using the bot
- **unban** - Unban a user
- **broadcast** - Broadcast message to all groups
- **block** - Block a user
- **unblock** - Unblock a user
- **stats** - Get bot statistics
- **eval** - Execute JavaScript code
- **shell** - Execute shell commands
- **setbio** - Set bot status/bio
- **setname** - Set bot name
- **restart** - Restart the bot

## 🚀 Total: 64+ Commands!

---

## 📦 Installation

### Prerequisites
- Node.js v18 or higher
- PostgreSQL database (Supabase recommended)
- WhatsApp account for bot

### Step 1: Clone Repository
```bash
git clone https://github.com/nbbb15092/abc.git
cd abc
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment
Edit `config.env` file with your settings:

```env
# Bot Session ID (Get from https://asitha.top/)
SESSION_ID=your_session_id_here

# Bot Owner Number (Your WhatsApp number with country code)
OWNER_NUMBER=94701629707

# Bot Mode (public/private/groups/inbox)
MODE=public

# Auto Read Messages (true/false)
AUTO_READ=false

# Auto Status View (true/false)
AUTO_STATUS_VIEW=true

# Command Prefix
PREFIX=.

# Bot Name
BOT_NAME=ASITHA-MD V5

# Owner Name
OWNER_NAME=MR ASITHA

# Database Configuration
POSTGRESQL_URL=your_postgresql_url_here

# Google Gemini AI API Key (Optional)
GEMINI_API_KEY=your_api_key_here

# Welcome Messages (true/false)
WELCOME=true
```

### Step 4: Get Session ID
1. Visit https://asitha.top/
2. Scan QR code with your WhatsApp
3. Copy the session ID
4. Paste it in `config.env`

### Step 5: Setup Database
The bot will automatically create required tables on first run. Make sure your PostgreSQL URL is correct in `config.env`.

### Step 6: Start Bot
```bash
# Normal start
npm start

# With PM2 (recommended for production)
npm run pm2
```

---

## 🎯 Usage

### Basic Commands
- Send `.help` to see all commands
- Send `.ping` to check bot status
- Send `.runtime` to see uptime

### Download Media
```
.song Faded
.video Despacito
.tiktok https://vm.tiktok.com/xxxxx
.fb https://facebook.com/xxxxx
.ig https://instagram.com/p/xxxxx
```

### AI Features
```
.ai What is JavaScript?
.imagine a beautiful sunset over mountains
.translate spanish Hello World
```

### Group Management (Admin Only)
```
.add 94701629707
.kick @user
.promote @user
.tagall Important announcement!
.lock
```

### Search
```
.google JavaScript tutorial
.wiki Artificial Intelligence
.weather London
.movie Inception
```

### Fun
```
.meme
.joke
.8ball Will I be rich?
.ship John Mary
```

---

## 🔧 Configuration Options

### Bot Modes
- **public** - Anyone can use the bot
- **private** - Only owner can use
- **groups** - Only works in groups
- **inbox** - Only works in private chats

### Features Toggle
- **AUTO_READ** - Auto read all messages
- **AUTO_STATUS_VIEW** - Auto view status updates
- **ANTI_DELETE** - Save deleted messages
- **ANTI_LINK** - Remove links in groups
- **WELCOME** - Send welcome/goodbye messages

---

## 📱 Deployment

### Heroku
[![Deploy to Heroku](https://www.herokucdn.com/deploy/button.svg)](https://dashboard.heroku.com/new?template=https://github.com/nbbb15092/abc)

### Railway
[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app)

### VPS/Server
```bash
# Install PM2
npm install -g pm2

# Start bot
pm2 start index.js --name ASITHA-MD

# View logs
pm2 logs ASITHA-MD

# Restart
pm2 restart ASITHA-MD

# Stop
pm2 stop ASITHA-MD
```

---

## 🐛 Troubleshooting

### Bot not connecting?
1. Check if SESSION_ID is correct
2. Delete `session` folder and scan QR again
3. Make sure WhatsApp is not logged in elsewhere

### Commands not working?
1. Check if PREFIX is correct in config.env
2. Make sure bot has admin rights (for group commands)
3. Check if user is banned

### Database errors?
1. Verify POSTGRESQL_URL is correct
2. Check database connection
3. Ensure database has proper permissions

---

## 📞 Support

- **GitHub**: https://github.com/nbbb15092/abc
- **Website**: https://asitha.top
- **Issues**: https://github.com/nbbb15092/abc/issues

---

## 📄 License

This project is licensed under the MIT License.

---

## 💝 Credits

- **Developer**: MR ASITHA & Ayooh_XD
- **Library**: Baileys (WhatsApp Web API)
- **Version**: 5.0.0

---

## ⚠️ Disclaimer

This bot is for educational purposes only. Use at your own risk. The developers are not responsible for any misuse of this bot.

---

**Made with ❤️ by ASITHA-MD Team**
