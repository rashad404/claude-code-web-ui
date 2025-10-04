import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Icon } from './Icon';
import type { Project } from '../types';

interface Props {
  onSelectProject: (project: Project) => void;
}

export function ProjectSelector({ onSelectProject }: Props) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/projects')
      .then(res => res.json())
      .then(data => {
        setProjects(data.projects);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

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
        <div className="mb-12">
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">
            Select a project
          </h1>
          <p className="text-gray-500">
            Choose a project to start working with your team
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {projects.map(project => (
            <button
              key={project.id}
              onClick={() => onSelectProject(project)}
              className="bg-white border border-gray-200 rounded-lg p-6 text-left
                       hover:border-gray-300 hover:shadow-sm transition-all"
            >
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                  <Icon name={project.icon} className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 mb-1">
                    {project.name}
                  </h3>
                  <p className="text-sm text-gray-500 mb-2">
                    {project.description}
                  </p>
                  <div className="text-xs text-gray-400">
                    {project.agentCount} employees available
                  </div>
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
