import { createSlice } from '@reduxjs/toolkit';

const token = localStorage.getItem('token') || null;
let user = null;
try {
  const cachedUser = localStorage.getItem('user');
  if (cachedUser) {
    user = JSON.parse(cachedUser);
  }
} catch (e) {
  console.error('Failed to parse user cache:', e);
}

const initialState = {
  token,
  user,
  isAuthenticated: !!token,
  loading: false,
  error: null,
  otpSent: false,
  tempPhone: null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    authStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    otpSentSuccess: (state, action) => {
      state.loading = false;
      state.otpSent = true;
      state.tempPhone = action.payload;
    },
    authSuccess: (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.otpSent = false;
      state.tempPhone = null;
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('user', JSON.stringify(action.payload.user));
    },
    authFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    updateProfileSuccess: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      localStorage.setItem('user', JSON.stringify(state.user));
    },
    updateFamilySuccess: (state, action) => {
      if (state.user) {
        state.user.familyMembers = action.payload;
        localStorage.setItem('user', JSON.stringify(state.user));
      }
    },
    logoutUser: (state) => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      state.otpSent = false;
      state.tempPhone = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
    clearAuthError: (state) => {
      state.error = null;
    }
  }
});

export const {
  authStart,
  otpSentSuccess,
  authSuccess,
  authFailure,
  updateProfileSuccess,
  updateFamilySuccess,
  logoutUser,
  clearAuthError
} = authSlice.actions;

export default authSlice.reducer;
