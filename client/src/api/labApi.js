import axiosInstance from './axiosInstance';

export const labApi = {
  getLabs: async (lat = '', lng = '') => {
    const query = lat && lng ? `?lat=${lat}&lng=${lng}` : '';
    const res = await axiosInstance.get(`/labs${query}`);
    return res.data;
  },

  getLabProfile: async (id) => {
    const res = await axiosInstance.get(`/labs/${id}`);
    return res.data;
  },

  getLabTests: async (id) => {
    const res = await axiosInstance.get(`/labs/${id}/tests`);
    return res.data;
  },

  getLabSlots: async (id) => {
    const res = await axiosInstance.get(`/labs/${id}/slots`);
    return res.data;
  },

  updateLabProfile: async (id, labData) => {
    const res = await axiosInstance.put(`/labs/${id}`, labData);
    return res.data;
  },

  updateLabTests: async (id, testsArray) => {
    const res = await axiosInstance.put(`/labs/${id}/tests`, { tests: testsArray });
    return res.data;
  },

  updateLabSlots: async (id, slotsArray) => {
    const res = await axiosInstance.put(`/labs/${id}/slots`, { slots: slotsArray });
    return res.data;
  },

  // Agent Management
  getAgents: async (labId) => {
    const res = await axiosInstance.get(`/labs/${labId}/agents`);
    return {
      success: true,
      data: res.data
    };
  },

  // Payout Settlements
  getPayouts: async () => {
    const res = await axiosInstance.get('/payouts');
    return res.data;
  }
};
