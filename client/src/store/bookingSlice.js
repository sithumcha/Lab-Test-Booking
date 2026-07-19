import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  selectedTests: [], // list of Test objects
  selectedLab: null, // Lab object
  selectedSlot: null, // time slot string: "08:00 - 09:00"
  selectedDate: null, // Date string
  collectionType: 'walk-in', // 'walk-in' or 'home'
  address: { street: '', city: '', landmark: '' },
  location: { lat: 6.9271, lng: 79.8612 },
  referredDoctor: null,
  lastCreatedBooking: null,
  activeStep: 1,
  loading: false,
  error: null
};

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    addTestToCart: (state, action) => {
      // Avoid duplicate tests in cart
      const exists = state.selectedTests.some(t => t._id === action.payload._id);
      if (!exists) {
        state.selectedTests.push(action.payload);
      }
    },
    removeTestFromCart: (state, action) => {
      state.selectedTests = state.selectedTests.filter(t => t._id !== action.payload);
      // Reset lab/slot if test list changes
      state.selectedLab = null;
      state.selectedSlot = null;
    },
    clearCart: (state) => {
      state.selectedTests = [];
      state.selectedLab = null;
      state.selectedSlot = null;
      state.activeStep = 1;
    },
    selectLab: (state, action) => {
      state.selectedLab = action.payload;
      state.selectedSlot = null; // reset slot if lab changes
    },
    selectAppointmentSlot: (state, action) => {
      state.selectedSlot = action.payload.slot;
      state.selectedDate = action.payload.date;
    },
    setCollectionType: (state, action) => {
      state.collectionType = action.payload;
    },
    setCollectionAddress: (state, action) => {
      state.address = action.payload.address;
      if (action.payload.location) {
        state.location = action.payload.location;
      }
    },
    setStep: (state, action) => {
      state.activeStep = action.payload;
    },
    setReferredDoctor: (state, action) => {
      state.referredDoctor = action.payload;
    },
    bookingStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    bookingSuccess: (state, action) => {
      state.loading = false;
      state.lastCreatedBooking = action.payload;
    },
    bookingFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    resetBookingFlow: (state) => {
      return { ...initialState };
    }
  }
});

export const {
  addTestToCart,
  removeTestFromCart,
  clearCart,
  selectLab,
  selectAppointmentSlot,
  setCollectionType,
  setCollectionAddress,
  setStep,
  setReferredDoctor,
  bookingStart,
  bookingSuccess,
  bookingFailure,
  resetBookingFlow
} = bookingSlice.actions;

export default bookingSlice.reducer;
