import OpenAI from 'openai';

let client: OpenAI | null = null;

export function initOpenAI(apiKey: string) {
  client = new OpenAI({ apiKey, dangerouslyAllowBrowser: true });
}

export async function streamAgentResponse(
  systemPrompt: string,
  userMessage: string,
  onChunk: (text: string) => void,
  onDone: (fullText: string) => void,
  onError: (error: Error) => void
): Promise<void> {
  if (!client) {
    onError(new Error('OpenAI client not initialized. Please enter your API key.'));
    return;
  }

  let fullText = '';

  try {
    const stream = await client.chat.completions.create({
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
  if (!client) {
    throw new Error('OpenAI client not initialized. Please enter your API key.');
  }

  const response = await client.chat.completions.create({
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
