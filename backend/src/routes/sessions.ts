import { Router } from 'express';
import { SessionManager } from '../services/session-manager';

export function createSessionRouter(sessionManager: SessionManager) {
  const router = Router();

  // Get all sessions
  router.get('/', async (req, res) => {
    try {
      const sessions = await sessionManager.getAllSessions();
      res.json({ sessions });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get specific session
  router.get('/:sessionId', async (req, res) => {
    try {
      const session = await sessionManager.getSession(req.params.sessionId);

      if (!session) {
        return res.status(404).json({ error: 'Session not found' });
      }

      res.json({ session });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get sessions by project
  router.get('/project/:projectId', async (req, res) => {
    try {
      const sessions = await sessionManager.getSessionsByProject(req.params.projectId);
      res.json({ sessions });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}

export default createSessionRouter;
