import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { UserRegister } from '../../Api/User'
import { FaChartLine, FaUsers, FaClock, FaStar, FaShieldAlt, FaEnvelope, FaLock, FaUser, FaEye, FaEyeSlash, FaGoogle, FaMicrosoft, FaLightbulb, FaFileContract, FaQuestionCircle, FaCircle } from 'react-icons/fa'
import { FcGoogle } from 'react-icons/fc'
import logo from '../../assets/Logo.png'
import rectangleLogo from '../../assets/LogoRectangle.png'

const Register = () => {
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [registerData, setRegisterData] = useState({
    userName: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const navigate = useNavigate()

  const passwordRequirements = [
    { regex: /.{8,}/, text: "At least 8 characters" },
    { regex: /[A-Z]/, text: "At least one uppercase letter" },
    { regex: /\d/, text: "At least one number" },
    { regex: /[@$!%*?&]/, text: "At least one special character" }
  ]

  const handleChange = (e) => {
    setRegisterData({
      ...registerData,
      [e.target.name]: e.target.value
    })
  }

  const validateForm = () => {
    const { userName, email, password, confirmPassword } = registerData
    const errors = []

    if (!userName || userName.length < 8) {
      errors.push("Username must be at least 8 characters")
    }
    if (!email || !email.includes('@')) {
      errors.push("Enter a valid email address")
    }

    // Password validation regex
    const lenRegex = /.{8,}/
    const uppercaseRegex = /[A-Z]/
    const numberRegex = /\d/
    const specialCharRegex = /[@$!%*?&]/

    if (!lenRegex.test(password)) {
      errors.push("Password must be at least 8 characters")
    } else {
      if (!uppercaseRegex.test(password)) errors.push("Password must contain at least one uppercase letter")
      if (!numberRegex.test(password)) errors.push("Password must contain at least one number")
      if (!specialCharRegex.test(password)) errors.push("Password must contain at least one special character (@$!%*?&)")
    }

    if (!confirmPassword) errors.push("Confirm password is required")
    if (password && confirmPassword && password !== confirmPassword) errors.push("Password and confirm password must match")

    if (errors.length > 0) {
      errors.forEach(err => toast.error(err))
      return false
    }
    return true
  }

  const passwordStrength = passwordRequirements.map(req => ({
    text: req.text,
    met: req.regex.test(registerData.password)
  }))

  const handleRegister = async (e) => {
    e.preventDefault()
    if (loading) {
      toast.error("Please wait, registration is being processed")
      return
    }

    if (!validateForm()) return

    setLoading(true)
    try {
      const payload = {
        userName: registerData.userName,
        email: registerData.email,
        password: registerData.password
      }
      const data = await UserRegister(payload)
      console.log(data)
      if (data?.status === 201) {
        toast.success(data.message)
        setLoading(false)
        setTimeout(() => {
          navigate('/login')
        }, 2000)
      } else if (data.status === 400) {
        toast.error(data.message)
        setLoading(false)
      } else {
        toast.error('Internal Server Error')
        setLoading(false)
      }
    } catch (error) {
      console.error("Register error:", error)
      toast.error("Something went wrong during registration")
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full bg-gray-50 overflow-x-hidden font-[Inter]">
      {/* Hero Section */}
      <div id="hero-section" className="hidden lg:flex w-1/2 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 relative overflow-hidden items-center justify-center  p-8">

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
              Join Our Community<br />Today
            </h1>
            <p className="text-xl text-blue-100 leading-relaxed">
              Start managing your tasks efficiently and collaborating with your team in minutes.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-6 mb-12">
            <div className="bg-white/10 backdrop-blur-md rounded-xl  p-3 border border-white/20">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-4">
                <FaChartLine className="text-white text-xl" />
              </div>
              <h3 className="text-white font-semibold mb-2">Track Progress</h3>
              <p className="text-blue-100 text-sm">Monitor task completion and team performance in real-time</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl  p-3 border border-white/20">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-4">
                <FaUsers className="text-white text-xl" />
              </div>
              <h3 className="text-white font-semibold mb-2">Team Collaboration</h3>
              <p className="text-blue-100 text-sm">Work together seamlessly across departments</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl  p-3 border border-white/20">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-4">
                <FaClock className="text-white text-xl" />
              </div>
              <h3 className="text-white font-semibold mb-2">Time Management</h3>
              <p className="text-blue-100 text-sm">Optimize your workflow and meet deadlines</p>
            </div>
          </div>

          <div className="h-[400px] overflow-hidden rounded-2xl shadow-2xl border-4 border-white/20">
            <img className="w-full h-full object-cover" src="https://storage.googleapis.com/uxpilot-auth.appspot.com/1cb7d829b2-0b23552657aa71b13dca.png" alt="Dashboard Preview" />
          </div>


        </div>
      </div>

      {/* Register Form Section */}
      <div id="register-form-section" className="w-full lg:w-1/2 bg-white flex items-baseline justify-center p-8 lg:  relative">

        <div className="w-full max-w-md">
          <img src={logo} alt="OutDBox" className="h-20 w-20 object-contain mx-auto mb-6 lg:hidden" />

          <div className="mb-10">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <FaShieldAlt />
              <span>Secure Registration</span>
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-3">Create Account</h2>
            <p className="text-gray-600 text-lg">Enter your details to get started</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-6">

            <div className="space-y-2">
              <label htmlFor="userName" className="block text-sm font-semibold text-gray-700">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <FaUser className="text-gray-400" />
                </div>
                <input
                  type="text"
                  id="userName"
                  name="userName"
                  value={registerData.userName}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 placeholder-gray-400"
                  placeholder="Choose a username"
                  required
                />
              </div>
            </div>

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
                  value={registerData.email}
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
                  value={registerData.password}
                  onChange={handleChange}
                  className="w-full pl-11 pr-12 py-3.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 placeholder-gray-400"
                  placeholder="Create a password"
                  required
                />
                <button type="button" className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {registerData.password && (
                <div className="mt-3 grid grid-cols-1 gap-2 bg-gray-50 p-3 rounded-lg border border-gray-100">
                  {passwordStrength.map((req, index) => (
                    <div key={index} className="flex items-center gap-2 text-xs">
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${req.met ? 'bg-green-100 text-green-600' : 'bg-gray-200 text-gray-400'}`}>
                        <FaCircle className="text-[6px]" />
                      </div>
                      <span className={req.met ? 'text-gray-700 font-medium' : 'text-gray-500'}>
                        {req.text}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700">
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <FaLock className="text-gray-400" />
                </div>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={registerData.confirmPassword}
                  onChange={handleChange}
                  className="w-full pl-11 pr-12 py-3.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 placeholder-gray-400"
                  placeholder="Re-enter your password"
                  required
                />
                <button type="button" className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3.5 px-4 rounded-xl font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Registering..." : "Sign Up"}
            </button>


            <div className="text-center mt-6">
              <p className="text-gray-600">
                Already have an account?
                <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700 transition-colors ml-1">
                  Sign In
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

export default Register
