import { TrendingUp, User } from 'lucide-react';

interface Props {
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
}

export default function ChatMessage({ role, content, isStreaming }: Props) {
  const isUser = role === 'user';

  return (
    <div className={`flex gap-4 px-4 py-5 group ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`shrink-0 w-8 h-8 rounded-xl flex items-center justify-center ${
        isUser
          ? 'bg-blue-500/20 border border-blue-500/25'
          : 'bg-emerald-500/15 border border-emerald-500/25'
      }`}>
        {isUser
          ? <User className="w-4 h-4 text-blue-400" />
          : <TrendingUp className="w-4 h-4 text-emerald-400" />
        }
      </div>

      {/* Bubble */}
      <div className={`max-w-[75%] min-w-0 ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <span className={`text-[11px] font-medium ${isUser ? 'text-blue-400' : 'text-emerald-400'}`}>
          {isUser ? 'You' : 'Finwise AI'}
        </span>
        <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words ${
          isUser
            ? 'bg-blue-600/20 border border-blue-500/20 text-slate-100 rounded-tr-sm'
            : 'bg-slate-800/60 border border-slate-700/50 text-slate-200 rounded-tl-sm'
        }`}>
          {content}
          {isStreaming && (
            <span className="inline-flex items-center ml-1 gap-0.5">
              <span className="w-1 h-1 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1 h-1 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1 h-1 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
