import { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  Trash2,
  Copy,
  Check,
  Brain,
  Zap,
  TrendingUp,
  MessageSquare,
  Download,
  Share2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ChatMessage } from '@/types';

interface AdvancedChatProps {
  messages: ChatMessage[];
  isTyping: boolean;
  onSendMessage: (message: string) => void;
  onClearChat: () => void;
}

type AgentMode = 'analysis' | 'insights' | 'recommendations' | 'query';

export function AdvancedChat({ messages, isTyping, onSendMessage, onClearChat }: AdvancedChatProps) {
  const [inputValue, setInputValue] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [agentMode, setAgentMode] = useState<AgentMode>('analysis');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !isTyping) {
      // Add agent mode prefix to message for backend processing
      const enhancedMessage = `[${agentMode.toUpperCase()}] ${inputValue.trim()}`;
      onSendMessage(enhancedMessage);
      setInputValue('');
    }
  };

  const handleCopyMessage = (id: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderMessageContent = (content: string) => {
    const lines = content.split('\n');
    return lines.map((line, i) => {
      // Bold text
      if (line.startsWith('**') && line.endsWith('**')) {
        return (
          <p key={i} className="font-bold text-white mt-2">
            {line.replace(/\*\*/g, '')}
          </p>
        );
      }
      // Bold with colon
      if (line.includes(':**')) {
        const parts = line.split(':**');
        return (
          <p key={i} className="mt-1">
            <span className="font-semibold text-white">{parts[0].replace('**', '')}:</span>
            <span className="text-white/80"> {parts[1]}</span>
          </p>
        );
      }
      // List items
      if (line.startsWith('- ')) {
        return (
          <li key={i} className="ml-4 text-white/80 flex items-start gap-2">
            <span className="text-white/50 mt-1.5">•</span>
            <span>{line.substring(2)}</span>
          </li>
        );
      }
      // Numbered list
      if (/^\d+\./.test(line)) {
        const match = line.match(/^(\d+)\.\s*(.*)/);
        if (match) {
          return (
            <li key={i} className="ml-4 text-white/80 flex items-start gap-2">
              <span className="text-white/50 font-medium">{match[1]}.</span>
              <span>{match[2]}</span>
            </li>
          );
        }
      }
      // Inline code
      if (line.includes('`')) {
        const parts = line.split(/`([^`]+)`/);
        return (
          <p key={i} className="text-white/80 font-mono text-sm">
            {parts.map((part, j) =>
              j % 2 === 0 ? part : <code key={j} className="bg-white/10 px-2 py-1 rounded">{part}</code>
            )}
          </p>
        );
      }
      // Empty line
      if (line.trim() === '') {
        return <div key={i} className="h-2" />;
      }
      // Regular text
      return (
        <p key={i} className="text-white/80">
          {line}
        </p>
      );
    });
  };

  const quickActions = [
    { label: 'Generate Report', icon: Download, mode: 'analysis' as AgentMode },
    { label: 'Find Insights', icon: Brain, mode: 'insights' as AgentMode },
    { label: 'Get Recommendations', icon: Zap, mode: 'recommendations' as AgentMode },
    { label: 'Run Analysis', icon: TrendingUp, mode: 'analysis' as AgentMode }
  ];

  const agentModes = [
    { value: 'analysis', label: 'Analysis Mode', describe: 'Deep statistical analysis' },
    { value: 'insights', label: 'Insights Mode', describe: 'Pattern discovery' },
    { value: 'recommendations', label: 'Recommendations', describe: 'Actionable advice' },
    { value: 'query', label: 'Query Mode', describe: 'Custom questions' }
  ];

  return (
    <div className="glass rounded-xl flex flex-col h-[700px] flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center gap-3 flex-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-white">Advanced AI Agent</h3>
            <p className="text-xs text-white/50">Multi-mode data intelligence system</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearChat}
            className="text-white/50 hover:text-white hover:bg-white/10"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Agent Mode Selector */}
      <div className="px-4 py-3 border-b border-white/10 flex-shrink-0 overflow-x-auto">
        <div className="flex gap-2 pb-2">
          {agentModes.map((mode) => (
            <button
              key={mode.value}
              onClick={() => setAgentMode(mode.value as AgentMode)}
              className={`px-3 py-2 rounded-lg text-sm whitespace-nowrap transition-all flex items-center gap-2 ${
                agentMode === mode.value
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white/10 text-white/70 hover:bg-white/20'
              }`}
            >
              <span className="text-xs">●</span>
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''} animate-fadeIn group`}
          >
            <div
              className={`
              w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0
              ${
                message.role === 'user'
                  ? 'bg-white/20'
                  : 'bg-gradient-to-br from-emerald-500 to-blue-500'
              }
            `}
            >
              {message.role === 'user' ? (
                <User className="w-4 h-4 text-white" />
              ) : (
                <Sparkles className="w-4 h-4 text-white" />
              )}
            </div>
            
            <div
              className={`
              max-w-[85%] rounded-2xl px-4 py-3
              ${
                message.role === 'user'
                  ? 'bg-white/20 text-white rounded-br-md'
                  : 'glass text-white rounded-bl-md border border-white/10'
              }
            `}
            >
              <div className="text-sm leading-relaxed">
                {renderMessageContent(message.content)}
              </div>
              
              {/* Agent Mode Badge */}
              {message.role === 'assistant' && (
                <div className="flex items-center gap-2 mt-2 pt-2 border-t border-white/10">
                  <span className="text-xs bg-white/10 px-2 py-1 rounded text-emerald-400 flex items-center gap-1">
                    <Brain className="w-3 h-3" />
                    AI Agent
                  </span>
                  <span className="text-xs text-white/40">
                    {formatTime(message.timestamp)}
                  </span>
                </div>
              )}

              {message.role === 'user' && (
                <p className="text-xs text-white/40 mt-2 text-right">
                  {formatTime(message.timestamp)}
                </p>
              )}
            </div>

            {/* Message Actions */}
            {message.role === 'assistant' && (
              <div className="flex gap-1 items-start pt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleCopyMessage(message.id, message.content)}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                >
                  {copiedId === message.id ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-white/60" />
                  )}
                </button>
                <button className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
                  <Share2 className="w-4 h-4 text-white/60" />
                </button>
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-3 animate-fadeIn">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="glass rounded-2xl rounded-bl-md px-4 py-3 border border-white/10">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-sm text-white/60">AI Agent thinking...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      {messages.length < 2 && (
        <div className="px-4 py-3 border-t border-white/10 flex-shrink-0 bg-white/5">
          <p className="text-xs text-white/40 mb-2">Quick start:</p>
          <div className="flex flex-wrap gap-2">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  onClick={() => {
                    setAgentMode(action.mode);
                    onSendMessage(action.label);
                  }}
                  disabled={isTyping}
                  className="text-xs px-3 py-2 rounded-lg bg-white/10 text-white/70 hover:bg-white/20 hover:text-white transition-all disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Icon className="w-3.5 h-3.5" />
                  {action.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-white/10 flex-shrink-0">
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={`Ask in ${agentMode} mode...`}
            disabled={isTyping}
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:border-white/30 focus:bg-white/[0.08] transition-all disabled:opacity-50"
          />
          <Button
            type="submit"
            disabled={!inputValue.trim() || isTyping}
            className="bg-gradient-to-r from-emerald-600 to-blue-600 text-white hover:from-emerald-700 hover:to-blue-700 disabled:opacity-50 px-4"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
        <div className="flex items-center gap-2 text-xs text-white/40">
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Mode: <span className="text-emerald-400 capitalize">{agentMode}</span></span>
        </div>
      </form>
    </div>
  );
}
