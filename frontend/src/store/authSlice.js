import { createSlice } from '@reduxjs/toolkit';

const stored = localStorage.getItem('clara.auth');
const initial = stored ? JSON.parse(stored) : { user: null, accessToken: null };

const slice = createSlice({
  name: 'auth',
  initialState: initial,
  reducers: {
    setAuth(state, { payload }) {
      state.user = payload.user;
      state.accessToken = payload.accessToken;
      localStorage.setItem('clara.auth', JSON.stringify(state));
    },
    setUser(state, { payload }) {
      state.user = payload;
      localStorage.setItem('clara.auth', JSON.stringify(state));
    },
    setAccessToken(state, { payload }) {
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
