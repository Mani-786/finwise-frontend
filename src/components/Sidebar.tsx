import { useEffect, useState } from 'react';
import {
  TrendingUp, Plus, MessageSquare, Trash2, ChevronRight, Loader2, PanelLeftClose, PanelLeft,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Conversation {
  id: string;
  title: string;
  updated_at: string;
}

interface Props {
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  refreshToken: number;
  collapsed: boolean;
  onToggle: () => void;
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

export default function Sidebar({ activeId, onSelect, onNew, refreshToken, collapsed, onToggle }: Props) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    supabase
      .from('conversations')
      .select('id, title, updated_at')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })
      .limit(50)
      .then(({ data }) => {
        setConversations(data ?? []);
        setLoading(false);
      });
  }, [user, refreshToken]);

  async function handleDelete(e: React.MouseEvent, id: string) {
    e.stopPropagation();
    setDeleting(id);
    await supabase.from('conversations').delete().eq('id', id);
    setConversations(prev => prev.filter(c => c.id !== id));
    setDeleting(null);
    if (activeId === id) onNew();
  }

  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86400000).toDateString();

  function groupLabel(dateStr: string) {
    const d = new Date(dateStr).toDateString();
    if (d === today) return 'Today';
    if (d === yesterday) return 'Yesterday';
    return 'Earlier';
  }

  const groups: Record<string, Conversation[]> = {};
  conversations.forEach(c => {
    const g = groupLabel(c.updated_at);
    if (!groups[g]) groups[g] = [];
    groups[g].push(c);
  });

  const groupOrder = ['Today', 'Yesterday', 'Earlier'];

  return (
    <aside
      className={`relative flex flex-col h-full bg-[#0d1117] border-r border-slate-800 transition-all duration-300 ${
        collapsed ? 'w-[60px]' : 'w-[260px]'
      } shrink-0`}
    >
      {/* Logo */}
      <div className={`flex items-center gap-2.5 px-4 py-5 border-b border-slate-800 ${collapsed ? 'justify-center px-0' : ''}`}>
        <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center shrink-0">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
        </div>
        {!collapsed && (
          <span className="text-white font-bold text-base tracking-tight">Finwise AI</span>
        )}
      </div>

      {/* New Chat Button */}
      <div className={`p-3 ${collapsed ? 'flex justify-center' : ''}`}>
        <button
          onClick={onNew}
          title="New conversation"
          className={`flex items-center gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 rounded-xl transition-all duration-200 ${
            collapsed ? 'w-9 h-9 justify-center' : 'w-full px-3 py-2.5 text-sm font-medium'
          }`}
        >
          <Plus className="w-4 h-4 shrink-0" />
          {!collapsed && <span>New Chat</span>}
        </button>
      </div>

      {/* Conversations */}
      {!collapsed && (
        <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-4 scrollbar-thin">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-5 h-5 text-slate-500 animate-spin" />
            </div>
          ) : conversations.length === 0 ? (
            <div className="text-center py-8 px-4">
              <MessageSquare className="w-8 h-8 text-slate-700 mx-auto mb-2" />
              <p className="text-slate-500 text-xs">No conversations yet</p>
              <p className="text-slate-600 text-xs mt-1">Start chatting to see history here</p>
            </div>
          ) : (
            groupOrder.map(group => {
              const items = groups[group];
              if (!items) return null;
              return (
                <div key={group}>
                  <p className="text-slate-600 text-[11px] font-semibold uppercase tracking-wider px-2 mb-1">{group}</p>
                  <div className="space-y-0.5">
                    {items.map(conv => (
                      <button
                        key={conv.id}
                        onClick={() => onSelect(conv.id)}
                        className={`group w-full flex items-center gap-2 rounded-lg px-2 py-2 text-left transition-all duration-150 ${
                          activeId === conv.id
                            ? 'bg-slate-700/60 text-white'
                            : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                        }`}
                      >
                        <MessageSquare className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs truncate leading-5">{conv.title}</p>
                          <p className="text-[10px] text-slate-600">{timeAgo(conv.updated_at)}</p>
                        </div>
                        {activeId === conv.id && (
                          <ChevronRight className="w-3 h-3 text-emerald-500 shrink-0" />
                        )}
                        <button
                          onClick={e => handleDelete(e, conv.id)}
                          className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition-all p-0.5 rounded"
                          title="Delete"
                        >
                          {deleting === conv.id
                            ? <Loader2 className="w-3 h-3 animate-spin" />
                            : <Trash2 className="w-3 h-3" />
                          }
                        </button>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="p-3 border-t border-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-300 transition-colors"
      >
        {collapsed ? <PanelLeft className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
      </button>
    </aside>
  );
}
