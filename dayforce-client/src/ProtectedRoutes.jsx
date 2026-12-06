import React from 'react';
import MainLayout from './Layouts/MainLayout';
import { Navigate } from 'react-router-dom';
import { jwtDecode } from "jwt-decode";

const ProtectedRoutes = ({ Component }) => {

  function isTokenExpired(token) {
    const decoded = jwtDecode(token);
    const expiry = decoded.exp;
    return (Date.now() >= expiry * 1000);
  }

  function checkAndRemoveToken() {
    const token = window.sessionStorage.getItem('token');
    if (token && isTokenExpired(token)) {
      window.localStorage.removeItem('token');
      window.localStorage.removeItem('userData');
      return
    }
    return token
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