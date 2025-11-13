import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Subscription {
  plan: {
    name: string;
    displayName: string;
  };
  enabledModules: Record<string, { enabled: boolean }>;
  limits: Record<string, number>;
  currentUsage: Record<string, number>;
}

interface Tenant {
  id: string;
  name: string;
  slug: string;
  subscription: Subscription | null;
}

interface TenantState {
  current: Tenant | null;
}

const initialState: TenantState = {
  current: null,
};

const tenantSlice = createSlice({
  name: 'tenant',
  initialState,
  reducers: {
    setTenant: (state, action: PayloadAction<Tenant>) => {
      state.current = action.payload;
    },
    clearTenant: (state) => {
      state.current = null;
    },
  },
});

export const { setTenant, clearTenant } = tenantSlice.actions;
export default tenantSlice.reducer;
