import { GoogleGenAI } from '@google/genai';

const MODEL_NAME = 'gemini-helium';

let cachedClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets to run live AI agents.'
    );
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedClient;
}

export function extractGroundedSources(interaction: unknown): Array<{ url: string; title?: string }> {
  const sources: Array<{ url: string; title?: string }> = [];
  const seen = new Set<string>();
  const steps = (interaction as { steps?: Array<{ type?: string; content?: Array<{ type?: string; annotations?: Array<{ type?: string; url?: string; title?: string }> }> }> })?.steps ?? [];
  for (const step of steps) {
    if (step.type === 'model_output') {
      for (const block of step.content ?? []) {
        if (block.type === 'text') {
          for (const ann of block.annotations ?? []) {
            if (ann.type === 'url_citation' && ann.url && !seen.has(ann.url)) {
              seen.add(ann.url);
              sources.push({ url: ann.url, title: ann.title });
            }
          }
        }
      }
    }
  }
  return sources;
}

export async function runTextInteraction(params: {
  prompt: string;
  systemInstruction: string;
  useSearch?: boolean;
  thinkingLevel?: 'minimal' | 'low' | 'medium' | 'high';
}): Promise<{ text: string; sources: Array<{ url: string; title?: string }> }> {
  const ai = getAiClient();
  const interaction = await ai.interactions.create({
    model: MODEL_NAME,
    input: params.prompt,
    system_instruction: params.systemInstruction,
    store: false,
    ...(params.useSearch ? { tools: [{ type: 'google_search' }] } : {}),
    ...(params.thinkingLevel ? { generation_config: { thinking_level: params.thinkingLevel } } : {}),
  });

  const text = interaction.output_text?.trim() ?? '';
  if (!text) {
    throw new Error('The AI model returned an empty response. Please try again with more detail.');
  }
  return {
    text,
    sources: params.useSearch ? extractGroundedSources(interaction) : [],
  };
}

export async function runJsonInteraction<T>(params: {
  prompt: string;
  systemInstruction: string;
  schema: Record<string, unknown>;
  thinkingLevel?: 'minimal' | 'low' | 'medium' | 'high';
}): Promise<T> {
  const ai = getAiClient();
  const interaction = await ai.interactions.create({
    model: MODEL_NAME,
    input: params.prompt,
    system_instruction: params.systemInstruction,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: params.schema,
    },
    ...(params.thinkingLevel ? { generation_config: { thinking_level: params.thinkingLevel } } : {}),
  });

  const raw = interaction.output_text?.trim();
  if (!raw) {
    throw new Error('Structured AI response was empty. Please retry.');
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    return JSON.parse(cleaned) as T;
  }
}

export async function runMultimodalCritique(params: {
  prompt: string;
  systemInstruction: string;
  imageBase64: string;
  mimeType: string;
}): Promise<string> {
  const ai = getAiClient();
  const interaction = await ai.interactions.create({
    model: MODEL_NAME,
    system_instruction: params.systemInstruction,
    input: [
      {
        type: 'image',
        mime_type: params.mimeType,
        data: params.imageBase64,
      },
      {
        type: 'text',
        text: params.prompt,
      },
    ],
    store: false,
  });

  const text = interaction.output_text?.trim() ?? '';
  if (!text) {
    throw new Error('Could not generate critique from uploaded image.');
  }
  return text;
}
