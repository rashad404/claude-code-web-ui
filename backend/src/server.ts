import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketHandler } from './websocket/handler';
import projectsRouter from './routes/projects';
import { createConversationRouter } from './routes/conversations';
import { Database } from './services/database';
import { ConversationManager } from './services/session-manager';

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors({
  origin: '*', // Allow all origins for development
  credentials: true
}));
app.use(express.json());

// Initialize Database
const db = new Database();
const conversationManager = new ConversationManager(db);

// Initialize database tables
db.init().catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});

// Initialize WebSocket
const wsHandler = new WebSocketHandler(server, conversationManager);

// REST API Routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

app.use('/api/projects', projectsRouter);
app.use('/api/conversations', createConversationRouter(conversationManager));

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
const PORT = process.env.PORT || 3001;
const HOST = '0.0.0.0'; // Bind to all interfaces for Tailscale access

server.listen(PORT, HOST, () => {
  console.log('');
  console.log('🚀 Claude Code UI Backend');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`📡 Server running on http://${HOST}:${PORT}`);
  console.log(`🌐 Local access: http://localhost:${PORT}`);
  console.log(`🔌 WebSocket endpoint: ws://localhost:${PORT}/ws`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
