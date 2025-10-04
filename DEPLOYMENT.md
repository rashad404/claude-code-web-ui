# Claude Code UI - Deployment Guide

## Quick Start

### Start Services

```bash
# Start backend (Port 3001)
cd ~/projects/claude-code-ui/backend
npm run dev

# Start frontend (Port 8095) - in new terminal
cd ~/projects/claude-code-ui/frontend
npm run dev
```

### Access

- **Frontend UI**: http://100.89.150.50:8095
- **Backend API**: http://100.89.150.50:3001
- **WebSocket**: ws://100.89.150.50:3001/ws

## What You Built

A beautiful Telegram/Slack-style web interface for Claude Code that works on any device!

### Features
- ✅ Project-based agent teams
- ✅ Multiple specialized AI agents per project
- ✅ Real-time chat with streaming responses
- ✅ Mobile-optimized PWA design
- ✅ **FREE** - Uses your Claude Pro/Max subscription

### Current Setup
- **1 Project**: Kredit.az
- **5 Agents**:
  - 💻 Frontend Developer (Next.js, React, Tailwind)
  - ⚙️ Backend Developer (Laravel, PHP, MySQL)
  - 🐛 Debugger (Find and analyze bugs)
  - 📊 Database Manager (Migrations, seeders)
  - 🔍 Code Reviewer (Quality, security)

## Adding More Projects

Edit `backend/src/config/projects.ts` and add new project configurations.

See `docs/agent-config-guide.md` for detailed instructions.

## How It Works

When you send a message to an agent:
1. Frontend sends message via WebSocket to backend
2. Backend spawns Claude CLI with agent-specific configuration
3. Claude CLI processes your request using your Claude Pro/Max subscription (FREE!)
4. Response streams back through WebSocket to frontend
5. You see the response in real-time like a chat message

## Troubleshooting

### Port Already in Use

```bash
# Kill processes on ports
lsof -ti:3001 | xargs kill -9  # Backend
lsof -ti:8095 | xargs kill -9  # Frontend
```

### WebSocket Not Connecting

Make sure both backend and frontend are running. Frontend proxies WebSocket through Vite to backend.

### Claude Not Responding

If you send a message but get no response:
1. Check backend logs for errors
2. Test Claude CLI directly: `claude -p "test" --output-format stream-json --verbose`
3. Make sure you're logged into Claude CLI: `claude login`

### Check Logs

```bash
# Backend logs (shows Claude CLI output)
cd ~/projects/claude-code-ui/backend
# Watch tsx output

# Frontend logs
# Open browser console
```

## Tech Stack

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS 3
- **Backend**: Node.js, Express, WebSocket (ws)
- **Integration**: Claude Code CLI
- **Network**: Tailscale (100.89.150.50)

## Documentation

- `docs/implementation-plan.md` - Complete technical specs
- `docs/architecture.md` - System architecture
- `docs/agent-config-guide.md` - How to configure agents

## Git Repository

Location: `~/projects/claude-code-ui/`

All changes committed with proper messages.
