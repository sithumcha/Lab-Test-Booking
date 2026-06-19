import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  labs: [],
  loading: false,
  error: null,
  selectedLabDetails: null
};

const labSlice = createSlice({
  name: 'lab',
  initialState,
  reducers: {
    fetchLabsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchLabsSuccess: (state, action) => {
      state.loading = false;
      state.labs = action.payload;
    },
    fetchLabsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    fetchLabDetailsSuccess: (state, action) => {
      state.loading = false;
      state.selectedLabDetails = action.payload;
    }
  }
});

export const {
  fetchLabsStart,
  fetchLabsSuccess,
  fetchLabsFailure,
  fetchLabDetailsSuccess
} = labSlice.actions;

export default labSlice.reducer;
