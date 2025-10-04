import { spawn, ChildProcess } from 'child_process';
import { AgentConfig } from '../types';

export interface SpawnOptions {
  agent: AgentConfig;
  message: string;
  conversationId: string;  // Always provided: ${projectId}-${agentId}
  onData: (data: string) => void;
  onError: (error: string) => void;
  onClose: (code: number) => void;
}

interface SessionProcess {
  process: ChildProcess;
  agentId: string;
  lastActivity: number;
  idleTimeout?: NodeJS.Timeout;
  responseTimeout?: NodeJS.Timeout;
}

export class ClaudeSpawner {
  private processes: Map<string, SessionProcess> = new Map();
  private IDLE_TIMEOUT = 30 * 60 * 1000; // 30 minutes
  private RESPONSE_SILENCE_TIMEOUT = 3000; // 3 seconds of silence = response done

  spawn(options: SpawnOptions): string {
    const { agent, message, conversationId, onData, onError, onClose } = options;

    // Generate process ID for this specific invocation
    const processId = `${conversationId}-${Date.now()}`;

    console.log('[ClaudeSpawner] Spawning Claude process:', processId);
    console.log('[ClaudeSpawner] Conversation ID:', conversationId);

    const args = [
      '--add-dir',
      agent.config.workingDirectory,
      '--continue',  // Always use conversation continuation
      conversationId  // Use conversation ID as continue key
    ];

    if (agent.config.systemPrompt) {
      args.push('--append-system-prompt', agent.config.systemPrompt);
    }

    if (agent.config.tools && agent.config.tools.length > 0) {
      args.push('--allowed-tools', agent.config.tools.join(' '));
    }

    console.log('[ClaudeSpawner] Args:', args);
    console.log('[ClaudeSpawner] Message:', message);

    const claudeProcess = spawn('claude', args, {
      cwd: agent.config.workingDirectory,
      env: { ...process.env }
    });

    // Write message to stdin and close it
    claudeProcess.stdin.write(message + '\n');
    claudeProcess.stdin.end();

    // Handle stdout
    claudeProcess.stdout.on('data', (data) => {
      const output = data.toString();
      console.log('[ClaudeSpawner] Received stdout:', output.substring(0, 200));
      onData(output);
    });

    // Handle stderr
    claudeProcess.stderr.on('data', (data) => {
      const error = data.toString();
      console.error('[ClaudeSpawner] Received stderr:', error);
      onError(error);
    });

    // Handle process close
    claudeProcess.on('close', (code) => {
      console.log('[ClaudeSpawner] Process closed:', processId, 'Code:', code);
      onClose(code || 0);
    });

    // Handle process error
    claudeProcess.on('error', (error) => {
      console.error('[ClaudeSpawner] Process error:', error);
      onError(error.message);
    });

    return processId;
  }

  killSession(sessionId: string): boolean {
    const session = this.processes.get(sessionId);
    if (session) {
      console.log('[ClaudeSpawner] Killing session:', sessionId);
      if (session.idleTimeout) clearTimeout(session.idleTimeout);
      if (session.responseTimeout) clearTimeout(session.responseTimeout);
      session.process.kill();
      this.processes.delete(sessionId);
      return true;
    }
    return false;
  }

  kill(processId: string): boolean {
    return this.killSession(processId);
  }

  killAll(): void {
    console.log('[ClaudeSpawner] Killing all processes');
    this.processes.forEach((session) => {
      if (session.idleTimeout) clearTimeout(session.idleTimeout);
      if (session.responseTimeout) clearTimeout(session.responseTimeout);
      session.process.kill();
    });
    this.processes.clear();
  }
}
