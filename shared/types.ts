// Shared types between frontend and backend

export interface Project {
  id: string;
  name: string;
  icon: string;
  description: string;
  agentCount?: number;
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

export interface Conversation {
  id: string;  // Format: ${projectId}-${agentId}
  projectId: string;
  agentId: string;
  claudeSessionId?: string;
  messages: Message[];
  lastActive: Date;
}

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

export interface ProjectConfig extends Project {
  path: string;
  agents: AgentConfig[];
}
