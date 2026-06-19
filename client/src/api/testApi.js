import axiosInstance from './axiosInstance';

export const testApi = {
  getTests: async (search = '', category = '') => {
    let params = [];
    if (search) params.push(`search=${encodeURIComponent(search)}`);
    if (category) params.push(`category=${encodeURIComponent(category)}`);
    
    const query = params.length ? `?${params.join('&')}` : '';
    const res = await axiosInstance.get(`/tests${query}`);
    return res.data;
  },

  getCategories: async () => {
    const res = await axiosInstance.get('/tests/categories');
    return res.data;
  },

  getTestDetailsBySlug: async (slug) => {
    const res = await axiosInstance.get(`/tests/${slug}`);
    return res.data;
  },

  createTest: async (testData) => {
    const res = await axiosInstance.post('/tests', testData);
    return res.data;
  },

  updateTest: async (id, testData) => {
    const res = await axiosInstance.put(`/tests/${id}`, testData);
    return res.data;
  }
};
export default testApi;
