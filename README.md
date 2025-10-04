# Claude Code Web UI

A modern web interface for Claude Code CLI with multi-agent project management. Chat with specialized AI agents through a Telegram-style interface.

## Features

- 🎯 **Project-Based**: Organize agents by project
- 👥 **Agent Teams**: Specialized AI assistants for different tasks (frontend, backend, debugging, etc.)
- 💬 **Chat Interface**: Telegram-style conversation UI
- 📱 **Mobile-First**: Perfect on phone, tablet, and desktop
- 🔄 **Real-Time**: WebSocket streaming responses
- 💾 **Persistent**: MySQL database stores all conversations
- 🌐 **Cross-Device**: Access from any device, conversations sync automatically
- 💰 **Free**: Uses your Claude Pro/Max subscription (no API costs!)

## Prerequisites

- [Claude Code CLI](https://github.com/anthropics/claude-code) installed
- Claude Pro or Max subscription
- Node.js 18+
- MySQL (or compatible database)

## Quick Start

### 1. Install Dependencies

```bash
# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### 2. Configure Your Projects

```bash
# Copy example config
cp backend/src/config/projects.example.ts backend/src/config/projects.ts

# Edit projects.ts with your actual projects and paths
nano backend/src/config/projects.ts
```

### 3. Configure Database (Optional)

The app will auto-create a MySQL database. Default config:
- Host: `localhost`
- User: `root`
- Password: `root`
- Database: `claude_code_ui`

To change these, edit `backend/src/services/database.ts`.

### 4. Start the Application

```bash
# Start backend (from backend folder)
npm run dev

# Start frontend (from frontend folder, in new terminal)
npm run dev
```

### 5. Access the UI

Open your browser to: **http://localhost:8095**

## Configuration Guide

### Adding Your Projects

Edit `backend/src/config/projects.ts`:

```typescript
export const projects: ProjectConfig[] = [
  {
    id: 'my-project',
    name: 'My Awesome Project',
    icon: 'FolderCode',
    description: 'Description here',
    path: '/absolute/path/to/project',
    agents: [
      {
        id: 'frontend-dev',
        name: 'Frontend Dev',
        icon: 'Code',
        description: 'React/Next.js specialist',
        config: {
          workingDirectory: '/absolute/path/to/project/frontend',
          tools: ['Read', 'Write', 'Edit', 'Bash', 'Glob', 'Grep'],
          systemPrompt: 'You are a frontend developer...'
        }
      }
      // Add more agents...
    ]
  }
];
```

### Available Tools

- `Read` - Read files
- `Write` - Create/overwrite files
- `Edit` - Edit existing files
- `Bash` - Run shell commands
- `Glob` - Find files by pattern
- `Grep` - Search file contents

### Agent Icons

Available icons: `Code`, `Server`, `Bug`, `Database`, `Search`, `Layers`, `FolderCode`, `Terminal`, etc.

## Documentation

- [Implementation Plan](docs/implementation-plan.md) - Complete technical specs
- [Architecture](docs/architecture.md) - System design diagrams
- [Agent Configuration](docs/agent-config-guide.md) - Advanced agent setup

## Tech Stack

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, WebSocket
- **Database**: MySQL with Sequelize-style query builder
- **Integration**: Claude Code CLI via child_process

## Project Structure

```
claude-code-ui/
├── docs/                          # Documentation
├── frontend/                      # React UI
│   ├── src/
│   │   ├── components/           # UI components
│   │   ├── hooks/                # React hooks
│   │   └── types.ts              # TypeScript types
├── backend/                       # Node.js server
│   ├── src/
│   │   ├── config/               # Project configs
│   │   ├── services/             # Business logic
│   │   ├── routes/               # API routes
│   │   └── websocket/            # WebSocket handlers
└── shared/                        # Shared types
```

## How It Works

1. **You send a message** to an agent through the web UI
2. **WebSocket sends** the message to the backend
3. **Backend spawns** Claude Code CLI with your message
4. **Claude responds** and streams back through WebSocket
5. **Frontend displays** the response in real-time
6. **Everything is saved** to MySQL for persistence

## Development

```bash
# Backend development (with auto-reload)
cd backend && npm run dev

# Frontend development (with HMR)
cd frontend && npm run dev

# Build for production
cd frontend && npm run build
```

## Network Access

By default, the app runs on:
- Frontend: `http://localhost:8095`
- Backend: `http://localhost:3001`

To access from other devices:
- Change `localhost` to your machine's IP address
- Or use a service like Tailscale for secure remote access

## License

MIT
