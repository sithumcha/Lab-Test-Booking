import axiosInstance from './axiosInstance';

export const authApi = {
  login: async (email, password) => {
    const res = await axiosInstance.post('/auth/login', { email, password });
    return res.data;
  },

  register: async (name, phone, email) => {
    const res = await axiosInstance.post('/auth/register', { name, phone, email });
    return res.data;
  },

  verifyOtp: async (phone, otp) => {
    const res = await axiosInstance.post('/auth/verify-otp', { phone, otp });
    return res.data;
  },

  googleLogin: async (email, name, googleToken = 'mock_google_token') => {
    const res = await axiosInstance.post('/auth/google', { email, name, googleToken });
    return res.data;
  },

  getProfile: async () => {
    const res = await axiosInstance.get('/user/profile');
    return res.data;
  },

  updateProfile: async (profileData) => {
    const res = await axiosInstance.put('/user/profile', profileData);
    return res.data;
  },

  addFamilyMember: async (memberData) => {
    const res = await axiosInstance.post('/user/family', memberData);
    return res.data;
  },

  deleteFamilyMember: async (memberId) => {
    const res = await axiosInstance.delete(`/user/family/${memberId}`);
    return res.data;
  }
};
