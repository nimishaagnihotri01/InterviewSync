import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { CollaborativeEditor } from '../../components/editor/CollaborativeEditor';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { executeCode } from '../../store/slices/interviewSlice';

const practicePrompts = [
  {
    title: 'Array pairing',
    prompt: 'Return the two indices whose values sum to the target.',
    language: 'javascript',
    starter: 'function twoSum(nums, target) {\n  \n}\n',
  },
  {
    title: 'String compression',
    prompt: 'Compress repeated characters into count notation without using regex.',
    language: 'python',
    starter: 'def compress_string(value):\n    pass\n',
  },
  {
    title: 'Graph traversal',
    prompt: 'Find whether an undirected graph contains a path between two nodes.',
    language: 'java',
    starter:
      'class Solution {\n  public boolean validPath(int n, int[][] edges, int source, int destination) {\n    return false;\n  }\n}\n',
  },
];

export const PracticeModePage = () => {
  const dispatch = useDispatch();
  const execution = useSelector((state) => state.interview.execution);
  const executionStatus = useSelector((state) => state.interview.executionStatus);
  const [selectedPrompt, setSelectedPrompt] = useState(practicePrompts[0]);
  const [language, setLanguage] = useState(practicePrompts[0].language);
  const [code, setCode] = useState(practicePrompts[0].starter);

  return (
    <div className="min-h-screen bg-hero-grid px-4 py-8 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge className="mb-3 bg-white/70 text-slate-800 dark:bg-slate-900/70 dark:text-slate-100">
              Public practice mode
            </Badge>
            <h1 className="font-display text-4xl font-bold">Sharpen before the real loop</h1>
            <p className="mt-3 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Practice the same editor and execution flow used inside InterviewSync interview rooms.
            </p>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
          <Card className="space-y-3">
            <p className="font-display text-lg font-semibold">Prompts</p>
            {practicePrompts.map((prompt) => (
              <button
                key={prompt.title}
                className="w-full rounded-2xl bg-slate-50 px-4 py-3 text-left dark:bg-slate-800"
                onClick={() => {
                  setSelectedPrompt(prompt);
                  setLanguage(prompt.language);
                  setCode(prompt.starter);
                }}
              >
                <p className="font-semibold">{prompt.title}</p>
                <p className="mt-1 text-xs text-slate-500">{prompt.prompt}</p>
              </button>
            ))}
            <Button variant="secondary" className="w-full">
              <Sparkles className="mr-2 h-4 w-4" />
              More prompts inside the full app
            </Button>
          </Card>

          <div className="space-y-4">
            <Card>
              <p className="font-display text-lg font-semibold">{selectedPrompt.title}</p>
              <p className="mt-2 text-sm text-slate-500">{selectedPrompt.prompt}</p>
            </Card>

            <CollaborativeEditor
              language={language}
              code={code}
              onCodeChange={setCode}
              onLanguageChange={setLanguage}
              execution={execution}
              isRunning={executionStatus === 'loading'}
              onRun={() => dispatch(executeCode({ source: code, language }))}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
