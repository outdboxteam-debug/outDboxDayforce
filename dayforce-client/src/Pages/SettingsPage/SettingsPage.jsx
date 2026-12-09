import { toast } from 'react-hot-toast';
import { UpdateUserDetail, GetUsers, ChangeUserPassword } from '../../Api/User';
import { getFile_by_id, getFile_by_filename } from '../../Api/Files';
import DefaultProfileImage from '../../assets/Images/profileImage.png'
import ManageUsers from '../../Components/Settings/ManageUsers'
const DefaultProfileImagePlaceholder = "https://via.placeholder.com/150";
import { useState, useEffect } from 'react';

const SettingsPage = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadPage, setLoadPage] = useState(true);
  const [activeTab, setActiveTab] = useState("Basic Information");
  const userPassword = window.localStorage.getItem("password");
  const [profileimgLink, setprofileimgLink] = useState(null);

  const [BasicInfoformData, setBasicInfoFormData] = useState({
    employeeId: "", firstName: "", middleName: "", lastName: "",
    nickName: "", bloodGroup: "", dateOfBirth: "", gender: "",
    profileImg: "", nationality: "", email: "", bio: "", phone: ""
  });

  const [EmplInfoformData, setEmplInfoFormData] = useState({
    department: '', employeeStatus: false, jobTitle: '', role: '',
    dateOfJoining: '', workLocation: '',
  });

  const [AddressformData, setAddressFormData] = useState([
    { Addressline1: "", Addressline2: "", City: "", postcode: "", Country: "" }
  ]);

  const [passwordData, setPasswordData] = useState({
    CurrentPassword: userPassword, newPassword: '', confirmPassword: ''
  });

  const fetchUserData = async () => {
    try {
      setLoadPage(true);
      const res = await GetUsers();
      setUser(res.user);

      if (res.user) {
        setBasicInfoFormData({
          employeeId: res.user?.basicInfo?.employeeId || "",
          firstName: res.user?.basicInfo?.firstName || "",
          middleName: res.user?.basicInfo?.middleName || "",
          lastName: res.user?.basicInfo?.lastName || "",
          nickName: res.user?.basicInfo?.nickName || "",
          bloodGroup: res.user?.basicInfo?.bloodGroup || "",
          dateOfBirth: res.user?.basicInfo?.dateOfBirth || "",
          gender: res.user?.basicInfo?.gender || "",
          profileImg: res.user?.basicInfo?.profileImg || "",
          nationality: res.user?.basicInfo?.nationality || "",
          email: res.user?.email || "", // Assuming email is on user object or basicInfo
          bio: res.user?.basicInfo?.bio || "",
          phone: res.user?.basicInfo?.phone || ""
        });

        setEmplInfoFormData({
          department: res.user?.EmployeeInfo?.department || '',
          employeeStatus: res.user?.EmployeeInfo?.employeeStatus || false,
          jobTitle: res.user?.EmployeeInfo?.jobTitle || '',
          role: res.user?.EmployeeInfo?.role || '',
          dateOfJoining: res.user?.EmployeeInfo?.dateOfJoining || '',
          workLocation: res.user?.EmployeeInfo?.workLocation || '',
        });

        setAddressFormData(
          res.user?.addressInfo === "string" || !res.user?.addressInfo
            ? [{ Addressline1: "", Addressline2: "", City: "", postcode: "", Country: "" }]
            : res.user?.addressInfo
        );
      }
      setLoadPage(false);
    } catch (error) {
      console.error(error);
      // toast.error('Error fetching user details');
      setLoadPage(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  const SaveUserDetails = async (IsBasicInfoData, flag) => {
    try {
      setLoading(true);
      let updatedData;
      const dataToSubmit = IsBasicInfoData || BasicInfoformData;

      if (flag) {
        updatedData = { BasicInfoformData: dataToSubmit, EmplInfoformData, AddressformData };
      } else {
        updatedData = { BasicInfoformData: dataToSubmit, EmplInfoformData, AddressformData };
      }

      const res = await UpdateUserDetail(updatedData);
      toast.success(res.message || 'Updated successfully', { position: 'top-center' });
      fetchUserData();
      setLoading(false);
    } catch (error) {
      toast.error('Error updating user details', { position: 'top-center' });
      setLoading(false);
    }
  };

  const handleBasicInfoChange = (e) => {
    const { id, value } = e.target;

    setBasicInfoFormData(prev => ({
      ...prev,
      [id]: value
    }));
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
        console.error("Error fetching profile image:", err);
      }
    };

    if (BasicInfoformData.profileImg) {
      getProfileImage();
    }
  }, [BasicInfoformData.profileImg]);

  const handleEmploymentChange = (e) => {
    const { id, value, type, checked } = e.target;
    setEmplInfoFormData(prev => ({
      ...prev,
      [id]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAddressChange = (e, index) => {
    const { name, value } = e.target;
    const updatedAddress = [...AddressformData];
    updatedAddress[index] = { ...updatedAddress[index], [name]: value };
    setAddressFormData(updatedAddress);
  };

  const handlePasswordChange = (e) => {
    const { id, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [id]: value
    }));
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    try {
      const res = await ChangeUserPassword({
        oldPassword: passwordData.CurrentPassword,
        newPassword: passwordData.newPassword,
        email: user.email // assuming email is needed or token handles it
      });
      if (res.status === 200) {
        toast.success(res.message);
        setPasswordData({ CurrentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      toast.error("Error changing password");
    }
  };

  // Helper to handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    if (activeTab === "Basic Information") {
      SaveUserDetails(BasicInfoformData, false);
    } else if (activeTab === "Address Information") {
      SaveUserDetails(null, true);
    } else if (activeTab === "Employment Details") {
      SaveUserDetails(null, false); // Assuming EmplInfoformData is saved via the main update.
    }
  };

  const profileRoleLabel = EmplInfoformData.role || EmplInfoformData.jobTitle || (user?.isAdmin ? "Admin" : "Employee");

  if (loadPage) {
    return <div className="flex items-center justify-center h-full">Loading...</div>; // Simple loader
  }

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 h-full">
      <div id="page-header" className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <i className="fa-solid fa-home"></i>
              <i className="fa-solid fa-chevron-right text-xs"></i>
              <span className="text-gray-900 font-medium">Settings</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center">
                <i className="fa-solid fa-gear text-blue-600 text-2xl"></i>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Account Settings</h1>
                <p className="text-gray-600 mt-1">Manage your profile and account preferences</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="profile-summary-section" className="px-8 py-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-b border-gray-200">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-6">
            <div className="relative">
              <img
                src={profileimgLink || DefaultProfileImage}
                alt="Profile"
                className="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover"
              />
              <div className="absolute bottom-0 right-0 w-8 h-8 bg-green-500 rounded-full border-4 border-white flex items-center justify-center">
                <i className="fa-solid fa-check text-white text-xs"></i>
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-2xl font-bold text-gray-900">
                  {BasicInfoformData.firstName} {BasicInfoformData.lastName}
                </h2>
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                  <i className="fa-solid fa-star mr-1"></i>
                  Verified
                </span>
              </div>
              <p className="text-gray-600 mb-3">
                {profileRoleLabel || "N/A"} - Employee ID: {BasicInfoformData.employeeId || "N/A"}
              </p>
              <div className="flex items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <i className="fa-solid fa-envelope text-gray-400"></i>
                  <span className="text-gray-700">{BasicInfoformData.email || "N/A"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <i className="fa-solid fa-phone text-gray-400"></i>
                  <span className="text-gray-700">{BasicInfoformData.phone || "N/A"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <i className="fa-solid fa-calendar text-gray-400"></i>
                  <span className="text-gray-700">Joined: {EmplInfoformData.dateOfJoining || "N/A"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="settings-tabs-section" className="bg-white border-b border-gray-200 px-8">
        <nav className="flex gap-8">
          {["Basic Information", "Employment Details", "Address Information", "Change Password", ...(user?.isAdmin ? ["Manage Users"] : [])].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-1 py-4 border-b-2 font-medium text-sm transition-all ${activeTab === tab
                ? "border-[#e8dc79] text-[#e8dc79] font-semibold"
                : "border-transparent text-[#adc2c4] hover:text-white hover:border-[#2b5b60]"
                }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      <div id="form-section" className="px-8 py-8 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{activeTab}</h2>
                <p className="text-gray-600 mt-1">Update your {activeTab.toLowerCase()}</p>
              </div>
            </div>

            {activeTab === "Basic Information" && (
              <form onSubmit={handleSubmit}>

                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="employeeId">
                      Employee ID
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <i className="fa-solid fa-id-card text-gray-400"></i>
                      </div>
                      <input
                        type="text"
                        id="employeeId"
                        value={BasicInfoformData.employeeId}
                        onChange={handleBasicInfoChange}
                        required
                        className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 font-medium focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="email">
                      Email Address
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <i className="fa-solid fa-envelope text-gray-400"></i>
                      </div>
                      <input
                        type="email"
                        id="email"
                        disabled
                        value={BasicInfoformData.email}
                        onChange={handleBasicInfoChange}
                        className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="firstName">
                      First Name
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      value={BasicInfoformData.firstName}
                      onChange={handleBasicInfoChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="middleName">
                      Middle Name
                    </label>
                    <input
                      type="text"
                      id="middleName"
                      value={BasicInfoformData.middleName}
                      onChange={handleBasicInfoChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="lastName">
                      Last Name
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      value={BasicInfoformData.lastName}
                      onChange={handleBasicInfoChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="nickName">
                      Nick Name / Preferred Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <i className="fa-solid fa-user text-gray-400"></i>
                      </div>
                      <input
                        type="text"
                        id="nickName"
                        value={BasicInfoformData.nickName}
                        onChange={handleBasicInfoChange}
                        placeholder="Enter your preferred name"
                        className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="phone">
                      Phone Number
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <i className="fa-solid fa-phone text-gray-400"></i>
                      </div>
                      <input
                        type="tel"
                        id="phone"
                        value={BasicInfoformData.phone}
                        onChange={handleBasicInfoChange}
                        className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="bloodGroup">
                      Blood Group
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="bloodGroup"
                        value={BasicInfoformData.bloodGroup}
                        onChange={handleBasicInfoChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select Blood Group</option>
                        <option value="A+">A+</option>
                        <option value="A-">A-</option>
                        <option value="B+">B+</option>
                        <option value="B-">B-</option>
                        <option value="O+">O+</option>
                        <option value="O-">O-</option>
                        <option value="AB+">AB+</option>
                        <option value="AB-">AB-</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                        <i className="fa-solid fa-chevron-down text-gray-400"></i>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="dateOfBirth">
                      Date of Birth
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <i className="fa-solid fa-calendar text-gray-400"></i>
                      </div>
                      <input
                        type="date"
                        id="dateOfBirth"
                        value={BasicInfoformData.dateOfBirth}
                        onChange={handleBasicInfoChange}
                        className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="gender">
                      Gender
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="gender"
                        value={BasicInfoformData.gender}
                        onChange={handleBasicInfoChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                        <option value="prefer-not-to-say">Prefer not to say</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                        <i className="fa-solid fa-chevron-down text-gray-400"></i>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="nationality">
                    Nationality
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <i className="fa-solid fa-flag text-gray-400"></i>
                    </div>
                    <select
                      id="nationality"
                      value={BasicInfoformData.nationality}
                      onChange={handleBasicInfoChange}
                      className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg text-gray-900 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select Nationality</option>
                      <option value="us">United States</option>
                      <option value="uk">United Kingdom</option>
                      <option value="canada">Canada</option>
                      <option value="australia">Australia</option>
                      <option value="india">India</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                      <i className="fa-solid fa-chevron-down text-gray-400"></i>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button type="button" className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 transition-all">
                        <i className="fa-solid fa-times mr-2"></i>
                        Cancel
                      </button>
                      <button type="button" className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-all">
                        <i className="fa-solid fa-rotate-left mr-2"></i>
                        Reset
                      </button>
                    </div>
                    <button type="submit" disabled={loading} className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all shadow-md">
                      {loading ? <i className="fa-solid fa-spinner fa-spin mr-2"></i> : <i className="fa-solid fa-check mr-2"></i>}
                      Save Changes
                    </button>
                  </div>
                </div>
              </form>
            )}

            {activeTab === "Employment Details" && (
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Department</label>
                    <input
                      type="text"
                      id="department"
                      value={EmplInfoformData.department}
                      onChange={handleEmploymentChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Job Title</label>
                    <input
                      type="text"
                      id="jobTitle"
                      value={EmplInfoformData.jobTitle}
                      onChange={handleEmploymentChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Role</label>
                    <input
                      type="text"
                      id="role"
                      value={EmplInfoformData.role}
                      onChange={handleEmploymentChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Work Location</label>
                    <input
                      type="text"
                      id="workLocation"
                      value={EmplInfoformData.workLocation}
                      onChange={handleEmploymentChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Date of Joining</label>
                    <input
                      type="date"
                      id="dateOfJoining"
                      value={EmplInfoformData.dateOfJoining}
                      onChange={handleEmploymentChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center pt-8">
                    <input
                      type="checkbox"
                      id="employeeStatus"
                      checked={EmplInfoformData.employeeStatus}
                      onChange={handleEmploymentChange}
                      className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    />
                    <label htmlFor="employeeStatus" className="ml-2 text-sm font-semibold text-gray-700">Active Employee</label>
                  </div>
                </div>
                <div className="border-t border-gray-200 pt-6 mt-6">
                  <button type="submit" disabled={loading} className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all shadow-md">
                    {loading ? <i className="fa-solid fa-spinner fa-spin mr-2"></i> : <i className="fa-solid fa-check mr-2"></i>}
                    Save Employment Details
                  </button>
                </div>
              </form>
            )}

            {activeTab === "Address Information" && (
              <form onSubmit={handleSubmit}>
                {AddressformData.map((address, index) => (
                  <div key={index} className="space-y-6">
                    <div className="grid grid-cols-1 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Address Line 1</label>
                        <input
                          type="text"
                          name="Addressline1"
                          value={address.Addressline1}
                          onChange={(e) => handleAddressChange(e, index)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Address Line 2</label>
                        <input
                          type="text"
                          name="Addressline2"
                          value={address.Addressline2}
                          onChange={(e) => handleAddressChange(e, index)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">City</label>
                        <input
                          type="text"
                          name="City"
                          value={address.City}
                          onChange={(e) => handleAddressChange(e, index)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Postcode</label>
                        <input
                          type="text"
                          name="postcode"
                          value={address.postcode}
                          onChange={(e) => handleAddressChange(e, index)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Country</label>
                        <input
                          type="text"
                          name="Country"
                          value={address.Country}
                          onChange={(e) => handleAddressChange(e, index)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
                <div className="border-t border-gray-200 pt-6 mt-6">
                  <button type="submit" disabled={loading} className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all shadow-md">
                    {loading ? <i className="fa-solid fa-spinner fa-spin mr-2"></i> : <i className="fa-solid fa-check mr-2"></i>}
                    Save Address
                  </button>
                </div>
              </form>
            )}

            {activeTab === "Change Password" && (
              <form onSubmit={handleChangePassword}>
                <div className="grid grid-cols-1 gap-6 max-w-lg">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Current Password</label>
                    <input
                      type="password"
                      id="CurrentPassword"
                      value={passwordData.CurrentPassword}
                      onChange={handlePasswordChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
                    <input
                      type="password"
                      id="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm Password</label>
                    <input
                      type="password"
                      id="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="border-t border-gray-200 pt-6 mt-6">
                  <button type="submit" className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all shadow-md">
                    Change Password
                  </button>
                </div>
              </form>
            )}

            {activeTab === "Manage Users" && user?.isAdmin && (
              <ManageUsers />
            )}
          </div>
        </div>
      </div>
    </div >
  );
};

export default SettingsPage;
