import { configureStore, createSlice } from '@reduxjs/toolkit';
import authReducer from './authSlice';

const uiSlice = createSlice({
  name: 'ui',
  initialState: { theme: localStorage.getItem('theme') || 'dark' },
  reducers: {
    toggleTheme(state) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('theme', state.theme);
      document.documentElement.classList.toggle('dark', state.theme === 'dark');
    },
  },
});

export const { toggleTheme } = uiSlice.actions;

export const store = configureStore({
  reducer: { auth: authReducer, ui: uiSlice.reducer },
});
