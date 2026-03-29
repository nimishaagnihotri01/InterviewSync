import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Outlet, useNavigate } from 'react-router-dom';

const highlights = [
  'One place for schedules, notes, and live interview rooms.',
  'A smoother setup for candidates, recruiters, and admins.',
  'Clear next steps from signup to the actual interview.',
];

export const AuthLayout = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
      return;
    }

    navigate('/');
  };

  return (
    <div className="soft-grid relative isolate min-h-screen overflow-hidden bg-hero-grid px-4 py-6 sm:px-6 sm:py-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(circle_at_top,rgba(15,23,42,0.08),transparent_72%)]" />
      <div className="pointer-events-none absolute right-0 top-24 h-72 w-72 rounded-full bg-blue-200/35 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-80 w-80 rounded-full bg-amber-100/55 blur-3xl" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-6">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200/90 bg-white/95 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:-translate-x-0.5 hover:text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="w-full lg:grid lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
          <div className="hidden rounded-[36px] bg-dusk p-10 text-white shadow-panel lg:block">
            <p className="inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-blue-100">
              Built for high-signal technical interviews
            </p>
            <h1 className="mt-8 font-display text-5xl font-bold leading-tight">
              Run the kind of interview both sides actually remember.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-blue-100/90">
              Live code, whiteboard, chat, timer, evaluation, and AI assistance all move
              in sync so interviewers can stay present instead of juggling tabs.
            </p>

            <div className="mt-10 grid gap-3">
              {highlights.map((highlight) => (
                <div
                  key={highlight}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/8 px-4 py-3"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-200" />
                  <p className="text-sm text-blue-50/95">{highlight}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};
