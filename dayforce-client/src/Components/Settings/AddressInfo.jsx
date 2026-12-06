import React, { useState } from "react";
import styles from "./Setting.module.css";
const AddressInfo = ({ loading, SaveUserDetails, AddressformData, setAddressFormData }) => {

  const [check, setCheck] = useState(false);
  const [errors, setErrors] = useState([]);
console.log(AddressformData)
  const handleChange = (e, index) => {
    const { name, value } = e.target;
    setAddressFormData((prev) => {
      const newAddressformData = [...prev];
      newAddressformData[index] = { ...newAddressformData[index], [name]: value };
      return newAddressformData;
    });
  };

  const handleCheck = () => {
    setCheck((prev) => !prev);
    const prevcheck = check
    if (prevcheck) {
      setAddressFormData((prev) => [prev[0]]);
    } else {
      const newAddressformData = { Addressline1: "", Addressline2: "", City: "", postcode: "", Country: "" }
      setAddressFormData((prev) => [...prev, newAddressformData]);
    }
  };

  const validateForm = () => {
    let newErrors = AddressformData?.map((data) => {
      let errorObj = {};
      Object.keys(data).forEach((key) => {
        if (!data[key]) {
          errorObj[key] = "This field is required";
        }
      });
      return errorObj;
    });

    setErrors(newErrors);
    return newErrors.every((errorObj) => Object.keys(errorObj).length === 0);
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
      {AddressformData?.map((_, index) => (
        <section key={index} className={styles.Info_form}>
          {[
            { label: "Address line 1", name: "Addressline1", type: "text", placeholder: "Enter Address line 1" },
            { label: "Address line 2", name: "Addressline2", type: "text", placeholder: "Enter Address line 2" },
            { label: "City", name: "City", type: "text", placeholder: "Enter City" },
            { label: "Postcode", name: "postcode", type: "number", placeholder: "Enter Post code" },
            { label: "Country", name: "Country", type: "text", placeholder: "Enter Country" }
          ].map(({ label, name, type, placeholder }) => (
            <div key={name}>
              <label htmlFor={name}>{label}</label>
              <input
                type={type}
                name={name}
                id={name}
                placeholder={placeholder}
                value={AddressformData[index][name]}
                onChange={(e) => handleChange(e, index)}
              />
              {errors[index] && errors[index][name] && <span className={styles.error}>{errors[index][name]}</span>}
            </div>
          ))}

          {index == 0 && <div className={styles.checkCommAddress}>
            <p>Communication address</p>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <input
                type="checkbox"
                checked={check}
                style={{ height: "15px", width: "20px" }}
                onChange={handleCheck}
              />
              <p>Same as home address</p>
            </div>
          </div>}

        </section>
      ))}
      <div className={styles.Actions}>
        <button className={styles.cancel}>Cancel</button>
        <button className={styles.save} onClick={handleSubmit}>
          {loading ? 'loading...': 'Save changes'}
        </button>
      </div>
    </section>
  );
};

export default AddressInfo;
