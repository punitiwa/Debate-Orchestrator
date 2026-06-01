import type { DebateMessage, JudgeVerdict } from '../types';
import { callOpenAIJson } from './openai';

const JUDGE_SYSTEM_PROMPT = `You are an impartial and rigorous debate judge. Analyze the full transcript and return ONLY a valid JSON object with this exact structure:

{
  "winner": "exact agent name string, or the word Draw",
  "winnerReason": "2-3 sentences explaining who won and specifically why they were most persuasive",
  "agentScores": [
    {
      "name": "exact agent name",
      "logic": 7,
      "evidence": 6,
      "rhetoric": 8,
      "overall": 7,
      "summary": "1-2 sentence assessment of this debater's performance"
    }
  ],
  "keyMoments": [
    "description of key moment 1 with specific content",
    "description of key moment 2",
    "description of key moment 3"
  ],
  "conclusion": "3-4 sentence synthesis of what the debate revealed about the topic, what was resolved, and what remains contested",
  "unansweredQuestions": [
    "important question left unresolved",
    "another unresolved question",
    "a third open question"
  ]
}

Score each dimension 1-10. Be analytical and specific. Reference actual arguments from the debate. The agentScores array must contain one entry per debater who appeared in the transcript.`;

export async function judgeDebate(
  topic: string,
  messages: DebateMessage[]
): Promise<JudgeVerdict> {
  const transcript = messages
    .map((m) => `[${m.agentName} — Round ${m.round}]:\n${m.content}`)
    .join('\n\n---\n\n');

  const userMessage = `Debate Topic: "${topic}"\n\nFull Transcript:\n\n${transcript}\n\nPlease render your verdict as JSON.`;

  const raw = await callOpenAIJson(JUDGE_SYSTEM_PROMPT, userMessage, 1800);

  try {
    return JSON.parse(raw) as JudgeVerdict;
  } catch {
    throw new Error('The judge returned malformed JSON. Try running the debate again.');
  }
}
