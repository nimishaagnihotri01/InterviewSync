import Editor from '@monaco-editor/react';
import { Play } from 'lucide-react';

import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

const languageOptions = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
];

export const CollaborativeEditor = ({
  language,
  code,
  onCodeChange,
  onLanguageChange,
  onRun,
  execution,
  isRunning,
}) => (
  <Card className="space-y-4 p-0">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
      <div>
        <p className="font-display text-lg font-semibold">Collaborative editor</p>
        <p className="text-sm text-slate-500">Shared code syncs in real time across the room.</p>
      </div>
      <div className="flex items-center gap-3">
        <select
          value={language}
          onChange={(event) => onLanguageChange(event.target.value)}
          className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          {languageOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <Button onClick={onRun} disabled={isRunning}>
          <Play className="mr-2 h-4 w-4" />
          {isRunning ? 'Running...' : 'Run code'}
        </Button>
      </div>
    </div>

    <div className="grid gap-4 px-5 pb-5 xl:grid-cols-[1fr_320px]">
      <div className="overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800">
        <Editor
          theme="vs-dark"
          height="520px"
          language={language === 'cpp' ? 'cpp' : language}
          value={code}
          onChange={(value) => onCodeChange(value ?? '')}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            smoothScrolling: true,
            scrollBeyondLastLine: false,
            automaticLayout: true,
          }}
        />
      </div>

      <div className="space-y-4">
        <div className="rounded-3xl bg-slate-900 p-4 text-sm text-slate-100">
          <p className="mb-3 font-semibold text-white">Execution output</p>
          <pre className="min-h-32 whitespace-pre-wrap text-xs text-emerald-200">
            {execution?.stdout || execution?.output || 'Run code to inspect stdout.'}
          </pre>
        </div>

        <div className="rounded-3xl bg-rose-950/80 p-4 text-sm text-rose-100">
          <p className="mb-3 font-semibold">Errors</p>
          <pre className="min-h-24 whitespace-pre-wrap text-xs text-rose-200">
            {execution?.stderr || 'No runtime errors captured.'}
          </pre>
        </div>
      </div>
    </div>
  </Card>
);
