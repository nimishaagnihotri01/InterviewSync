import { Outlet } from 'react-router-dom';

import { Sidebar } from '../components/layout/Sidebar';
import { Topbar } from '../components/layout/Topbar';

export const DashboardLayout = () => (
  <div className="min-h-screen xl:flex">
    <Sidebar />
    <div className="min-h-screen flex-1">
      <Topbar />
      <main className="px-4 pb-10 lg:px-8">
        <Outlet />
      </main>
    </div>
  </div>
);
