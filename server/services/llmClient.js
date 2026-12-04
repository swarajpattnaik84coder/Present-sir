import { GoogleGenAI } from '@google/genai';
import OpenAI from 'openai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const PRIMARY_MODEL = 'gemini-3.8-flash';
const DEFAULT_FALLBACK_BASE_URL = 'https://openrouter.ai/api/v1';
const DEFAULT_FALLBACK_MODEL = 'meta-llama/llama-3.2-11b-vision-instruct:free';

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not defined in environment variables');
  }
  return new GoogleGenAI({ apiKey });
};

const getFallbackClient = () => {
  const apiKey = process.env.FALLBACK_LLM_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return null;
  }
  const baseURL = process.env.FALLBACK_LLM_BASE_URL || DEFAULT_FALLBACK_BASE_URL;
  return new OpenAI({
    apiKey: apiKey.trim(),
    baseURL: baseURL.trim(),
  });
};

const getFallbackModel = () =>
  (process.env.FALLBACK_LLM_MODEL || DEFAULT_FALLBACK_MODEL).trim();

/**
 * Checks whether an error is a Gemini quota (429 / RESOURCE_EXHAUSTED)
 * or temporary unavailability (503 / UNAVAILABLE) error.
 *
 * @param {any} err
 * @returns {boolean}
 */
export function isQuotaOrUnavailableError(err) {
  if (!err) return false;
  const status = err.status || err.code;
  if (status === 429 || status === 503) return true;

  const msg = String(err.message || err).toUpperCase();
  return (
    msg.includes('429') ||
    msg.includes('503') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('QUOTA')
  );
}

/**
 * Retries a Gemini call up to `maxRetries` (default 2) on 503 / UNAVAILABLE errors.
 */
async function callWithRetry(fn, maxRetries = 2) {
  let lastError;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = String(err?.message || err).toUpperCase();
      const isUnavailable = err?.status === 503 || msg.includes('503') || msg.includes('UNAVAILABLE');

      if (isUnavailable && attempt < maxRetries) {
        console.warn(
          `⚠️ Gemini API unavailable (503). Retrying in 2s (retry ${attempt + 1}/${maxRetries})...`
        );
        await new Promise((resolve) => setTimeout(resolve, 2000));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

/**
 * Maps optional file buffers into Gemini multimodal parts alongside the text prompt.
 */
function buildGeminiContents(prompt, files = []) {
  if (!Array.isArray(files) || files.length === 0) {
    return prompt;
  }
  const inlineParts = files.map((f) => ({
    inlineData: {
      data: f.buffer.toString('base64'),
      mimeType: f.mimetype || f.mimeType || 'image/png',
    },
  }));
  return [...inlineParts, prompt];
}

/**
 * Maps prompt and any image/* file buffers into OpenAI-compatible chat messages.
 */
function buildFallbackMessages(prompt, files = [], schema = null) {
  const fullPrompt = schema
    ? `${prompt}\n\nRespond ONLY with a valid JSON object matching this schema (no markdown fences, no commentary):\n${JSON.stringify(schema)}`
    : prompt;

  const imageParts = (Array.isArray(files) ? files : [])
    .filter((f) => {
      const mime = f?.mimetype || f?.mimeType || '';
      return mime.startsWith('image/') && f?.buffer;
    })
    .map((f) => {
      const mime = f.mimetype || f.mimeType;
      return {
        type: 'image_url',
        image_url: {
          url: `data:${mime};base64,${f.buffer.toString('base64')}`,
        },
      };
    });

  if (imageParts.length === 0) {
    return [{ role: 'user', content: fullPrompt }];
  }

  return [
    {
      role: 'user',
      content: [{ type: 'text', text: fullPrompt }, ...imageParts],
    },
  ];
}

/**
 * Strips markdown code fences and extracts JSON text cleanly.
 */
function stripMarkdownJson(rawText = '') {
  let cleaned = String(rawText).trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  }
  return cleaned.trim();
}

/**
 * Generates a plain text response from Gemini (gemini-3.8-flash),
 * falling back to the configured OpenAI-compatible provider on 429/503.
 *
 * @param {string} prompt
 * @param {Array<{ buffer: Buffer, mimetype?: string, mimeType?: string }>} [files=[]]
 * @returns {Promise<string>}
 */
export async function generateText(prompt, files = []) {
  try {
    const ai = getGeminiClient();
    const contents = buildGeminiContents(prompt, files);

    const response = await callWithRetry(() =>
      ai.models.generateContent({
        model: PRIMARY_MODEL,
        contents,
      })
    );

    return (response.text || '').trim();
  } catch (err) {
    const fallbackClient = getFallbackClient();
    if (isQuotaOrUnavailableError(err) && fallbackClient) {
      console.warn('[LLM Fallback] Switching to backup model...');
      const completion = await fallbackClient.chat.completions.create({
        model: getFallbackModel(),
        messages: buildFallbackMessages(prompt, files),
      });
      return (completion.choices?.[0]?.message?.content || '').trim();
    }
    throw err;
  }
}

/**
 * Generates a strict JSON response from Gemini (gemini-3.8-flash),
 * falling back to the configured OpenAI-compatible provider on 429/503.
 *
 * @param {string} prompt
 * @param {Object} schema
 * @param {Array<{ buffer: Buffer, mimetype?: string, mimeType?: string }>} [files=[]]
 * @returns {Promise<any>}
 */
export async function generateStructuredJSON(prompt, schema, files = []) {
  try {
    const ai = getGeminiClient();
    const contents = buildGeminiContents(prompt, files);

    const response = await callWithRetry(() =>
      ai.models.generateContent({
        model: PRIMARY_MODEL,
        contents,
        config: {
          responseMimeType: 'application/json',
          responseSchema: schema,
        },
      })
    );

    const rawText = response.text;
    try {
      return JSON.parse(stripMarkdownJson(rawText));
    } catch {
      console.error('Failed to parse Gemini structured JSON:', rawText);
      throw new Error('Gemini returned an invalid JSON response.');
    }
  } catch (err) {
    const fallbackClient = getFallbackClient();
    if (isQuotaOrUnavailableError(err) && fallbackClient) {
      console.warn('[LLM Fallback] Switching to backup model...');
      const model = getFallbackModel();
      const messages = buildFallbackMessages(prompt, files, schema);

      let completion;
      try {
        completion = await fallbackClient.chat.completions.create({
          model,
          messages,
          response_format: { type: 'json_object' },
        });
      } catch (formatErr) {
        // Some OpenRouter vision models do not support response_format; retry with prompt-enforced JSON
        completion = await fallbackClient.chat.completions.create({
          model,
          messages,
        });
      }

      const rawText = completion.choices?.[0]?.message?.content || '';
      try {
        return JSON.parse(stripMarkdownJson(rawText));
      } catch {
        console.error('Failed to parse fallback LLM structured JSON:', rawText);
        throw new Error('Fallback LLM returned an invalid JSON response.');
      }
    }
    throw err;
  }
}
