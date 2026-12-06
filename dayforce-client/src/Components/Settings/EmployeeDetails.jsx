import React, { useState } from 'react';
import styles from './Setting.module.css';
const EmployeeDetails = ({loading,SaveUserDetails,EmplInfoformData, setEmplInfoFormData}) => {
 

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEmplInfoFormData({
      ...EmplInfoformData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const validateForm = () => {
    let newErrors = {};
    Object.keys(EmplInfoformData).forEach((key) => {
      if (!EmplInfoformData[key] && key !== 'employeeStatus') {
        newErrors[key] = 'This field is required';
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if(loading){
      alert("Please wait")
      return
  }
    if (validateForm()) {
      SaveUserDetails()
      
    }
  };

  return (
    <section className={styles.Info}>
      <section className={styles.Info_form} >
        {[
          { label: 'Department', name: 'department', type: 'text', placeholder: 'Enter Department' },
          { label: 'Job Title', name: 'jobTitle', type: 'text', placeholder: 'Enter Job Title' },
          { label: 'Role', name: 'role', type: 'text', placeholder: 'Enter Role' },
          { label: 'Date of Joining', name: 'dateOfJoining', type: 'date', placeholder: '' },
          { label: 'Work Location', name: 'workLocation', type: 'text', placeholder: 'Enter Work Location' },
        ].map(({ label, name, type, placeholder }) => (
          <div key={name}>
            <label htmlFor={name}>{label}</label>
            <input
              type={type}
              name={name}
              id={name}
              placeholder={placeholder}
              value={EmplInfoformData[name]}
              onChange={handleChange}
            />
            {errors[name] && <span className={styles.error}>{errors[name]}</span>}
          </div>
        ))}

        <div>
          <label>Employee Status</label>
          <div className={styles.empStatus}>
            <input
              type="checkbox"
              name="employeeStatus"
              id="employeeStatus"
              checked={EmplInfoformData.employeeStatus}
              onChange={handleChange}
            />
            <label htmlFor="employeeStatus">Active</label>
          </div>
        </div>

        <div className={styles.Actions} >
          <button className={styles.cancel} >Cancel</button>
          <button className={styles.save} onClick={()=> handleSubmit()} >{loading? 'loading...' :'Save changes'}</button>
        </div>
      </section>
    </section>
  );
};

export default EmployeeDetails;
