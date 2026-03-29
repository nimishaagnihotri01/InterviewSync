import { createBrowserRouter } from 'react-router-dom';

import { ProtectedRoute, RoleGate } from '../components/auth/ProtectedRoute';
import { AuthLayout } from '../layouts/AuthLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { LandingPage } from '../pages/LandingPage';
import { AdminPanelPage } from '../pages/admin/AdminPanelPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { SignupPage } from '../pages/auth/SignupPage';
import { CandidateDashboardPage } from '../pages/candidate/CandidateDashboardPage';
import { InterviewResultPage } from '../pages/interview/InterviewResultPage';
import { InterviewRoomPage } from '../pages/interview/InterviewRoomPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { PracticeModePage } from '../pages/practice/PracticeModePage';
import { RecruiterDashboardPage } from '../pages/recruiter/RecruiterDashboardPage';

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <LandingPage />,
    },
    {
      path: '/practice',
      element: <PracticeModePage />,
    },
    {
      element: <AuthLayout />,
      children: [
        {
          path: '/login',
          element: <LoginPage />,
        },
        {
          path: '/signup',
          element: <SignupPage />,
        },
      ],
    },
    {
      element: <ProtectedRoute />,
      children: [
        {
          element: <DashboardLayout />,
          children: [
            {
              path: '/candidate',
              element: (
                <RoleGate allowedRoles={['candidate']}>
                  <CandidateDashboardPage />
                </RoleGate>
              ),
            },
            {
              path: '/recruiter',
              element: (
                <RoleGate allowedRoles={['interviewer', 'admin']}>
                  <RecruiterDashboardPage />
                </RoleGate>
              ),
            },
            {
              path: '/admin',
              element: (
                <RoleGate allowedRoles={['admin']}>
                  <AdminPanelPage />
                </RoleGate>
              ),
            },
            {
              path: '/results/:interviewId',
              element: <InterviewResultPage />,
            },
          ],
        },
        {
          path: '/interview/:roomId',
          element: <InterviewRoomPage />,
        },
      ],
    },
    {
      path: '*',
      element: <NotFoundPage />,
    },
  ],
  {
    future: {
      v7_startTransition: true,
    },
  },
);
