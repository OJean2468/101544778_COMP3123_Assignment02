import React from 'react';
import { Navigate } from 'react-router-dom';
import { userAPI } from '../api';

export default function PublicRoute({ children }) {
  const isAuthenticated = userAPI.isAuthenticated();

  if (isAuthenticated) {
    return <Navigate to="/employees" replace />;
  }

  return children;
}
