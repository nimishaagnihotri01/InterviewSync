import { Video, Wand2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { aiService } from '../../services/aiService';
import {
  createInterview,
  fetchDashboard,
  fetchInterviews,
} from '../../store/slices/interviewSlice';

export const RecruiterDashboardPage = () => {
  const dispatch = useDispatch();
  const dashboard = useSelector((state) => state.interview.dashboard);
  const interviews = useSelector((state) => state.interview.interviews);
  const [questions, setQuestions] = useState([]);
  const [formValues, setFormValues] = useState({
    title: 'Frontend Pairing Interview',
    roleTitle: 'Frontend Engineer',
    candidateEmail: '',
    candidateFirstName: '',
    candidateLastName: '',
    scheduledStartAt: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
    durationMinutes: 60,
    difficulty: 'intermediate',
    codingPrompt: 'Build a debounced search experience and explain your trade-offs.',
  });

  useEffect(() => {
    dispatch(fetchDashboard());
    dispatch(fetchInterviews());
  }, [dispatch]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setFormValues((current) => ({ ...current, [name]: value }));
  };

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="font-display text-3xl font-bold">Recruiter dashboard</h2>
        <p className="mt-2 text-sm text-slate-500">
          Schedule interviews, generate question packs, and keep every loop coordinated.
        </p>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="font-display text-xl font-semibold">Schedule interview</p>
            <Badge>{dashboard?.stats?.upcomingInterviews ?? 0} upcoming</Badge>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input name="title" label="Interview title" value={formValues.title} onChange={updateField} />
            <Input name="roleTitle" label="Role title" value={formValues.roleTitle} onChange={updateField} />
            <Input
              name="candidateEmail"
              label="Candidate email"
              value={formValues.candidateEmail}
              onChange={updateField}
              placeholder="candidate@company.com"
            />
            <Input
              name="candidateFirstName"
              label="Candidate first name"
              value={formValues.candidateFirstName}
              onChange={updateField}
            />
            <Input
              name="candidateLastName"
              label="Candidate last name"
              value={formValues.candidateLastName}
              onChange={updateField}
            />
            <Input
              name="scheduledStartAt"
              type="datetime-local"
              label="Start time"
              value={formValues.scheduledStartAt}
              onChange={updateField}
            />
            <Input
              name="durationMinutes"
              type="number"
              label="Duration"
              value={formValues.durationMinutes}
              onChange={updateField}
            />
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              Difficulty
              <select
                name="difficulty"
                value={formValues.difficulty}
                onChange={updateField}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            Coding prompt
            <textarea
              name="codingPrompt"
              value={formValues.codingPrompt}
              onChange={updateField}
              rows={4}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <p className="text-sm text-slate-500">
            Use the same email the candidate will log in with. Scheduled interviews appear on the
            candidate dashboard only for that exact candidate account.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={() => dispatch(createInterview(formValues))}
              disabled={!formValues.candidateEmail.trim()}
            >
              Create slot
            </Button>
            <Button
              variant="secondary"
              onClick={async () => {
                const result = await aiService.generateQuestions({
                  roleTitle: formValues.roleTitle,
                  difficulty: formValues.difficulty,
                  focusAreas: ['coding', 'debugging', 'communication'],
                });
                setQuestions(result.questions ?? []);
              }}
            >
              <Wand2 className="mr-2 h-4 w-4" />
              Generate questions
            </Button>
          </div>
        </Card>

        <Card className="space-y-4">
          <p className="font-display text-xl font-semibold">AI question pack</p>
          <div className="space-y-3">
            {questions.map((question) => (
              <div key={question} className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-800">
                <p className="text-sm">{question}</p>
              </div>
            ))}
            {!questions.length ? (
              <p className="text-sm text-slate-500">Generate a question pack for the current role.</p>
            ) : null}
          </div>
        </Card>
      </div>

      <Card className="space-y-4">
        <p className="font-display text-xl font-semibold">Scheduled interviews</p>
        <div className="space-y-3">
          {interviews.map((interview) => (
            <div
              key={interview._id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-slate-50 p-4 dark:bg-slate-800"
            >
              <div>
                <p className="font-semibold">{interview.title}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {interview.candidate?.email} • {new Date(interview.scheduledStartAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge>{interview.status}</Badge>
                <Badge className="bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-200">
                  {interview.roomId}
                </Badge>
                <Link to={`/interview/${interview.roomId}`}>
                  <Button variant="secondary">
                    <Video className="mr-2 h-4 w-4" />
                    Open room
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
