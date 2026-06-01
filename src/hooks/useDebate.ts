import { useState, useCallback, useRef } from 'react';
import type { DebateState, DebateMessage, AgentId } from '../types';
import { AGENTS } from '../lib/agents';
import { initOpenAI, streamAgentResponse } from '../lib/openai';
import { judgeDebate } from '../lib/judge';

const initialState: DebateState = {
  phase: 'setup',
  topic: '',
  selectedAgents: [],
  totalRounds: 3,
  currentRound: 1,
  currentSpeakerIndex: 0,
  messages: [],
  verdict: null,
  error: null,
  isStreaming: false,
  streamingContent: '',
};

export function useDebate() {
  const [state, setState] = useState<DebateState>(initialState);
  const messagesRef = useRef<DebateMessage[]>([]);
  const abortRef = useRef(false);

  const startDebate = useCallback(async (
    topic: string,
    selectedAgents: AgentId[],
    totalRounds: number,
    apiKey: string
  ) => {
    initOpenAI(apiKey);
    abortRef.current = false;
    messagesRef.current = [];

    setState({
      ...initialState,
      phase: 'debate',
      topic,
      selectedAgents,
      totalRounds,
      currentRound: 1,
      currentSpeakerIndex: 0,
    });

    for (let round = 1; round <= totalRounds; round++) {
      for (let speakerIdx = 0; speakerIdx < selectedAgents.length; speakerIdx++) {
        if (abortRef.current) return;

        const agentId = selectedAgents[speakerIdx];
        const agent = AGENTS[agentId];

        setState(prev => ({
          ...prev,
          currentRound: round,
          currentSpeakerIndex: speakerIdx,
          isStreaming: true,
          streamingContent: '',
        }));

        const transcript = messagesRef.current
          .map(m => `[${m.agentName} — Round ${m.round}]:\n${m.content}`)
          .join('\n\n---\n\n');

        const isFirst = messagesRef.current.length === 0;
        const userMessage = isFirst
          ? `Debate topic: "${topic}"\n\nYou are the first speaker. Present your opening position.`
          : `Debate topic: "${topic}"\n\nTranscript so far:\n\n${transcript}\n\n---\n\nYou are speaking in Round ${round}. Directly address and rebut specific arguments from the speakers above. Be pointed and advance your position.`;

        const ok = await new Promise<boolean>((resolve) => {
          streamAgentResponse(
            agent.systemPrompt,
            userMessage,
            (chunk) => {
              setState(prev => ({
                ...prev,
                streamingContent: prev.streamingContent + chunk,
              }));
            },
            (fullText) => {
              const msg: DebateMessage = {
                agentId,
                agentName: agent.name,
                round,
                content: fullText,
              };
              messagesRef.current = [...messagesRef.current, msg];
              setState(prev => ({
                ...prev,
                messages: [...messagesRef.current],
                isStreaming: false,
                streamingContent: '',
              }));
              resolve(true);
            },
            (error) => {
              setState(prev => ({
                ...prev,
                isStreaming: false,
                streamingContent: '',
                error: error.message,
                phase: 'setup',
              }));
              resolve(false);
            }
          );
        });

        if (!ok) return;
        await new Promise(r => setTimeout(r, 400));
      }
    }

    if (abortRef.current) return;

    setState(prev => ({ ...prev, phase: 'judging' }));

    try {
      const verdict = await judgeDebate(topic, messagesRef.current);
      setState(prev => ({ ...prev, phase: 'results', verdict }));
    } catch (err) {
      setState(prev => ({
        ...prev,
        phase: 'results',
        verdict: null,
        error: err instanceof Error ? err.message : 'Judge deliberation failed.',
      }));
    }
  }, []);

  const reset = useCallback(() => {
    abortRef.current = true;
    messagesRef.current = [];
    setState(initialState);
  }, []);

  return { state, startDebate, reset };
}
