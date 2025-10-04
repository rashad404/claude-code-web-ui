# Claude Code UI - System Architecture

**Mobile-first, Telegram-style interface for Claude Code**

---

## 🎯 Architecture Goals

1. **Mobile-First**: Perfect experience on phone, tablet, desktop
2. **Real-Time**: Instant streaming responses via WebSocket
3. **Free**: Uses Claude Pro/Max subscription (no API costs)
4. **Scalable**: Support multiple projects and agents
5. **Simple**: Easy to understand and extend

---

## 🏗️ System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER DEVICES                              │
│                                                                   │
│  📱 Mobile          💻 Laptop          🖥️  Desktop              │
│  (iOS/Android)     (Mac/Windows)      (Any Browser)             │
│                                                                   │
│  Access: http://100.89.150.50:8095                              │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ HTTP + WebSocket
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                    TAILSCALE NETWORK                             │
│                    IP: 100.89.150.50                             │
│                    (Secure VPN Tunnel)                           │
└───────────────────────────┬─────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   Frontend   │    │   Backend    │    │  Other Apps  │
│   Port 8095  │    │   Port 8095  │    │  (Kredit.az) │
│              │    │   (same)     │    │              │
│  React+Vite  │◄───┤  Express+WS  │    │  Ports 3000  │
│  Tailwind    │    │  Node.js     │    │  8000, 5174  │
└──────────────┘    └──────┬───────┘    └──────────────┘
                           │
                           │ Child Process Spawn
                           │
                    ┌──────▼───────┐
                    │  Claude CLI  │
                    │              │
                    │  Uses your   │
                    │  Claude Max  │
                    │  subscription│
                    └──────────────┘
```

---

## 📊 Detailed Component Architecture

### 1. Frontend Layer (React + Vite)

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND APP                            │
│                                                               │
│  ┌────────────────────────────────────────────────────┐     │
│  │              App.tsx (Router)                       │     │
│  └────────┬──────────────┬──────────────┬─────────────┘     │
│           │              │              │                    │
│           ▼              ▼              ▼                    │
│  ┌──────────────┐ ┌─────────────┐ ┌──────────────┐         │
│  │  Project     │ │   Agent     │ │    Chat      │         │
│  │  Selector    │ │   List      │ │  Interface   │         │
│  └──────┬───────┘ └──────┬──────┘ └──────┬───────┘         │
│         │                │               │                  │
│         │ Uses Hooks     │               │                  │
│         ▼                ▼               ▼                  │
│  ┌────────────────────────────────────────────────┐        │
│  │              Custom Hooks                       │        │
│  │  - useWebSocket()   (WS connection)            │        │
│  │  - useProjects()    (Fetch projects)           │        │
│  │  - useSessions()    (Session management)       │        │
│  └────────────────────────────────────────────────┘        │
│                                                              │
│  ┌────────────────────────────────────────────────┐        │
│  │         Shared Components                       │        │
│  │  - MessageBubble    (Chat messages)            │        │
│  │  - CodeBlock        (Syntax highlighting)      │        │
│  │  - ToolIndicator    (Tool usage display)       │        │
│  │  - LoadingSpinner   (Loading states)           │        │
│  └────────────────────────────────────────────────┘        │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

**Key Features:**
- **Single Page App (SPA)**: Fast navigation, no page reloads
- **State Management**: React hooks + context
- **Real-Time Updates**: WebSocket streaming
- **Responsive Design**: Mobile-first Tailwind CSS
- **PWA Support**: Install on home screen

---

### 2. Backend Layer (Node.js + Express)

```
┌─────────────────────────────────────────────────────────────┐
│                      BACKEND SERVER                          │
│                                                               │
│  ┌────────────────────────────────────────────────────┐     │
│  │           Express HTTP Server                       │     │
│  │                                                      │     │
│  │  GET  /api/projects                                │     │
│  │  GET  /api/projects/:id/agents                     │     │
│  │  GET  /api/sessions                                │     │
│  └────────────────────────────────────────────────────┘     │
│                                                               │
│  ┌────────────────────────────────────────────────────┐     │
│  │         WebSocket Server (ws)                       │     │
│  │                                                      │     │
│  │  Handles:                                           │     │
│  │  - Client connections                               │     │
│  │  - Message routing                                  │     │
│  │  - Streaming responses                              │     │
│  └─────────┬────────────────────────────────────┘           │
│            │                                                  │
│            ▼                                                  │
│  ┌────────────────────────────────────────────────────┐     │
│  │              Core Services                          │     │
│  │                                                      │     │
│  │  ┌──────────────────────────────────────┐          │     │
│  │  │   ClaudeSpawner                       │          │     │
│  │  │   - Spawn CLI processes               │          │     │
│  │  │   - Manage process lifecycle          │          │     │
│  │  │   - Stream stdout/stderr              │          │     │
│  │  └──────────────────────────────────────┘          │     │
│  │                                                      │     │
│  │  ┌──────────────────────────────────────┐          │     │
│  │  │   SessionManager                      │          │     │
│  │  │   - Track active sessions             │          │     │
│  │  │   - Store message history             │          │     │
│  │  │   - Resume conversations              │          │     │
│  │  └──────────────────────────────────────┘          │     │
│  │                                                      │     │
│  │  ┌──────────────────────────────────────┐          │     │
│  │  │   MessageParser                       │          │     │
│  │  │   - Parse stream-json output          │          │     │
│  │  │   - Extract tool executions           │          │     │
│  │  │   - Format for frontend               │          │     │
│  │  └──────────────────────────────────────┘          │     │
│  └────────────────────────────────────────────────────┘     │
│                                                               │
│  ┌────────────────────────────────────────────────────┐     │
│  │            Configuration                            │     │
│  │                                                      │     │
│  │  projects.ts                                        │     │
│  │  - Project definitions                              │     │
│  │  - Agent configurations                             │     │
│  │  - Tool permissions                                 │     │
│  │  - System prompts                                   │     │
│  └────────────────────────────────────────────────────┘     │
│                                                               │
└──────────────────┬────────────────────────────────────────────┘
                   │
                   │ Child Process API (Node.js)
                   │
            ┌──────▼──────┐
            │ Claude CLI  │
            └─────────────┘
```

**Key Features:**
- **REST API**: For static data (projects, agents)
- **WebSocket**: For real-time chat streaming
- **Process Management**: Spawn and control Claude CLI
- **Session Persistence**: In-memory (can extend to DB)
- **Error Handling**: Graceful failures, user-friendly messages

---

## 🔄 Data Flow Diagrams

### Flow 1: User Sends Message

```
User Types Message in UI
        │
        ▼
Frontend validates input
        │
        ▼
Send via WebSocket:
{
  type: "chat",
  projectId: "kredit",
  agentId: "kredit-frontend",
  message: "Fix login bug",
  sessionId: "abc123"  // if continuing
}
        │
        ▼
Backend receives message
        │
        ▼
WebSocketHandler processes
        │
        ├─► Find project config
        ├─► Find agent config
        └─► Get/create session
        │
        ▼
ClaudeSpawner spawns process:
$ claude -p "Fix login bug" \
  --output-format stream-json \
  --directory /path/to/kredit/frontend \
  --continue abc123
        │
        ▼
Claude CLI starts processing
        │
        ▼
Claude streams output (stdout)
{type: "message", content: "I'll help..."}
{type: "tool_use", tool: "Read", file: "..."}
{type: "message", content: "Found issue..."}
        │
        ▼
Backend parses stream
        │
        ▼
Send each chunk to Frontend via WS:
{
  type: "stream",
  sessionId: "abc123",
  data: {...}
}
        │
        ▼
Frontend receives and displays
        │
        ├─► Add to message history
        ├─► Show in chat bubble
        └─► Update UI (typing indicator, etc.)
        │
        ▼
Claude process completes
        │
        ▼
Backend sends completion:
{
  type: "complete",
  sessionId: "abc123"
}
        │
        ▼
Frontend shows message as complete
```

---

### Flow 2: Project Selection to Chat

```
User Opens App
        │
        ▼
Frontend loads
        │
        ▼
Fetch projects:
GET /api/projects
        │
        ▼
Backend returns:
{
  projects: [
    {id: "kredit", name: "Kredit.az", ...},
    ...
  ]
}
        │
        ▼
Display ProjectSelector
        │
        ▼
User taps "Kredit.az"
        │
        ▼
Fetch agents:
GET /api/projects/kredit/agents
        │
        ▼
Backend returns:
{
  agents: [
    {id: "kredit-frontend", name: "Frontend Dev", ...},
    ...
  ]
}
        │
        ▼
Display AgentList
        │
        ▼
User taps "Frontend Developer"
        │
        ▼
Check for existing session
        │
        ├─► If exists: Load message history
        └─► If not: Create new session
        │
        ▼
Display ChatInterface
        │
        ▼
User can now chat with agent
```

---

## 🗄️ Data Models

### Project Model

```typescript
interface Project {
  id: string;              // Unique identifier (e.g., "kredit")
  name: string;            // Display name (e.g., "Kredit.az")
  icon: string;            // Emoji icon (e.g., "💳")
  description: string;     // Short description
  path: string;            // File system path
  agents: Agent[];         // List of agents for this project
}
```

### Agent Model

```typescript
interface Agent {
  id: string;              // Unique identifier
  name: string;            // Display name
  icon: string;            // Emoji icon
  description: string;     // What this agent does
  config: {
    workingDirectory: string;     // Where Claude runs
    tools: string[];              // Allowed tools
    systemPrompt: string;         // Agent personality/role
  };
}
```

### Session Model

```typescript
interface ChatSession {
  id: string;              // Unique session ID
  projectId: string;       // Which project
  agentId: string;         // Which agent
  claudeSessionId?: string; // Claude's internal session ID
  messages: Message[];     // Conversation history
  createdAt: Date;         // When session started
  lastActive: Date;        // Last message time
}
```

### Message Model

```typescript
interface Message {
  id: string;              // Unique message ID
  role: 'user' | 'assistant';
  content: string;         // Message text
  timestamp: Date;         // When sent
  tools?: ToolExecution[]; // Tools used (if agent message)
}
```

### Tool Execution Model

```typescript
interface ToolExecution {
  name: string;            // Tool name (e.g., "Read", "Edit")
  input: any;              // Tool parameters
  output?: any;            // Tool result
}
```

---

## 🔌 Communication Protocols

### REST API Endpoints

| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/api/projects` | List all projects | `{projects: Project[]}` |
| GET | `/api/projects/:id/agents` | Get agents for project | `{agents: Agent[]}` |
| GET | `/api/sessions` | Get all sessions | `{sessions: ChatSession[]}` |
| GET | `/api/sessions/:id` | Get specific session | `{session: ChatSession}` |

### WebSocket Messages

#### Client → Server

**Start Chat:**
```json
{
  "type": "chat",
  "projectId": "kredit",
  "agentId": "kredit-frontend",
  "message": "Fix the login bug",
  "sessionId": "abc123"  // optional, for continuing
}
```

**Stop Process:**
```json
{
  "type": "stop",
  "sessionId": "abc123"
}
```

#### Server → Client

**User Message Confirmed:**
```json
{
  "type": "user_message",
  "sessionId": "abc123",
  "message": {
    "role": "user",
    "content": "Fix the login bug",
    "timestamp": "2025-10-04T12:30:00Z"
  }
}
```

**Streaming Response:**
```json
{
  "type": "stream",
  "sessionId": "abc123",
  "data": {
    "type": "message",
    "role": "assistant",
    "content": "I'll help you fix that..."
  }
}
```

**Tool Execution:**
```json
{
  "type": "stream",
  "sessionId": "abc123",
  "data": {
    "type": "tool_use",
    "tool": "Read",
    "input": {"file_path": "/path/to/file.tsx"}
  }
}
```

**Completion:**
```json
{
  "type": "complete",
  "sessionId": "abc123"
}
```

**Error:**
```json
{
  "type": "error",
  "sessionId": "abc123",
  "error": "Process failed: ..."
}
```

---

## 🛡️ Security Considerations

### 1. Authentication (Future Enhancement)

```
Currently: No authentication (local network only via Tailscale)
Future: Add user login, session tokens
```

### 2. Tool Permissions

Each agent has restricted tool access:
- **Frontend Dev**: Read, Write, Edit, Bash, Glob, Grep
- **Debugger**: Read, Bash, Grep only (no writes!)
- **Reviewer**: Read, Grep, Glob only

This prevents agents from doing unintended actions.

### 3. Working Directory Isolation

Each agent is locked to its working directory:
```typescript
{
  workingDirectory: '/Users/macmini/projects/kredit/frontend'
}
```

Claude CLI won't access files outside this directory.

### 4. Network Security

- **Tailscale VPN**: Only accessible on your private network
- **No public exposure**: Not accessible from internet
- **CORS**: Restrict to trusted origins only

---

## 📦 Technology Stack

### Frontend
- **React 19**: UI framework
- **Vite**: Build tool (fast, modern)
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling (utility-first)
- **WebSocket API**: Real-time communication
- **PWA**: Progressive Web App support

### Backend
- **Node.js**: Runtime
- **Express**: Web framework
- **ws**: WebSocket library
- **TypeScript**: Type safety
- **child_process**: Spawn Claude CLI

### Infrastructure
- **Tailscale**: VPN network
- **Mac Mini M2**: Development server
- **PM2** (optional): Process management

---

## 🚀 Deployment Architecture

### Development Setup

```
Mac Mini M2
├── Frontend: http://0.0.0.0:8095 (Vite dev server)
├── Backend: Same port (Express + WS)
└── Claude CLI: Spawned as child processes
```

**Why same port?**
Frontend and backend run together - Vite proxies API/WS requests to Express.

### Vite Configuration

```typescript
// vite.config.ts
export default {
  server: {
    host: '0.0.0.0',
    port: 8095,
    proxy: {
      '/api': 'http://localhost:3001',  // Express backend
      '/ws': {
        target: 'ws://localhost:3001',
        ws: true
      }
    }
  }
}
```

### Process Flow

```bash
# Start backend (Express + WS)
cd backend && npm run dev  # Runs on port 3001

# Start frontend (Vite)
cd frontend && npm run dev  # Runs on port 8095, proxies to 3001

# User accesses
http://100.89.150.50:8095
```

---

## 📊 Performance Optimization

### 1. Frontend Optimizations

- **Code Splitting**: Load components on demand
- **Lazy Loading**: Images and heavy components
- **Memoization**: Prevent unnecessary re-renders
- **Virtual Scrolling**: For long message lists

### 2. Backend Optimizations

- **Connection Pooling**: Reuse WebSocket connections
- **Process Reuse**: Keep Claude CLI warm when possible
- **Caching**: Cache project/agent configs in memory
- **Streaming**: Don't wait for full response before sending

### 3. Network Optimizations

- **WebSocket Compression**: Reduce bandwidth
- **Message Batching**: Group small chunks
- **Keep-Alive**: Maintain persistent connections

---

## 📈 Scalability Considerations

### Current Limitations (MVP)

- **In-Memory Sessions**: Lost on server restart
- **Single Server**: No load balancing
- **Local Only**: Tailscale network only

### Future Enhancements

1. **Database Integration**
   - PostgreSQL for session persistence
   - Store full message history
   - User accounts and authentication

2. **Redis Cache**
   - Cache project configurations
   - Distribute sessions across servers
   - WebSocket pub/sub for multi-server

3. **Horizontal Scaling**
   - Multiple backend instances
   - Load balancer (Nginx)
   - Sticky sessions for WebSocket

4. **Cloud Deployment**
   - Deploy to VPS/cloud
   - HTTPS with Let's Encrypt
   - CDN for static assets

---

## 🔍 Monitoring & Debugging

### Logs

```typescript
// Backend logs
console.log('[ClaudeSpawner] Spawning process:', processId);
console.log('[WebSocket] Client connected:', clientId);
console.log('[SessionManager] Created session:', sessionId);

// Frontend logs
console.log('[WebSocket] Connected to server');
console.log('[Chat] Sending message:', message);
console.log('[Stream] Received chunk:', data);
```

### Health Checks

```typescript
// GET /api/health
{
  status: 'ok',
  uptime: 3600,
  activeSessions: 5,
  activeProcesses: 2
}
```

### Error Tracking

```typescript
try {
  // Spawn Claude CLI
} catch (error) {
  console.error('[ClaudeSpawner] Error:', error);
  ws.send(JSON.stringify({
    type: 'error',
    error: 'Failed to start agent. Please try again.'
  }));
}
```

---

## 🎨 UI/UX Architecture

### Navigation Stack

```
App
├── Screen 1: ProjectSelector
├── Screen 2: AgentList (per project)
└── Screen 3: ChatInterface (per agent)
```

**Back Navigation:**
- Chat → Agent List → Project Selector
- Browser back button supported
- Mobile swipe gestures (future)

### State Management

```typescript
// Global state (React Context)
{
  currentProject: Project | null,
  currentAgent: Agent | null,
  currentSession: ChatSession | null,
  webSocket: WebSocket | null
}
```

### Responsive Breakpoints

```css
/* Mobile-first approach */
Default: Mobile (< 768px)
Tablet: 768px - 1024px
Desktop: > 1024px
```

---

## 🧩 Extension Points

### Adding New Projects

1. Edit `backend/src/config/projects.ts`
2. Add new project object with agents
3. Restart backend
4. Project appears in UI automatically

### Adding New Agents

1. Add agent to project's `agents` array
2. Configure tools and system prompt
3. Restart backend
4. Agent appears in UI

### Custom Tools (Future)

```typescript
// Define custom tool for Claude
{
  name: 'DeployToProduction',
  handler: async (input) => {
    // Custom deployment logic
  }
}
```

---

## 📚 Summary

This architecture provides:

✅ **Simple**: Easy to understand and extend
✅ **Fast**: Real-time streaming, instant responses
✅ **Free**: Uses your Claude Pro/Max subscription
✅ **Mobile-First**: Perfect on phone, tablet, desktop
✅ **Scalable**: Can grow with more features
✅ **Secure**: Isolated agents, restricted tools

**Next**: See `agent-config-guide.md` to learn how to customize agents for your projects! 🚀
