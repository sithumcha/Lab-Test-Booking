import axiosInstance from './axiosInstance';

export const chatApi = {
  sendMessage: async (message, language = 'en') => {
    const res = await axiosInstance.post('/chat', { message, language });
    return res.data;
  }
};

export default chatApi;
