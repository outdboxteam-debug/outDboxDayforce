import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { UserLogin } from '../../Api/User'
import ForgotPassword from './ForgotPassword'
import logo from '../../assets/Logo.png'
import rectangleLogo from '../../assets/LogoRectangle.png'
import { FaChartLine, FaUsers, FaClock, FaStar, FaShieldAlt, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaGoogle, FaMicrosoft, FaExclamationCircle, FaTimes, FaLightbulb, FaFileContract, FaQuestionCircle, FaCircle } from 'react-icons/fa'
import { FcGoogle } from 'react-icons/fc' // Google often used with color, or use FaGoogle with color class

const Login = () => {
  const [forgotPassword, setForgotPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  })
  const navigate = useNavigate()

  const handleChange = (e) => {
    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value
    })
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    if (loading) {
      toast.error("Please wait, login is being processed")
      return
    }

    const { email, password } = loginData
    if (!email || !password) {
      toast.error("Please fill in all fields")
      return
    }

    setLoading(true)
    try {
      const data = await UserLogin(email, password)
      if (data.status == 200) {
        toast.success(data.message)
        setLoading(false)
        setTimeout(() => {
          navigate('/')
        }, 2000);
      } else {
        toast.error(data.message || "Login failed")
        setLoading(false)
      }
    } catch (error) {
      console.error("Login error:", error)
      toast.error("Something went wrong")
      setLoading(false)
    }
  }

  if (forgotPassword) {
    // Fallback to old ForgotPassword component or wrap it in new layout if possible.
    // For now, rendering it fully to preserve functionality as per previous implementation logic.
    return <ForgotPassword setForgotPassword={setForgotPassword} />
  }

  return (
    <div className="flex min-h-screen w-full bg-gray-50 font-[Inter] overflow-x-hidden">
      {/* Hero Section */}
      <div id="hero-section" className="hidden lg:flex w-[50%] bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 relative overflow-hidden items-center justify-center p-8">

        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-300 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-indigo-300 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 max-w-2xl">

          <div className="mb-12">
            <div className="flex items-center gap-3 mb-8">
              <img src={rectangleLogo} alt="OutDBox" className="h-20 w-44 object-contain rounded-lg" />
            </div>
          </div>

          <div className="space-y-6 mb-12">
            <h1 className="text-5xl font-bold text-white leading-tight">
              Manage your Tasks<br />Seamlessly
            </h1>
            <p className="text-xl text-blue-100 leading-relaxed">
              Stay organized, boost productivity and manage your work efficiently with our comprehensive task and HR management system
            </p>
          </div>

          <div className="grid grid-cols-3 gap-6 mb-12">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/20">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-4">
                <FaChartLine className="text-white text-xl" />
              </div>
              <h3 className="text-white font-semibold text-sm  mb-2">Track Progress</h3>
              <p className="text-blue-100 text-sm">Monitor task completion and team performance in real-time</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/20">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-4">
                <FaUsers className="text-white text-xl" />
              </div>
              <h3 className="text-white font-semibold text-sm  mb-2">Team Collaboration</h3>
              <p className="text-blue-100 text-sm">Work together seamlessly across departments</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/20">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-4">
                <FaClock className="text-white text-xl" />
              </div>
              <h3 className="text-white font-semibold text-sm  mb-2">Time Management</h3>
              <p className="text-blue-100 text-sm">Optimize your workflow and meet deadlines</p>
            </div>
          </div>

          <div className="h-[400px] overflow-hidden rounded-2xl shadow-2xl border-4 border-white/20">
            <img className="w-full h-full object-cover" src="https://storage.googleapis.com/uxpilot-auth.appspot.com/1cb7d829b2-0b23552657aa71b13dca.png" alt="Dashboard Preview" />
          </div>

        </div>
      </div>

      {/* Login Form Section */}
      <div id="login-form-section" className="w-full lg:w-[50%] bg-white flex items-baseline justify-center p-8 lg:p-16 relative">

        {/* Error Toast (Implemented via react-hot-toast, but keeping HTML structure if customized inline toast desired) */}

        <div className=" max-w-md">
          <img src={logo} alt="OutDBox" className="h-20 w-20 object-contain mx-auto mb-6 lg:hidden" />

          <div className="mb-10">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <FaShieldAlt />
              <span>Secure Login</span>
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-3">Welcome Back</h2>
            <p className="text-gray-600 text-lg">Please enter your credentials to access your account</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">

            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <FaEnvelope className="text-gray-400" />
                </div>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={loginData.email}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 placeholder-gray-400"
                  placeholder="Enter your email address"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <FaLock className="text-gray-400" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={loginData.password}
                  onChange={handleChange}
                  className="w-full pl-11 pr-12 py-3.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 placeholder-gray-400"
                  placeholder="Enter your password"
                  required
                />
                <button type="button" className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="remember"
                  name="remember"
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
                />
                <label htmlFor="remember" className="ml-2 text-sm text-gray-700 cursor-pointer select-none">
                  Remember me for 30 days
                </label>
              </div>
              <button type="button" onClick={() => setForgotPassword(true)} className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors">
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3.5 px-4 rounded-xl font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

            <div className="text-center mt-6">
              <p className="text-gray-600">
                Don't have an account?
                <Link to="/register" className="font-semibold text-blue-600 hover:text-blue-700 transition-colors ml-1">
                  Register now
                </Link>
              </p>
            </div>
          </form>




        </div>

        <div className="absolute bottom-8 left-0 right-0 px-16 hidden lg:block">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>© 2026 OutDBox. All rights reserved.</span>
            <div className="flex items-center gap-4">
              <span>Version 2.4.1</span>
              <span className="flex items-center gap-1">
                <FaCircle className="text-green-500 text-[6px]" />
                All systems operational
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
