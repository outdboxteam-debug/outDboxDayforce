import React, { useState } from 'react';
import styles from './Setting.module.css';
import { ChangeUserPassword } from '../../Api/User';
import ToastComp from '../Toast/ToastComp';
const ChangePassword = ({Useremail, passwordData, setPasswordData }) => {
  const [errors, setErrors] = useState({});
  const [checkPassword, setCheckpassword] = useState({ name: '', check: false })
  const [showtoast, setShowToast] = useState({ message: '', type: '', show: false });
  const [loading, setLoading] = useState(false)
  const viewPassword = <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#434343"><path d="M480-320q75 0 127.5-52.5T660-500q0-75-52.5-127.5T480-680q-75 0-127.5 52.5T300-500q0 75 52.5 127.5T480-320Zm0-72q-45 0-76.5-31.5T372-500q0-45 31.5-76.5T480-608q45 0 76.5 31.5T588-500q0 45-31.5 76.5T480-392Zm0 192q-146 0-266-81.5T40-500q54-137 174-218.5T480-800q146 0 266 81.5T920-500q-54 137-174 218.5T480-200Zm0-300Zm0 220q113 0 207.5-59.5T832-500q-50-101-144.5-160.5T480-720q-113 0-207.5 59.5T128-500q50 101 144.5 160.5T480-280Z" /></svg>
  const hidePassword = <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#434343"><path d="m644-428-58-58q9-47-27-88t-93-32l-58-58q17-8 34.5-12t37.5-4q75 0 127.5 52.5T660-500q0 20-4 37.5T644-428Zm128 126-58-56q38-29 67.5-63.5T832-500q-50-101-143.5-160.5T480-720q-29 0-57 4t-55 12l-62-62q41-17 84-25.5t90-8.5q151 0 269 83.5T920-500q-23 59-60.5 109.5T772-302Zm20 246L624-222q-35 11-70.5 16.5T480-200q-151 0-269-83.5T40-500q21-53 53-98.5t73-81.5L56-792l56-56 736 736-56 56ZM222-624q-29 26-53 57t-41 67q50 101 143.5 160.5T480-280q20 0 39-2.5t39-5.5l-36-38q-11 3-21 4.5t-21 1.5q-75 0-127.5-52.5T300-500q0-11 1.5-21t4.5-21l-84-82Zm319 93Zm-151 75Z" /></svg>
  const checksvg = <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#22C55E"><path d="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z" /></svg>
  const user = JSON.parse(window.localStorage.getItem('userData'))
  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    let newErrors = {};
    const lenRegex = /.{8,}/;
    const uppercaseRegex = /[A-Z]/;
    const numberRegex = /\d/;
    const specialCharRegex = /[@$!%*?&]/;
    // Ensure all fields are filled
    Object.keys(passwordData).forEach((key) => {
      if (!passwordData[key]) {
        newErrors[key] = 'This field is required';
      }
    });
    if (!lenRegex.test(passwordData.newPassword)) {
      newErrors.newPassword = "Minimum 8 characters";
    } else {
      if (!uppercaseRegex.test(passwordData.newPassword)) {
        newErrors.newPassword = "At least one uppercase letter";
      }
      if (!numberRegex.test(passwordData.newPassword)) {
        newErrors.newPassword = "At least one number";
      }
      if (!specialCharRegex.test(passwordData.newPassword)) {
        newErrors.newPassword = "At least one special character";
      }
    }
    // Check if passwords match
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleSubmit = async () => {
    if(loading){
      alert("Please wait")
      return
  }
    setLoading(true)
    if (validateForm()) {
      const email = Useremail
      const password = passwordData.confirmPassword
      const Auth = { email, password }
      const res = await ChangeUserPassword(Auth)
      if (res.status == 200) {
        setShowToast({ message: res.message, type: 'success', show: true })
        setLoading(false)
        window.localStorage.setItem('password', passwordData.confirmPassword)
      }
      else {
        setShowToast({ message: data.message, type: 'error', show: true })
        setLoading(false)
      }
      
      const userPassword = window.localStorage.getItem('password')
      setPasswordData(() => ({
        CurrentPassword: userPassword, newPassword: '', confirmPassword: ''
      }));
      setLoading(false)

    }
    setLoading(false)
  };

  return (
    <section className={styles.Info}>
        {showtoast.show && <ToastComp showtoast={showtoast} setShowToast={setShowToast} />}
      <section className={styles.Info_form}>
        {[
          { label: 'Current Password', name: 'CurrentPassword', placeholder: 'Enter your current password' },
          { label: 'New Password', name: 'newPassword', placeholder: 'Enter your new password' },
          { label: 'Confirm New Password', name: 'confirmPassword', placeholder: 'Confirm your new password' },
        ].map(({ label, name, placeholder }) => (
          <div key={name}>
            <label htmlFor={name}>{label}</label>
            <div className={styles.inputdDiv} >
              <input
                type={checkPassword.name == name ? 'text' : 'password'}
                name={name}
                id={name}
                placeholder={placeholder}
                value={passwordData[name] || ''}
                onChange={handleChange}
                readOnly={name === 'CurrentPassword'}

              />
              {checkPassword.check && checkPassword.name == name ?
                <span onClick={() => setCheckpassword({ name: "", check: false })}  >{viewPassword}</span> :
                <span onClick={() => setCheckpassword({ name, check: true })}  >{hidePassword}</span>}
            </div>
            {errors[name] && <span className={styles.error}>{errors[name]}</span>}
          </div>
        ))}

        <div className={styles.passwordRules} >
          <h4>Password requirements</h4>
          <p> <span>{checksvg}</span> Minimum 8 characters</p>
          <p><span>{checksvg}</span>At least one number</p>
          <p><span>{checksvg}</span>At least one special character</p>
          <p><span>{checksvg}</span>At least one uppercase letter</p>
        </div>
        <div className={styles.Actions}>
          <button className={styles.cancel}>Cancel</button>
          <button className={styles.save} onClick={() => handleSubmit()}>{loading?'loading...': 'Save Changes' }</button>
        </div>
      </section>
    </section>
  );
};

export default ChangePassword;
