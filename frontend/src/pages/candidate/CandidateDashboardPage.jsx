import {
  CalendarDays,
  Clock3,
  NotebookText,
  RefreshCcw,
  Trophy,
  Users,
  Video,
} from 'lucide-react';
import { useCallback, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { fetchDashboard, fetchInterviews } from '../../store/slices/interviewSlice';

export const CandidateDashboardPage = () => {
  const dispatch = useDispatch();
  const dashboard = useSelector((state) => state.interview.dashboard);
  const interviews = useSelector((state) => state.interview.interviews);

  const refreshDashboard = useCallback(() => {
    dispatch(fetchDashboard());
    dispatch(fetchInterviews());
  }, [dispatch]);

  useEffect(() => {
    refreshDashboard();

    const intervalId = window.setInterval(refreshDashboard, 30000);
    const handleFocus = () => refreshDashboard();

    window.addEventListener('focus', handleFocus);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
    };
  }, [refreshDashboard]);

  const upcomingInterviews = useMemo(
    () =>
      [...interviews]
        .filter((interview) => ['scheduled', 'live'].includes(interview.status))
        .sort(
          (left, right) =>
            new Date(left.scheduledStartAt).getTime() -
            new Date(right.scheduledStartAt).getTime(),
        ),
    [interviews],
  );

  const stats = [
    {
      label: 'Upcoming interviews',
      value: upcomingInterviews.length || dashboard?.stats?.upcomingInterviews || 0,
      icon: Clock3,
    },
    {
      label: 'Completed interviews',
      value: dashboard?.stats?.completedInterviews ?? 0,
      icon: NotebookText,
    },
    {
      label: 'Average score',
      value: dashboard?.stats?.averageScore ?? 0,
      icon: Trophy,
    },
    {
      label: 'Evaluations',
      value: dashboard?.stats?.totalEvaluations ?? 0,
      icon: Users,
    },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-bold">Candidate dashboard</h2>
            <p className="mt-2 text-sm text-slate-500">
              Track upcoming interviews, open the right room quickly, and keep practicing in the same environment.
            </p>
          </div>
          <Button variant="secondary" onClick={refreshDashboard}>
            <RefreshCcw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-100">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-slate-500">{stat.label}</p>
                <p className="font-display text-3xl font-bold">{stat.value}</p>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="font-display text-xl font-semibold">Upcoming interviews</p>
            <Link to="/practice">
              <Button variant="secondary">Practice</Button>
            </Link>
          </div>

          <div className="space-y-3">
            {upcomingInterviews.map((interview) => (
              <div
                key={interview._id}
                className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-800"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2">
                    <p className="font-semibold">{interview.title}</p>
                    <p className="text-sm text-slate-500">
                      With {interview.interviewer?.firstName} {interview.interviewer?.lastName}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Badge>{interview.status}</Badge>
                      <Badge className="bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-200">
                        Room {interview.roomId}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge className="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200">
                      <CalendarDays className="mr-2 h-4 w-4" />
                      {new Date(interview.scheduledStartAt).toLocaleString()}
                    </Badge>
                    <Link to={`/interview/${interview.roomId}`}>
                      <Button>
                        <Video className="mr-2 h-4 w-4" />
                        Join room
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-sm dark:border-slate-700 dark:bg-slate-900/70">
                  <div className="flex flex-wrap gap-3 text-slate-600 dark:text-slate-300">
                    <span>Role: {interview.roleTitle}</span>
                    <span>Difficulty: {interview.difficulty}</span>
                    <span>Duration: {interview.durationMinutes} minutes</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400">
                    {interview.description || interview.codingPrompt || 'Room details will appear here before the interview starts.'}
                  </p>
                </div>
              </div>
            ))}

            {!upcomingInterviews.length ? (
              <p className="text-sm text-slate-500">No upcoming interviews scheduled yet.</p>
            ) : null}
          </div>
        </Card>

        <Card className="space-y-4">
          <p className="font-display text-xl font-semibold">Recent evaluations</p>
          <div className="space-y-3">
            {(dashboard?.recentEvaluations ?? []).map((evaluation, index) => (
              <div
                key={`${evaluation.recommendation}-${index}`}
                className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-800"
              >
                <p className="font-semibold">Recommendation: {evaluation.recommendation}</p>
                <p className="mt-2 text-sm text-slate-500">Score {evaluation.overallScore}/100</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
