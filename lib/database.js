const { Pool } = require('pg');
const config = require('../settings');

class Database {
    constructor() {
        this.pool = new Pool({
            connectionString: config.POSTGRESQL_URL,
            ssl: {
                rejectUnauthorized: false
            }
        });
        this.init();
    }

    async init() {
        try {
            await this.createTables();
            console.log('✅ Database initialized successfully');
        } catch (error) {
            console.error('❌ Database initialization error:', error);
        }
    }

    async createTables() {
        const queries = [
            // Users table
            `CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                jid VARCHAR(255) UNIQUE NOT NULL,
                name VARCHAR(255),
                is_banned BOOLEAN DEFAULT false,
                warnings INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )`,
            
            // Groups table
            `CREATE TABLE IF NOT EXISTS groups (
                id SERIAL PRIMARY KEY,
                jid VARCHAR(255) UNIQUE NOT NULL,
                name VARCHAR(255),
                welcome_enabled BOOLEAN DEFAULT true,
                antilink_enabled BOOLEAN DEFAULT false,
                antidelete_enabled BOOLEAN DEFAULT false,
                welcome_message TEXT,
                goodbye_message TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )`,
            
            // Commands usage table
            `CREATE TABLE IF NOT EXISTS command_usage (
                id SERIAL PRIMARY KEY,
                user_jid VARCHAR(255),
                command VARCHAR(100),
                group_jid VARCHAR(255),
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )`,
            
            // Notes table
            `CREATE TABLE IF NOT EXISTS notes (
                id SERIAL PRIMARY KEY,
                group_jid VARCHAR(255),
                note_name VARCHAR(100),
                note_content TEXT,
                created_by VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )`
        ];

        for (const query of queries) {
            await this.pool.query(query);
        }
    }

    // User operations
    async getUser(jid) {
        try {
            const result = await this.pool.query('SELECT * FROM users WHERE jid = $1', [jid]);
            return result.rows[0] || null;
        } catch (error) {
            console.error('Error getting user:', error);
            return null;
        }
    }

    async createUser(jid, name) {
        try {
            const result = await this.pool.query(
                'INSERT INTO users (jid, name) VALUES ($1, $2) ON CONFLICT (jid) DO UPDATE SET name = $2, updated_at = CURRENT_TIMESTAMP RETURNING *',
                [jid, name]
            );
            return result.rows[0];
        } catch (error) {
            console.error('Error creating user:', error);
            return null;
        }
    }

    async banUser(jid) {
        try {
            await this.pool.query('UPDATE users SET is_banned = true WHERE jid = $1', [jid]);
            return true;
        } catch (error) {
            console.error('Error banning user:', error);
            return false;
        }
    }

    async unbanUser(jid) {
        try {
            await this.pool.query('UPDATE users SET is_banned = false WHERE jid = $1', [jid]);
            return true;
        } catch (error) {
            console.error('Error unbanning user:', error);
            return false;
        }
    }

    async addWarning(jid) {
        try {
            const result = await this.pool.query(
                'UPDATE users SET warnings = warnings + 1 WHERE jid = $1 RETURNING warnings',
                [jid]
            );
            return result.rows[0]?.warnings || 0;
        } catch (error) {
            console.error('Error adding warning:', error);
            return 0;
        }
    }

    // Group operations
    async getGroup(jid) {
        try {
            const result = await this.pool.query('SELECT * FROM groups WHERE jid = $1', [jid]);
            return result.rows[0] || null;
        } catch (error) {
            console.error('Error getting group:', error);
            return null;
        }
    }

    async createGroup(jid, name) {
        try {
            const result = await this.pool.query(
                'INSERT INTO groups (jid, name) VALUES ($1, $2) ON CONFLICT (jid) DO UPDATE SET name = $2, updated_at = CURRENT_TIMESTAMP RETURNING *',
                [jid, name]
            );
            return result.rows[0];
        } catch (error) {
            console.error('Error creating group:', error);
            return null;
        }
    }

    async updateGroupSettings(jid, settings) {
        try {
            const keys = Object.keys(settings);
            const values = Object.values(settings);
            const setClause = keys.map((key, i) => `${key} = $${i + 2}`).join(', ');
            
            await this.pool.query(
                `UPDATE groups SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE jid = $1`,
                [jid, ...values]
            );
            return true;
        } catch (error) {
            console.error('Error updating group settings:', error);
            return false;
        }
    }

    // Command usage tracking
    async logCommand(userJid, command, groupJid = null) {
        try {
            await this.pool.query(
                'INSERT INTO command_usage (user_jid, command, group_jid) VALUES ($1, $2, $3)',
                [userJid, command, groupJid]
            );
        } catch (error) {
            console.error('Error logging command:', error);
        }
    }

    async getCommandStats() {
        try {
            const result = await this.pool.query(
                'SELECT command, COUNT(*) as count FROM command_usage GROUP BY command ORDER BY count DESC LIMIT 10'
            );
            return result.rows;
        } catch (error) {
            console.error('Error getting command stats:', error);
            return [];
        }
    }

    // Notes operations
    async saveNote(groupJid, noteName, noteContent, createdBy) {
        try {
            await this.pool.query(
                'INSERT INTO notes (group_jid, note_name, note_content, created_by) VALUES ($1, $2, $3, $4)',
                [groupJid, noteName, noteContent, createdBy]
            );
            return true;
        } catch (error) {
            console.error('Error saving note:', error);
            return false;
        }
    }

    async getNote(groupJid, noteName) {
        try {
            const result = await this.pool.query(
                'SELECT * FROM notes WHERE group_jid = $1 AND note_name = $2',
                [groupJid, noteName]
            );
            return result.rows[0] || null;
        } catch (error) {
            console.error('Error getting note:', error);
            return null;
        }
    }

    async deleteNote(groupJid, noteName) {
        try {
            await this.pool.query(
                'DELETE FROM notes WHERE group_jid = $1 AND note_name = $2',
                [groupJid, noteName]
            );
            return true;
        } catch (error) {
            console.error('Error deleting note:', error);
            return false;
        }
    }

    async getAllNotes(groupJid) {
        try {
            const result = await this.pool.query(
                'SELECT note_name FROM notes WHERE group_jid = $1',
                [groupJid]
            );
            return result.rows.map(row => row.note_name);
        } catch (error) {
            console.error('Error getting all notes:', error);
            return [];
        }
    }
}

module.exports = new Database();
