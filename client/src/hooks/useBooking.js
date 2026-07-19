import { useDispatch, useSelector } from 'react-redux';
import { bookingApi } from '../api/bookingApi';
import {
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
} from '../store/bookingSlice';

export const useBooking = () => {
  const dispatch = useDispatch();
  const bookingState = useSelector((state) => state.booking);

  const addTest = (test) => {
    dispatch(addTestToCart(test));
  };

  const removeTest = (testId) => {
    dispatch(removeTestFromCart(testId));
  };

  const chooseLab = (lab) => {
    dispatch(selectLab(lab));
  };

  const chooseSlot = (slot, date) => {
    dispatch(selectAppointmentSlot({ slot, date }));
  };

  const updateCollectionType = (type) => {
    dispatch(setCollectionType(type));
  };

  const updateCollectionAddress = (address, location) => {
    dispatch(setCollectionAddress({ address, location }));
  };

  const updateStep = (step) => {
    dispatch(setStep(step));
  };

  const updateReferredDoctor = (doctorId) => {
    dispatch(setReferredDoctor(doctorId));
  };

  const submitBooking = async (extraParams = {}) => {
    dispatch(bookingStart());
    try {
      const payload = {
        labId: bookingState.selectedLab._id,
        tests: bookingState.selectedTests.map(t => t._id),
        collectionType: bookingState.collectionType,
        appointmentDate: bookingState.selectedDate,
        timeSlot: bookingState.selectedSlot,
        address: bookingState.collectionType === 'home' ? bookingState.address : undefined,
        location: bookingState.collectionType === 'home' ? bookingState.location : undefined,
        referredBy: bookingState.referredDoctor,
        ...extraParams
      };

      const data = await bookingApi.createBooking(payload);
      dispatch(bookingSuccess(data.data));
      return data.data;
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Booking submission failed';
      dispatch(bookingFailure(msg));
      throw err;
    }
  };

  const checkoutPayment = async (bookingId) => {
    try {
      const res = await bookingApi.initiatePayment(bookingId);
      return res.data;
    } catch (err) {
      console.error('Failed to initiate checkout payment:', err);
      throw err;
    }
  };

  const resetFlow = () => {
    dispatch(resetBookingFlow());
  };

  return {
    ...bookingState,
    addTest,
    removeTest,
    clearCart: () => dispatch(clearCart()),
    chooseLab,
    chooseSlot,
    updateCollectionType,
    updateCollectionAddress,
    updateStep,
    updateReferredDoctor,
    submitBooking,
    checkoutPayment,
    resetFlow
  };
};

export default useBooking;
