import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Trash2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ChatMessage } from '@/types';

interface ChatProps {
  messages: ChatMessage[];
  isTyping: boolean;
  onSendMessage: (message: string) => void;
  onClearChat: () => void;
}

export function Chat({ messages, isTyping, onSendMessage, onClearChat }: ChatProps) {
  const [inputValue, setInputValue] = useState('');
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
      onSendMessage(inputValue.trim());
      setInputValue('');
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderMessageContent = (content: string) => {
    // Parse markdown-like formatting
    const lines = content.split('\n');
    return lines.map((line, i) => {
      // Bold text
      if (line.startsWith('**') && line.endsWith('**')) {
        return <p key={i} className="font-bold text-white mt-2">{line.replace(/\*\*/g, '')}</p>;
      }
      // Bold with colon
      if (line.includes(':**')) {
        const parts = line.split(':**');
        return (
          <p key={i} className="mt-1">
            <span className="font-semibold text-white">{parts[0].replace('**', '')}:</span>
            <span className="text-white/80">{parts[1]}</span>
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
      // Empty line
      if (line.trim() === '') {
        return <div key={i} className="h-2" />;
      }
      // Regular text
      return <p key={i} className="text-white/80">{line}</p>;
    });
  };

  const quickQuestions = [
    'Give me a summary',
    'What are the statistics?',
    'Show me recommendations',
    'What visualizations should I create?'
  ];

  return (
    <div className="glass rounded-xl flex flex-col h-[600px]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-white">AI Data Assistant</h3>
            <p className="text-xs text-white/50">Ask me anything about your data</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearChat}
          className="text-white/50 hover:text-white hover:bg-white/10"
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Clear
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''} animate-fadeIn`}
          >
            <div className={`
              w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0
              ${message.role === 'user' ? 'bg-white/20' : 'bg-white/10'}
            `}>
              {message.role === 'user' ? (
                <User className="w-4 h-4 text-white" />
              ) : (
                <Sparkles className="w-4 h-4 text-white" />
              )}
            </div>
            <div className={`
              max-w-[80%] rounded-2xl px-4 py-3
              ${message.role === 'user' 
                ? 'bg-white/20 text-white rounded-br-md' 
                : 'glass text-white rounded-bl-md'
              }
            `}>
              <div className="text-sm leading-relaxed">
                {renderMessageContent(message.content)}
              </div>
              <p className="text-xs text-white/40 mt-2 text-right">
                {formatTime(message.timestamp)}
              </p>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex gap-3 animate-fadeIn">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="glass rounded-2xl rounded-bl-md px-4 py-3">
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-white/60 animate-spin" />
                <span className="text-sm text-white/60">Thinking...</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Questions */}
      {messages.length < 3 && (
        <div className="px-4 py-2 border-t border-white/5">
          <p className="text-xs text-white/40 mb-2">Quick questions:</p>
          <div className="flex flex-wrap gap-2">
            {quickQuestions.map((question) => (
              <button
                key={question}
                onClick={() => onSendMessage(question)}
                disabled={isTyping}
                className="text-xs px-3 py-1.5 rounded-full bg-white/5 text-white/60 hover:bg-white/10 hover:text-white transition-colors disabled:opacity-50"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-white/10">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask about your data..."
            disabled={isTyping}
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:border-white/30 focus:bg-white/[0.08] transition-all disabled:opacity-50"
          />
          <Button
            type="submit"
            disabled={!inputValue.trim() || isTyping}
            className="bg-white text-black hover:bg-white/90 disabled:opacity-50 px-4"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </form>
    </div>
  );
}
