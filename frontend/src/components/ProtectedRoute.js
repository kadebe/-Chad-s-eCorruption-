// components/ProtectedRoute.js
import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, requiredRole = null }) => {
  const userRole = localStorage.getItem('userRole');
  const isAuthenticated = localStorage.getItem('token');
  
  // Debug logging
  console.log('ProtectedRoute - User Role:', userRole);
  console.log('ProtectedRoute - Required Role:', requiredRole);
  console.log('ProtectedRoute - Is Authenticated:', !!isAuthenticated);
  
  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    console.log('Not authenticated, redirecting to login');
    return <Navigate to="/login" replace />;
  }
  
  // If no specific role required, allow access
  if (!requiredRole) {
    return children;
  }
  
  // Check if user has the required role (case-insensitive)
  if (userRole && userRole.toLowerCase() === requiredRole.toLowerCase()) {
    return children;
  }
  
  // User doesn't have required role, redirect based on actual role
  console.log(`User role ${userRole} doesn't match required role ${requiredRole}`);
  
  switch(userRole?.toLowerCase()) {
    case 'admin':
      return <Navigate to="/admin-dashboard" replace />;
    case 'ministry':
      return <Navigate to="/controller-dashboard" replace />;
    case 'controller':
    case 'user':
    default:
      return <Navigate to="/user-dashboard" replace />;
  }
};

export default ProtectedRoute;