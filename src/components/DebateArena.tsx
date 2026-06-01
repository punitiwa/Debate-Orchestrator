import { useEffect, useRef } from 'react';
import type { DebateState } from '../types';
import { AGENTS } from '../lib/agents';
import { AgentCard } from './AgentCard';

interface DebateArenaProps {
  state: DebateState;
  onReset: () => void;
}

export function DebateArena({ state, onReset }: DebateArenaProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const { topic, selectedAgents, totalRounds, currentRound, currentSpeakerIndex, messages, isStreaming, streamingContent } = state;

  const currentAgentId = selectedAgents[currentSpeakerIndex];
  const currentAgent = currentAgentId ? AGENTS[currentAgentId] : null;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, streamingContent]);

  const totalTurns = selectedAgents.length * totalRounds;
  const completedTurns = messages.length;
  const progress = Math.min((completedTurns / totalTurns) * 100, 100);

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Status bar */}
      <div className="sticky top-0 z-10 bg-gray-950/95 backdrop-blur border-b border-gray-800">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4 mb-2">
            <div className="flex-1 min-w-0">
              <div className="text-xs text-gray-500 font-mono uppercase tracking-wider mb-0.5">Topic</div>
              <div className="text-sm text-white font-medium truncate">{topic}</div>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <div className="text-center">
                <div className="text-xs text-gray-500 font-mono uppercase tracking-wider">Round</div>
                <div className="text-lg font-black text-white">{currentRound}<span className="text-gray-600 text-sm font-normal">/{totalRounds}</span></div>
              </div>
              {currentAgent && (
                <div className="flex items-center gap-2 bg-gray-900 border border-gray-800 rounded-lg px-3 py-1.5">
                  <span className="text-xl">{currentAgent.emoji}</span>
                  <div>
                    <div className="text-xs text-gray-500">Speaking</div>
                    <div className="text-xs font-semibold text-white">{currentAgent.name}</div>
                  </div>
                  {isStreaming && (
                    <div className="flex items-end gap-[2px] h-4 ml-1">
                      <div className="sound-bar-1 w-[2px] rounded-sm" style={{ backgroundColor: currentAgent.colorHex }} />
                      <div className="sound-bar-2 w-[2px] rounded-sm" style={{ backgroundColor: currentAgent.colorHex }} />
                      <div className="sound-bar-3 w-[2px] rounded-sm" style={{ backgroundColor: currentAgent.colorHex }} />
                    </div>
                  )}
                </div>
              )}
              <button
                onClick={onReset}
                className="text-xs text-gray-600 hover:text-gray-400 border border-gray-800 hover:border-gray-600 px-2 py-1 rounded transition-colors"
              >
                ✕ Quit
              </button>
            </div>
          </div>
          {/* Progress bar */}
          <div className="h-0.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #6366f1, #a855f7)' }}
            />
          </div>
        </div>
      </div>

      {/* Agent roster */}
      <div className="border-b border-gray-800/50 bg-gray-950">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {selectedAgents.map((id, idx) => (
              <AgentCard
                key={id}
                agent={AGENTS[id]}
                isSpeaking={isStreaming && idx === currentSpeakerIndex}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 space-y-4">
        {messages.map((msg, i) => {
          const agent = AGENTS[msg.agentId];
          return (
            <div key={i} className="fade-in-up">
              <div className="flex items-baseline gap-2 mb-1.5">
                <span className="text-base">{agent.emoji}</span>
                <span className="text-sm font-bold" style={{ color: agent.colorHex }}>
                  {agent.name}
                </span>
                <span className="text-xs text-gray-600 font-mono">Round {msg.round}</span>
              </div>
              <div
                className="bg-gray-900/70 rounded-r-xl rounded-bl-xl p-4 text-sm text-gray-200 leading-relaxed border-l-2"
                style={{ borderLeftColor: agent.colorHex }}
              >
                {msg.content}
              </div>
            </div>
          );
        })}

        {/* Streaming message */}
        {isStreaming && currentAgent && (
          <div className="fade-in-up">
            <div className="flex items-baseline gap-2 mb-1.5">
              <span className="text-base">{currentAgent.emoji}</span>
              <span className="text-sm font-bold" style={{ color: currentAgent.colorHex }}>
                {currentAgent.name}
              </span>
              <span className="text-xs text-gray-600 font-mono">Round {currentRound}</span>
            </div>
            <div
              className="bg-gray-900/70 rounded-r-xl rounded-bl-xl p-4 text-sm text-gray-200 leading-relaxed border-l-2"
              style={{ borderLeftColor: currentAgent.colorHex }}
            >
              {streamingContent || <span className="text-gray-600">Composing argument...</span>}
              {streamingContent && <span className="cursor-blink" />}
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
