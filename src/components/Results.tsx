import { useState } from 'react';
import type { DebateState } from '../types';
import { AGENTS } from '../lib/agents';

interface ResultsProps {
  state: DebateState;
  onReset: () => void;
}

function ScoreBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="score-bar h-full rounded-full"
          style={{ '--score-width': `${value * 10}%`, backgroundColor: color } as React.CSSProperties}
        />
      </div>
      <span className="text-xs font-mono text-gray-400 w-4">{value}</span>
    </div>
  );
}

export function Results({ state, onReset }: ResultsProps) {
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const { verdict, messages, topic, error } = state;

  if (state.phase === 'judging') {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
          <div className="text-xl font-bold mb-2">Judge is deliberating...</div>
          <div className="text-gray-500 text-sm">Analyzing {messages.length} arguments across {state.totalRounds} rounds</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-3xl mx-auto px-4 py-10">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-xs font-mono tracking-widest text-gray-500 uppercase mb-3">Debate Complete</div>
          <div className="text-gray-400 text-sm italic mb-1">"{topic}"</div>
        </div>

        {/* Error fallback */}
        {!verdict && error && (
          <div className="mb-8 p-4 rounded-lg border border-red-800 bg-red-950/40 text-red-300 text-sm">
            ⚠ Judge error: {error}
          </div>
        )}

        {verdict && (
          <>
            {/* Winner Banner */}
            <div className="winner-card mb-8 p-6 rounded-2xl border border-indigo-800/50 bg-gradient-to-br from-indigo-950/60 to-violet-950/60 text-center">
              <div className="text-xs font-mono tracking-widest text-indigo-400 uppercase mb-2">🏆 Winner</div>
              <div className="text-3xl font-black mb-1">
                {verdict.winner === 'Draw' ? 'DRAW' : verdict.winner}
              </div>
              {verdict.winner !== 'Draw' && (() => {
                const winnerEntry = Object.values(AGENTS).find(a => a.name === verdict.winner);
                return winnerEntry ? (
                  <div className="text-4xl mb-3">{winnerEntry.emoji}</div>
                ) : null;
              })()}
              <p className="text-gray-300 text-sm leading-relaxed max-w-xl mx-auto">{verdict.winnerReason}</p>
            </div>

            {/* Score Cards */}
            <div className="mb-8">
              <h2 className="text-xs font-mono tracking-widest text-gray-500 uppercase mb-4">Scorecards</h2>
              <div className="space-y-3">
                {verdict.agentScores.map((score, i) => {
                  const agent = Object.values(AGENTS).find(a => a.name === score.name);
                  const color = agent?.colorHex ?? '#6366f1';
                  return (
                    <div
                      key={i}
                      className="fade-in-up bg-gray-900 rounded-xl p-4 border border-gray-800"
                      style={{ animationDelay: `${i * 0.1}s` }}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-2xl">{agent?.emoji}</span>
                        <div className="flex-1">
                          <div className="font-bold text-sm text-white">{score.name}</div>
                          <div className="text-xs text-gray-500">{score.summary}</div>
                        </div>
                        <div
                          className="text-2xl font-black"
                          style={{ color }}
                        >
                          {score.overall}
                          <span className="text-xs text-gray-600 font-normal">/10</span>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="grid grid-cols-3 gap-3 text-xs text-gray-500 mb-1">
                          <span>Logic</span>
                          <span>Evidence</span>
                          <span>Rhetoric</span>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                          <ScoreBar value={score.logic} color={color} />
                          <ScoreBar value={score.evidence} color={color} />
                          <ScoreBar value={score.rhetoric} color={color} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Key Moments */}
            <div className="mb-8">
              <h2 className="text-xs font-mono tracking-widest text-gray-500 uppercase mb-4">Key Moments</h2>
              <div className="space-y-2">
                {verdict.keyMoments.map((moment, i) => (
                  <div
                    key={i}
                    className="fade-in-up flex gap-3 bg-gray-900/60 rounded-lg p-3 border border-gray-800/50"
                    style={{ animationDelay: `${0.4 + i * 0.1}s` }}
                  >
                    <span className="text-indigo-500 font-mono text-sm shrink-0">{i + 1}.</span>
                    <p className="text-sm text-gray-300 leading-relaxed">{moment}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Conclusion */}
            <div className="mb-8 p-5 rounded-xl bg-gray-900/40 border border-gray-800">
              <h2 className="text-xs font-mono tracking-widest text-gray-500 uppercase mb-3">Judge's Synthesis</h2>
              <p className="text-gray-300 text-sm leading-relaxed">{verdict.conclusion}</p>
            </div>

            {/* Unanswered Questions */}
            <div className="mb-8">
              <h2 className="text-xs font-mono tracking-widest text-gray-500 uppercase mb-3">Open Questions</h2>
              <ul className="space-y-2">
                {verdict.unansweredQuestions.map((q, i) => (
                  <li key={i} className="flex gap-3 text-sm text-gray-400">
                    <span className="text-gray-600 shrink-0">?</span>
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {/* Full Transcript */}
        <div className="mb-8 border border-gray-800 rounded-xl overflow-hidden">
          <button
            onClick={() => setTranscriptOpen(v => !v)}
            className="w-full flex items-center justify-between px-5 py-4 text-sm text-gray-400 hover:text-white hover:bg-gray-900/50 transition-colors"
          >
            <span className="font-mono tracking-wider uppercase text-xs">Full Transcript</span>
            <span className="text-lg">{transcriptOpen ? '▲' : '▼'}</span>
          </button>
          {transcriptOpen && (
            <div className="border-t border-gray-800 px-5 py-4 space-y-5 bg-gray-950/50">
              {messages.map((msg, i) => {
                const agent = AGENTS[msg.agentId];
                return (
                  <div key={i}>
                    <div className="flex items-baseline gap-2 mb-1.5">
                      <span>{agent.emoji}</span>
                      <span className="text-sm font-bold" style={{ color: agent.colorHex }}>{agent.name}</span>
                      <span className="text-xs text-gray-600 font-mono">Round {msg.round}</span>
                    </div>
                    <div
                      className="text-sm text-gray-400 leading-relaxed border-l-2 pl-3"
                      style={{ borderLeftColor: agent.colorHex + '80' }}
                    >
                      {msg.content}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* New Debate */}
        <button
          onClick={onReset}
          className="w-full py-4 rounded-xl font-black text-lg tracking-wide bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-900/40 transition-all active:scale-[0.99]"
        >
          ⚔ NEW DEBATE
        </button>
      </div>
    </div>
  );
}
