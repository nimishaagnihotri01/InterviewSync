import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';

import { AuthForm } from '../../components/auth/AuthForm';
import { registerUser } from '../../store/slices/authSlice';

const fallbackRoute = (role) =>
  role === 'admin' ? '/admin' : role === 'interviewer' ? '/recruiter' : '/candidate';

export const SignupPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, status, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user) {
      navigate(fallbackRoute(user.role), { replace: true });
    }
  }, [navigate, user]);

  return (
    <div className="w-full max-w-xl space-y-4">
      <AuthForm
        mode="signup"
        loading={status === 'loading'}
        onSubmit={(values) => dispatch(registerUser(values))}
      />
      {error ? (
        <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          {error}
        </p>
      ) : null}
      <p className="text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link className="font-semibold text-blue-700 transition hover:text-blue-800" to="/login">
          Sign in
        </Link>
      </p>
    </div>
  );
};
