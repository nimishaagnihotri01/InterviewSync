import {
  BrainCircuit,
  MessageSquareText,
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  VolumeX,
  Wand2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { aiService } from '../../services/aiService';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

const resolveAssistantText = (next) => {
  if (next.hint) {
    return next.hint;
  }

  if (next.answer) {
    return next.answer;
  }

  if (next.questions) {
    return next.questions.join('\n');
  }

  if (next.raw) {
    return next.raw;
  }

  return next.summary ?? 'AI assistant responded.';
};

export const AiAssistantPanel = ({ prompt, code, language, roleTitle }) => {
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [coachQuestion, setCoachQuestion] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('Voice assistant ready.');
  const [autoSpeak, setAutoSpeak] = useState(false);

  const recognitionRef = useRef(null);
  const voiceSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const speakText = (text) => {
    if (!speechSupported || !text?.trim()) {
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop?.();
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speechSupported]);

  const applyResult = (next) => {
    const text = resolveAssistantText(next);
    setResult(text);

    if (autoSpeak) {
      speakText(text);
    }
  };

  const runAction = async (action) => {
    setLoading(true);

    try {
      const next =
        action === 'hint'
          ? await aiService.getHint({ prompt, code, language })
          : action === 'analyze'
            ? await aiService.analyzeCode({ prompt, code, language })
            : await aiService.generateQuestions({
                roleTitle,
                difficulty: 'intermediate',
                focusAreas: ['algorithms', 'communication'],
              });

      applyResult(next);
    } catch (error) {
      setResult(error.response?.data?.message ?? error.message);
    } finally {
      setLoading(false);
    }
  };

  const submitCoachQuestion = async () => {
    if (!coachQuestion.trim()) {
      setVoiceStatus('Say or type a question first.');
      return;
    }

    setLoading(true);
    setVoiceStatus('Thinking through your question...');

    try {
      const next = await aiService.askCoach({
        question: coachQuestion.trim(),
        prompt,
        code,
        language,
        roleTitle,
      });

      applyResult(next);
      setVoiceStatus('Answer ready.');
    } catch (error) {
      setResult(error.response?.data?.message ?? error.message);
      setVoiceStatus('Voice assistant could not answer that question.');
    } finally {
      setLoading(false);
    }
  };

  const toggleListening = () => {
    if (!voiceSupported) {
      setVoiceStatus('Voice input is not supported in this browser.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop?.();
      setIsListening(false);
      setVoiceStatus('Voice capture stopped.');
      return;
    }

    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!recognitionRef.current) {
      const recognition = new Recognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        let transcript = '';

        for (let index = 0; index < event.results.length; index += 1) {
          transcript += event.results[index][0]?.transcript ?? '';
        }

        setCoachQuestion(transcript.trim());
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        setVoiceStatus(
          event.error === 'not-allowed'
            ? 'Microphone permission was denied.'
            : 'Voice capture ran into an issue.',
        );
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    try {
      recognitionRef.current.start();
      setIsListening(true);
      setVoiceStatus('Listening...');
    } catch {
      setVoiceStatus('Voice capture is already running.');
    }
  };

  return (
    <Card className="space-y-4">
      <div>
        <p className="font-display text-lg font-semibold">AI assistant</p>
        <p className="text-sm text-slate-500">
          Generate prompts, ask for help by voice, and review code without leaving the room.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Button variant="secondary" onClick={() => runAction('hint')} disabled={loading}>
          <Sparkles className="mr-2 h-4 w-4" />
          Hint
        </Button>
        <Button variant="secondary" onClick={() => runAction('analyze')} disabled={loading}>
          <BrainCircuit className="mr-2 h-4 w-4" />
          Analyze
        </Button>
        <Button variant="secondary" onClick={() => runAction('questions')} disabled={loading}>
          <Wand2 className="mr-2 h-4 w-4" />
          Questions
        </Button>
      </div>

      <div className="rounded-3xl border border-slate-200/80 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">Voice coach</p>
            <p className="text-sm text-slate-500">
              Ask a spoken follow-up like "what trade-off should I explain next?"
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={toggleListening} disabled={loading}>
              {isListening ? (
                <MicOff className="mr-2 h-4 w-4" />
              ) : (
                <Mic className="mr-2 h-4 w-4" />
              )}
              {isListening ? 'Stop listening' : 'Start voice'}
            </Button>
            <Button variant="secondary" onClick={() => setAutoSpeak((current) => !current)}>
              {autoSpeak ? (
                <Volume2 className="mr-2 h-4 w-4" />
              ) : (
                <VolumeX className="mr-2 h-4 w-4" />
              )}
              {autoSpeak ? 'Auto speak on' : 'Auto speak off'}
            </Button>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <textarea
            value={coachQuestion}
            onChange={(event) => setCoachQuestion(event.target.value)}
            rows={4}
            placeholder="Type or dictate a question for the assistant"
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />

          <div className="flex flex-wrap gap-2">
            <Button onClick={submitCoachQuestion} disabled={loading}>
              <MessageSquareText className="mr-2 h-4 w-4" />
              {loading ? 'Working...' : 'Ask coach'}
            </Button>
            <Button
              variant="secondary"
              onClick={() => speakText(result)}
              disabled={!speechSupported || !result}
            >
              <Volume2 className="mr-2 h-4 w-4" />
              Speak answer
            </Button>
          </div>

          <p className="text-xs text-slate-500">{voiceStatus}</p>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-950 p-4 text-sm text-slate-100">
        <pre className="whitespace-pre-wrap text-xs leading-6 text-slate-200">
          {result || 'Ask AI for live support during the interview.'}
        </pre>
      </div>
    </Card>
  );
};
