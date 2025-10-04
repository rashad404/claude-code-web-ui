import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, Send } from 'lucide-react';
import { Icon } from './Icon';
import type { Agent, Project, Message } from '../types';
import { useWebSocket } from '../hooks/useWebSocket';
import { MessageBubble } from './MessageBubble';

interface Props {
  project: Project;
  agent: Agent;
  onBack: () => void;
}

export function ChatInterface({ project, agent, onBack }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { isConnected, send, onMessage } = useWebSocket();

  // Reset loading state when agent changes
  useEffect(() => {
    setIsLoading(false);
  }, [project.id, agent.id]);

  // Load conversation history from API
  useEffect(() => {
    setMessages([]);
    setIsLoadingHistory(true);

    const loadHistory = async () => {
      try {
        const response = await fetch(`/api/conversations/${project.id}/${agent.id}`);
        if (response.ok) {
          const data = await response.json();
          if (data.conversation && data.conversation.messages) {
            const loadedMessages = data.conversation.messages.map((msg: any) => ({
              ...msg,
              timestamp: new Date(msg.timestamp)
            }));
            setMessages(loadedMessages);
          }
        }
      } catch (error) {
        console.error('Failed to load history:', error);
      } finally {
        setIsLoadingHistory(false);
      }
    };

    loadHistory();
  }, [project.id, agent.id]);

  // Handle WebSocket messages
  useEffect(() => {
    const currentConversationId = `${project.id}-${agent.id}`;

    const unsubscribe = onMessage((data) => {
      // Only process messages for this specific conversation
      if (data.conversationId && data.conversationId !== currentConversationId) {
        return;
      }

      if (data.type === 'user_message') {
        setMessages(prev => [...prev, {
          id: data.message.id || Date.now().toString(),
          role: 'user',
          content: data.message.content,
          timestamp: new Date(data.message.timestamp)
        }]);
        setIsLoading(true);
      } else if (data.type === 'message' || data.type === 'stream') {
        const content = data.content || data.data?.content;
        if (content) {
          setMessages(prev => {
            const lastMsg = prev[prev.length - 1];
            if (lastMsg && lastMsg.role === 'assistant' && lastMsg.id === 'streaming') {
              return [
                ...prev.slice(0, -1),
                { ...lastMsg, content: lastMsg.content + content }
              ];
            } else {
              return [
                ...prev,
                {
                  id: 'streaming',
                  role: 'assistant' as const,
                  content: content,
                  timestamp: new Date()
                }
              ];
            }
          });
        }
      } else if (data.type === 'complete') {
        setIsLoading(false);
        setMessages(prev => {
          const lastMsg = prev[prev.length - 1];
          if (lastMsg && lastMsg.id === 'streaming') {
            return [
              ...prev.slice(0, -1),
              { ...lastMsg, id: `msg-${Date.now()}` }
            ];
          }
          return prev;
        });
      } else if (data.type === 'error') {
        setIsLoading(false);
        setMessages(prev => [...prev, {
          id: `error-${Date.now()}`,
          role: 'assistant' as const,
          content: `Error: ${data.error}`,
          timestamp: new Date()
        }]);
      }
    });

    return () => unsubscribe();
  }, [onMessage, project.id, agent.id]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim() || !isConnected) return;

    send({
      type: 'chat',
      projectId: project.id,
      agentId: agent.id,
      message: input
    });

    setInput('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-500" />
          </button>

          <div className="flex items-center gap-3 flex-1">
            <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
              <Icon name={agent.icon} className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">{agent.name}</h3>
              <p className="text-sm text-gray-500">{project.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-300'}`} />
            <span className="text-xs text-gray-500">{isConnected ? 'Online' : 'Offline'}</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-6 py-8">
          {isLoadingHistory ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-gray-400 text-sm">Loading conversation...</div>
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 rounded-2xl bg-green-50 mx-auto mb-6 flex items-center justify-center">
                <Icon name={agent.icon} className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">
                Start chatting with {agent.name}
              </h3>
              <p className="text-gray-500 max-w-md mx-auto">
                {agent.description}
              </p>
            </div>
          ) : (
            messages.map(msg => <MessageBubble key={msg.id} message={msg} agentName={agent.name} />)
          )}

          {isLoading && (
            <div className="flex gap-3 mb-6">
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 text-white text-sm font-medium">
                {agent.name.charAt(0).toUpperCase()}
              </div>
              <div className="bg-gray-100 rounded-2xl px-4 py-3">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 bg-white">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              disabled={!isConnected}
              className="flex-1 px-4 py-3 border border-gray-200 rounded-lg
                       focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500
                       disabled:bg-gray-50 disabled:text-gray-400 transition-colors"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || !isConnected || isLoading}
              className="px-6 py-3 bg-blue-500 text-white rounded-lg font-medium
                       hover:bg-blue-600 disabled:bg-gray-200 disabled:text-gray-400
                       transition-colors flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
