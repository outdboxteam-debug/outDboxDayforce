import { Route, Routes } from 'react-router-dom'
import './App.css'
import Login from './Components/Auth/Login'
import Register from './Components/Auth/Register'
import ResetPassword from './Components/Auth/ResetPassword'
import HomePage from './Pages/HomePage/HomePage'
import CreateTaskPage from './Pages/TaskDashboardPage/CreateTaskPage'
import ProtectedRoutes from './ProtectedRoutes'
import PageNotFound from './Pages/NotFoundPage/PageNotFound'
import ViewTaskPage from './Pages/ProjectDashboardPage/ViewTaskPage'
import TaskCardPage from './Pages/ProjectDashboardPage/TaskCardPage'
import LeaveManagementPage from './Pages/LeaveManagement/LeaveManagementPage'
import { Toaster } from 'react-hot-toast'
import { useEffect } from 'react'
import axios from 'axios'
import useSessionSync from './Hooks/useSessionSync'
import TopLoadingBar from './Components/Common/TopLoadingBar'

function App() {
  useSessionSync();


  useEffect(() => {
    // Add a response interceptor
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        console.log('Axios Error Intercepted:', error.response?.status, error.message);
        if (error.response && error.response.status === 401) {
          console.log('401 Detected. Redirecting to login...');
          // Clear auth data
          sessionStorage.clear();
          localStorage.clear();

          // Force redirect using window.location
          window.location.href = '/login';
        }
        return Promise.reject(error)
      }
    )

    // Cleanup interceptor on unmount
    return () => {
      axios.interceptors.response.eject(interceptor)
    }
  }, [])

  return (
    <>
      <TopLoadingBar />
      <Toaster />
      <Routes>
        <Route path='/:page' element={<ProtectedRoutes Component={HomePage} />} />
        <Route path='/login' element={<Login />} />
        <Route path='/register' element={<Register />} />
        <Route path='/reset-password' element={<ResetPassword />} />
        <Route path='/' element={<ProtectedRoutes Component={HomePage} />} />
        <Route path='/myTasks/:task' element={<ProtectedRoutes Component={CreateTaskPage} />} />
        <Route path='/project/:taskid' element={< ViewTaskPage />} />
        <Route path='/project/taskInfo/:projectname' element={<ProtectedRoutes Component={TaskCardPage} />} />
        <Route path='/leave-management' element={<ProtectedRoutes Component={LeaveManagementPage} />} />
        <Route path='*' element={<PageNotFound message="Page Not Found" />} />
      </Routes>
    </>
  )
}

export default App
