import { RouterProvider } from 'react-router-dom';

import { useAuthBootstrap } from '../hooks/useAuthBootstrap';
import { useDarkMode } from '../hooks/useDarkMode';
import { router } from './router';

export const App = () => {
  useAuthBootstrap();
  useDarkMode();

  return <RouterProvider router={router} future={{ v7_startTransition: true }} />;
};
