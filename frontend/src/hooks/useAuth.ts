import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { authApi } from '../api';
import { setUser, logout } from '../store/authSlice';
import type { RootState } from '../store';
import type { User } from '../types';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, accessToken } = useSelector((s: RootState) => s.auth);

  const query = useQuery<User>({
    queryKey: ['me'],
    queryFn: authApi.me,
    enabled: !!accessToken && !user,
    retry: false,
  });

  useEffect(() => {
    if (query.data) dispatch(setUser(query.data));
    if (query.isError) dispatch(logout());
  }, [query.data, query.isError, dispatch]);

  return { user, accessToken, isAuthenticated: !!accessToken && !!user };
};
