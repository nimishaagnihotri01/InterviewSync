import axios from 'axios';

import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { languageRuntimeMap } from '../utils/languageMap.js';

export const runCode = async ({ source, language, stdin = '' }) => {
  if (!env.codeRunnerUrl) {
    throw new AppError(
      'CODE_RUNNER_URL is not configured. Point it to a Piston-compatible execution service.',
      503,
      'CODE_RUNNER_UNAVAILABLE',
    );
  }

  const runtime = languageRuntimeMap[language];

  if (!runtime) {
    throw new AppError('Unsupported language selected', 400, 'UNSUPPORTED_LANGUAGE');
  }

  const { data } = await axios.post(
    env.codeRunnerUrl,
    {
      language: runtime.language,
      version: runtime.version,
      files: [{ content: source }],
      stdin,
    },
    {
      headers: env.codeRunnerApiKey
        ? { Authorization: `Bearer ${env.codeRunnerApiKey}` }
        : {},
      timeout: 30000,
    },
  );

  return {
    output: data.run?.output ?? '',
    stderr: data.run?.stderr ?? '',
    stdout: data.run?.stdout ?? '',
    language,
  };
};
