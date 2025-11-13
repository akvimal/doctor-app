import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../services/api';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  tenant: {
    id: string;
    name: string;
    slug: string;
  };
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

// Async thunks
export const checkAuth = createAsyncThunk('auth/checkAuth', async () => {
  const token = await window.electron.auth.getToken();
  if (token) {
    api.setAuthToken(token);
    const response = await api.get('/auth/me');
    return { user: response.data.user, token };
  }
  return { user: null, token: null };
});

export const login = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string; tenantSlug: string }) => {
    // Set tenant context for API
    api.setTenantSlug(credentials.tenantSlug);

    const response = await api.post('/auth/login', {
      email: credentials.email,
      password: credentials.password,
    });

    const { accessToken, refreshToken, user } = response.data;

    // Save tokens
    await window.electron.auth.saveToken(accessToken);
    await window.electron.auth.saveTenant(user.tenant);

    // Set token for future requests
    api.setAuthToken(accessToken);

    return { accessToken, refreshToken, user };
  }
);

export const logout = createAsyncThunk('auth/logout', async () => {
  await window.electron.auth.clearToken();
  await window.electron.auth.clearTenant();
  api.clearAuthToken();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Check Auth
      .addCase(checkAuth.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.user) {
          state.user = action.payload.user;
          state.accessToken = action.payload.token;
          state.isAuthenticated = true;
        }
      })
      .addCase(checkAuth.rejected, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
      })
      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.isAuthenticated = true;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Login failed';
      })
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.isAuthenticated = false;
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
