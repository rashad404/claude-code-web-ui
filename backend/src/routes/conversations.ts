import { Router } from 'express';
import { ConversationManager } from '../services/session-manager';

export function createConversationRouter(conversationManager: ConversationManager) {
  const router = Router();

  // Get or create conversation for a specific agent
  router.get('/:projectId/:agentId', async (req, res) => {
    try {
      const { projectId, agentId } = req.params;
      const conversation = await conversationManager.getOrCreateConversation(projectId, agentId);
      res.json({ conversation });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get all conversations (for admin/debugging)
  router.get('/', async (req, res) => {
    try {
      const conversations = await conversationManager.getAllConversations();
      res.json({ conversations });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get conversations by project
  router.get('/project/:projectId', async (req, res) => {
    try {
      const conversations = await conversationManager.getConversationsByProject(req.params.projectId);
      res.json({ conversations });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Delete conversation
  router.delete('/:conversationId', async (req, res) => {
    try {
      const deleted = await conversationManager.deleteConversation(req.params.conversationId);
      if (!deleted) {
        return res.status(404).json({ error: 'Conversation not found' });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}

export default createConversationRouter;
