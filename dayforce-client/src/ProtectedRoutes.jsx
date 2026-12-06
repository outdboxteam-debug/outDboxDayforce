import React from 'react';
import MainLayout from './Layouts/MainLayout';
import { Navigate } from 'react-router-dom';
import { decodeAuthToken } from './utils/authToken';

const ProtectedRoutes = ({ Component }) => {
  function checkAndRemoveToken() {
    const token = window.sessionStorage.getItem('token') || window.localStorage.getItem('token');
    if (!token) {
      return null;
    }

    const decoded = decodeAuthToken(token);
    if (!decoded || !Number.isFinite(decoded.exp) || Date.now() >= decoded.exp * 1000) {
      console.warn('Invalid or expired authentication token; returning to login.');
      window.sessionStorage.removeItem('token');
      window.localStorage.removeItem('token');
      window.localStorage.removeItem('userData');
      return null;
    }
    return token;
  }

  const isLoggedIn = checkAndRemoveToken();
  return (
    <div>
      {isLoggedIn ? (
        <MainLayout>
          <Component />
        </MainLayout>
      ) : (
        <Navigate to='/login' />
      )}
    </div>
  )
}

export default ProtectedRoutes