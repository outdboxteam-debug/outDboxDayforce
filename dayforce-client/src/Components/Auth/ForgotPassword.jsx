import { useState } from 'react'
import logo from '../../assets/Logo.png'
import rectangleLogo from '../../assets/LogoRectangle.png'
import { RequestPasswordReset } from '../../Api/User'
import { toast } from 'react-hot-toast'
import { FaChartLine, FaUsers, FaClock, FaEnvelope, FaArrowLeft } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import PropTypes from 'prop-types'

const ForgotPassword = ({ setForgotPassword }) => {
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    const handleBack = () => {
        if (typeof setForgotPassword === 'function') {
            setForgotPassword(false)
            return
        }
        navigate('/login')
    }

    const handleSendResetLink = async (e) => {
        e.preventDefault()

        if (!email || !email.includes('@')) {
            toast.error('Please enter a valid email address')
            return
        }

        setLoading(true)
        try {
            const res = await RequestPasswordReset(email.trim())
            if (res.status === 200) {
                toast.success(res.message || 'Reset link sent to your email')
            } else {
                toast.error(res.message || 'Failed to send reset link')
            }
        } catch (error) {
            console.error(error)
            toast.error('An error occurred')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen w-full bg-gray-50 overflow-x-hidden font-[Inter]">
            <div id="hero-section" className="hidden lg:flex w-[50%] bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 relative overflow-hidden items-center justify-center p-8">
                <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                    <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl"></div>
                    <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-400 rounded-full blur-3xl"></div>
                </div>

                <div className="relative z-10 max-w-lg text-center">
                    <div className="mb-8 flex justify-center">
                        <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 shadow-xl">
                            <img src={rectangleLogo} alt="OutDBox" className="h-20 w-44 object-contain rounded-lg" />
                        </div>
                    </div>

                    <h1 className="text-4xl font-bold text-white mb-6 leading-tight">
                        Forgot Password?
                    </h1>
                    <p className="text-blue-100 text-lg mb-12">
                        Enter your email and we will send a secure password reset link.
                    </p>

                    <div className="grid grid-cols-3 gap-6 mb-12">
                        <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/20">
                            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-4">
                                <FaChartLine className="text-white text-xl" />
                            </div>
                            <h3 className="text-white font-semibold text-sm mb-2">Track Progress</h3>
                            <p className="text-blue-100 text-sm">Monitor task completion and team performance in real-time</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/20">
                            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-4">
                                <FaUsers className="text-white text-xl" />
                            </div>
                            <h3 className="text-white font-semibold text-sm mb-2">Team Collaboration</h3>
                            <p className="text-blue-100 text-sm">Work together seamlessly across departments</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/20">
                            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-4">
                                <FaClock className="text-white text-xl" />
                            </div>
                            <h3 className="text-white font-semibold text-sm mb-2">Time Management</h3>
                            <p className="text-blue-100 text-sm">Optimize your workflow and meet deadlines</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="w-full lg:w-[50%] bg-white flex items-center justify-center p-8 relative">
                <div className="max-w-md w-full">
                    <img src={logo} alt="OutDBox" className="h-20 w-20 object-contain mx-auto mb-6 lg:hidden" />
                    <button
                        onClick={handleBack}
                        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors mb-8 font-medium"
                    >
                        <FaArrowLeft className="text-sm" />
                        Back to Login
                    </button>

                    <div className="mb-10">
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">Send Reset Link</h2>
                        <p className="text-gray-500">We will email you a secure link to reset your password.</p>
                    </div>

                    <form onSubmit={handleSendResetLink} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <FaEnvelope className="text-gray-400" />
                                </div>
                                <input
                                    type="email"
                                    name="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3 placeholder-gray-400 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring focus:ring-blue-100 transition-all outline-none bg-gray-50 hover:bg-gray-100 focus:bg-white"
                                    placeholder="Enter your email address"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-3.5 px-4 rounded-xl text-white font-medium text-base shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 transform hover:-translate-y-0.5 transition-all duration-200 ${loading ? 'bg-blue-400 cursor-not-allowed' : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'}`}
                        >
                            {loading ? (
                                <div className="flex items-center justify-center gap-2">
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span>Sending...</span>
                                </div>
                            ) : 'Send Reset Link'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default ForgotPassword

ForgotPassword.propTypes = {
    setForgotPassword: PropTypes.func,
}
