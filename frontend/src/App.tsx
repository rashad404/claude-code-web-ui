import { useState, useEffect } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Icon } from './components/Icon';
import { ProjectSelector } from './components/ProjectSelector';
import { AgentList } from './components/AgentList';
import { ChatInterface } from './components/ChatInterface';
import type { Project, Agent } from './types';

type Screen = 'projects' | 'agents' | 'chat';

function App() {
  const [screen, setScreen] = useState<Screen>('projects');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);

  // Fetch projects on mount
  useEffect(() => {
    fetch('/api/projects')
      .then(res => res.json())
      .then(data => {
        setProjects(data.projects);
      })
      .catch(err => console.error('Failed to fetch projects:', err));
  }, []);

  // Parse URL hash on mount and restore state
  useEffect(() => {
    const parseHash = () => {
      const hash = window.location.hash.slice(1); // Remove '#'
      if (!hash || hash === '/') {
        setScreen('projects');
        setSelectedProject(null);
        setSelectedAgent(null);
        return;
      }

      const parts = hash.split('/').filter(Boolean);
      if (parts.length === 1) {
        // Format: #/projectId
        const projectId = parts[0];
        const project = projects.find(p => p.id === projectId);
        if (project) {
          setSelectedProject(project);
          setScreen('agents');
        }
      } else if (parts.length === 2) {
        // Format: #/projectId/agentId
        const [projectId, agentId] = parts;
        const project = projects.find(p => p.id === projectId);
        if (project) {
          // Fetch agents for this project
          fetch(`/api/projects/${projectId}/agents`)
            .then(res => res.json())
            .then(data => {
              const agent = data.agents.find((a: Agent) => a.id === agentId);
              if (agent) {
                setSelectedProject(project);
                setSelectedAgent(agent);
                setScreen('chat');
              }
            })
            .catch(err => console.error('Failed to fetch agents:', err));
        }
      }
    };

    // Parse on mount (but only after projects are loaded)
    if (projects.length > 0) {
      parseHash();
    }

    // Listen to hash changes (browser back/forward)
    window.addEventListener('hashchange', parseHash);
    return () => window.removeEventListener('hashchange', parseHash);
  }, [projects]);

  const handleSelectProject = (project: Project) => {
    setSelectedProject(project);
    setScreen('agents');
    window.location.hash = `#/${project.id}`;
  };

  const handleSelectAgent = (agent: Agent) => {
    setSelectedAgent(agent);
    setScreen('chat');
    window.location.hash = `#/${selectedProject!.id}/${agent.id}`;
  };

  const handleBackToProjects = () => {
    setScreen('projects');
    setSelectedProject(null);
    setSelectedAgent(null);
    window.location.hash = '#/';
  };

  const handleBackToAgents = () => {
    setScreen('agents');
    setSelectedAgent(null);
    window.location.hash = `#/${selectedProject!.id}`;
  };

  return (
    <div className="min-h-screen bg-bg-secondary">
      {screen === 'projects' && (
        <ProjectSelector onSelectProject={handleSelectProject} />
      )}

      {screen === 'agents' && selectedProject && (
        <AgentList
          project={selectedProject}
          onSelectAgent={handleSelectAgent}
          onBack={handleBackToProjects}
        />
      )}

      {screen === 'chat' && selectedProject && selectedAgent && (
        <div className="flex h-screen">
          {/* Desktop Sidebar */}
          <div className="hidden md:flex md:w-64 lg:w-72 border-r border-gray-200 flex-col bg-gray-50">
            {/* Project Header */}
            <div className="p-6 border-b border-gray-200 bg-white">
              <button
                onClick={handleBackToProjects}
                className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-4 transition-colors text-sm"
              >
                <ChevronLeft className="w-4 h-4" />
                All projects
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                  <Icon name={selectedProject.icon} className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-medium text-gray-900 truncate">{selectedProject.name}</h2>
                  <p className="text-xs text-gray-500 truncate">{selectedProject.description}</p>
                </div>
              </div>
            </div>

            {/* Agent List */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="text-xs font-medium text-gray-500 mb-3 px-2">
                Team members
              </div>
              <AgentListSidebar
                projectId={selectedProject.id}
                selectedAgentId={selectedAgent.id}
                onSelectAgent={handleSelectAgent}
              />
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1">
            <ChatInterface
              project={selectedProject}
              agent={selectedAgent}
              onBack={handleBackToAgents}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// Sidebar Agent List Component
function AgentListSidebar({
  projectId,
  selectedAgentId,
  onSelectAgent
}: {
  projectId: string;
  selectedAgentId: string;
  onSelectAgent: (agent: Agent) => void;
}) {
  const [agents, setAgents] = useState<Agent[]>([]);

  useEffect(() => {
    fetch(`/api/projects/${projectId}/agents`)
      .then(res => res.json())
      .then(data => setAgents(data.agents))
      .catch(err => console.error('Failed to fetch agents:', err));
  }, [projectId]);

  return (
    <div className="space-y-1">
      {agents.map(agent => (
        <button
          key={agent.id}
          onClick={() => onSelectAgent(agent)}
          className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors ${
            agent.id === selectedAgentId
              ? 'bg-blue-50 text-blue-700'
              : 'text-gray-700 hover:bg-gray-100'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
              agent.id === selectedAgentId
                ? 'bg-blue-100'
                : 'bg-gray-100'
            }`}>
              <Icon name={agent.icon} className={`w-4 h-4 ${
                agent.id === selectedAgentId
                  ? 'text-blue-600'
                  : 'text-gray-600'
              }`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm truncate">{agent.name}</div>
              <div className={`text-xs truncate ${
                agent.id === selectedAgentId
                  ? 'text-blue-600'
                  : 'text-gray-500'
              }`}>
                {agent.description}
              </div>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}

export default App;
