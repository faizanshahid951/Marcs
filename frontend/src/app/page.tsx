'use client';

import { useAuth } from '@/context/AuthContext';
import ChatSidebar from '@/components/chat/ChatSidebar';
import ChatWindow from '@/components/chat/ChatWindow';
import MacrsLogo from '@/components/ui/MacrsLogo';
import { useState } from 'react';

export default function HomePage() {
  const { user, loading, logout } = useAuth();
  const [sessionId, setSessionId] = useState<string | null>(null);

  if (loading || !user) {
    return (
      <div className="macrs-bg flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-12 h-12 rounded-full border-2 border-transparent animate-spin"
            style={{ borderTopColor: '#22d3ee', borderRightColor: '#a78bfa' }}
          />
          <p className="text-slate-400 text-sm tracking-widest uppercase">Initializing MACRS</p>
        </div>
      </div>
    );
  }

  return (
    <div className="macrs-bg flex h-screen overflow-hidden">
      <ChatSidebar
        userId={user.id}
        activeSessionId={sessionId}
        onSelectSession={setSessionId}
        onNewSession={setSessionId}
      />
      <div className="flex flex-col flex-1 min-w-0">
        <header
          className="flex items-center justify-between px-6 py-3.5 glass-panel"
          style={{ borderBottom: '1px solid rgba(120,140,200,0.1)', borderTop: 'none', borderLeft: 'none', borderRight: 'none' }}
        >
          <MacrsLogo />
          <div className="flex items-center gap-4">
            <div
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs"
              style={{
                background: 'rgba(52,211,153,0.1)',
                border: '1px solid rgba(52,211,153,0.25)',
                color: '#34d399',
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              5 Agents Online
            </div>
            <div className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{
                  background: 'linear-gradient(135deg, #a78bfa, #fb7185)',
                }}
              >
                {user.username.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm text-slate-300 hidden sm:block">{user.username}</span>
              <button
                onClick={logout}
                className="text-xs text-slate-500 hover:text-rose-400 transition-colors px-2 py-1 rounded-lg hover:bg-rose-400/10"
              >
                Sign out
              </button>
            </div>
          </div>
        </header>
        <ChatWindow sessionId={sessionId} />
      </div>
    </div>
  );
}
