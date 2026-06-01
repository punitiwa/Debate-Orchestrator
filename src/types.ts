export type AgentId = 'rationalist' | 'humanist' | 'contrarian' | 'pragmatist';

export interface AgentPersona {
  id: AgentId;
  name: string;
  emoji: string;
  tagline: string;
  colorHex: string;
  systemPrompt: string;
}

export interface DebateMessage {
  agentId: AgentId;
  agentName: string;
  round: number;
  content: string;
}

export interface AgentScore {
  name: string;
  logic: number;
  evidence: number;
  rhetoric: number;
  overall: number;
  summary: string;
}

export interface JudgeVerdict {
  winner: string;
  winnerReason: string;
  agentScores: AgentScore[];
  keyMoments: string[];
  conclusion: string;
  unansweredQuestions: string[];
}

export type DebatePhase = 'setup' | 'debate' | 'judging' | 'results';

export interface DebateState {
  phase: DebatePhase;
  topic: string;
  selectedAgents: AgentId[];
  totalRounds: number;
  currentRound: number;
  currentSpeakerIndex: number;
  messages: DebateMessage[];
  verdict: JudgeVerdict | null;
  error: string | null;
  isStreaming: boolean;
  streamingContent: string;
}
