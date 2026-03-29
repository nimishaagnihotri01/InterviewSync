import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { AuthForm } from '../../components/auth/AuthForm';
import { loginUser } from '../../store/slices/authSlice';

const fallbackRoute = (role) =>
  role === 'admin' ? '/admin' : role === 'interviewer' ? '/recruiter' : '/candidate';

export const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, status, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user) {
      const redirect = new URLSearchParams(location.search).get('redirect');
      navigate(redirect || fallbackRoute(user.role), { replace: true });
    }
  }, [location.search, navigate, user]);

  return (
    <div className="w-full max-w-xl space-y-4">
      <AuthForm
        mode="login"
        loading={status === 'loading'}
        onSubmit={(values) => dispatch(loginUser(values))}
      />
      {error ? (
        <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          {error}
        </p>
      ) : null}
      <p className="text-center text-sm text-slate-600">
        New here?{' '}
        <Link className="font-semibold text-blue-700 transition hover:text-blue-800" to="/signup">
          Create an account
        </Link>
      </p>
    </div>
  );
};
