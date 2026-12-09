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
    <div className="flex min-h-screen w-full bg-[#04383f] text-white font-[Inter] overflow-x-hidden">
      {/* Hero Section */}
      <div id="hero-section" className="hidden lg:flex w-[50%] bg-gradient-to-br from-[#02242a] via-[#032d33] to-[#04383f] border-r border-[#2b5b60] relative overflow-hidden items-center justify-center p-12">
        <div className="absolute top-0 left-0 w-full h-full opacity-15 pointer-events-none">
          <div className="absolute top-20 left-20 w-72 h-72 bg-[#34757c] rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-[#c7b632]/30 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 max-w-xl">
          <div className="mb-10">
            <img src={rectangleLogo} alt="OutDBox" className="h-24 w-56 object-contain" />
          </div>

          <div className="space-y-5 mb-12">
            <h1 className="text-5xl font-bold text-white leading-tight">
              Manage your Tasks<br />Seamlessly
            </h1>
            <p className="text-lg text-[#adc2c4] leading-relaxed">
              Stay organized, boost productivity and manage your work efficiently with our comprehensive task and HR management system.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-[#0b454b] rounded-xl p-4 border border-[#2b5b60]">
              <div className="w-11 h-11 bg-[#032d33] rounded-lg flex items-center justify-center mb-3 border border-[#2b5b60]">
                <FaChartLine className="text-[#e8dc79] text-lg" />
              </div>
              <h3 className="text-white font-semibold text-sm mb-1">Track Progress</h3>
              <p className="text-[#adc2c4] text-xs leading-relaxed">Monitor task completion and team performance in real-time</p>
            </div>
            <div className="bg-[#0b454b] rounded-xl p-4 border border-[#2b5b60]">
              <div className="w-11 h-11 bg-[#032d33] rounded-lg flex items-center justify-center mb-3 border border-[#2b5b60]">
                <FaUsers className="text-[#e8dc79] text-lg" />
              </div>
              <h3 className="text-white font-semibold text-sm mb-1">Team Collaboration</h3>
              <p className="text-[#adc2c4] text-xs leading-relaxed">Work together seamlessly across departments</p>
            </div>
            <div className="bg-[#0b454b] rounded-xl p-4 border border-[#2b5b60]">
              <div className="w-11 h-11 bg-[#032d33] rounded-lg flex items-center justify-center mb-3 border border-[#2b5b60]">
                <FaClock className="text-[#e8dc79] text-lg" />
              </div>
              <h3 className="text-white font-semibold text-sm mb-1">Time Management</h3>
              <p className="text-[#adc2c4] text-xs leading-relaxed">Optimize your workflow and meet deadlines</p>
            </div>
          </div>
        </div>
      </div>

      {/* Login Form Section */}
      <div id="login-form-section" className="w-full lg:w-[50%] bg-[#04383f] flex items-center justify-center p-6 sm:p-10 lg:p-16 relative">
        <div className="w-full max-w-md bg-[#0b454b] border border-[#2b5b60] rounded-2xl p-8 shadow-2xl">
          <img src={rectangleLogo} alt="OutDBox" className="h-20 w-48 object-contain mx-auto mb-6 lg:hidden" />

          <div className="mb-8">
            <div className="inline-flex items-center gap-2 bg-[#032d33] border border-[#2b5b60] text-[#e8dc79] px-3.5 py-1.5 rounded-full text-xs font-semibold mb-4">
              <FaShieldAlt />
              <span>Secure Login</span>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
            <p className="text-[#adc2c4] text-sm">Please enter your credentials to access your account</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-semibold text-[#d7e5e5]">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <FaEnvelope className="text-[#91acae]" />
                </div>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={loginData.email}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3 bg-[#032d33] border border-[#2b5b60] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c7b632] focus:border-transparent transition-all text-white placeholder-[#91acae]"
                  placeholder="Enter your email address"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-semibold text-[#d7e5e5]">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <FaLock className="text-[#91acae]" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={loginData.password}
                  onChange={handleChange}
                  className="w-full pl-11 pr-12 py-3 bg-[#032d33] border border-[#2b5b60] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c7b632] focus:border-transparent transition-all text-white placeholder-[#91acae]"
                  placeholder="Enter your password"
                  required
                />
                <button type="button" className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#91acae] hover:text-white" onClick={() => setShowPassword(!showPassword)}>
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
                  className="w-4 h-4 accent-[#c7b632] border-[#2b5b60] rounded cursor-pointer"
                />
                <label htmlFor="remember" className="ml-2 text-xs text-[#d7e5e5] cursor-pointer select-none">
                  Remember me for 30 days
                </label>
              </div>
              <button type="button" onClick={() => setForgotPassword(true)} className="text-xs font-semibold text-[#e8dc79] hover:underline transition-colors">
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#34757c] hover:bg-[#2a6268] text-white py-3.5 px-4 rounded-xl font-semibold border border-[#428b93] transition-all shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

            <div className="text-center pt-2">
              <p className="text-sm text-[#adc2c4]">
                Don&apos;t have an account?
                <Link to="/register" className="font-semibold text-[#e8dc79] hover:underline transition-colors ml-1">
                  Register now
                </Link>
              </p>
            </div>
          </form>
        </div>

        <div className="absolute bottom-6 left-0 right-0 px-12 hidden lg:block">
          <div className="flex items-center justify-between text-xs text-[#adc2c4]">
            <span>© 2026 OutDBox. All rights reserved.</span>
            <div className="flex items-center gap-4">
              <span>Version 2.4.1</span>
              <span className="flex items-center gap-1">
                <FaCircle className="text-green-400 text-[6px]" />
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
