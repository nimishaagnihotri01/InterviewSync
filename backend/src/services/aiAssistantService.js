import OpenAI from 'openai';

import { env } from '../config/env.js';

let client;

const getClient = () => {
  if (!env.openAiApiKey) {
    return null;
  }

  if (!client) {
    client = new OpenAI({ apiKey: env.openAiApiKey });
  }

  return client;
};

const extractBullets = (text) =>
  text
    .split('\n')
    .map((line) => line.replace(/^[-*\d.\s]+/, '').trim())
    .filter(Boolean);

export const generateQuestions = async ({
  roleTitle,
  difficulty = 'intermediate',
  focusAreas = [],
  count = 5,
}) => {
  const openai = getClient();

  if (!openai) {
    return {
      source: 'fallback',
      questions: [
        `Design a ${difficulty} level ${roleTitle} interview around ${focusAreas[0] ?? 'data structures'}.`,
        `Ask the candidate to explain trade-offs in a recent architecture decision.`,
        `Pair on a debugging task and evaluate communication under time pressure.`,
      ].slice(0, count),
    };
  }

  const response = await openai.responses.create({
    model: env.openAiModel,
    input: `Generate ${count} concise technical interview questions for a ${roleTitle} role. Difficulty: ${difficulty}. Focus areas: ${focusAreas.join(', ') || 'general coding'}. Return one question per line.`,
  });

  return {
    source: 'openai',
    questions: extractBullets(response.output_text).slice(0, count),
  };
};

export const suggestHint = async ({ prompt, code = '', language = 'javascript' }) => {
  const openai = getClient();

  if (!openai) {
    return {
      source: 'fallback',
      hint: `Break the ${language} problem into input parsing, core logic, and edge-case handling. Start by writing the simplest correct version for: ${prompt}`,
    };
  }

  const response = await openai.responses.create({
    model: env.openAiModel,
    input: `You are an interview assistant. Give one short hint for the following interview prompt without revealing the full answer.\nPrompt: ${prompt}\nLanguage: ${language}\nCandidate code:\n${code}`,
  });

  return {
    source: 'openai',
    hint: response.output_text.trim(),
  };
};

export const analyzeCandidateCode = async ({
  prompt,
  code,
  language,
}) => {
  const openai = getClient();

  if (!openai) {
    return {
      source: 'fallback',
      score: 74,
      summary:
        'The solution shows solid structure, but it should improve edge-case handling, complexity explanation, and test coverage.',
      strengths: ['Clear decomposition', 'Readable naming'],
      concerns: ['Missing explicit complexity analysis', 'No tests included'],
    };
  }

  const response = await openai.responses.create({
    model: env.openAiModel,
    input: `Analyze this ${language} interview solution for prompt "${prompt}". Return a concise review with a score out of 100, strengths, and concerns.\n\n${code}`,
  });

  return {
    source: 'openai',
    raw: response.output_text.trim(),
  };
};

export const coachInterviewResponse = async ({
  question,
  prompt = '',
  code = '',
  language = 'javascript',
  roleTitle = 'Software Engineer',
}) => {
  const openai = getClient();

  if (!openai) {
    return {
      source: 'fallback',
      answer: `For this ${roleTitle} interview, focus your answer on the next concrete step, explain one trade-off clearly, and relate it back to the prompt. Question received: ${question}`,
    };
  }

  const response = await openai.responses.create({
    model: env.openAiModel,
    input: `You are a concise live voice assistant for a technical interview room.
Answer the user's question clearly in 3 short paragraphs or fewer.
Do not reveal a full solution if the request is for a coding hint.

Role: ${roleTitle}
Interview prompt: ${prompt || 'Not provided'}
Language: ${language}
Current code:
${code || 'No code shared'}

User question:
${question}`,
  });

  return {
    source: 'openai',
    answer: response.output_text.trim(),
  };
};
