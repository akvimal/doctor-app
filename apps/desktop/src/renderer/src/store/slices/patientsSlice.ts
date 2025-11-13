import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../services/api';

interface Patient {
  id: string;
  patientNumber: string;
  firstName: string;
  middleName?: string;
  lastName?: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  createdAt: string;
}

interface PatientsState {
  list: Patient[];
  selectedPatient: Patient | null;
  isLoading: boolean;
  error: string | null;
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

const initialState: PatientsState = {
  list: [],
  selectedPatient: null,
  isLoading: false,
  error: null,
  pagination: {
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
  },
};

// Async thunks
export const fetchPatients = createAsyncThunk(
  'patients/fetchAll',
  async (params: { page?: number; limit?: number } = {}) => {
    const response = await api.get('/patients', { params });
    return response.data;
  }
);

export const fetchPatient = createAsyncThunk('patients/fetchOne', async (id: string) => {
  const response = await api.get(`/patients/${id}`);
  return response.data;
});

export const createPatient = createAsyncThunk('patients/create', async (data: Partial<Patient>) => {
  const response = await api.post('/patients', data);
  return response.data;
});

export const updatePatient = createAsyncThunk(
  'patients/update',
  async ({ id, data }: { id: string; data: Partial<Patient> }) => {
    const response = await api.put(`/patients/${id}`, data);
    return response.data;
  }
);

export const deletePatient = createAsyncThunk('patients/delete', async (id: string) => {
  await api.delete(`/patients/${id}`);
  return id;
});

const patientsSlice = createSlice({
  name: 'patients',
  initialState,
  reducers: {
    clearSelectedPatient: (state) => {
      state.selectedPatient = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch patients
      .addCase(fetchPatients.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPatients.fulfilled, (state, action) => {
        state.isLoading = false;
        state.list = action.payload.data;
        state.pagination = action.payload.meta;
      })
      .addCase(fetchPatients.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch patients';
      })
      // Fetch single patient
      .addCase(fetchPatient.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchPatient.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedPatient = action.payload.data;
      })
      .addCase(fetchPatient.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch patient';
      })
      // Create patient
      .addCase(createPatient.fulfilled, (state, action) => {
        state.list.unshift(action.payload.data);
      })
      // Update patient
      .addCase(updatePatient.fulfilled, (state, action) => {
        const index = state.list.findIndex((p) => p.id === action.payload.data.id);
        if (index !== -1) {
          state.list[index] = action.payload.data;
        }
        if (state.selectedPatient?.id === action.payload.data.id) {
          state.selectedPatient = action.payload.data;
        }
      })
      // Delete patient
      .addCase(deletePatient.fulfilled, (state, action) => {
        state.list = state.list.filter((p) => p.id !== action.payload);
      });
  },
});

export const { clearSelectedPatient } = patientsSlice.actions;
export default patientsSlice.reducer;
