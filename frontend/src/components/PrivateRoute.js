import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuthStore from '../stores/authStore';

const PrivateRoute = ({ children, allowedRoles, isCompleteProfilePage }) => {
  const { user, token } = useAuthStore();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // Intercept incomplete profiles (students/librarians) and force completion
  if (user?.role !== 'admin' && user?.profileCompleted === false && !isCompleteProfilePage) {
    return <Navigate to="/complete-profile" replace />;
  }

  // If allowedRoles is provided, ensure the user's role is included
  if (allowedRoles && Array.isArray(allowedRoles)) {
    const role = user?.role;
    if (!role || !allowedRoles.includes(role)) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
};

export default PrivateRoute;
