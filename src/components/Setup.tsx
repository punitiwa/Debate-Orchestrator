import { useState, useEffect } from 'react';
import type { AgentId } from '../types';
import { AGENTS, AGENT_ORDER } from '../lib/agents';
import { AgentCard } from './AgentCard';

interface SetupProps {
  onStart: (topic: string, agents: AgentId[], rounds: number, apiKey: string) => void;
  error?: string | null;
}

const ROUND_OPTIONS = [3, 5, 7];

export function Setup({ onStart, error }: SetupProps) {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('debate_api_key') ?? '');
  const [showKey, setShowKey] = useState(false);
  const [topic, setTopic] = useState('');
  const [selectedAgents, setSelectedAgents] = useState<AgentId[]>(['rationalist', 'humanist']);
  const [rounds, setRounds] = useState(3);

  useEffect(() => {
    if (apiKey) localStorage.setItem('debate_api_key', apiKey);
  }, [apiKey]);

  function toggleAgent(id: AgentId) {
    setSelectedAgents(prev => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev;
        return prev.filter(a => a !== id);
      }
      if (prev.length >= 4) return prev;
      return [...prev, id];
    });
  }

  const canStart = topic.trim().length > 0 && selectedAgents.length >= 2 && apiKey.trim().length > 0;

  const EXAMPLE_TOPICS = [
    'AI will eliminate more jobs than it creates',
    'Universal Basic Income is inevitable',
    'Social media does more harm than good',
    'Nuclear energy is essential for climate goals',
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-3xl mx-auto px-4 py-10">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-block text-xs font-mono tracking-widest text-gray-500 uppercase mb-4 border border-gray-800 px-3 py-1 rounded-full">
            Multi-Agent AI
          </div>
          <h1 className="text-5xl font-black tracking-tight mb-3 bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
            DEBATE ARENA
          </h1>
          <p className="text-gray-500 text-sm">
            Watch four AI personas clash over any topic. A judge delivers the final verdict.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 rounded-lg border border-red-800 bg-red-950/40 text-red-300 text-sm">
            ⚠ {error}
          </div>
        )}

        {/* API Key */}
        <div className="mb-8">
          <label className="block text-xs font-mono tracking-wider text-gray-400 uppercase mb-2">
            OpenAI API Key
          </label>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              placeholder="sk-..."
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 pr-12 text-sm font-mono text-white placeholder-gray-600 focus:outline-none focus:border-gray-500 transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowKey(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors text-xs"
            >
              {showKey ? 'HIDE' : 'SHOW'}
            </button>
          </div>
          <p className="text-xs text-gray-600 mt-1">Stored in localStorage. Never sent anywhere except OpenAI.</p>
        </div>

        {/* Topic */}
        <div className="mb-8">
          <label className="block text-xs font-mono tracking-wider text-gray-400 uppercase mb-2">
            Debate Topic
          </label>
          <input
            type="text"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder="Enter a topic to debate..."
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-gray-500 transition-colors"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            {EXAMPLE_TOPICS.map(t => (
              <button
                key={t}
                onClick={() => setTopic(t)}
                className="text-xs text-gray-500 hover:text-gray-300 bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 px-2 py-1 rounded transition-all"
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Agent Selection */}
        <div className="mb-8">
          <div className="flex items-baseline justify-between mb-3">
            <label className="text-xs font-mono tracking-wider text-gray-400 uppercase">
              Select Debaters
            </label>
            <span className="text-xs text-gray-600">
              {selectedAgents.length}/4 selected (min 2)
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {AGENT_ORDER.map(id => (
              <AgentCard
                key={id}
                agent={AGENTS[id]}
                isSelected={selectedAgents.includes(id)}
                onClick={() => toggleAgent(id)}
                selectable
              />
            ))}
          </div>
        </div>

        {/* Round Picker */}
        <div className="mb-10">
          <label className="block text-xs font-mono tracking-wider text-gray-400 uppercase mb-3">
            Number of Rounds
          </label>
          <div className="flex gap-3">
            {ROUND_OPTIONS.map(r => (
              <button
                key={r}
                onClick={() => setRounds(r)}
                style={rounds === r ? { borderColor: '#6366f1', color: '#a5b4fc' } : {}}
                className={[
                  'flex-1 py-3 rounded-lg border-2 text-sm font-bold transition-all',
                  rounds === r
                    ? 'bg-indigo-950/50'
                    : 'border-gray-800 text-gray-500 hover:border-gray-600 hover:text-gray-300 bg-gray-900',
                ].join(' ')}
              >
                {r} Rounds
              </button>
            ))}
          </div>
        </div>

        {/* Start Button */}
        <button
          onClick={() => canStart && onStart(topic.trim(), selectedAgents, rounds, apiKey.trim())}
          disabled={!canStart}
          className={[
            'w-full py-4 rounded-xl font-black text-lg tracking-wide transition-all duration-200',
            canStart
              ? 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-900/40 hover:shadow-indigo-800/60 active:scale-[0.99]'
              : 'bg-gray-800 text-gray-600 cursor-not-allowed',
          ].join(' ')}
        >
          {canStart ? '⚔ BEGIN DEBATE' : 'Enter topic, select 2+ agents, and add API key'}
        </button>

        <p className="text-center text-xs text-gray-700 mt-4">
          {selectedAgents.length} agents × {rounds} rounds = {selectedAgents.length * rounds} total turns
        </p>
      </div>
    </div>
  );
}
