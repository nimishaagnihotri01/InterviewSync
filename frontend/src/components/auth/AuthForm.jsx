import { useMemo, useState } from 'react';

import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export const AuthForm = ({ mode = 'login', onSubmit, loading }) => {
  const isSignup = mode === 'signup';
  const [values, setValues] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    companyName: '',
    role: 'candidate',
  });

  const title = useMemo(
    () => (isSignup ? 'Create your InterviewSync account' : 'Welcome back'),
    [isSignup],
  );
  const subtitle = useMemo(
    () =>
      isSignup
        ? 'Set up your space in a couple of minutes and we will tailor the experience to your role.'
        : 'Sign in to pick up your interviews, notes, and schedules right where you left them.',
    [isSignup],
  );
  const roleHint = useMemo(
    () =>
      values.role === 'candidate'
        ? 'Candidates get practice tools and interview room access.'
        : 'Recruiters and admins can schedule interviews, manage rooms, and review feedback.',
    [values.role],
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (isSignup) {
      const payload = {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        password: values.password,
        role: values.role,
      };

      if (values.role !== 'candidate' && values.companyName.trim()) {
        payload.companyName = values.companyName.trim();
      }

      onSubmit(payload);
      return;
    }

    onSubmit({ email: values.email.trim(), password: values.password });
  };

  return (
    <form onSubmit={handleSubmit} className="glass-panel w-full max-w-xl space-y-6 p-6 sm:p-8">
      <div className="space-y-3">
        <span className="inline-flex w-fit rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white dark:bg-white dark:text-slate-900">
          {isSignup ? 'Quick setup' : 'Secure sign in'}
        </span>
        <div className="space-y-2">
          <p className="font-display text-3xl font-bold text-slate-900 dark:text-white">
            {title}
          </p>
          <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{subtitle}</p>
        </div>
      </div>

      {isSignup ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="firstName"
            label="First name"
            value={values.firstName}
            onChange={handleChange}
            autoComplete="given-name"
            required
          />
          <Input
            name="lastName"
            label="Last name"
            value={values.lastName}
            onChange={handleChange}
            autoComplete="family-name"
            required
          />
        </div>
      ) : null}

      <Input
        name="email"
        type="email"
        label="Work email"
        value={values.email}
        onChange={handleChange}
        autoComplete="email"
        required
      />

      <Input
        name="password"
        type="password"
        label="Password"
        value={values.password}
        onChange={handleChange}
        autoComplete={isSignup ? 'new-password' : 'current-password'}
        required
      />

      {isSignup ? (
        <div className="rounded-[28px] border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Choose how you will use the platform
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                This helps us show the right workspace and interview tools from the start.
              </p>
            </div>

            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              Role
              <select
                name="role"
                value={values.role}
                onChange={handleChange}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="candidate">Candidate</option>
                <option value="interviewer">Recruiter / Interviewer</option>
                <option value="admin">Admin</option>
              </select>
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                {roleHint}
              </span>
            </label>

            {values.role !== 'candidate' ? (
              <Input
                name="companyName"
                label="Company name"
                value={values.companyName}
                onChange={handleChange}
                autoComplete="organization"
                required
              />
            ) : null}
          </div>
        </div>
      ) : (
        <p className="rounded-[24px] border border-slate-200/80 bg-slate-50/80 px-4 py-3 text-sm leading-6 text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
          Use the work email tied to your interview workspace to keep room access, notes,
          and schedules in sync.
        </p>
      )}

      <Button type="submit" className="w-full py-3" disabled={loading}>
        {loading ? 'Please wait...' : isSignup ? 'Create account' : 'Sign in'}
      </Button>

      <p className="text-center text-xs leading-5 text-slate-500 dark:text-slate-400">
        {isSignup
          ? 'Role-based access keeps candidate sessions, recruiter workflows, and admin controls organized from day one.'
          : 'Secure access keeps your interview rooms, collaboration tools, and evaluations protected.'}
      </p>
    </form>
  );
};
