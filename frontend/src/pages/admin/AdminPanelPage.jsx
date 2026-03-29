import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { interviewService } from '../../services/interviewService';
import { fetchAdminAnalytics } from '../../store/slices/interviewSlice';

export const AdminPanelPage = () => {
  const dispatch = useDispatch();
  const analytics = useSelector((state) => state.interview.analytics);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    dispatch(fetchAdminAnalytics());
    interviewService.getAdminUsers().then(setUsers);
  }, [dispatch]);

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="font-display text-3xl font-bold">Admin panel</h2>
        <p className="mt-2 text-sm text-slate-500">
          Platform-wide usage, company coverage, and user management from one control plane.
        </p>
      </Card>

      <div className="grid gap-4 lg:grid-cols-4">
        {Object.entries(analytics?.totals ?? {}).map(([label, value]) => (
          <Card key={label}>
            <p className="text-sm capitalize text-slate-500">{label}</p>
            <p className="mt-3 font-display text-4xl font-bold">{value}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="space-y-4">
          <p className="font-display text-xl font-semibold">Monthly interview volume</p>
          <div className="space-y-3">
            {(analytics?.monthlyInterviews ?? []).map((entry) => (
              <div
                key={`${entry._id.year}-${entry._id.month}`}
                className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-800"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold">
                    {entry._id.month}/{entry._id.year}
                  </p>
                  <Badge>{entry.total}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <p className="font-display text-xl font-semibold">Users</p>
          <div className="space-y-3">
            {users.map((user) => (
              <div
                key={user._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-slate-50 p-4 dark:bg-slate-800"
              >
                <div>
                  <p className="font-semibold">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">{user.email}</p>
                </div>
                <div className="flex gap-2">
                  <Badge>{user.role}</Badge>
                  {user.company?.name ? <Badge>{user.company.name}</Badge> : null}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
