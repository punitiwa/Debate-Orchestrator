import { useDebate } from './hooks/useDebate';
import { Setup } from './components/Setup';
import { DebateArena } from './components/DebateArena';
import { Results } from './components/Results';

export default function App() {
  const { state, startDebate, reset } = useDebate();

  if (state.phase === 'setup') {
    return <Setup onStart={(topic, agents, rounds) => startDebate(topic, agents, rounds)} error={state.error} />;
  }

  if (state.phase === 'debate') {
    return <DebateArena state={state} onReset={reset} />;
  }

  if (state.phase === 'judging' || state.phase === 'results') {
    return <Results state={state} onReset={reset} />;
  }

  return null;
}
