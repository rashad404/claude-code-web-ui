import { Router } from 'express';
import { projects } from '../config/projects';

const router = Router();

// Get all projects
router.get('/', (req, res) => {
  res.json({
    projects: projects.map(p => ({
      id: p.id,
      name: p.name,
      icon: p.icon,
      description: p.description,
      agentCount: p.agents.length
    }))
  });
});

// Get agents for a project
router.get('/:projectId/agents', (req, res) => {
  const project = projects.find(p => p.id === req.params.projectId);

  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }

  res.json({
    agents: project.agents.map(a => ({
      id: a.id,
      name: a.name,
      icon: a.icon,
      description: a.description
    }))
  });
});

export default router;
