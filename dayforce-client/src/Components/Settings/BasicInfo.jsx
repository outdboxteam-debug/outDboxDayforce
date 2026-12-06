import React, { useEffect, useState } from 'react';
import styles from './Setting.module.css';
import DefaultProfileImage from '../../assets/Images/profileImage.png';
import { getFile_by_id, getFile_by_filename } from '../../Api/Files';

const BasicInfo = ({ loading, SaveUserDetails, BasicInfoformData, setBasicInfoFormData }) => {

    const [profileimgLink, setprofileimgLink] = useState("")
    const [errors, setErrors] = useState({});
    const handleChange = (e) => {
        setBasicInfoFormData({ ...BasicInfoformData, [e.target.name]: e.target.value });
    };
    const validateForm = () => {
        let newErrors = {};
        Object.keys(BasicInfoformData).forEach((key) => {
            if (!BasicInfoformData[key] && key !== 'middleName' && key !== 'nickName' && key !== 'profileImg') {
                newErrors[key] = 'This field is required';
            }
        });
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (IsBasicInfoData, flag) => {
        if (loading) {
            alert("Please wait")
            return
        }
        if (flag) {
            SaveUserDetails(IsBasicInfoData, flag)
            return
        }
        if (validateForm()) {
            SaveUserDetails({}, false)
        }
    };
    const blobToBase64 = (blob) => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(blob);
        });
    };

    useEffect(() => {
        const getProfileImage = async () => {
            const Id = BasicInfoformData?.profileImg;
            if (!Id) return;

            // Existing profile images may be stored as direct URLs.
            if (Id.startsWith("http://") || Id.startsWith("https://")) {
                setprofileimgLink(Id);
                return;
            }

            // Legacy GridFS fallback
            if (window.localStorage.getItem(Id)) {
                setprofileimgLink(window.localStorage.getItem(Id));
                return;
            }

            try {
                const fileResult = await getFile_by_id(Id);
                if (!fileResult) return;
                const fileData = await Promise.all(
                    fileResult.map(async (val) => {
                        const res = await getFile_by_filename(val);
                        return res;
                    })
                );

                if (fileData[0]) {
                    const blob = new Blob([fileData[0]], { type: 'image/png' });
                    const ImageBase64 = await blobToBase64(blob);
                    window.localStorage.setItem(Id, ImageBase64);
                    setprofileimgLink(ImageBase64);
                }
            } catch (err) {
                console.error("Error loading profile image:", err);
            }
        };

        if (BasicInfoformData?.profileImg) {
            getProfileImage();
        }
    }, [BasicInfoformData?.profileImg]);
    return (
        <section className={styles.Info}>
            <div className={styles.profile}>
                <img src={profileimgLink || DefaultProfileImage} className={styles.profileimgLink} alt="Profile" width="90px" height="90px" />
            </div>

            <section className={styles.Info_form} onSubmit={handleSubmit}>
                {[
                    { label: 'Employee Id', name: 'employeeId', type: 'text', placeholder: 'Enter Employee ID' },
                    { label: 'First Name', name: 'firstName', type: 'text', placeholder: 'Enter First Name' },
                    { label: 'Middle Name', name: 'middleName', type: 'text', placeholder: 'Enter Middle Name (Optional)' },
                    { label: 'Last Name', name: 'lastName', type: 'text', placeholder: 'Enter Last Name' },
                    { label: 'Nick Name', name: 'nickName', type: 'text', placeholder: 'Enter Nickname (Optional)' },
                    { label: 'Blood Group', name: 'bloodGroup', type: 'text', placeholder: 'Enter Blood Group' },
                    { label: 'Date of Birth', name: 'dateOfBirth', type: 'date', placeholder: '' },
                ].map(({ label, name, type, placeholder }) => (
                    <div key={name}>
                        <label htmlFor={name}>{label}</label>
                        <input
                            type={type}
                            name={name}
                            id={name}
                            placeholder={placeholder}
                            value={BasicInfoformData[name]}
                            onChange={handleChange}
                        />
                        {errors[name] && <span className={styles.error}>{errors[name]}</span>}
                    </div>
                ))}
                <div>
                    <label>Gender</label>
                    <div className={styles.gender}>
                        {['Male', 'Female'].map((gender) => (
                            <div key={gender}>
                                <input
                                    type="radio"
                                    name="gender"
                                    id={gender.toLowerCase()}
                                    value={gender}
                                    checked={BasicInfoformData.gender === gender}
                                    onChange={handleChange}
                                />
                                <label htmlFor={gender.toLowerCase()}>{gender}</label>
                            </div>
                        ))}
                    </div>
                    {errors.gender && <span className={styles.error}>{errors.gender}</span>}
                </div>
                <div className={styles.Actions} >
                    <button className={styles.cancel} >Cancel</button>
                    <button className={styles.save} onClick={() => handleSubmit()} >{loading ? "loading..." : 'Save changes'} </button>
                </div>
            </section>
        </section>
    );
};

export default BasicInfo;
