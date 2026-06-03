import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { User, AuthState } from '../types';

const stored = localStorage.getItem('clara.auth');
const initial: AuthState = stored ? JSON.parse(stored) as AuthState : { user: null, accessToken: null };

const slice = createSlice({
  name: 'auth',
  initialState: initial,
  reducers: {
    setAuth(state, { payload }: PayloadAction<AuthState>) {
      state.user = payload.user;
      state.accessToken = payload.accessToken;
      localStorage.setItem('clara.auth', JSON.stringify(state));
    },
    setUser(state, { payload }: PayloadAction<User>) {
      state.user = payload;
      localStorage.setItem('clara.auth', JSON.stringify(state));
    },
    setAccessToken(state, { payload }: PayloadAction<string>) {
      state.accessToken = payload;
      localStorage.setItem('clara.auth', JSON.stringify(state));
    },
    logout(state) {
      state.user = null;
      state.accessToken = null;
      localStorage.removeItem('clara.auth');
    },
  },
});

export const { setAuth, setUser, setAccessToken, logout } = slice.actions;
export default slice.reducer;
