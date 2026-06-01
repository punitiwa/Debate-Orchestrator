import type { AgentPersona } from '../types';

interface AgentCardProps {
  agent: AgentPersona;
  isSelected?: boolean;
  isSpeaking?: boolean;
  onClick?: () => void;
  selectable?: boolean;
}

export function AgentCard({ agent, isSelected, isSpeaking, onClick, selectable }: AgentCardProps) {
  const borderStyle = isSelected || isSpeaking
    ? { borderColor: agent.colorHex }
    : { borderColor: '#2d2d3a' };

  const glowStyle = isSpeaking
    ? { boxShadow: `0 0 24px 4px ${agent.colorHex}55` }
    : isSelected
    ? { boxShadow: `0 0 12px 2px ${agent.colorHex}33` }
    : {};

  return (
    <div
      onClick={onClick}
      style={{ ...borderStyle, ...glowStyle }}
      className={[
        'relative rounded-xl border-2 p-4 transition-all duration-300',
        selectable ? 'cursor-pointer hover:border-opacity-80 select-none' : '',
        isSpeaking ? 'agent-glow' : '',
        isSelected ? 'bg-gray-800/60' : 'bg-gray-900/60',
      ].join(' ')}
    >
      {isSpeaking && (
        <div className="absolute top-3 right-3 flex items-end gap-[3px] h-5">
          <div
            className="sound-bar-1 w-[3px] rounded-sm"
            style={{ backgroundColor: agent.colorHex }}
          />
          <div
            className="sound-bar-2 w-[3px] rounded-sm"
            style={{ backgroundColor: agent.colorHex }}
          />
          <div
            className="sound-bar-3 w-[3px] rounded-sm"
            style={{ backgroundColor: agent.colorHex }}
          />
        </div>
      )}

      {selectable && isSelected && (
        <div
          className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
          style={{ backgroundColor: agent.colorHex }}
        >
          ✓
        </div>
      )}

      <div className="text-3xl mb-2">{agent.emoji}</div>
      <div className="font-bold text-white text-sm mb-1">{agent.name}</div>
      <div className="text-gray-400 text-xs leading-snug">{agent.tagline}</div>
    </div>
  );
}
