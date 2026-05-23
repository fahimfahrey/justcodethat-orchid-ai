'use server';

export type PlantAnalysis = {
  healthScore: number;
  nextWateringDays: number;
  advice: string;
};

const SYSTEM_PROMPT = `You are an AI-Powered plant care analyst specialising in epiphytic orchids grown in coconut husk and similar bark/airy media. Read the keeper's plain-text condition log and respond with a single JSON object — no prose, no markdown, no code fences.

Schema (all fields required):
- healthScore: integer 0-100 reflecting overall plant vigour.
- nextWateringDays: integer 0-21 estimating days until the next watering based on the described medium, climate, and root state.
- advice: one to three concise sentences of actionable care guidance.

Return only the JSON object.`;

function coerceAnalysis(raw: unknown): PlantAnalysis {
  if (!raw || typeof raw !== 'object') {
    throw new Error('AI response was not an object.');
  }
  const r = raw as Record<string, unknown>;

  const healthScore = Number(r.healthScore);
  const nextWateringDays = Number(r.nextWateringDays);
  const advice = typeof r.advice === 'string' ? r.advice.trim() : '';

  if (!Number.isFinite(healthScore) || healthScore < 0 || healthScore > 100) {
    throw new Error('AI response had an invalid healthScore.');
  }
  if (
    !Number.isFinite(nextWateringDays) ||
    nextWateringDays < 0 ||
    nextWateringDays > 21
  ) {
    throw new Error('AI response had an invalid nextWateringDays.');
  }
  if (!advice) {
    throw new Error('AI response was missing advice.');
  }

  return {
    healthScore: Math.round(healthScore),
    nextWateringDays: Math.round(nextWateringDays),
    advice,
  };
}

function extractJson(text: string): unknown {
  const trimmed = text.trim().replace(/^```(?:json)?\s*|\s*```$/g, '');
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error('AI response was not valid JSON.');
  }
}

export type AnalysisFormState = {
  status: 'idle' | 'ok' | 'error';
  log?: string;
  analysis?: PlantAnalysis;
  error?: string;
  submittedAt?: number;
};

export const initialAnalysisState: AnalysisFormState = { status: 'idle' };

export async function analyzePlantLogAction(
  _prev: AnalysisFormState,
  formData: FormData,
): Promise<AnalysisFormState> {
  const log = String(formData.get('log') ?? '');
  try {
    const analysis = await analyzePlantLog(log);
    return {
      status: 'ok',
      log: log.trim(),
      analysis,
      submittedAt: Date.now(),
    };
  } catch (err) {
    return {
      status: 'error',
      log: log.trim(),
      error: err instanceof Error ? err.message : 'Analysis failed.',
      submittedAt: Date.now(),
    };
  }
}

export async function analyzePlantLog(log: string): Promise<PlantAnalysis> {
  if (typeof log !== 'string') {
    throw new Error('Plant log must be text.');
  }
  const entry = log.trim();
  if (entry.length < 8) {
    throw new Error('Please describe the plant in a bit more detail.');
  }
  if (entry.length > 4000) {
    throw new Error('Plant log is too long. Please shorten it.');
  }

  const endpoint = process.env.AI_API_URL;
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;

  if (!endpoint || !apiKey || !model) {
    throw new Error('AI-Powered analysis is not configured.');
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: entry },
        ],
      }),
      cache: 'no-store',
    });
  } catch {
    throw new Error('AI-Powered analysis is temporarily unavailable.');
  }

  if (!response.ok) {
    throw new Error('AI-Powered analysis failed. Please try again.');
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error('AI response was not readable.');
  }

  const content =
    (payload as { choices?: Array<{ message?: { content?: string } }> })
      ?.choices?.[0]?.message?.content ??
    (payload as { output_text?: string })?.output_text ??
    (typeof payload === 'string' ? payload : '');

  if (!content || typeof content !== 'string') {
    throw new Error('AI response was empty.');
  }

  return coerceAnalysis(extractJson(content));
}
