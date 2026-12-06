import React, { useState } from 'react'

import logo from '../../assets/Logo.png'
import styles from './Auth.module.css'
import emailSvg from '../../assets/svgs/email.svg'
import passwordSvg from '../../assets/svgs/password.svg'
import userSvg from '../../assets/svgs/user.svg'
import { Link } from 'react-router-dom'
import Loader from '../../Loader'
const Form = ({ isLogin, setForgotPassword, AuthHandler, loading }) => {
    const [checkPassword, setCheckpassword] = useState(false)
    const viewPassword = <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#434343"><path d="M480-320q75 0 127.5-52.5T660-500q0-75-52.5-127.5T480-680q-75 0-127.5 52.5T300-500q0 75 52.5 127.5T480-320Zm0-72q-45 0-76.5-31.5T372-500q0-45 31.5-76.5T480-608q45 0 76.5 31.5T588-500q0 45-31.5 76.5T480-392Zm0 192q-146 0-266-81.5T40-500q54-137 174-218.5T480-800q146 0 266 81.5T920-500q-54 137-174 218.5T480-200Zm0-300Zm0 220q113 0 207.5-59.5T832-500q-50-101-144.5-160.5T480-720q-113 0-207.5 59.5T128-500q50 101 144.5 160.5T480-280Z" /></svg>
    const hidePassword = <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#434343"><path d="m644-428-58-58q9-47-27-88t-93-32l-58-58q17-8 34.5-12t37.5-4q75 0 127.5 52.5T660-500q0 20-4 37.5T644-428Zm128 126-58-56q38-29 67.5-63.5T832-500q-50-101-143.5-160.5T480-720q-29 0-57 4t-55 12l-62-62q41-17 84-25.5t90-8.5q151 0 269 83.5T920-500q-23 59-60.5 109.5T772-302Zm20 246L624-222q-35 11-70.5 16.5T480-200q-151 0-269-83.5T40-500q21-53 53-98.5t73-81.5L56-792l56-56 736 736-56 56ZM222-624q-29 26-53 57t-41 67q50 101 143.5 160.5T480-280q20 0 39-2.5t39-5.5l-36-38q-11 3-21 4.5t-21 1.5q-75 0-127.5-52.5T300-500q0-11 1.5-21t4.5-21l-84-82Zm319 93Zm-151 75Z" /></svg>
    const [Auth, setAuth] = useState({
        userName: '',
        email: '',
        password: ''
    })
    const [Error, setError] = useState({})

    const handleError = () => {
        const errors = {};
        const lenRegex = /.{8,}/;
        const uppercaseRegex = /[A-Z]/;
        const numberRegex = /\d/;
        const specialCharRegex = /[@$!%*?&]/;
        if (!isLogin) {
            if (!lenRegex.test(Auth.userName)) {
                errors.userName = "Minimum 8 characters";
            }
            if (!Auth.email.includes("@")) {
                errors.email = "Enter a valid email";
            }
            if (!lenRegex.test(Auth.password)) {
                errors.password = "Minimum 8 characters";
            } else {
                if (!uppercaseRegex.test(Auth.password)) {
                    errors.password = "At least one uppercase letter";
                }
                if (!numberRegex.test(Auth.password)) {
                    errors.password = "At least one number";
                }
                if (!specialCharRegex.test(Auth.password)) {
                    errors.password = "At least one special character";
                }
            }
        } else {
            if (!Auth.email.includes("@")) {
                errors.email = "Enter a valid email";
            }
            if (!lenRegex.test(Auth.password)) {
                errors.password = "Minimum 8 characters";
            }
        }

        setError(errors);
        return Object.keys(errors).length > 0;
    };

    const HandleOnchage = (e) => {
        setAuth({ ...Auth, [e.target.name]: e.target.value })
    }

    const HandleSubmit = () => {
        const hasErrors = handleError();
        if (hasErrors) return;
        isLogin ? AuthHandler(Auth.email, Auth.password) : AuthHandler(Auth);
    }

    return (
        <section className={styles.FormContainer}>

            <div className={styles.logBox}>
                <img src={logo} alt="OutDBox" width='100px' height='100px' className="object-contain" />
                <h1>Welcome</h1>
                {isLogin ? <p>Sign in to your account</p> : <p>Sign up to your account</p>}
                <hr>
                </hr>
            </div>
            <div className={styles.Form}>
                {!isLogin && <div className={styles.FormDiv}>
                    <label htmlFor="username">User name</label>
                    <div className={styles.InputBox} style={Error.userName ? { borderColor: 'red' } : {}}  >
                        <img src={userSvg} alt="" width="25px" height='25px' />
                        <input type="text" name="userName" value={Auth.userName} id="username" placeholder='user name'
                            onChange={(e) => HandleOnchage(e)}
                        />

                    </div>
                    <span style={{ color: 'red', textDecoration: "none", fontSize: '11px' }}>{Error?.userName}</span>

                </div>}
                <div className={styles.FormDiv}>
                    <label htmlFor="email">Email</label>
                    <div className={styles.InputBox} style={Error.email ? { borderColor: 'red' } : {}} >
                        <img src={emailSvg} alt="email" width="20px" height='20px' />
                        <input type="text" name="email" value={Auth.email} id="email" placeholder='email' onChange={(e) =>
                            HandleOnchage(e)} />
                    </div>
                    <span style={{ color: 'red', textDecoration: "none", fontSize: '11px' }}>{Error?.email}</span>
                </div>
                <div className={styles.FormDiv}>
                    <label htmlFor="password">Password</label>
                    <div className={styles.InputBox} style={Error.password ? { borderColor: 'red' } : {}} >
                        <img src={passwordSvg} alt="password" width="20px" height='20px' />
                        <input type={checkPassword ? 'text' : 'password'} name="password" value={Auth.password} id="password" placeholder='password' required
                            onChange={(e) => HandleOnchage(e)} />
                        <span style={{ cursor: 'pointer' }} onClick={() => setCheckpassword(!checkPassword)} >{!checkPassword ? hidePassword : viewPassword}</span>
                    </div>
                    <span style={{ color: 'red', textDecoration: "none", fontSize: '11px' }}>{Error?.password}</span>

                </div>
                {isLogin && <div className={styles.FormDiv} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                        <input type="checkbox" name="rememberme" id="rememberme" />
                        <label htmlFor="rememberme" style={{ marginTop: "0" }}  >Remember me</label>
                    </div>
                    <p style={{ color: 'blue', textDecoration: 'underline', cursor: 'pointer' }} onClick={() => setForgotPassword(true)} >forgot your
                        password?</p>
                </div>}
                <div className={styles.Formbtn} onClick={() => HandleSubmit()} >
                    {loading ? <button> <Loader /></button> :
                        <button>{isLogin ? 'Sign in' : 'Sign up'}</button>}

                </div>
                <div className={styles.FormDiv}>
                    {isLogin ? <p>don't have an account
                        <Link to='/register'>sign up</Link>
                    </p> : <p>have an account
                        <Link to='/login'>sign in</Link>
                    </p>}
                </div>
            </div>
        </section>
    )
}

export default Form;
