import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { fetchCurrentUser, hydrateSession } from '../store/slices/authSlice';

export const useAuthBootstrap = () => {
  const dispatch = useDispatch();
  const { tokens, initialized } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(hydrateSession());
  }, [dispatch]);

  useEffect(() => {
    if (initialized || !tokens?.accessToken) {
      return;
    }

    dispatch(fetchCurrentUser());
  }, [dispatch, initialized, tokens?.accessToken]);
};
