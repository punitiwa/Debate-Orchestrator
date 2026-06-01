import OpenAI from 'openai';

function getClient(): OpenAI {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
  if (!apiKey) {
    throw new Error('VITE_OPENAI_API_KEY environment variable is not set.');
  }
  return new OpenAI({ apiKey, dangerouslyAllowBrowser: true });
}

let _client: OpenAI | null = null;
function client(): OpenAI {
  if (!_client) _client = getClient();
  return _client;
}

export async function streamAgentResponse(
  systemPrompt: string,
  userMessage: string,
  onChunk: (text: string) => void,
  onDone: (fullText: string) => void,
  onError: (error: Error) => void
): Promise<void> {
  let fullText = '';

  try {
    const stream = await client().chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      max_tokens: 350,
      stream: true,
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content ?? '';
      if (delta) {
        fullText += delta;
        onChunk(delta);
      }
    }

    onDone(fullText);
  } catch (err) {
    onError(err instanceof Error ? err : new Error(String(err)));
  }
}

export async function callOpenAIJson(
  systemPrompt: string,
  userMessage: string,
  maxTokens = 1500
): Promise<string> {
  const response = await client().chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    max_tokens: maxTokens,
    response_format: { type: 'json_object' },
  });

  return response.choices[0]?.message?.content ?? '';
}
