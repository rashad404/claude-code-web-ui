import { WebSocket, WebSocketServer } from 'ws';
import { Server } from 'http';
import { ClaudeSpawner } from '../services/claude-spawner';
import { ConversationManager } from '../services/session-manager';
import { getProject, getAgent } from '../config/projects';

export interface WSMessage {
  type: 'chat' | 'stop';
  projectId: string;
  agentId: string;
  message?: string;
}

export class WebSocketHandler {
  private wss: WebSocketServer;
  private spawner: ClaudeSpawner;
  private conversationManager: ConversationManager;

  constructor(server: Server, conversationManager: ConversationManager) {
    this.wss = new WebSocketServer({ server, path: '/ws' });
    this.spawner = new ClaudeSpawner();
    this.conversationManager = conversationManager;

    this.wss.on('connection', this.handleConnection.bind(this));
    console.log('[WebSocket] Server initialized');
  }

  private handleConnection(ws: WebSocket) {
    console.log('[WebSocket] Client connected');

    ws.on('message', (data) => {
      try {
        const msg: WSMessage = JSON.parse(data.toString());
        this.handleMessage(ws, msg);
      } catch (error) {
        console.error('[WebSocket] Invalid message format:', error);
        ws.send(JSON.stringify({ type: 'error', error: 'Invalid message format' }));
      }
    });

    ws.on('close', () => {
      console.log('[WebSocket] Client disconnected');
    });

    ws.on('error', (error) => {
      console.error('[WebSocket] Client error:', error);
    });
  }

  private handleMessage(ws: WebSocket, msg: WSMessage) {
    console.log('[WebSocket] Received message:', msg.type);

    if (msg.type === 'chat') {
      this.handleChat(ws, msg).catch(err => {
        console.error('[WebSocket] Error handling chat:', err);
        ws.send(JSON.stringify({ type: 'error', error: err.message }));
      });
    } else if (msg.type === 'stop') {
      // Stop current process if needed
      console.log('[WebSocket] Stop request received');
    }
  }

  private async handleChat(ws: WebSocket, msg: WSMessage) {
    const { projectId, agentId, message } = msg;

    if (!message) {
      ws.send(JSON.stringify({ type: 'error', error: 'Message required' }));
      return;
    }

    // Find project and agent
    const project = getProject(projectId);
    if (!project) {
      ws.send(JSON.stringify({ type: 'error', error: 'Project not found' }));
      return;
    }

    const agent = getAgent(projectId, agentId);
    if (!agent) {
      ws.send(JSON.stringify({ type: 'error', error: 'Agent not found' }));
      return;
    }

    // Get or create conversation (always same ID for this agent)
    const conversation = await this.conversationManager.getOrCreateConversation(projectId, agentId);

    // Add user message
    await this.conversationManager.addMessage(conversation.id, {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date()
    });

    // Send user message back to confirm
    ws.send(JSON.stringify({
      type: 'user_message',
      conversationId: conversation.id,
      message: {
        role: 'user',
        content: message,
        timestamp: new Date()
      }
    }));

    // Spawn Claude process
    let assistantMessage = '';

    this.spawner.spawn({
      agent,
      message,
      conversationId: conversation.id,  // Use consistent conversation ID
      onData: (data) => {
        console.log('[WebSocket] Received data from Claude:', data.substring(0, 200));

        // Accumulate for saving
        assistantMessage += data;

        // Stream to client immediately
        ws.send(JSON.stringify({
          type: 'stream',
          conversationId: conversation.id,
          content: data
        }));
      },
      onError: (error) => {
        console.error('[WebSocket] Claude error:', error);
        ws.send(JSON.stringify({
          type: 'error',
          conversationId: conversation.id,
          error
        }));
      },
      onClose: async (code) => {
        console.log('[WebSocket] Claude process completed, code:', code);
        console.log('[WebSocket] Full response length:', assistantMessage.length);

        // Save complete message to database
        if (assistantMessage.trim()) {
          await this.conversationManager.addMessage(conversation.id, {
            id: `msg-${Date.now()}`,
            role: 'assistant',
            content: assistantMessage,
            timestamp: new Date()
          });
        }

        // Send completion signal
        ws.send(JSON.stringify({
          type: 'complete',
          conversationId: conversation.id
        }));
      }
    });
  }

  getConversationManager(): ConversationManager {
    return this.conversationManager;
  }
}
