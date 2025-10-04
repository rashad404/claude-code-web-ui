import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Icon } from './Icon';
import type { Agent, Project } from '../types';

interface Props {
  project: Project;
  onSelectAgent: (agent: Agent) => void;
  onBack: () => void;
}

export function AgentList({ project, onSelectAgent, onBack }: Props) {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/projects/${project.id}/agents`)
      .then(res => res.json())
      .then(data => {
        setAgents(data.agents);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [project.id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-8 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
          Back to projects
        </button>

        <div className="mb-12">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center">
              <Icon name={project.icon} className="w-6 h-6 text-blue-600" />
            </div>
            <h1 className="text-3xl font-semibold text-gray-900">
              {project.name}
            </h1>
          </div>
          <p className="text-gray-500">
            Select employee to start chatting
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {agents.map(agent => (
            <button
              key={agent.id}
              onClick={() => onSelectAgent(agent)}
              className="bg-white border border-gray-200 rounded-lg p-6 text-left
                       hover:border-gray-300 hover:shadow-sm transition-all"
            >
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
                  <Icon name={agent.icon} className="w-6 h-6 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 mb-1">
                    {agent.name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {agent.description}
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
