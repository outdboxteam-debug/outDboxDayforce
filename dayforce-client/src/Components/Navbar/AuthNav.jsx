import React from 'react'
import styles from './Navbar.module.css'
import logo from '../../assets/LogoRectangle.png'
import loginSvg from '../../assets/svgs/login.svg'
import RegSvg from '../../assets/svgs/register.svg'
import { Link } from 'react-router-dom'
import ThemeToggle from '../Common/ThemeToggle'

function AuthNav() {
  return (
    <header className="dark:bg-slate-900 dark:text-white border-b dark:border-slate-800 transition-colors duration-200">

      <div>
        <img src={logo} alt="OutDBox" className="h-11 w-24 object-contain" />
      </div>
      <div className={`${styles.AuthBox} flex items-center gap-4`} >
        <ThemeToggle />
        <Link to='/login' className="nav-hover-effect dark:text-white dark:hover:text-blue-400" >
          <img src={loginSvg} alt="login" height='20px' width='20px' className="dark:invert dark:opacity-80" />
          <p>Login</p>
        </Link >
        <Link to='/register' className="nav-hover-effect dark:text-white dark:hover:text-blue-400" >
          <img src={RegSvg} alt="register" height='20px' width='20px' className="dark:invert dark:opacity-80" />
          <p>Register</p>
        </Link>
      </div>

    </header>
  )
}

export default AuthNav