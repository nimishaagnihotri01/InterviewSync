import { TimerReset } from 'lucide-react';

import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const remainder = (seconds % 60).toString().padStart(2, '0');
  return `${minutes}:${remainder}`;
};

export const InterviewTimer = ({ secondsLeft, onSync }) => (
  <Card className="flex items-center justify-between gap-4">
    <div>
      <p className="font-display text-lg font-semibold">Interview timer</p>
      <p className="text-sm text-slate-500">Keep everyone aligned on the pacing of the loop.</p>
    </div>
    <div className="flex items-center gap-3">
      <Badge className="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200">
        {formatTime(secondsLeft)}
      </Badge>
      <Button variant="secondary" onClick={onSync}>
        <TimerReset className="mr-2 h-4 w-4" />
        Sync
      </Button>
    </div>
  </Card>
);
