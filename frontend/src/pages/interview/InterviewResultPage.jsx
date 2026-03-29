import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { fetchEvaluation, fetchSession } from '../../store/slices/interviewSlice';

export const InterviewResultPage = () => {
  const { interviewId } = useParams();
  const dispatch = useDispatch();
  const evaluation = useSelector((state) => state.interview.evaluation);
  const session = useSelector((state) => state.interview.session);
  const [playbackIndex, setPlaybackIndex] = useState(0);

  useEffect(() => {
    dispatch(fetchEvaluation(interviewId));
    dispatch(fetchSession(interviewId));
  }, [dispatch, interviewId]);

  const snapshots = session?.codeSnapshots ?? [];
  const selectedSnapshot = snapshots[playbackIndex] ?? null;
  const score = evaluation?.overallScore ?? 0;

  const rubric = useMemo(() => Object.entries(evaluation?.rubric ?? {}), [evaluation]);

  return (
    <div className="space-y-6">
      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge className="mb-3 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200">
            Evaluation ready
          </Badge>
          <h2 className="font-display text-3xl font-bold">Interview results</h2>
          <p className="mt-2 text-sm text-slate-500">
            Feedback summary, rubric breakdown, and playback of collaborative code changes.
          </p>
        </div>
        <div className="rounded-3xl bg-slate-950 px-6 py-4 text-center text-white">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Score</p>
          <p className="font-display text-4xl font-bold">{score}</p>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="space-y-4">
          <div>
            <p className="font-display text-lg font-semibold">Feedback</p>
            <p className="text-sm text-slate-500">{evaluation?.notes || 'No notes submitted yet.'}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(evaluation?.strengths ?? []).map((item) => (
              <Badge key={item}>{item}</Badge>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {(evaluation?.weaknesses ?? []).map((item) => (
              <Badge
                key={item}
                className="bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-200"
              >
                {item}
              </Badge>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {rubric.map(([label, value]) => (
              <div key={label} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{label}</p>
                <p className="mt-2 text-2xl font-bold">{value}/10</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-display text-lg font-semibold">Code playback</p>
              <p className="text-sm text-slate-500">
                Scrub across synchronized editor snapshots captured during the interview.
              </p>
            </div>
            <Badge>{snapshots.length} snapshots</Badge>
          </div>

          <input
            type="range"
            min="0"
            max={Math.max(snapshots.length - 1, 0)}
            value={playbackIndex}
            onChange={(event) => setPlaybackIndex(Number(event.target.value))}
            className="w-full accent-blue-600"
          />

          <div className="rounded-3xl bg-slate-950 p-4 text-sm text-slate-100">
            <p className="mb-3 text-xs uppercase tracking-[0.18em] text-slate-400">
              {selectedSnapshot?.language ?? 'javascript'}
            </p>
            <pre className="min-h-80 whitespace-pre-wrap text-xs leading-6 text-slate-200">
              {selectedSnapshot?.content || 'Playback will appear once the session records code updates.'}
            </pre>
          </div>
        </Card>
      </div>
    </div>
  );
};
