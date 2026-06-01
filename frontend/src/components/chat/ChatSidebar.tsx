'use client';

import { useCallback, useEffect, useState } from 'react';
import MacrsLogo from '@/components/ui/MacrsLogo';
import { AGENT_CONFIG, AGENT_ORDER } from './AgentActivityPanel';

interface ChatSession {
  session_id: string;
  user_id: string;
  title: string;
}

interface ChatSidebarProps {
  userId: string;
  activeSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
  onNewSession: (sessionId: string) => void;
}

export default function ChatSidebar({
  userId,
  activeSessionId,
  onSelectSession,
  onNewSession,
}: ChatSidebarProps) {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [loading, setLoading] = useState(true);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch(`${apiUrl}/chat/sessions/${userId}`);
      if (res.ok) {
        const data = await res.json();
        setSessions(data);
        if (!activeSessionId && data.length > 0) {
          onSelectSession(data[0].session_id);
        }
      }
    } catch {
      // Backend may be offline
    } finally {
      setLoading(false);
    }
  }, [apiUrl, userId, activeSessionId, onSelectSession]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const createSession = async () => {
    try {
      const res = await fetch(`${apiUrl}/chat/sessions?user_id=${userId}`, {
        method: 'POST',
      });
      if (res.ok) {
        const session = await res.json();
        setSessions((prev) => [session, ...prev]);
        onNewSession(session.session_id);
      }
    } catch {
      const localId = crypto.randomUUID();
      setSessions((prev) => [
        { session_id: localId, user_id: userId, title: 'New Chat' },
        ...prev,
      ]);
      onNewSession(localId);
    }
  };

  return (
    <aside
      className="w-72 flex flex-col shrink-0 glass-panel"
      style={{ borderRight: '1px solid rgba(120,140,200,0.12)' }}
    >
      <div className="p-5" style={{ borderBottom: '1px solid rgba(120,140,200,0.1)' }}>
        <MacrsLogo size="sm" />
      </div>

      <div className="p-4">
        <button
          onClick={createSession}
          className="w-full btn-glow text-white text-sm font-semibold py-3 rounded-xl"
          style={{ fontFamily: 'var(--font-syne)' }}
        >
          + New Session
        </button>
      </div>

      {/* Agent legend */}
      <div className="px-4 pb-3">
        <p className="text-[10px] uppercase tracking-[0.15em] text-slate-500 mb-2 px-1">Agent Pipeline</p>
        <div className="flex flex-wrap gap-1.5">
          {AGENT_ORDER.map((id) => (
            <span
              key={id}
              className="text-[10px] px-2 py-0.5 rounded-full font-medium"
              style={{
                background: `${AGENT_CONFIG[id].color}15`,
                color: AGENT_CONFIG[id].color,
                border: `1px solid ${AGENT_CONFIG[id].color}30`,
              }}
            >
              {AGENT_CONFIG[id].icon} {AGENT_CONFIG[id].label}
            </span>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-4 scrollbar-thin">
        <p className="text-[10px] uppercase tracking-[0.15em] text-slate-500 mb-2 px-2">History</p>
        {loading ? (
          <p className="text-slate-500 text-sm px-3 py-2 animate-pulse">Loading...</p>
        ) : sessions.length === 0 ? (
          <p className="text-slate-600 text-sm px-3 py-2">No sessions yet</p>
        ) : (
          sessions.map((session) => {
            const isActive = activeSessionId === session.session_id;
            return (
              <button
                key={session.session_id}
                onClick={() => onSelectSession(session.session_id)}
                className="w-full text-left px-3 py-2.5 rounded-xl text-sm mb-1 transition-all truncate"
                style={{
                  background: isActive ? 'rgba(34,211,238,0.1)' : 'transparent',
                  border: isActive ? '1px solid rgba(34,211,238,0.25)' : '1px solid transparent',
                  color: isActive ? '#e2e8f0' : '#64748b',
                }}
              >
                <span className="mr-1.5 opacity-60">{isActive ? '▸' : '○'}</span>
                {session.title || 'New Chat'}
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
