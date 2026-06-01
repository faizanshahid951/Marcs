'use client';

interface MessageBubbleProps {
  role: 'user' | 'assistant';
  content: string;
}

export default function MessageBubble({ role, content }: MessageBubbleProps) {
  const isUser = role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end mb-4">
        <div
          className="max-w-[78%] rounded-2xl rounded-br-sm px-4 py-3 text-sm whitespace-pre-wrap text-white"
          style={{
            background: 'linear-gradient(135deg, rgba(34,211,238,0.85) 0%, rgba(167,139,250,0.85) 100%)',
            boxShadow: '0 4px 20px rgba(34,211,238,0.2)',
          }}
        >
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start mb-4 gap-3">
      <div
        className="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-xs mt-0.5"
        style={{
          background: 'linear-gradient(135deg, rgba(251,113,133,0.2), rgba(167,139,250,0.2))',
          border: '1px solid rgba(251,113,133,0.3)',
          color: '#fb7185',
        }}
      >
        AI
      </div>
      <div
        className="max-w-[78%] rounded-2xl rounded-bl-sm px-4 py-3 text-sm whitespace-pre-wrap text-slate-200 leading-relaxed"
        style={{
          background: 'rgba(12, 18, 36, 0.9)',
          border: '1px solid rgba(120, 140, 200, 0.15)',
          boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
        }}
      >
        {content}
      </div>
    </div>
  );
}
