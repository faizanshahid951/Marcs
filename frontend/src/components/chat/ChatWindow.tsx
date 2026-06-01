'use client';

import { useEffect, useRef, useState } from 'react';
import MessageBubble from './MessageBubble';
import FileUpload from './FileUpload';
import VoiceControls from './VoiceControls';
import AgentActivityPanel, {
  AgentId,
  AgentStatus,
  createInitialAgentStates,
  AGENT_CONFIG,
  AGENT_ORDER,
} from './AgentActivityPanel';

interface QuestionTurn {
  id: number;
  question: string;
  agentStates: Record<AgentId, AgentStatus>;
  agentOutputs: Partial<Record<AgentId, string>>;
  answer?: string;
  isActive: boolean;
}

interface ChatWindowProps {
  sessionId: string | null;
}

function parseAgentStatus(text: string): { agent: AgentId; status: AgentStatus } | null {
  if (!text.startsWith('AGENT_STATUS:')) return null;
  const [, agent, status] = text.split(':');
  const validAgents: AgentId[] = ['planner', 'research', 'critic', 'memory', 'executor'];
  const validStatuses: AgentStatus[] = ['idle', 'working', 'done'];
  if (!validAgents.includes(agent as AgentId) || !validStatuses.includes(status as AgentStatus)) {
    return null;
  }
  return { agent: agent as AgentId, status: status as AgentStatus };
}

function parseAgentOutput(text: string): { agent: AgentId; content: string } | null {
  if (!text.startsWith('AGENT_OUTPUT:')) return null;
  const body = text.slice('AGENT_OUTPUT:'.length);
  const newlineIndex = body.indexOf('\n');
  if (newlineIndex === -1) return null;
  const agent = body.slice(0, newlineIndex) as AgentId;
  const validAgents: AgentId[] = ['planner', 'research', 'critic', 'memory', 'executor'];
  if (!validAgents.includes(agent)) return null;
  return { agent, content: body.slice(newlineIndex + 1) };
}

export default function ChatWindow({ sessionId }: ChatWindowProps) {
  const [turns, setTurns] = useState<QuestionTurn[]>([]);
  const [input, setInput] = useState('');
  const [connected, setConnected] = useState(false);
  const [sending, setSending] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const turnIdRef = useRef(0);
  const activeTurnIdRef = useRef<number | null>(null);
  const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://127.0.0.1:8000/ws/chat';

  const updateActiveTurn = (updater: (turn: QuestionTurn) => QuestionTurn) => {
    const activeId = activeTurnIdRef.current;
    if (activeId === null) return;
    setTurns((prev) => prev.map((turn) => (turn.id === activeId ? updater(turn) : turn)));
  };

  useEffect(() => {
    setTurns([]);
    activeTurnIdRef.current = null;
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (!sessionId) return;

    const ws = new WebSocket(`${wsUrl}/${sessionId}`);
    wsRef.current = ws;
    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onerror = () => setConnected(false);

    ws.onmessage = (event) => {
      const text = event.data as string;
      const agentUpdate = parseAgentStatus(text);
      if (agentUpdate) {
        updateActiveTurn((turn) => ({
          ...turn,
          agentStates: { ...turn.agentStates, [agentUpdate.agent]: agentUpdate.status },
        }));
        return;
      }
      const agentOutput = parseAgentOutput(text);
      if (agentOutput) {
        updateActiveTurn((turn) => ({
          ...turn,
          agentOutputs: { ...turn.agentOutputs, [agentOutput.agent]: agentOutput.content },
        }));
        return;
      }
      if (text.startsWith('EXECUTOR_RESPONSE:') || text.startsWith('✅ Final MACRS Response:')) {
        const finalText = text
          .replace('EXECUTOR_RESPONSE:\n', '')
          .replace('✅ Final MACRS Response:\n', '')
          .trim();
        updateActiveTurn((turn) => ({ ...turn, answer: finalText, isActive: false }));
        activeTurnIdRef.current = null;
        setSending(false);
        return;
      }
      if (text.startsWith('❌ Error occurred:')) {
        updateActiveTurn((turn) => ({
          ...turn,
          answer: text.replace('❌ Error occurred: ', '').trim(),
          isActive: false,
        }));
        activeTurnIdRef.current = null;
        setSending(false);
      }
    };
    return () => ws.close();
  }, [sessionId, wsUrl]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns]);

  const sendMessage = () => {
    const text = input.trim();
    if (!text || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN || sending) return;
    turnIdRef.current += 1;
    const newTurn: QuestionTurn = {
      id: turnIdRef.current,
      question: text,
      agentStates: createInitialAgentStates(),
      agentOutputs: {},
      isActive: true,
    };
    activeTurnIdRef.current = newTurn.id;
    setTurns((prev) => [...prev, newTurn]);
    setInput('');
    setSending(true);
    wsRef.current.send(text);
  };

  if (!sessionId) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-slate-500 text-sm">Select or create a session to begin</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto px-6 py-6 scrollbar-thin">
        {turns.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            {/* Hero empty state */}
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center mb-6"
              style={{
                background: 'linear-gradient(135deg, rgba(34,211,238,0.15), rgba(167,139,250,0.15))',
                border: '1px solid rgba(34,211,238,0.25)',
                boxShadow: '0 0 60px rgba(34,211,238,0.1)',
              }}
            >
              <span className="text-3xl">🧠</span>
            </div>
            <h2
              className="text-2xl font-bold text-gradient mb-2"
              style={{ fontFamily: 'var(--font-syne)' }}
            >
              Ask Anything
            </h2>
            <p className="text-slate-400 text-sm max-w-sm mb-8 leading-relaxed">
              Five specialized agents collaborate in real-time — watch each one work, then get a
              refined answer.
            </p>

            {/* Agent preview chips */}
            <div className="flex flex-wrap justify-center gap-2 mb-8 max-w-md">
              {AGENT_ORDER.map((id) => (
                <div
                  key={id}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                  style={{
                    background: `${AGENT_CONFIG[id].color}12`,
                    border: `1px solid ${AGENT_CONFIG[id].color}30`,
                    color: AGENT_CONFIG[id].color,
                  }}
                >
                  <span>{AGENT_CONFIG[id].icon}</span>
                  {AGENT_CONFIG[id].label}
                </div>
              ))}
            </div>

            {!connected && (
              <div
                className="flex items-center gap-2 px-4 py-2 rounded-full text-xs"
                style={{
                  background: 'rgba(251,191,36,0.1)',
                  border: '1px solid rgba(251,191,36,0.25)',
                  color: '#fbbf24',
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                Connecting to backend on port 8000...
              </div>
            )}
            {connected && (
              <div
                className="flex items-center gap-2 px-4 py-2 rounded-full text-xs"
                style={{
                  background: 'rgba(52,211,153,0.1)',
                  border: '1px solid rgba(52,211,153,0.25)',
                  color: '#34d399',
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Connected — ready to go
              </div>
            )}
          </div>
        )}

        {turns.map((turn) => (
          <div key={turn.id} className="mb-8">
            <MessageBubble role="user" content={turn.question} />
            <AgentActivityPanel
              question={turn.question}
              agentStates={turn.agentStates}
              agentOutputs={turn.agentOutputs}
              isActive={turn.isActive}
            />
            {turn.answer && <MessageBubble role="assistant" content={turn.answer} />}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div
        className="p-4"
        style={{ borderTop: '1px solid rgba(120,140,200,0.1)', background: 'rgba(5,8,16,0.8)' }}
      >
        <div className="flex items-end gap-2 max-w-3xl mx-auto">
          <FileUpload onFileSelect={(f) => setInput((p) => (p ? `${p}\n` : '') + `[Attached: ${f.name}]`)} disabled={sending || !connected} />
          <VoiceControls
            onTranscript={(t) => setInput((p) => (p ? `${p} ${t}` : t))}
            disabled={sending || !connected}
          />
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder={connected ? 'Ask MACRS anything...' : 'Waiting for connection...'}
            disabled={!connected || sending}
            rows={1}
            className="flex-1 glass-input rounded-xl px-4 py-3 text-slate-100 text-sm resize-none disabled:opacity-40 placeholder:text-slate-600"
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || !connected || sending}
            className="btn-glow text-white px-5 py-3 rounded-xl text-sm font-semibold shrink-0"
            style={{ fontFamily: 'var(--font-syne)' }}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
