import { Conversation, Message } from '../types';
import { Database } from './database';

export class ConversationManager {
  private db: Database;

  constructor(db: Database) {
    this.db = db;
  }

  async getOrCreateConversation(projectId: string, agentId: string): Promise<Conversation> {
    const conversation = await this.db.getOrCreateConversation(projectId, agentId);
    console.log('[ConversationManager] Got/created conversation:', conversation.id);
    return conversation;
  }

  async getConversation(conversationId: string): Promise<Conversation | null> {
    return this.db.getConversation(conversationId);
  }

  async getConversationsByProject(projectId: string): Promise<Conversation[]> {
    return this.db.getConversationsByProject(projectId);
  }

  async addMessage(conversationId: string, message: Message): Promise<void> {
    await this.db.saveMessage(conversationId, message);
    console.log('[ConversationManager] Added message to conversation:', conversationId);
  }

  async updateClaudeSessionId(conversationId: string, claudeSessionId: string): Promise<void> {
    await this.db.updateClaudeSessionId(conversationId, claudeSessionId);
    console.log('[ConversationManager] Updated Claude session ID:', conversationId, claudeSessionId);
  }

  async deleteConversation(conversationId: string): Promise<boolean> {
    const deleted = await this.db.deleteConversation(conversationId);
    if (deleted) {
      console.log('[ConversationManager] Deleted conversation:', conversationId);
    }
    return deleted;
  }

  async getAllConversations(): Promise<Conversation[]> {
    return this.db.getAllConversations();
  }
}
