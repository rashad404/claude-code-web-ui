import mysql from 'mysql2/promise';
import { Conversation, Message } from '../types';

export class Database {
  private pool: mysql.Pool;

  constructor() {
    this.pool = mysql.createPool({
      host: 'localhost',
      user: 'root',
      password: 'root',
      database: 'claude_code_ui',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
  }

  async init() {
    // Create database first without using the pool
    const tempConnection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'root'
    });

    await tempConnection.query('CREATE DATABASE IF NOT EXISTS claude_code_ui');
    await tempConnection.end();

    // Now use the pool with the database selected
    const connection = await this.pool.getConnection();

    try {

      // Create conversations table
      await connection.query(`
        CREATE TABLE IF NOT EXISTS conversations (
          id VARCHAR(255) PRIMARY KEY,
          project_id VARCHAR(255) NOT NULL,
          agent_id VARCHAR(255) NOT NULL,
          claude_session_id VARCHAR(255),
          last_active DATETIME NOT NULL,
          UNIQUE INDEX idx_project_agent (project_id, agent_id)
        )
      `);

      // Create messages table
      await connection.query(`
        CREATE TABLE IF NOT EXISTS messages (
          id VARCHAR(255) PRIMARY KEY,
          conversation_id VARCHAR(255) NOT NULL,
          role ENUM('user', 'assistant') NOT NULL,
          content TEXT NOT NULL,
          timestamp DATETIME NOT NULL,
          INDEX idx_conversation (conversation_id),
          FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
        )
      `);

      console.log('[Database] Tables initialized successfully');
    } finally {
      connection.release();
    }
  }

  async getOrCreateConversation(projectId: string, agentId: string): Promise<Conversation> {
    const conversationId = `${projectId}-${agentId}`;

    // Try to get existing conversation
    let conversation = await this.getConversation(conversationId);

    if (!conversation) {
      // Create new conversation
      await this.pool.query(
        `INSERT INTO conversations (id, project_id, agent_id, last_active)
         VALUES (?, ?, ?, ?)`,
        [conversationId, projectId, agentId, new Date()]
      );

      conversation = {
        id: conversationId,
        projectId,
        agentId,
        messages: [],
        lastActive: new Date()
      };
    }

    return conversation;
  }

  async getConversation(conversationId: string): Promise<Conversation | null> {
    const [rows] = await this.pool.query<mysql.RowDataPacket[]>(
      'SELECT * FROM conversations WHERE id = ?',
      [conversationId]
    );

    if (rows.length === 0) return null;

    const conversation = rows[0];
    const messages = await this.getMessages(conversationId);

    return {
      id: conversation.id,
      projectId: conversation.project_id,
      agentId: conversation.agent_id,
      claudeSessionId: conversation.claude_session_id,
      messages,
      lastActive: new Date(conversation.last_active)
    };
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    const [rows] = await this.pool.query<mysql.RowDataPacket[]>(
      'SELECT * FROM messages WHERE conversation_id = ? ORDER BY timestamp ASC',
      [conversationId]
    );

    return rows.map(row => ({
      id: row.id,
      role: row.role,
      content: row.content,
      timestamp: new Date(row.timestamp)
    }));
  }

  async saveMessage(conversationId: string, message: Message): Promise<void> {
    await this.pool.query(
      `INSERT INTO messages (id, conversation_id, role, content, timestamp)
       VALUES (?, ?, ?, ?, ?)`,
      [message.id, conversationId, message.role, message.content, message.timestamp]
    );

    // Update last_active timestamp
    await this.pool.query(
      'UPDATE conversations SET last_active = ? WHERE id = ?',
      [new Date(), conversationId]
    );
  }

  async getAllConversations(): Promise<Conversation[]> {
    const [rows] = await this.pool.query<mysql.RowDataPacket[]>(
      'SELECT * FROM conversations ORDER BY last_active DESC'
    );

    return Promise.all(
      rows.map(async (row) => {
        const messages = await this.getMessages(row.id);
        return {
          id: row.id,
          projectId: row.project_id,
          agentId: row.agent_id,
          claudeSessionId: row.claude_session_id,
          messages,
          lastActive: new Date(row.last_active)
        };
      })
    );
  }

  async getConversationsByProject(projectId: string): Promise<Conversation[]> {
    const [rows] = await this.pool.query<mysql.RowDataPacket[]>(
      'SELECT * FROM conversations WHERE project_id = ? ORDER BY last_active DESC',
      [projectId]
    );

    return Promise.all(
      rows.map(async (row) => {
        const messages = await this.getMessages(row.id);
        return {
          id: row.id,
          projectId: row.project_id,
          agentId: row.agent_id,
          claudeSessionId: row.claude_session_id,
          messages,
          lastActive: new Date(row.last_active)
        };
      })
    );
  }

  async deleteConversation(conversationId: string): Promise<boolean> {
    const [result] = await this.pool.query<mysql.ResultSetHeader>(
      'DELETE FROM conversations WHERE id = ?',
      [conversationId]
    );
    return result.affectedRows > 0;
  }

  async updateClaudeSessionId(conversationId: string, claudeSessionId: string): Promise<void> {
    await this.pool.query(
      'UPDATE conversations SET claude_session_id = ? WHERE id = ?',
      [claudeSessionId, conversationId]
    );
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}
