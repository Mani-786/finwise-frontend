import { useState, useRef, useEffect } from 'react';
import { MoreVertical, Settings, LogOut, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface Props {
  conversationTitle: string | null;
}

export default function Header({ conversationTitle }: Props) {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
  const initials = displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <>
      <header className="flex items-center justify-between px-5 py-3 border-b border-slate-800 bg-[#0d1117]/90 backdrop-blur-sm shrink-0">
        {/* Left: title */}
        <div className="flex items-center gap-2 min-w-0">
          {conversationTitle ? (
            <h1 className="text-sm font-medium text-slate-200 truncate max-w-xs">{conversationTitle}</h1>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-sm text-slate-400">New Conversation</span>
            </div>
          )}
        </div>

        {/* Right: user + 3-dot menu */}
        <div className="flex items-center gap-3">
          {/* User pill */}
          <div className="hidden sm:flex items-center gap-2 bg-slate-800/60 border border-slate-700/50 rounded-full px-3 py-1.5">
            <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
              <span className="text-[9px] font-bold text-emerald-400">{initials}</span>
            </div>
            <span className="text-xs text-slate-300 max-w-[100px] truncate">{displayName}</span>
          </div>

          {/* 3-dot menu */}
          <div ref={menuRef} className="relative">
            <button
              onClick={() => setOpen(o => !o)}
              className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all duration-200"
              aria-label="Menu"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {open && (
              <div className="absolute right-0 top-10 w-52 bg-[#1a2233] border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden z-50">
                {/* User info top */}
                <div className="px-4 py-3 border-b border-slate-700/50">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center">
                      <span className="text-xs font-bold text-emerald-400">{initials}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{displayName}</p>
                      <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
                    </div>
                  </div>
                </div>

                {/* Menu items */}
                <div className="p-1.5 space-y-0.5">
                  <button
                    onClick={() => {
                      setOpen(false);
                      setShowSettings(true);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-300 hover:bg-slate-700/50 hover:text-white text-sm transition-all"
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                    Settings
                  </button>

                  <div className="h-px bg-slate-700/50 my-1" />

                  <button
                    onClick={() => {
                      setOpen(false);
                      signOut();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-red-400 hover:bg-red-500/10 text-sm transition-all"
                  >
                    <LogOut className="w-4 h-4" />
                    Log Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Settings modal */}
      {showSettings && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowSettings(false)}
        >
          <div
            className="bg-[#111827] border border-slate-700/50 rounded-2xl p-6 w-full max-w-md shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-xl bg-slate-700 flex items-center justify-center">
                <Settings className="w-4 h-4 text-slate-300" />
              </div>
              <h2 className="text-lg font-semibold text-white">Settings</h2>
            </div>

            <div className="space-y-5">
              <div>
                <label className="text-sm font-medium text-slate-300 block mb-1">Account</label>
                <div className="flex items-center gap-3 bg-slate-800/60 border border-slate-700/40 rounded-xl p-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center">
                    <User className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-sm text-white">{displayName}</p>
                    <p className="text-xs text-slate-500">{user?.email}</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-300 block mb-1">Python API Server</label>
                <div className="bg-slate-800/60 border border-slate-700/40 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="text-xs text-emerald-400 font-medium">Ready</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    API endpoint:{' '}
                    <code className="text-slate-400 bg-slate-700/50 rounded px-1">http://localhost:8000/chat</code>
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowSettings(false)}
              className="mt-6 w-full py-2.5 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium rounded-xl transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
