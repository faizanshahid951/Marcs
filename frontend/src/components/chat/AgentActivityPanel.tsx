'use client';

export type AgentId = 'planner' | 'research' | 'critic' | 'memory' | 'executor';
export type AgentStatus = 'idle' | 'working' | 'done';

export const AGENT_CONFIG: Record<
  AgentId,
  { label: string; workingLabel: string; color: string; icon: string }
> = {
  planner: {
    label: 'Planner',
    workingLabel: 'Mapping a step-by-step strategy...',
    color: '#a78bfa',
    icon: '◈',
  },
  research: {
    label: 'Research',
    workingLabel: 'Gathering facts and evidence...',
    color: '#22d3ee',
    icon: '◎',
  },
  critic: {
    label: 'Critic',
    workingLabel: 'Validating accuracy and clarity...',
    color: '#fbbf24',
    icon: '◉',
  },
  memory: {
    label: 'Memory',
    workingLabel: 'Reading & writing to the knowledge base...',
    color: '#34d399',
    icon: '◫',
  },
  executor: {
    label: 'Executor',
    workingLabel: 'Packaging the final response...',
    color: '#fb7185',
    icon: '◆',
  },
};

export const AGENT_ORDER: AgentId[] = ['planner', 'research', 'critic', 'memory', 'executor'];

interface AgentActivityPanelProps {
  question: string;
  agentStates: Record<AgentId, AgentStatus>;
  agentOutputs: Partial<Record<AgentId, string>>;
  isActive: boolean;
}

export default function AgentActivityPanel({
  question,
  agentStates,
  agentOutputs,
  isActive,
}: AgentActivityPanelProps) {
  const anyStarted = AGENT_ORDER.some((id) => agentStates[id] !== 'idle');
  if (!anyStarted) return null;

  const doneCount = AGENT_ORDER.filter((id) => agentStates[id] === 'done').length;

  return (
    <div className="mb-5 mr-auto max-w-[92%]">
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: 'rgba(8, 12, 28, 0.85)',
          border: '1px solid rgba(120, 140, 200, 0.15)',
          boxShadow: '0 8px 40px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04)',
        }}
      >
        {/* Header */}
        <div
          className="px-5 py-4 flex items-start justify-between gap-4"
          style={{ borderBottom: '1px solid rgba(120,140,200,0.1)' }}
        >
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`inline-block w-2 h-2 rounded-full ${isActive ? 'animate-pulse' : ''}`}
                style={{ background: isActive ? '#22d3ee' : '#34d399' }}
              />
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400"
                style={{ fontFamily: 'var(--font-syne), sans-serif' }}
              >
                {isActive ? 'Agents Working' : 'Pipeline Complete'}
              </p>
            </div>
            <p className="text-sm text-slate-300 leading-snug">
              <span className="text-slate-500">Q: </span>
              <span style={{ color: '#22d3ee' }}>&ldquo;{question}&rdquo;</span>
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-2xl font-bold text-gradient" style={{ fontFamily: 'var(--font-syne)' }}>
              {doneCount}/{AGENT_ORDER.length}
            </p>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider">agents done</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-0.5 bg-slate-800/80">
          <div
            className="h-full transition-all duration-700 ease-out"
            style={{
              width: `${(doneCount / AGENT_ORDER.length) * 100}%`,
              background: 'linear-gradient(90deg, #a78bfa, #22d3ee, #34d399)',
            }}
          />
        </div>

        {/* Agent cards */}
        <div className="p-4 space-y-2">
          {AGENT_ORDER.map((id, index) => {
            const cfg = AGENT_CONFIG[id];
            const status = agentStates[id];
            const output = agentOutputs[id];
            const isWorking = status === 'working';
            const isDone = status === 'done';
            const isWaiting = status === 'idle';

            return (
              <div key={id} className="relative flex gap-3">
                {/* Timeline connector */}
                {index < AGENT_ORDER.length - 1 && (
                  <div
                    className="absolute left-[18px] top-10 w-px h-[calc(100%+8px)]"
                    style={{
                      background: isDone
                        ? `linear-gradient(to bottom, ${cfg.color}80, transparent)`
                        : 'rgba(120,140,200,0.1)',
                    }}
                  />
                )}

                {/* Icon bubble */}
                <div
                  className={`relative z-10 w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-sm transition-all duration-300 ${
                    isWorking ? 'agent-shimmer' : ''
                  }`}
                  style={{
                    background: isWorking
                      ? `${cfg.color}20`
                      : isDone
                        ? `${cfg.color}15`
                        : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${isWorking || isDone ? cfg.color + '60' : 'rgba(120,140,200,0.1)'}`,
                    boxShadow: isWorking ? `0 0 16px ${cfg.color}30` : 'none',
                    color: isWaiting ? '#475569' : cfg.color,
                  }}
                >
                  {cfg.icon}
                  {isWorking && (
                    <span
                      className="absolute inset-0 rounded-xl animate-ping opacity-20"
                      style={{ background: cfg.color }}
                    />
                  )}
                </div>

                {/* Content */}
                <div
                  className="flex-1 rounded-xl px-4 py-3 mb-1 transition-all duration-300"
                  style={{
                    background: isWorking
                      ? `${cfg.color}08`
                      : isDone
                        ? 'rgba(255,255,255,0.02)'
                        : 'transparent',
                    border: `1px solid ${isWorking ? cfg.color + '30' : isDone ? cfg.color + '18' : 'rgba(120,140,200,0.06)'}`,
                    opacity: isWaiting ? 0.45 : 1,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-sm font-semibold"
                      style={{
                        fontFamily: 'var(--font-syne)',
                        color: isWaiting ? '#64748b' : cfg.color,
                      }}
                    >
                      {cfg.label} Agent
                    </span>
                    <span
                      className="text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-full"
                      style={{
                        background: isWorking
                          ? `${cfg.color}20`
                          : isDone
                            ? 'rgba(52,211,153,0.15)'
                            : 'rgba(120,140,200,0.08)',
                        color: isWorking ? cfg.color : isDone ? '#34d399' : '#475569',
                      }}
                    >
                      {isWorking ? 'Running' : isDone ? 'Done' : 'Queued'}
                    </span>
                  </div>

                  {isWorking && !output && (
                    <p className="mt-1.5 text-xs text-slate-400">{cfg.workingLabel}</p>
                  )}

                  {output && (
                    <div
                      className="mt-2 rounded-lg px-3 py-2 text-xs text-slate-300 whitespace-pre-wrap leading-relaxed"
                      style={{
                        background: 'rgba(0,0,0,0.35)',
                        border: `1px solid ${cfg.color}20`,
                      }}
                    >
                      {output}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function createInitialAgentStates(): Record<AgentId, AgentStatus> {
  return {
    planner: 'idle',
    research: 'idle',
    critic: 'idle',
    memory: 'idle',
    executor: 'idle',
  };
}
