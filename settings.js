const fs = require('fs');
if (fs.existsSync('config.env')) require('dotenv').config({ path: './config.env' });

function convertToBool(text, fault = 'true') {
    return text === fault ? true : false;
}

module.exports = {
    SESSION_ID: process.env.SESSION_ID || '𝙰𝚂𝙸𝚃𝙷𝙰-𝙼𝙳=080035499752198d',
    PORT: process.env.PORT || '8000',
    SESSION_NAME: process.env.SESSION_NAME || 'asitha',
    POSTGRESQL_URL: process.env.POSTGRESQL_URL || 'postgresql://postgres:@Asitha2005b@db.waiqbrnuxkjebghzhovz.supabase.co:5432/postgres',
    OWNER_NUMBER: process.env.OWNER_NUMBER || '94701629707',
    BOT_NAME: process.env.BOT_NAME || 'ASITHA-MD V5',
    OWNER_NAME: process.env.OWNER_NAME || 'MR ASITHA',
    PREFIX: process.env.PREFIX || '.',
    MODE: process.env.MODE || 'public',
    AUTO_READ: convertToBool(process.env.AUTO_READ || 'false'),
    AUTO_STATUS_VIEW: convertToBool(process.env.AUTO_STATUS_VIEW || 'true'),
    ANTI_DELETE: convertToBool(process.env.ANTI_DELETE || 'false'),
    ANTI_LINK: convertToBool(process.env.ANTI_LINK || 'false'),
    WELCOME: convertToBool(process.env.WELCOME || 'true'),
    ALWAYS_ONLINE: convertToBool(process.env.ALWAYS_ONLINE || 'false'),
    READ_CMD: convertToBool(process.env.READ_CMD || 'true'),
    TIMEZONE: process.env.TIMEZONE || 'Asia/Colombo',
    LANGUAGE: process.env.LANGUAGE || 'EN',
    WORK_TYPE: process.env.WORK_TYPE || 'public',
    GEMINI_API_KEY: process.env.GEMINI_API_KEY || ''
};
