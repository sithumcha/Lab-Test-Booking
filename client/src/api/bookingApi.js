import axiosInstance from './axiosInstance';

export const bookingApi = {
  createBooking: async (bookingData) => {
    const res = await axiosInstance.post('/bookings', bookingData);
    return res.data;
  },

  getMyBookings: async () => {
    const res = await axiosInstance.get('/bookings/my');
    return res.data;
  },

  getBookingById: async (id) => {
    const res = await axiosInstance.get(`/bookings/${id}`);
    return res.data;
  },

  updateBookingStatus: async (id, statusData) => {
    const res = await axiosInstance.put(`/bookings/${id}/status`, statusData);
    return res.data;
  },

  cancelBooking: async (id) => {
    const res = await axiosInstance.put(`/bookings/${id}/cancel`);
    return res.data;
  },

  deleteBooking: async (id) => {
    const res = await axiosInstance.delete(`/bookings/${id}`);
    return res.data;
  },

  removeTestFromBooking: async (bookingId, testId) => {
    const res = await axiosInstance.delete(`/bookings/${bookingId}/tests/${testId}`);
    return res.data;
  },

  getLabBookings: async (labId, status = '') => {
    const query = status ? `?status=${status}` : '';
    const res = await axiosInstance.get(`/bookings/lab/${labId}${query}`);
    return res.data;
  },

  getAgentLocation: async (bookingId) => {
    const res = await axiosInstance.get(`/bookings/track/${bookingId}`);
    return res.data;
  },

  initiatePayment: async (bookingId) => {
    const res = await axiosInstance.post('/payments/initiate', { bookingId });
    return res.data;
  },

  getPaymentStatus: async (bookingId) => {
    const res = await axiosInstance.get(`/payments/${bookingId}`);
    return res.data;
  },

  uploadResult: async (bookingId, formData) => {
    const res = await axiosInstance.post(`/results/${bookingId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return res.data;
  },

  getResult: async (bookingId) => {
    const res = await axiosInstance.get(`/results/${bookingId}`);
    return res.data;
  }
};
