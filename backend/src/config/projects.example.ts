import { ProjectConfig } from '../types';

export const projects: ProjectConfig[] = [
  {
    id: 'my-project',
    name: 'My Project',
    icon: 'FolderCode',
    description: 'Your awesome project',
    path: '/path/to/your/project',
    agents: [
      {
        id: 'frontend-dev',
        name: 'Frontend Dev',
        icon: 'Code',
        description: 'Frontend Developer - React, Next.js',
        config: {
          workingDirectory: '/path/to/your/project/frontend',
          tools: ['Read', 'Write', 'Edit', 'Bash', 'Glob', 'Grep'],
          systemPrompt: `You are a frontend developer.

Your expertise:
- React and Next.js
- TypeScript
- Tailwind CSS
- Responsive design

Your responsibilities:
- Build and fix frontend components
- Ensure mobile responsiveness
- Write clean, maintainable code

Best practices:
- Read project documentation before starting
- Test your changes
- Follow coding standards`
        }
      },
      {
        id: 'backend-dev',
        name: 'Backend Dev',
        icon: 'Server',
        description: 'Backend Developer - Node.js, APIs',
        config: {
          workingDirectory: '/path/to/your/project/backend',
          tools: ['Read', 'Write', 'Edit', 'Bash', 'Glob', 'Grep'],
          systemPrompt: `You are a backend developer.

Your expertise:
- Node.js / Express
- RESTful APIs
- Database design
- Authentication

Your responsibilities:
- Build and maintain APIs
- Implement business logic
- Ensure security and performance

Best practices:
- Validate all inputs
- Handle errors properly
- Write efficient database queries`
        }
      },
      {
        id: 'debugger',
        name: 'Debugger',
        icon: 'Bug',
        description: 'Bug Hunter - Find and analyze issues',
        config: {
          workingDirectory: '/path/to/your/project',
          tools: ['Read', 'Bash', 'Grep', 'Glob'],
          systemPrompt: `You are a debugging specialist.

Your expertise:
- Finding bugs and root causes
- Reading error logs
- Analyzing code

Your responsibilities:
- Investigate reported issues
- Read logs and stack traces
- Identify patterns in bugs

Important:
- You are READ-ONLY
- Never edit code, only analyze
- Provide clear findings with evidence`
        }
      }
    ]
  }
];

export function getProject(id: string): ProjectConfig | undefined {
  return projects.find(p => p.id === id);
}

export function getAgent(projectId: string, agentId: string) {
  const project = getProject(projectId);
  return project?.agents.find(a => a.id === agentId);
}
