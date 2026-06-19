import { useDispatch, useSelector } from 'react-redux';
import { authApi } from '../api/authApi';
import {
  authStart,
  otpSentSuccess,
  authSuccess,
  authFailure,
  updateProfileSuccess,
  updateFamilySuccess,
  logoutUser,
  clearAuthError
} from '../store/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const authState = useSelector((state) => state.auth);

  const register = async (name, phone, email) => {
    dispatch(authStart());
    try {
      const data = await authApi.register(name, phone, email);
      dispatch(otpSentSuccess(phone));
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Registration failed';
      dispatch(authFailure(msg));
      throw err;
    }
  };

  const verifyOtp = async (phone, otp) => {
    dispatch(authStart());
    try {
      const data = await authApi.verifyOtp(phone, otp);
      dispatch(authSuccess({ token: data.token, user: data.user }));
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'OTP verification failed';
      dispatch(authFailure(msg));
      throw err;
    }
  };

  const login = async (email, password) => {
    dispatch(authStart());
    try {
      const data = await authApi.login(email, password);
      dispatch(authSuccess({ token: data.token, user: data.user }));
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Login failed';
      dispatch(authFailure(msg));
      throw err;
    }
  };

  const googleLogin = async (email, name) => {
    dispatch(authStart());
    try {
      const data = await authApi.googleLogin(email, name);
      dispatch(authSuccess({ token: data.token, user: data.user }));
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Google login failed';
      dispatch(authFailure(msg));
      throw err;
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const data = await authApi.updateProfile(profileData);
      dispatch(updateProfileSuccess(data.data));
      return data;
    } catch (err) {
      console.error('Update profile failed:', err);
      throw err;
    }
  };

  const addFamilyMember = async (memberData) => {
    try {
      const data = await authApi.addFamilyMember(memberData);
      dispatch(updateFamilySuccess(data.data));
      return data;
    } catch (err) {
      console.error('Add family member failed:', err);
      throw err;
    }
  };

  const deleteFamilyMember = async (memberId) => {
    try {
      const data = await authApi.deleteFamilyMember(memberId);
      dispatch(updateFamilySuccess(data.data));
      return data;
    } catch (err) {
      console.error('Delete family member failed:', err);
      throw err;
    }
  };

  const logout = () => {
    dispatch(logoutUser());
  };

  const clearError = () => {
    dispatch(clearAuthError());
  };

  return {
    ...authState,
    register,
    verifyOtp,
    login,
    googleLogin,
    updateProfile,
    addFamilyMember,
    deleteFamilyMember,
    logout,
    clearError
  };
};

export default useAuth;
