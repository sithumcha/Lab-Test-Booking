import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const DoctorRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '50px' }}>Loading...</div>;
  }

  if (!user || user.role !== 'doctor') {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default DoctorRoute;
