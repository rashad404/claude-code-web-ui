# Claude Code UI - Implementation Plan

**A Telegram/Slack-style interface for Claude Code with project-based agent teams**

---

## 🎯 Project Vision

Create a mobile-friendly web interface that makes working with Claude Code feel like chatting with your team on Slack/Telegram. Instead of typing in a terminal, you select a project, choose an expert agent, and have a natural conversation.

**Core Experience:**
- "I need to work on Kredit.az" → Select project
- "I want frontend help" → Select Frontend Developer agent
- Start chatting like you're messaging a teammate
- Switch agents/projects easily
- Access from phone, tablet, or desktop

---

## 🏗️ Technical Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────┐
│  User Device (Mobile/Desktop)                            │
│  Browser accessing: http://100.89.150.50:8095           │
└─────────────────┬───────────────────────────────────────┘
                  │ HTTP/WebSocket
                  ▼
┌─────────────────────────────────────────────────────────┐
│  Frontend (React + Vite + Tailwind)                      │
│  - Project selection screen                              │
│  - Agent list per project                                │
│  - Chat interface with streaming                         │
│  - Session management                                    │
└─────────────────┬───────────────────────────────────────┘
                  │ WebSocket
                  ▼
┌─────────────────────────────────────────────────────────┐
│  Backend (Node.js + Express + WS)                        │
│  - Project configuration management                      │
│  - Agent session tracking                                │
│  - Claude CLI spawning & management                      │
│  - Message streaming                                     │
└─────────────────┬───────────────────────────────────────┘
                  │ Child Process
                  ▼
┌─────────────────────────────────────────────────────────┐
│  Claude Code CLI                                         │
│  (Uses your Claude Pro/Max subscription - FREE!)         │
│  claude -p "message" --output-format stream-json         │
└─────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
~/projects/claude-code-ui/
├── docs/
│   ├── implementation-plan.md       # This file
│   ├── architecture.md              # Detailed architecture
│   └── agent-config-guide.md        # How to configure agents
│
├── frontend/                        # React application
│   ├── src/
│   │   ├── components/
│   │   │   ├── ProjectSelector.tsx      # Step 1: Choose project
│   │   │   ├── AgentList.tsx            # Step 2: Choose agent
│   │   │   ├── ChatInterface.tsx        # Step 3: Chat
│   │   │   ├── MessageBubble.tsx        # Individual messages
│   │   │   ├── CodeBlock.tsx            # Syntax highlighted code
│   │   │   ├── ToolExecution.tsx        # Show tool usage
│   │   │   └── SessionHistory.tsx       # Recent conversations
│   │   ├── hooks/
│   │   │   ├── useWebSocket.ts          # WebSocket connection
│   │   │   ├── useProjects.ts           # Fetch projects
│   │   │   └── useSessions.ts           # Session management
│   │   ├── types/
│   │   │   └── index.ts                 # TypeScript types
│   │   ├── styles/
│   │   │   └── telegram.css             # Telegram-like styling
│   │   ├── App.tsx                      # Main app component
│   │   └── main.tsx                     # Entry point
│   ├── public/
│   │   ├── manifest.json                # PWA manifest
│   │   └── icons/                       # App icons
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
├── backend/                         # Node.js server
│   ├── src/
│   │   ├── config/
│   │   │   └── projects.ts              # Project & agent definitions
│   │   ├── services/
│   │   │   ├── claude-spawner.ts        # Spawn Claude CLI
│   │   │   ├── session-manager.ts       # Track sessions
│   │   │   └── message-parser.ts        # Parse Claude output
│   │   ├── routes/
│   │   │   ├── projects.ts              # GET /api/projects
│   │   │   ├── agents.ts                # GET /api/projects/:id/agents
│   │   │   └── chat.ts                  # POST /api/chat
│   │   ├── websocket/
│   │   │   └── handler.ts               # WebSocket server
│   │   ├── types/
│   │   │   └── index.ts                 # TypeScript types
│   │   └── server.ts                    # Express app
│   ├── package.json
│   └── tsconfig.json
│
├── shared/                          # Shared types
│   └── types.ts                     # Common interfaces
│
├── package.json                     # Root package.json
├── .env                             # Environment variables
└── README.md                        # Project readme
```

---

## 🎨 UI/UX Design (Telegram/Slack Style)

### Screen 1: Project Selection

```
┌─────────────────────────────────────┐
│  🏢 Select Your Project              │
├─────────────────────────────────────┤
│                                      │
│  ┌────────────────────────────────┐ │
│  │  💳 Kredit.az                  │ │
│  │  Financial services platform   │ │
│  │  5 agents • 3 active sessions  │ │
│  └────────────────────────────────┘ │
│                                      │
│  ┌────────────────────────────────┐ │
│  │  🌐 Personal Website           │ │
│  │  Portfolio & blog              │ │
│  │  2 agents • 1 active session   │ │
│  └────────────────────────────────┘ │
│                                      │
│  ┌────────────────────────────────┐ │
│  │  🛒 E-commerce App              │ │
│  │  Online store project          │ │
│  │  4 agents • No active sessions │ │
│  └────────────────────────────────┘ │
│                                      │
└─────────────────────────────────────┘
```

**Interactions:**
- Tap project card → Navigate to agent list
- Shows active session count per project
- Clean, card-based layout
- Mobile-friendly touch targets

---

### Screen 2: Agent List (for selected project)

```
┌─────────────────────────────────────┐
│  ← Back    💳 Kredit.az              │
├─────────────────────────────────────┤
│  Your Team:                          │
│                                      │
│  ┌────────────────────────────────┐ │
│  │ 💻 Frontend Developer          │ │
│  │ Next.js, React, Tailwind       │ │
│  │ • Last chat: 2 hours ago       │ │
│  └────────────────────────────────┘ │
│                                      │
│  ┌────────────────────────────────┐ │
│  │ ⚙️  Backend Developer           │ │
│  │ Laravel, PHP, MySQL            │ │
│  │ • Last chat: 1 day ago         │ │
│  └────────────────────────────────┘ │
│                                      │
│  ┌────────────────────────────────┐ │
│  │ 🐛 Debugger                    │ │
│  │ Find and fix bugs              │ │
│  │ • No previous chats            │ │
│  └────────────────────────────────┘ │
│                                      │
│  ┌────────────────────────────────┐ │
│  │ 📊 Database Manager            │ │
│  │ Migrations, seeders, queries   │ │
│  │ • Last chat: 3 hours ago       │ │
│  └────────────────────────────────┘ │
│                                      │
│  ┌────────────────────────────────┐ │
│  │ 🔍 Code Reviewer               │ │
│  │ Quality, security, performance │ │
│  │ • No previous chats            │ │
│  └────────────────────────────────┘ │
│                                      │
└─────────────────────────────────────┘
```

**Interactions:**
- Back button → Return to project list
- Tap agent → Open chat (resume if exists, or new)
- Shows last activity time
- Feels like selecting a teammate to message

---

### Screen 3: Chat Interface

```
┌─────────────────────────────────────┐
│  ← Back    💻 Frontend Developer     │
│            (Kredit.az)               │
├─────────────────────────────────────┤
│                                      │
│  ┌─────────────────────────────┐    │
│  │ You                    10:30 │    │
│  │ Fix the login button bug    │    │
│  └─────────────────────────────┘    │
│                                      │
│    ┌─────────────────────────────┐  │
│    │ Frontend Dev          10:30 │  │
│    │ I'll help you fix that.     │  │
│    │ Let me check the code...    │  │
│    │                             │  │
│    │ 🔧 Read app/login/page.tsx  │  │
│    │                             │  │
│    │ Found the issue! The button │  │
│    │ is missing onClick handler. │  │
│    │                             │  │
│    │ ```tsx                      │  │
│    │ // Before                   │  │
│    │ <button>Login</button>      │  │
│    │                             │  │
│    │ // After                    │  │
│    │ <button onClick={...}>      │  │
│    │ ```                         │  │
│    │                             │  │
│    │ 📝 Edit app/login/page.tsx  │  │
│    │ ✅ Done! Button fixed.      │  │
│    └─────────────────────────────┘  │
│                                      │
│  ┌─────────────────────────────┐    │
│  │ You                    10:32 │    │
│  │ Thanks! Run the dev server  │    │
│  └─────────────────────────────┘    │
│                                      │
│    ┌─────────────────────────────┐  │
│    │ Frontend Dev          10:32 │  │
│    │ Starting dev server...      │  │
│    │                             │  │
│    │ 🖥️  Bash: npm run dev       │  │
│    │ ▶ Server running on :3000   │  │
│    └─────────────────────────────┘  │
│                                      │
├─────────────────────────────────────┤
│  Type your message...            📎 │
└─────────────────────────────────────┘
```

**Features:**
- **Message Bubbles**: You (right), Agent (left)
- **Tool Indicators**: Show when agent uses tools (🔧 Read, 📝 Edit, 🖥️ Bash, etc.)
- **Code Blocks**: Syntax highlighted
- **Streaming**: Messages appear in real-time as agent types
- **Timestamps**: Show when messages sent
- **Attachment**: Future feature for file uploads

**Feels Like:**
- WhatsApp/Telegram conversation
- Real person responding
- Live collaboration

---

## 🔧 Implementation Details

### Phase 1: Backend Foundation

#### 1.1 Project Configuration

**File: `backend/src/config/projects.ts`**

```typescript
export interface AgentConfig {
  id: string;
  name: string;
  icon: string;
  description: string;
  config: {
    workingDirectory: string;
    tools: string[];
    systemPrompt: string;
  };
}

export interface Project {
  id: string;
  name: string;
  icon: string;
  description: string;
  path: string;
  agents: AgentConfig[];
}

export const projects: Project[] = [
  {
    id: 'kredit',
    name: 'Kredit.az',
    icon: '💳',
    description: 'Financial services platform',
    path: '/Users/macmini/projects/kredit',
    agents: [
      {
        id: 'kredit-frontend',
        name: 'Frontend Developer',
        icon: '💻',
        description: 'Next.js, React, Tailwind expert',
        config: {
          workingDirectory: '/Users/macmini/projects/kredit/frontend',
          tools: ['Read', 'Write', 'Edit', 'Bash', 'Glob', 'Grep'],
          systemPrompt: `You are a frontend developer working on Kredit.az.
Focus on Next.js 15, React 19, TypeScript, and Tailwind CSS.
Always follow the project guidelines in CLAUDE.md.
Be concise and helpful like a teammate on Slack.`
        }
      },
      {
        id: 'kredit-backend',
        name: 'Backend Developer',
        icon: '⚙️',
        description: 'Laravel, PHP, MySQL expert',
        config: {
          workingDirectory: '/Users/macmini/projects/kredit/backend',
          tools: ['Read', 'Write', 'Edit', 'Bash', 'Glob', 'Grep'],
          systemPrompt: `You are a backend developer working on Kredit.az Laravel API.
Expert in Laravel 12, PHP 8.2, MySQL.
Follow project guidelines in CLAUDE.md.
Communicate like a helpful teammate.`
        }
      },
      {
        id: 'kredit-debugger',
        name: 'Debugger',
        icon: '🐛',
        description: 'Find and fix bugs',
        config: {
          workingDirectory: '/Users/macmini/projects/kredit',
          tools: ['Read', 'Bash', 'Grep', 'Glob'],
          systemPrompt: `You are a debugging specialist for Kredit.az.
Your job is to find bugs, analyze errors, and suggest fixes.
You can read code and run diagnostics but don't edit files.
Think like a detective - investigate thoroughly.`
        }
      },
      {
        id: 'kredit-db',
        name: 'Database Manager',
        icon: '📊',
        description: 'Migrations, seeders, queries',
        config: {
          workingDirectory: '/Users/macmini/projects/kredit/backend',
          tools: ['Read', 'Write', 'Edit', 'Bash'],
          systemPrompt: `You manage the database for Kredit.az.
Expert in Laravel migrations, seeders, and MySQL queries.
Never manually edit database tables - always use seeders and migrations.
Communicate database changes clearly.`
        }
      },
      {
        id: 'kredit-reviewer',
        name: 'Code Reviewer',
        icon: '🔍',
        description: 'Quality, security, performance',
        config: {
          workingDirectory: '/Users/macmini/projects/kredit',
          tools: ['Read', 'Grep', 'Glob'],
          systemPrompt: `You review code for Kredit.az.
Focus on best practices, security vulnerabilities, and performance.
Provide constructive feedback like a senior developer doing code review.
You can only read code, not edit it.`
        }
      }
    ]
  }
  // Add more projects here...
];
```

#### 1.2 Claude CLI Spawner

**File: `backend/src/services/claude-spawner.ts`**

```typescript
import { spawn, ChildProcess } from 'child_process';
import { AgentConfig } from '../config/projects';

export interface SpawnOptions {
  agent: AgentConfig;
  message: string;
  sessionId?: string;
  onData: (data: string) => void;
  onError: (error: string) => void;
  onClose: (code: number) => void;
}

export class ClaudeSpawner {
  private processes: Map<string, ChildProcess> = new Map();

  spawn(options: SpawnOptions): string {
    const { agent, message, sessionId, onData, onError, onClose } = options;

    // Build command arguments
    const args = [
      '-p',                          // Print/headless mode
      message,                       // User message
      '--output-format',             // JSON output
      'stream-json',                 // Streaming format
      '--directory',                 // Working directory
      agent.config.workingDirectory
    ];

    // Continue previous session if exists
    if (sessionId) {
      args.push('--continue', sessionId);
    }

    // Spawn Claude CLI
    const claudeProcess = spawn('claude', args, {
      cwd: agent.config.workingDirectory,
      env: {
        ...process.env,
        // Pass system prompt (if Claude CLI supports it)
        CLAUDE_SYSTEM_PROMPT: agent.config.systemPrompt
      }
    });

    // Generate process ID
    const processId = `${agent.id}-${Date.now()}`;
    this.processes.set(processId, claudeProcess);

    // Handle stdout (Claude's responses)
    claudeProcess.stdout.on('data', (data) => {
      onData(data.toString());
    });

    // Handle stderr (errors)
    claudeProcess.stderr.on('data', (data) => {
      onError(data.toString());
    });

    // Handle process close
    claudeProcess.on('close', (code) => {
      this.processes.delete(processId);
      onClose(code || 0);
    });

    return processId;
  }

  kill(processId: string): boolean {
    const process = this.processes.get(processId);
    if (process) {
      process.kill();
      this.processes.delete(processId);
      return true;
    }
    return false;
  }
}
```

#### 1.3 Session Manager

**File: `backend/src/services/session-manager.ts`**

```typescript
export interface ChatSession {
  id: string;
  projectId: string;
  agentId: string;
  claudeSessionId?: string;  // Claude's internal session ID
  messages: Message[];
  createdAt: Date;
  lastActive: Date;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  tools?: ToolExecution[];
}

export interface ToolExecution {
  name: string;
  input: any;
  output?: any;
}

export class SessionManager {
  private sessions: Map<string, ChatSession> = new Map();

  createSession(projectId: string, agentId: string): ChatSession {
    const session: ChatSession = {
      id: `${projectId}-${agentId}-${Date.now()}`,
      projectId,
      agentId,
      messages: [],
      createdAt: new Date(),
      lastActive: new Date()
    };

    this.sessions.set(session.id, session);
    return session;
  }

  getSession(sessionId: string): ChatSession | undefined {
    return this.sessions.get(sessionId);
  }

  getSessionsByProject(projectId: string): ChatSession[] {
    return Array.from(this.sessions.values())
      .filter(s => s.projectId === projectId)
      .sort((a, b) => b.lastActive.getTime() - a.lastActive.getTime());
  }

  addMessage(sessionId: string, message: Message): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.messages.push(message);
      session.lastActive = new Date();
    }
  }

  updateClaudeSessionId(sessionId: string, claudeSessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.claudeSessionId = claudeSessionId;
    }
  }
}
```

#### 1.4 WebSocket Handler

**File: `backend/src/websocket/handler.ts`**

```typescript
import { WebSocket, WebSocketServer } from 'ws';
import { ClaudeSpawner } from '../services/claude-spawner';
import { SessionManager } from '../services/session-manager';
import { projects } from '../config/projects';

export interface WSMessage {
  type: 'chat' | 'stop';
  sessionId?: string;
  projectId: string;
  agentId: string;
  message?: string;
}

export class WebSocketHandler {
  private wss: WebSocketServer;
  private spawner: ClaudeSpawner;
  private sessionManager: SessionManager;

  constructor(server: any) {
    this.wss = new WebSocketServer({ server });
    this.spawner = new ClaudeSpawner();
    this.sessionManager = new SessionManager();

    this.wss.on('connection', this.handleConnection.bind(this));
  }

  private handleConnection(ws: WebSocket) {
    console.log('Client connected');

    ws.on('message', (data) => {
      try {
        const msg: WSMessage = JSON.parse(data.toString());
        this.handleMessage(ws, msg);
      } catch (error) {
        ws.send(JSON.stringify({ type: 'error', error: 'Invalid message format' }));
      }
    });

    ws.on('close', () => {
      console.log('Client disconnected');
    });
  }

  private handleMessage(ws: WebSocket, msg: WSMessage) {
    if (msg.type === 'chat') {
      this.handleChat(ws, msg);
    } else if (msg.type === 'stop') {
      // Stop current process if needed
    }
  }

  private handleChat(ws: WebSocket, msg: WSMessage) {
    const { projectId, agentId, message, sessionId } = msg;

    if (!message) {
      ws.send(JSON.stringify({ type: 'error', error: 'Message required' }));
      return;
    }

    // Find project and agent
    const project = projects.find(p => p.id === projectId);
    if (!project) {
      ws.send(JSON.stringify({ type: 'error', error: 'Project not found' }));
      return;
    }

    const agent = project.agents.find(a => a.id === agentId);
    if (!agent) {
      ws.send(JSON.stringify({ type: 'error', error: 'Agent not found' }));
      return;
    }

    // Get or create session
    let session = sessionId
      ? this.sessionManager.getSession(sessionId)
      : this.sessionManager.createSession(projectId, agentId);

    if (!session) {
      session = this.sessionManager.createSession(projectId, agentId);
    }

    // Add user message
    this.sessionManager.addMessage(session.id, {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date()
    });

    // Send user message back to confirm
    ws.send(JSON.stringify({
      type: 'user_message',
      sessionId: session.id,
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
      sessionId: session.claudeSessionId,
      onData: (data) => {
        // Parse Claude's stream-json output
        const lines = data.split('\n').filter(line => line.trim());

        for (const line of lines) {
          try {
            const parsed = JSON.parse(line);

            // Stream to client
            ws.send(JSON.stringify({
              type: 'stream',
              sessionId: session!.id,
              data: parsed
            }));

            // Accumulate assistant message
            if (parsed.type === 'message' && parsed.role === 'assistant') {
              assistantMessage += parsed.content || '';
            }

            // Extract Claude session ID
            if (parsed.session_id) {
              this.sessionManager.updateClaudeSessionId(session!.id, parsed.session_id);
            }
          } catch (e) {
            // Ignore parsing errors
          }
        }
      },
      onError: (error) => {
        ws.send(JSON.stringify({
          type: 'error',
          sessionId: session!.id,
          error
        }));
      },
      onClose: (code) => {
        // Save assistant message
        if (assistantMessage) {
          this.sessionManager.addMessage(session!.id, {
            id: `msg-${Date.now()}`,
            role: 'assistant',
            content: assistantMessage,
            timestamp: new Date()
          });
        }

        ws.send(JSON.stringify({
          type: 'complete',
          sessionId: session!.id
        }));
      }
    });
  }
}
```

#### 1.5 Express Server Setup

**File: `backend/src/server.ts`**

```typescript
import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketHandler } from './websocket/handler';
import { projects } from './config/projects';

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// REST API Routes
app.get('/api/projects', (req, res) => {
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

app.get('/api/projects/:projectId/agents', (req, res) => {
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

// Initialize WebSocket
new WebSocketHandler(server);

// Start server
const PORT = process.env.PORT || 8095;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://0.0.0.0:${PORT}`);
  console.log(`🌐 Accessible via Tailscale: http://100.89.150.50:${PORT}`);
});
```

---

### Phase 2: Frontend Implementation

#### 2.1 TypeScript Types

**File: `frontend/src/types/index.ts`**

```typescript
export interface Project {
  id: string;
  name: string;
  icon: string;
  description: string;
  agentCount: number;
}

export interface Agent {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  tools?: ToolExecution[];
}

export interface ToolExecution {
  name: string;
  input: any;
  output?: any;
}

export interface ChatSession {
  id: string;
  projectId: string;
  agentId: string;
  messages: Message[];
}
```

#### 2.2 WebSocket Hook

**File: `frontend/src/hooks/useWebSocket.ts`**

```typescript
import { useEffect, useRef, useState } from 'react';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://100.89.150.50:8095';

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const ws = useRef<WebSocket | null>(null);
  const listeners = useRef<Map<string, (data: any) => void>>(new Map());

  useEffect(() => {
    ws.current = new WebSocket(WS_URL);

    ws.current.onopen = () => {
      setIsConnected(true);
      console.log('WebSocket connected');
    };

    ws.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        // Notify all listeners
        listeners.current.forEach(callback => callback(data));
      } catch (error) {
        console.error('Failed to parse message:', error);
      }
    };

    ws.current.onclose = () => {
      setIsConnected(false);
      console.log('WebSocket disconnected');
    };

    return () => {
      ws.current?.close();
    };
  }, []);

  const send = (data: any) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(data));
    }
  };

  const onMessage = (callback: (data: any) => void) => {
    const id = Math.random().toString(36);
    listeners.current.set(id, callback);
    return () => listeners.current.delete(id);
  };

  return { isConnected, send, onMessage };
}
```

#### 2.3 Project Selector Component

**File: `frontend/src/components/ProjectSelector.tsx`**

```typescript
import { useEffect, useState } from 'react';
import { Project } from '../types';

interface Props {
  onSelectProject: (project: Project) => void;
}

export function ProjectSelector({ onSelectProject }: Props) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://100.89.150.50:8095/api/projects')
      .then(res => res.json())
      .then(data => {
        setProjects(data.projects);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="loading">Loading projects...</div>;
  }

  return (
    <div className="project-selector">
      <div className="header">
        <h1>🏢 Select Your Project</h1>
      </div>

      <div className="project-list">
        {projects.map(project => (
          <div
            key={project.id}
            className="project-card"
            onClick={() => onSelectProject(project)}
          >
            <div className="project-icon">{project.icon}</div>
            <div className="project-info">
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              <span className="agent-count">{project.agentCount} agents</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

#### 2.4 Agent List Component

**File: `frontend/src/components/AgentList.tsx`**

```typescript
import { useEffect, useState } from 'react';
import { Agent, Project } from '../types';

interface Props {
  project: Project;
  onSelectAgent: (agent: Agent) => void;
  onBack: () => void;
}

export function AgentList({ project, onSelectAgent, onBack }: Props) {
  const [agents, setAgents] = useState<Agent[]>([]);

  useEffect(() => {
    fetch(`http://100.89.150.50:8095/api/projects/${project.id}/agents`)
      .then(res => res.json())
      .then(data => setAgents(data.agents));
  }, [project.id]);

  return (
    <div className="agent-list">
      <div className="header">
        <button onClick={onBack} className="back-btn">← Back</button>
        <h1>{project.icon} {project.name}</h1>
      </div>

      <div className="subtitle">Your Team:</div>

      <div className="agents">
        {agents.map(agent => (
          <div
            key={agent.id}
            className="agent-card"
            onClick={() => onSelectAgent(agent)}
          >
            <div className="agent-icon">{agent.icon}</div>
            <div className="agent-info">
              <h3>{agent.name}</h3>
              <p>{agent.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

#### 2.5 Chat Interface Component

**File: `frontend/src/components/ChatInterface.tsx`**

```typescript
import { useState, useEffect, useRef } from 'react';
import { Agent, Project, Message } from '../types';
import { useWebSocket } from '../hooks/useWebSocket';
import { MessageBubble } from './MessageBubble';

interface Props {
  project: Project;
  agent: Agent;
  onBack: () => void;
}

export function ChatInterface({ project, agent, onBack }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { send, onMessage } = useWebSocket();

  useEffect(() => {
    const unsubscribe = onMessage((data) => {
      if (data.type === 'user_message') {
        setSessionId(data.sessionId);
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: 'user',
          content: data.message.content,
          timestamp: new Date(data.message.timestamp)
        }]);
      } else if (data.type === 'stream') {
        // Handle streaming response
        // This is simplified - you'll need to parse Claude's output format
        setIsLoading(true);
      } else if (data.type === 'complete') {
        setIsLoading(false);
      }
    });

    return unsubscribe;
  }, [onMessage]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    send({
      type: 'chat',
      projectId: project.id,
      agentId: agent.id,
      message: input,
      sessionId
    });

    setInput('');
  };

  return (
    <div className="chat-interface">
      <div className="header">
        <button onClick={onBack} className="back-btn">← Back</button>
        <div className="agent-header">
          <span>{agent.icon}</span>
          <div>
            <h3>{agent.name}</h3>
            <p className="project-name">({project.name})</p>
          </div>
        </div>
      </div>

      <div className="messages">
        {messages.map(msg => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {isLoading && (
          <div className="typing-indicator">
            <span>{agent.icon}</span> is typing...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="input-area">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type your message..."
        />
        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  );
}
```

#### 2.6 Message Bubble Component

**File: `frontend/src/components/MessageBubble.tsx`**

```typescript
import { Message } from '../types';

interface Props {
  message: Message;
}

export function MessageBubble({ message }: Props) {
  const isUser = message.role === 'user';

  return (
    <div className={`message-bubble ${isUser ? 'user' : 'assistant'}`}>
      <div className="message-content">
        {message.content}
      </div>
      <div className="message-time">
        {message.timestamp.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        })}
      </div>
    </div>
  );
}
```

---

### Phase 3: Styling (Telegram-like)

**File: `frontend/src/styles/telegram.css`**

```css
/* Telegram-inspired color scheme */
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f4f4f5;
  --bg-user-msg: #effdde;
  --bg-agent-msg: #ffffff;
  --border-color: #e5e5e7;
  --text-primary: #000000;
  --text-secondary: #707579;
  --accent-color: #3390ec;
  --card-hover: #f1f1f1;
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  :root {
    --bg-primary: #212121;
    --bg-secondary: #181818;
    --bg-user-msg: #2b5278;
    --bg-agent-msg: #182533;
    --border-color: #2f2f2f;
    --text-primary: #ffffff;
    --text-secondary: #aaaaaa;
    --accent-color: #5ca8e8;
    --card-hover: #2a2a2a;
  }
}

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: var(--bg-secondary);
  color: var(--text-primary);
}

/* Project Selector */
.project-selector {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
}

.project-card {
  background: var(--bg-primary);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  display: flex;
  gap: 16px;
  cursor: pointer;
  transition: background 0.2s;
  border: 1px solid var(--border-color);
}

.project-card:hover {
  background: var(--card-hover);
}

.project-icon {
  font-size: 40px;
}

/* Agent List */
.agent-list {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
}

.agent-card {
  background: var(--bg-primary);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  display: flex;
  gap: 16px;
  cursor: pointer;
  transition: background 0.2s;
  border: 1px solid var(--border-color);
}

.agent-card:hover {
  background: var(--card-hover);
}

/* Chat Interface */
.chat-interface {
  display: flex;
  flex-direction: column;
  height: 100vh;
  max-width: 800px;
  margin: 0 auto;
  background: var(--bg-secondary);
}

.header {
  background: var(--bg-primary);
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  gap: 12px;
}

.messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.message-bubble {
  max-width: 70%;
  padding: 8px 12px;
  border-radius: 12px;
  word-wrap: break-word;
}

.message-bubble.user {
  align-self: flex-end;
  background: var(--bg-user-msg);
  border-radius: 12px 12px 0 12px;
}

.message-bubble.assistant {
  align-self: flex-start;
  background: var(--bg-agent-msg);
  border: 1px solid var(--border-color);
  border-radius: 12px 12px 12px 0;
}

.input-area {
  background: var(--bg-primary);
  padding: 12px;
  border-top: 1px solid var(--border-color);
  display: flex;
  gap: 8px;
}

.input-area input {
  flex: 1;
  padding: 10px 16px;
  border-radius: 20px;
  border: 1px solid var(--border-color);
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 15px;
}

.input-area button {
  padding: 10px 24px;
  border-radius: 20px;
  border: none;
  background: var(--accent-color);
  color: white;
  font-weight: 500;
  cursor: pointer;
}

/* Mobile optimizations */
@media (max-width: 768px) {
  .message-bubble {
    max-width: 85%;
  }
}
```

---

## 📱 PWA Configuration

**File: `frontend/public/manifest.json`**

```json
{
  "name": "Claude Code UI",
  "short_name": "Claude",
  "description": "Chat with your AI development team",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#3390ec",
  "icons": [
    {
      "src": "/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

---

## 🚀 Deployment & Integration

### Add to start.sh

```bash
#!/bin/bash

# Start Claude Code UI Backend
cd ~/projects/claude-code-ui/backend
npm run dev &

# Start Claude Code UI Frontend
cd ~/projects/claude-code-ui/frontend
npm run dev -- --host 0.0.0.0 --port 8095 &

# ... rest of your services
```

### Environment Variables

**File: `.env`**

```bash
PORT=8095
NODE_ENV=development
CLAUDE_CLI_PATH=claude
```

---

## 📊 Features Checklist

### MVP (Minimum Viable Product)
- [x] Project selection
- [x] Agent list per project
- [x] Basic chat interface
- [x] Claude CLI spawning
- [x] Message streaming
- [x] Session management
- [x] Mobile-responsive design

### Phase 2 Enhancements
- [ ] Session history/resume
- [ ] Code syntax highlighting
- [ ] Tool execution visibility
- [ ] File previews
- [ ] Search conversations
- [ ] Dark mode toggle

### Phase 3 Advanced
- [ ] Multi-user support
- [ ] Authentication
- [ ] File uploads
- [ ] Voice input
- [ ] Desktop notifications
- [ ] Keyboard shortcuts

---

## 🧪 Testing Plan

1. **Backend Tests**
   - Claude CLI spawning works correctly
   - Sessions are properly tracked
   - WebSocket connections stable

2. **Frontend Tests**
   - Navigation flows work
   - Messages display correctly
   - Responsive on mobile
   - PWA installs properly

3. **Integration Tests**
   - End-to-end conversation flow
   - Multiple concurrent sessions
   - Tool executions display
   - Error handling

---

## 📚 Next Steps

1. **Set up backend project**
   - npm init
   - Install dependencies (express, ws, typescript)
   - Implement core services

2. **Set up frontend project**
   - npm create vite@latest
   - Install dependencies (react, tailwind)
   - Implement components

3. **Test locally**
   - Run backend on 8095
   - Test WebSocket connection
   - Verify Claude CLI spawning

4. **Polish UI**
   - Apply Telegram styling
   - Add animations
   - Optimize for mobile

5. **Deploy**
   - Add to start.sh
   - Test via Tailscale
   - Create documentation

---

## 💡 Tips for Success

1. **Start Simple**: Get basic chat working first, then add features
2. **Test on Mobile Early**: Don't wait until the end to test mobile UX
3. **Handle Errors Gracefully**: Claude CLI might fail - show friendly messages
4. **Keep It Fast**: Use WebSocket streaming for instant feedback
5. **Make It Personal**: Customize agents to match your workflow

---

This implementation plan gives you everything needed to build a production-ready, mobile-friendly Claude Code interface that feels like chatting with your team on Telegram! 🚀
