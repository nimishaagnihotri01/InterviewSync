import {
  ArrowRight,
  BrainCircuit,
  CalendarRange,
  CheckCircle2,
  Code2,
  LayoutPanelTop,
  PenTool,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

const features = [
  {
    title: 'Real-time interview room',
    description: 'Video, chat, timer, whiteboard, and code all live in the same shared room.',
    icon: LayoutPanelTop,
  },
  {
    title: 'Collaborative coding',
    description: 'Monaco-powered pair programming with live sync and multi-language execution.',
    icon: Code2,
  },
  {
    title: 'Scheduling + reminders',
    description: 'Create slots, invite candidates, and keep everyone aligned before the interview starts.',
    icon: CalendarRange,
  },
  {
    title: 'AI interview assistant',
    description: 'Generate prompts, suggest hints, and analyze candidate solutions with one click.',
    icon: BrainCircuit,
  },
  {
    title: 'Shared whiteboard',
    description: 'Capture architecture diagrams and edge cases as the conversation evolves.',
    icon: PenTool,
  },
];

const heroHighlights = [
  'Interview rooms ready in seconds',
  'Candidate and recruiter workflows in one place',
  'Playback, notes, and AI support after every round',
];

export const LandingPage = () => (
  <div className="relative isolate min-h-screen overflow-hidden bg-hero-grid px-4 py-6 sm:py-8 lg:px-10">
    <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(circle_at_top,rgba(15,23,42,0.07),transparent_72%)]" />
    <div className="pointer-events-none absolute left-0 top-24 h-72 w-72 rounded-full bg-blue-100/70 blur-3xl" />
    <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-amber-100/70 blur-3xl" />

    <div className="relative mx-auto max-w-7xl space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] border border-white/80 bg-white/75 px-5 py-4 shadow-sm backdrop-blur">
        <div>
          <p className="font-display text-2xl font-bold text-slate-950">InterviewSync</p>
          <p className="text-sm text-slate-600">
            Live interviews, scheduling, and feedback in one calm workflow.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/practice">
            <Button variant="secondary">Practice mode</Button>
          </Link>
          <Link to="/login">
            <Button>Launch app</Button>
          </Link>
        </div>
      </header>

      <section className="glass-panel grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:p-10">
        <div className="space-y-6">
          <Badge className="bg-slate-900 text-white shadow-sm dark:bg-slate-100 dark:text-slate-900">
            Production-ready technical interview platform
          </Badge>
          <div className="space-y-4">
            <h1 className="font-display text-5xl font-bold leading-tight text-slate-950 dark:text-white sm:text-6xl">
              Run live technical interviews without the chaos.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-slate-700 dark:text-slate-300">
              InterviewSync gives companies one place to schedule, conduct, evaluate, and
              review engineering interviews with real-time collaboration and AI support built
              in from the start.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to="/signup">
              <Button>
                Create workspace
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/practice">
              <Button variant="secondary">Explore public practice</Button>
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {heroHighlights.map((highlight) => (
              <div
                key={highlight}
                className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 text-sm font-medium text-slate-700 shadow-sm"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <p>{highlight}</p>
              </div>
            ))}
          </div>
        </div>

        <Card className="space-y-5 overflow-hidden border-white/10 bg-dusk text-white dark:bg-slate-900">
          <div className="grid gap-4 rounded-3xl bg-white/8 p-5 ring-1 ring-white/10">
            <div className="flex items-center justify-between">
              <p className="font-semibold">Today's flow</p>
              <Badge className="bg-white/10 text-white">Synced live</Badge>
            </div>
            <div className="grid gap-3">
              <div className="rounded-2xl bg-white/8 p-4 ring-1 ring-white/10">
                <p className="text-sm font-semibold">09:30 AM - Frontend Engineer</p>
                <p className="mt-1 text-xs leading-5 text-blue-100/80">
                  Candidate joined, editor synced, timer live
                </p>
              </div>
              <div className="rounded-2xl bg-white/8 p-4 ring-1 ring-white/10">
                <p className="text-sm font-semibold">11:00 AM - Backend Systems Loop</p>
                <p className="mt-1 text-xs leading-5 text-blue-100/80">
                  AI question pack prepared, room link sent
                </p>
              </div>
              <div className="rounded-2xl bg-white/8 p-4 ring-1 ring-white/10">
                <p className="text-sm font-semibold">02:00 PM - Senior IC Debrief</p>
                <p className="mt-1 text-xs leading-5 text-blue-100/80">
                  Evaluation pending, code playback ready
                </p>
              </div>
            </div>
          </div>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <Card key={feature.title} className="space-y-3 border-slate-200/80 bg-white/90">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-800 dark:bg-blue-500/10 dark:text-blue-100">
                <Icon className="h-5 w-5" />
              </div>
              <p className="font-display text-lg font-semibold text-slate-950">
                {feature.title}
              </p>
              <p className="text-sm leading-6 text-slate-600">{feature.description}</p>
            </Card>
          );
        })}
      </section>
    </div>
  </div>
);
