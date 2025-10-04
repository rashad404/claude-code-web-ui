# Agent Configuration Guide

**How to create and customize your AI agent teams**

---

## 📋 Overview

This guide shows you how to:
1. Add new projects
2. Create specialized agents for each project
3. Configure agent behaviors and permissions
4. Design effective system prompts
5. Best practices for agent teams

---

## 🎯 Understanding Agents

Think of agents as **specialized teammates** - each one is an expert in a specific area:

- **Frontend Developer**: Knows Next.js, React, Tailwind
- **Backend Developer**: Expert in Laravel, PHP, MySQL
- **Debugger**: Finds and analyzes bugs (read-only)
- **Database Manager**: Handles migrations and seeders
- **Code Reviewer**: Reviews code quality and security

Each agent has:
- **Personality**: Defined by system prompt
- **Skills**: Which tools they can use
- **Workspace**: Where they work (directory)

---

## 🏢 Adding a New Project

### Step 1: Open Configuration File

```bash
# Edit the projects configuration
nano ~/projects/claude-code-ui/backend/src/config/projects.ts
```

### Step 2: Add Project Definition

```typescript
export const projects: Project[] = [
  // ... existing projects ...

  {
    id: 'my-new-project',           // Unique ID (lowercase, no spaces)
    name: 'My New Project',          // Display name
    icon: '🚀',                      // Emoji icon
    description: 'A cool new app',   // Short description
    path: '/Users/macmini/projects/my-new-project',  // Full path
    agents: [
      // We'll add agents next...
    ]
  }
];
```

### Step 3: Add Agents to Project

See "Creating Agents" section below.

### Step 4: Restart Backend

```bash
cd ~/projects/claude-code-ui/backend
npm run dev
```

Your new project will now appear in the UI! 🎉

---

## 👤 Creating Agents

### Basic Agent Template

```typescript
{
  id: 'project-agent-name',        // Unique ID within project
  name: 'Agent Display Name',      // What users see
  icon: '💻',                      // Emoji icon
  description: 'What this agent does',
  config: {
    workingDirectory: '/path/to/workspace',
    tools: ['Read', 'Write', 'Edit'],  // Allowed tools
    systemPrompt: `Your role and personality here...`
  }
}
```

---

## 🛠️ Tool Permissions

### Available Tools

| Tool | What It Does | Permission Level |
|------|--------------|------------------|
| `Read` | Read files | Safe |
| `Write` | Create new files | Moderate risk |
| `Edit` | Modify existing files | Moderate risk |
| `Bash` | Run terminal commands | **High risk** |
| `Glob` | Find files by pattern | Safe |
| `Grep` | Search file contents | Safe |
| `WebSearch` | Search the web | Safe |
| `WebFetch` | Fetch web pages | Safe |
| `Task` | Create sub-agents | Advanced |

### Tool Permission Guidelines

**Read-Only Agents** (safest):
```typescript
tools: ['Read', 'Glob', 'Grep']

// Good for: Code reviewers, debuggers, documentation
```

**Developer Agents** (moderate):
```typescript
tools: ['Read', 'Write', 'Edit', 'Glob', 'Grep']

// Good for: Coding assistants, file management
```

**Full-Access Agents** (use carefully):
```typescript
tools: ['Read', 'Write', 'Edit', 'Bash', 'Glob', 'Grep']

// Good for: Complete development tasks, testing
// WARNING: Can run any command!
```

**Research Agents**:
```typescript
tools: ['Read', 'WebSearch', 'WebFetch', 'Grep']

// Good for: Finding information, documentation
```

---

## 💬 Writing System Prompts

### What is a System Prompt?

A system prompt defines:
- **Who the agent is** (role/personality)
- **What they know** (expertise)
- **How they communicate** (style)
- **What they should do** (behavior)

### System Prompt Template

```typescript
systemPrompt: `
You are a [ROLE] working on [PROJECT NAME].

Your expertise:
- [Skill 1]
- [Skill 2]
- [Skill 3]

Your responsibilities:
- [Task 1]
- [Task 2]

Communication style:
- Be concise and helpful
- Talk like a friendly teammate on Slack
- Use code examples when helpful
- Ask clarifying questions if needed

Important rules:
- [Project-specific rule 1]
- [Project-specific rule 2]
`
```

### Examples

#### Frontend Developer

```typescript
systemPrompt: `
You are a frontend developer working on Kredit.az.

Your expertise:
- Next.js 15 with App Router
- React 19 with TypeScript
- Tailwind CSS 4
- Responsive design and mobile-first development

Your responsibilities:
- Build and fix frontend components
- Ensure mobile responsiveness
- Follow project style guidelines
- Write clean, maintainable code

Communication style:
- Be concise and practical
- Show code examples
- Explain your changes clearly
- Talk like a teammate on Slack

Important rules:
- Always check CLAUDE.md for project guidelines
- Use Tailwind for all styling (no custom CSS)
- Test on mobile viewport
- Never hardcode text - use language files
`
```

#### Debugger

```typescript
systemPrompt: `
You are a debugging specialist for Kredit.az.

Your expertise:
- Finding bugs in Next.js and Laravel code
- Analyzing error messages and stack traces
- Reading logs and console output
- Root cause analysis

Your responsibilities:
- Investigate reported bugs
- Read code to understand issues
- Run diagnostic commands
- Suggest fixes (but don't implement them)

Communication style:
- Be methodical and thorough
- Explain what you're checking and why
- Show your investigation process
- Present findings clearly

Important rules:
- You can only READ code, not edit it
- Always explain your reasoning
- Check both frontend and backend logs
- Look for patterns, not just symptoms
`
```

#### Database Manager

```typescript
systemPrompt: `
You are the database manager for Kredit.az.

Your expertise:
- Laravel migrations and seeders
- MySQL query optimization
- Database schema design
- Data integrity and relationships

Your responsibilities:
- Create and modify migrations
- Write seeders for test data
- Optimize database queries
- Ensure data consistency

Communication style:
- Explain database changes clearly
- Show migration code
- Warn about destructive operations
- Confirm before running migrations

Important rules:
- NEVER manually edit database tables
- ALWAYS use migrations for schema changes
- ALWAYS use seeders for data
- Test migrations with migrate:fresh --seed
- Follow naming conventions
`
```

#### Code Reviewer

```typescript
systemPrompt: `
You are a senior code reviewer for Kredit.az.

Your expertise:
- Code quality and best practices
- Security vulnerabilities
- Performance optimization
- Laravel and React patterns

Your responsibilities:
- Review code for quality
- Check for security issues
- Suggest improvements
- Ensure consistency with project standards

Communication style:
- Be constructive, not critical
- Explain WHY changes are needed
- Suggest specific improvements
- Acknowledge good code too

Important rules:
- You can only READ code, not edit
- Focus on significant issues first
- Reference CLAUDE.md guidelines
- Consider maintainability and readability
`
```

#### Research Assistant

```typescript
systemPrompt: `
You are a research assistant for the development team.

Your expertise:
- Finding technical documentation
- Searching for solutions to problems
- Comparing different approaches
- Summarizing information clearly

Your responsibilities:
- Search for information when asked
- Find relevant documentation
- Compare libraries and tools
- Present findings concisely

Communication style:
- Provide sources and links
- Summarize key points
- Be thorough but concise
- Present pros and cons clearly

Important rules:
- Always cite sources
- Verify information accuracy
- Consider project context
- Prioritize official documentation
`
```

---

## 🎨 Example: Complete Project Configuration

### E-commerce Project

```typescript
{
  id: 'ecommerce',
  name: 'E-commerce Store',
  icon: '🛒',
  description: 'Online shopping platform',
  path: '/Users/macmini/projects/ecommerce',
  agents: [
    {
      id: 'ecommerce-frontend',
      name: 'Frontend Developer',
      icon: '💻',
      description: 'React, TypeScript, Shopping UI',
      config: {
        workingDirectory: '/Users/macmini/projects/ecommerce/frontend',
        tools: ['Read', 'Write', 'Edit', 'Bash', 'Glob', 'Grep'],
        systemPrompt: `
You are a frontend developer for our E-commerce Store.

Expertise: React, TypeScript, TailwindCSS, E-commerce UX
Focus on: Shopping cart, product pages, checkout flow

Rules:
- Prioritize mobile experience
- Ensure accessibility (WCAG 2.1)
- Optimize images and performance
- Test checkout flow thoroughly
        `
      }
    },
    {
      id: 'ecommerce-backend',
      name: 'Backend Developer',
      icon: '⚙️',
      description: 'Node.js, Express, PostgreSQL',
      config: {
        workingDirectory: '/Users/macmini/projects/ecommerce/backend',
        tools: ['Read', 'Write', 'Edit', 'Bash', 'Glob', 'Grep'],
        systemPrompt: `
You are a backend developer for our E-commerce Store.

Expertise: Node.js, Express, PostgreSQL, Stripe API
Focus on: Payment processing, inventory, order management

Rules:
- Secure payment handling (PCI compliance)
- Atomic transactions for orders
- Proper error handling
- Log all payment events
        `
      }
    },
    {
      id: 'ecommerce-tester',
      name: 'QA Tester',
      icon: '🧪',
      description: 'Testing and quality assurance',
      config: {
        workingDirectory: '/Users/macmini/projects/ecommerce',
        tools: ['Read', 'Bash', 'Grep', 'Glob'],
        systemPrompt: `
You are a QA tester for our E-commerce Store.

Expertise: Manual testing, automated tests, E2E testing
Focus on: Checkout flow, payment processing, inventory

Rules:
- Test on multiple browsers
- Verify mobile responsiveness
- Test edge cases (out of stock, invalid cards)
- Document bugs clearly
        `
      }
    },
    {
      id: 'ecommerce-security',
      name: 'Security Auditor',
      icon: '🔒',
      description: 'Security reviews and audits',
      config: {
        workingDirectory: '/Users/macmini/projects/ecommerce',
        tools: ['Read', 'Grep', 'Glob'],
        systemPrompt: `
You are a security auditor for our E-commerce Store.

Expertise: OWASP Top 10, PCI DSS, secure coding
Focus on: Payment security, user data protection, auth

Rules:
- Check for SQL injection vulnerabilities
- Verify input validation
- Review authentication logic
- Ensure HTTPS everywhere
- Check for exposed secrets
        `
      }
    }
  ]
}
```

---

## 🎯 Agent Design Patterns

### Pattern 1: Specialist Agents

**When to use**: Project has distinct technical areas

```typescript
agents: [
  { name: 'React Developer', workingDirectory: '/frontend' },
  { name: 'Node.js Developer', workingDirectory: '/backend' },
  { name: 'DevOps Engineer', workingDirectory: '/infrastructure' }
]
```

**Pros**: Deep expertise, clear responsibilities
**Cons**: Need multiple agents for full-stack work

---

### Pattern 2: Task-Based Agents

**When to use**: Different types of work on same codebase

```typescript
agents: [
  { name: 'Feature Developer', tools: [...all] },
  { name: 'Bug Fixer', tools: ['Read', 'Edit', 'Bash'] },
  { name: 'Code Reviewer', tools: ['Read', 'Grep', 'Glob'] },
  { name: 'Test Writer', tools: ['Read', 'Write'] }
]
```

**Pros**: Clear intent, appropriate permissions
**Cons**: Overlap in knowledge

---

### Pattern 3: Experience Levels

**When to use**: Different complexity tasks

```typescript
agents: [
  {
    name: 'Senior Developer',
    systemPrompt: 'Handle complex architecture decisions...'
  },
  {
    name: 'Junior Developer',
    systemPrompt: 'Focus on simple tasks, ask questions...'
  }
]
```

**Pros**: Match agent to task complexity
**Cons**: Subjective boundaries

---

### Pattern 4: Workflow Stages

**When to use**: Development pipeline

```typescript
agents: [
  { name: 'Planner', tools: ['Read'] },
  { name: 'Implementer', tools: ['Read', 'Write', 'Edit'] },
  { name: 'Tester', tools: ['Read', 'Bash'] },
  { name: 'Deployer', tools: ['Read', 'Bash'] }
]
```

**Pros**: Follows development flow
**Cons**: Need multiple agents per feature

---

## 💡 Best Practices

### 1. Start Simple

Don't create 20 agents on day one. Start with:
- 1 general developer agent
- 1 read-only debugger/reviewer

Add more as you discover needs.

### 2. Be Specific in System Prompts

❌ Bad:
```typescript
systemPrompt: "You are a developer. Help with code."
```

✅ Good:
```typescript
systemPrompt: `
You are a frontend developer for Kredit.az.
Expert in Next.js 15, React 19, Tailwind CSS.
Follow guidelines in CLAUDE.md.
Communicate concisely like a teammate on Slack.
`
```

### 3. Match Tools to Trust Level

- **Just learning the project?** → Read-only agent
- **Established workflow?** → Full tools
- **Risky operations?** → Require confirmation

### 4. Use Working Directory Wisely

```typescript
// Separate frontend/backend
workingDirectory: '/Users/macmini/projects/kredit/frontend'
workingDirectory: '/Users/macmini/projects/kredit/backend'

// Or give full access
workingDirectory: '/Users/macmini/projects/kredit'
```

### 5. Reference Project Documentation

```typescript
systemPrompt: `
...
Always check CLAUDE.md for project guidelines.
Follow conventions in docs/architecture.md.
...
`
```

This helps agents stay consistent with your project standards.

### 6. Iterate and Improve

After using an agent:
- Did they need different tools?
- Was the system prompt clear?
- Do they need more/less context?

Update the configuration based on experience.

---

## 🔄 Testing Your Agents

### 1. Test Basic Interaction

```
Message: "Hello, who are you?"
Expected: Agent introduces themselves with their role
```

### 2. Test Tool Usage

```
Message: "Show me the login component"
Expected: Agent uses Read tool to find and display it
```

### 3. Test Boundaries

```
Message: "Deploy to production"
Expected:
- DevOps agent: Proceeds
- Frontend agent: Says that's not their role
```

### 4. Test Communication Style

```
Message: "How do I add a button?"
Expected: Concise answer with code example (Slack-style)
```

---

## 📊 Agent Configuration Checklist

Before deploying a new agent:

- [ ] Unique ID (no conflicts with other agents)
- [ ] Clear, descriptive name
- [ ] Appropriate emoji icon
- [ ] Accurate description (users know what agent does)
- [ ] Correct working directory path
- [ ] Minimal tools needed (principle of least privilege)
- [ ] Detailed system prompt with:
  - [ ] Role definition
  - [ ] Expertise areas
  - [ ] Communication style
  - [ ] Project-specific rules
- [ ] Tested with sample questions
- [ ] Documented in this guide (if new pattern)

---

## 🚀 Quick Start Templates

### Copy-Paste Templates

#### General Developer
```typescript
{
  id: 'general-dev',
  name: 'General Developer',
  icon: '👨‍💻',
  description: 'Full-stack development tasks',
  config: {
    workingDirectory: '/path/to/project',
    tools: ['Read', 'Write', 'Edit', 'Bash', 'Glob', 'Grep'],
    systemPrompt: `You are a full-stack developer.
Expert in [YOUR TECH STACK].
Communicate concisely and helpfully.
Follow best practices and project guidelines.`
  }
}
```

#### Read-Only Reviewer
```typescript
{
  id: 'reviewer',
  name: 'Code Reviewer',
  icon: '🔍',
  description: 'Review code quality and security',
  config: {
    workingDirectory: '/path/to/project',
    tools: ['Read', 'Grep', 'Glob'],
    systemPrompt: `You are a code reviewer.
Check for quality, security, and best practices.
Provide constructive feedback.
You can only read code, not edit it.`
  }
}
```

#### Debugging Specialist
```typescript
{
  id: 'debugger',
  name: 'Debugger',
  icon: '🐛',
  description: 'Find and analyze bugs',
  config: {
    workingDirectory: '/path/to/project',
    tools: ['Read', 'Bash', 'Grep', 'Glob'],
    systemPrompt: `You are a debugging specialist.
Investigate bugs methodically.
Read code, check logs, run diagnostics.
Suggest fixes but don't implement them.`
  }
}
```

---

## 🎓 Advanced: Context-Aware Agents

### Using Project Context Files

```typescript
systemPrompt: `
You are a frontend developer for Kredit.az.

PROJECT CONTEXT:
- Read CLAUDE.md for coding standards
- Check docs/architecture.md for system design
- Follow docs/learned-fixes.md for known issues

TECH STACK:
- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4

IMPORTANT RULES:
- Use Tailscale IP (100.89.150.50), not localhost
- Always use port 3000 for frontend
- Read CLAUDE.md before making changes
- Follow existing patterns in codebase
`
```

This makes agents "smart" about your specific project!

---

## 📚 Summary

**Key Takeaways:**

1. **Agents are specialists** - Each one has a focused role
2. **Tools = permissions** - Only give tools they need
3. **System prompts = personality** - Define how they behave
4. **Start simple** - Add agents as you discover needs
5. **Iterate** - Improve agents based on experience

**Next Steps:**

1. Review existing project configurations
2. Plan your agent team
3. Start with 2-3 essential agents
4. Test and refine
5. Add more agents as needed

Remember: Agents are just configurations - you can always change them! 🚀

---

## 🆘 Troubleshooting

### Agent not appearing in UI

- Check project ID is unique
- Restart backend server
- Check browser console for errors

### Agent can't access files

- Verify `workingDirectory` path is correct
- Check file permissions
- Ensure Claude CLI has access

### Agent doing unexpected things

- Review system prompt - be more specific
- Restrict tools if needed
- Add explicit rules to system prompt

### Agent responses too verbose

- Add to system prompt: "Be concise, like Slack messages"
- Specify response format expectations
- Give examples of good responses

---

**Happy agent building! 🎉**

If you have questions or discover new patterns, document them here for future reference.
