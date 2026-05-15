import { useState, useEffect } from "react";
import axios from "axios";
// import DistrictSidebar from "../../components/DistrictSidebar";

import { 
  FaUserCog, FaBell, FaShieldAlt, FaGlobe, FaDatabase, 
  FaSave, FaUndo, FaKey, FaEnvelope, FaPhone, FaBuilding,
  FaMapMarkerAlt, FaEye, FaEyeSlash
} from "react-icons/fa";
import Header from "../Header";
import Sidebar from "../Sidebar";

function DistrictSettings() {
  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const [profileData, setProfileData] = useState({
    districtName: "",
    districtCode: "",
    state: "",
    region: "",
    address: "",
    phone: "",
    email: "",
    website: "",
    establishedYear: "",
    totalHospitals: 0,
    totalPopulation: 0,
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailAlerts: true,
    stockAlerts: true,
    expiryAlerts: true,
    transferAlerts: true,
    approvalAlerts: true,
    dailyDigest: false,
    weeklyReport: true,
  });

  const [securitySettings, setSecuritySettings] = useState({
    twoFactorAuth: false,
    sessionTimeout: 30,
    passwordExpiry: 90,
    loginNotifications: true,
  });

  const [adminProfile, setAdminProfile] = useState({
    name: "",
    email: "",
    phone: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const token = localStorage.getItem("token");
  const districtId = localStorage.getItem("organizationId");
  const adminName = localStorage.getItem("userName") || "District Admin";
  const adminEmail = localStorage.getItem("userEmail") || "admin@medicitrack.com";

  useEffect(() => {
    fetchDistrictSettings();
    fetchAdminProfile();
  }, []);

  const fetchDistrictSettings = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/district/settings/${districtId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data) {
        setProfileData(response.data.profile || profileData);
        setNotificationSettings(response.data.notifications || notificationSettings);
        setSecuritySettings(response.data.security || securitySettings);
      }
    } catch (err) {
      console.error("Failed to fetch district settings:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAdminProfile = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/district/admin/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data) {
        setAdminProfile({
          ...adminProfile,
          name: response.data.name || adminName,
          email: response.data.email || adminEmail,
          phone: response.data.phone || "",
        });
      }
    } catch (err) {
      console.error("Failed to fetch admin profile:", err);
    }
  };

  const handleProfileChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value,
    });
  };

  const handleNotificationChange = (e) => {
    setNotificationSettings({
      ...notificationSettings,
      [e.target.name]: e.target.checked,
    });
  };

  const handleSecurityChange = (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : parseInt(e.target.value);
    setSecuritySettings({
      ...securitySettings,
      [e.target.name]: value,
    });
  };

  const handleAdminProfileChange = (e) => {
    setAdminProfile({
      ...adminProfile,
      [e.target.name]: e.target.value,
    });
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      await axios.put(`http://localhost:5000/api/district/settings/profile/${districtId}`, profileData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to save profile:", err);
      alert("Failed to save settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNotifications = async () => {
    setLoading(true);
    try {
      await axios.put(`http://localhost:5000/api/district/settings/notifications/${districtId}`, notificationSettings, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to save notifications:", err);
      alert("Failed to save settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSecurity = async () => {
    setLoading(true);
    try {
      await axios.put(`http://localhost:5000/api/district/settings/security/${districtId}`, securitySettings, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to save security:", err);
      alert("Failed to save settings");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (adminProfile.newPassword !== adminProfile.confirmPassword) {
      alert("New passwords do not match");
      return;
    }
    if (adminProfile.newPassword.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      await axios.put(`http://localhost:5000/api/district/admin/update-password`, {
        currentPassword: adminProfile.currentPassword,
        newPassword: adminProfile.newPassword,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Password updated successfully");
      setAdminProfile({
        ...adminProfile,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      console.error("Failed to update password:", err);
      alert(err.response?.data?.message || "Failed to update password");
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: "profile", label: "District Profile", icon: <FaBuilding /> },
    { id: "admin", label: "Admin Profile", icon: <FaUserCog /> },
    { id: "notifications", label: "Notifications", icon: <FaBell /> },
    { id: "security", label: "Security", icon: <FaShieldAlt /> },
  ];

  return (
    <>
      {/* <DistrictSidebar /> */}
      <Sidebar/>
      <div style={{ 
        marginLeft: '260px', 
        minHeight: '100vh', 
        backgroundColor: '#f3f4f6'
      }}>
        <Header/>
        
        <div style={{ padding: '24px 32px' }}>
          {/* Header Section */}
          <div style={{ marginBottom: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <FaUserCog style={{ color: '#f97316', fontSize: '28px' }} />
              <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>
                District Settings
              </h1>
            </div>
            <p style={{ color: '#6b7280', marginTop: '4px' }}>
              Manage your district profile, notifications, and security preferences
            </p>
          </div>

          {/* Success Message */}
          {saveSuccess && (
            <div style={{
              backgroundColor: '#f0fdf4',
              border: '1px solid #22c55e',
              color: '#166534',
              padding: '12px 20px',
              borderRadius: '12px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <FaSave /> Settings saved successfully!
            </div>
          )}

          {/* Tabs */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            border: '1px solid #e5e7eb',
            overflow: 'hidden',
            marginBottom: '24px'
          }}>
            <div style={{
              display: 'flex',
              borderBottom: '1px solid #e5e7eb',
              padding: '0 20px',
              gap: '8px',
              overflowX: 'auto'
            }}>
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    padding: '14px 20px',
                    borderBottom: activeTab === tab.id ? '2px solid #f97316' : '2px solid transparent',
                    color: activeTab === tab.id ? '#f97316' : '#6b7280',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '14px',
                    fontWeight: '500',
                    transition: 'all 0.2s'
                  }}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            <div style={{ padding: '24px' }}>
              {/* District Profile Tab */}
              {activeTab === "profile" && (
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', marginBottom: '20px' }}>
                    District Information
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                        District Name *
                      </label>
                      <input
                        type="text"
                        name="districtName"
                        value={profileData.districtName}
                        onChange={handleProfileChange}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          border: '1px solid #e5e7eb',
                          borderRadius: '10px',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = '#f97316'}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                        District Code *
                      </label>
                      <input
                        type="text"
                        name="districtCode"
                        value={profileData.districtCode}
                        onChange={handleProfileChange}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          border: '1px solid #e5e7eb',
                          borderRadius: '10px',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = '#f97316'}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                        State
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={profileData.state}
                        onChange={handleProfileChange}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          border: '1px solid #e5e7eb',
                          borderRadius: '10px',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = '#f97316'}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                        Region/Zone
                      </label>
                      <input
                        type="text"
                        name="region"
                        value={profileData.region}
                        onChange={handleProfileChange}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          border: '1px solid #e5e7eb',
                          borderRadius: '10px',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = '#f97316'}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                        Address
                      </label>
                      <input
                        type="text"
                        name="address"
                        value={profileData.address}
                        onChange={handleProfileChange}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          border: '1px solid #e5e7eb',
                          borderRadius: '10px',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = '#f97316'}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={profileData.phone}
                        onChange={handleProfileChange}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          border: '1px solid #e5e7eb',
                          borderRadius: '10px',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = '#f97316'}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                        Email Address
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={profileData.email}
                        onChange={handleProfileChange}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          border: '1px solid #e5e7eb',
                          borderRadius: '10px',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = '#f97316'}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                        Website
                      </label>
                      <input
                        type="url"
                        name="website"
                        value={profileData.website}
                        onChange={handleProfileChange}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          border: '1px solid #e5e7eb',
                          borderRadius: '10px',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = '#f97316'}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                        Established Year
                      </label>
                      <input
                        type="number"
                        name="establishedYear"
                        value={profileData.establishedYear}
                        onChange={handleProfileChange}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          border: '1px solid #e5e7eb',
                          borderRadius: '10px',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = '#f97316'}
                      />
                    </div>
                  </div>
                  <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      onClick={handleSaveProfile}
                      disabled={loading}
                      style={{
                        padding: '10px 24px',
                        background: 'linear-gradient(135deg, #f97316, #fb923c)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '10px',
                        fontSize: '14px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      <FaSave /> Save Changes
                    </button>
                  </div>
                </div>
              )}

              {/* Admin Profile Tab */}
              {activeTab === "admin" && (
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', marginBottom: '20px' }}>
                    Administrator Profile
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', marginBottom: '32px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={adminProfile.name}
                        onChange={handleAdminProfileChange}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          border: '1px solid #e5e7eb',
                          borderRadius: '10px',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = '#f97316'}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={adminProfile.email}
                        onChange={handleAdminProfileChange}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          border: '1px solid #e5e7eb',
                          borderRadius: '10px',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = '#f97316'}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={adminProfile.phone}
                        onChange={handleAdminProfileChange}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          border: '1px solid #e5e7eb',
                          borderRadius: '10px',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = '#f97316'}
                      />
                    </div>
                  </div>

                  <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', marginBottom: '20px', marginTop: '16px' }}>
                    Change Password
                  </h3>
                  <form onSubmit={handleUpdatePassword}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                          Current Password *
                        </label>
                        <div style={{ position: 'relative' }}>
                          <input
                            type={showPassword ? "text" : "password"}
                            name="currentPassword"
                            value={adminProfile.currentPassword}
                            onChange={handleAdminProfileChange}
                            required
                            style={{
                              width: '100%',
                              padding: '10px 14px',
                              border: '1px solid #e5e7eb',
                              borderRadius: '10px',
                              fontSize: '14px',
                              outline: 'none',
                              paddingRight: '40px'
                            }}
                            onFocus={(e) => e.currentTarget.style.borderColor = '#f97316'}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            style={{
                              position: 'absolute',
                              right: '12px',
                              top: '50%',
                              transform: 'translateY(-50%)',
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              color: '#9ca3af'
                            }}
                          >
                            {showPassword ? <FaEyeSlash /> : <FaEye />}
                          </button>
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', marginTop: '16px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                          New Password *
                        </label>
                        <input
                          type="password"
                          name="newPassword"
                          value={adminProfile.newPassword}
                          onChange={handleAdminProfileChange}
                          required
                          style={{
                            width: '100%',
                            padding: '10px 14px',
                            border: '1px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '14px',
                            outline: 'none'
                          }}
                          onFocus={(e) => e.currentTarget.style.borderColor = '#f97316'}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                          Confirm New Password *
                        </label>
                        <input
                          type="password"
                          name="confirmPassword"
                          value={adminProfile.confirmPassword}
                          onChange={handleAdminProfileChange}
                          required
                          style={{
                            width: '100%',
                            padding: '10px 14px',
                            border: '1px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '14px',
                            outline: 'none'
                          }}
                          onFocus={(e) => e.currentTarget.style.borderColor = '#f97316'}
                        />
                      </div>
                    </div>
                    <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="submit"
                        disabled={loading}
                        style={{
                          padding: '10px 24px',
                          background: 'linear-gradient(135deg, #f97316, #fb923c)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '10px',
                          fontSize: '14px',
                          fontWeight: '500',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <FaKey /> Update Password
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Notifications Tab */}
              {activeTab === "notifications" && (
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', marginBottom: '20px' }}>
                    Notification Preferences
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
                      <div>
                        <p style={{ fontWeight: '500', color: '#1f2937', margin: 0 }}>Email Alerts</p>
                        <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>Receive notifications via email</p>
                      </div>
                      <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '24px' }}>
                        <input
                          type="checkbox"
                          name="emailAlerts"
                          checked={notificationSettings.emailAlerts}
                          onChange={handleNotificationChange}
                          style={{ opacity: 0, width: 0, height: 0 }}
                        />
                        <span style={{
                          position: 'absolute',
                          cursor: 'pointer',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          backgroundColor: notificationSettings.emailAlerts ? '#f97316' : '#ccc',
                          transition: '0.3s',
                          borderRadius: '24px'
                        }}>
                          <span style={{
                            position: 'absolute',
                            height: '20px',
                            width: '20px',
                            left: notificationSettings.emailAlerts ? '26px' : '2px',
                            bottom: '2px',
                            backgroundColor: 'white',
                            transition: '0.3s',
                            borderRadius: '50%'
                          }} />
                        </span>
                      </label>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
                      <div>
                        <p style={{ fontWeight: '500', color: '#1f2937', margin: 0 }}>Stock Alerts</p>
                        <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>Low stock and out of stock notifications</p>
                      </div>
                      <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '24px' }}>
                        <input
                          type="checkbox"
                          name="stockAlerts"
                          checked={notificationSettings.stockAlerts}
                          onChange={handleNotificationChange}
                          style={{ opacity: 0, width: 0, height: 0 }}
                        />
                        <span style={{
                          position: 'absolute',
                          cursor: 'pointer',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          backgroundColor: notificationSettings.stockAlerts ? '#f97316' : '#ccc',
                          transition: '0.3s',
                          borderRadius: '24px'
                        }}>
                          <span style={{
                            position: 'absolute',
                            height: '20px',
                            width: '20px',
                            left: notificationSettings.stockAlerts ? '26px' : '2px',
                            bottom: '2px',
                            backgroundColor: 'white',
                            transition: '0.3s',
                            borderRadius: '50%'
                          }} />
                        </span>
                      </label>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
                      <div>
                        <p style={{ fontWeight: '500', color: '#1f2937', margin: 0 }}>Expiry Alerts</p>
                        <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>Medicine expiry notifications</p>
                      </div>
                      <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '24px' }}>
                        <input
                          type="checkbox"
                          name="expiryAlerts"
                          checked={notificationSettings.expiryAlerts}
                          onChange={handleNotificationChange}
                          style={{ opacity: 0, width: 0, height: 0 }}
                        />
                        <span style={{
                          position: 'absolute',
                          cursor: 'pointer',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          backgroundColor: notificationSettings.expiryAlerts ? '#f97316' : '#ccc',
                          transition: '0.3s',
                          borderRadius: '24px'
                        }}>
                          <span style={{
                            position: 'absolute',
                            height: '20px',
                            width: '20px',
                            left: notificationSettings.expiryAlerts ? '26px' : '2px',
                            bottom: '2px',
                            backgroundColor: 'white',
                            transition: '0.3s',
                            borderRadius: '50%'
                          }} />
                        </span>
                      </label>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
                      <div>
                        <p style={{ fontWeight: '500', color: '#1f2937', margin: 0 }}>Transfer Alerts</p>
                        <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>Stock transfer notifications</p>
                      </div>
                      <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '24px' }}>
                        <input
                          type="checkbox"
                          name="transferAlerts"
                          checked={notificationSettings.transferAlerts}
                          onChange={handleNotificationChange}
                          style={{ opacity: 0, width: 0, height: 0 }}
                        />
                        <span style={{
                          position: 'absolute',
                          cursor: 'pointer',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          backgroundColor: notificationSettings.transferAlerts ? '#f97316' : '#ccc',
                          transition: '0.3s',
                          borderRadius: '24px'
                        }}>
                          <span style={{
                            position: 'absolute',
                            height: '20px',
                            width: '20px',
                            left: notificationSettings.transferAlerts ? '26px' : '2px',
                            bottom: '2px',
                            backgroundColor: 'white',
                            transition: '0.3s',
                            borderRadius: '50%'
                          }} />
                        </span>
                      </label>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
                      <div>
                        <p style={{ fontWeight: '500', color: '#1f2937', margin: 0 }}>Approval Alerts</p>
                        <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>Pending approval notifications</p>
                      </div>
                      <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '24px' }}>
                        <input
                          type="checkbox"
                          name="approvalAlerts"
                          checked={notificationSettings.approvalAlerts}
                          onChange={handleNotificationChange}
                          style={{ opacity: 0, width: 0, height: 0 }}
                        />
                        <span style={{
                          position: 'absolute',
                          cursor: 'pointer',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          backgroundColor: notificationSettings.approvalAlerts ? '#f97316' : '#ccc',
                          transition: '0.3s',
                          borderRadius: '24px'
                        }}>
                          <span style={{
                            position: 'absolute',
                            height: '20px',
                            width: '20px',
                            left: notificationSettings.approvalAlerts ? '26px' : '2px',
                            bottom: '2px',
                            backgroundColor: 'white',
                            transition: '0.3s',
                            borderRadius: '50%'
                          }} />
                        </span>
                      </label>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
                      <div>
                        <p style={{ fontWeight: '500', color: '#1f2937', margin: 0 }}>Weekly Report</p>
                        <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>Receive weekly district summary report</p>
                      </div>
                      <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '24px' }}>
                        <input
                          type="checkbox"
                          name="weeklyReport"
                          checked={notificationSettings.weeklyReport}
                          onChange={handleNotificationChange}
                          style={{ opacity: 0, width: 0, height: 0 }}
                        />
                        <span style={{
                          position: 'absolute',
                          cursor: 'pointer',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          backgroundColor: notificationSettings.weeklyReport ? '#f97316' : '#ccc',
                          transition: '0.3s',
                          borderRadius: '24px'
                        }}>
                          <span style={{
                            position: 'absolute',
                            height: '20px',
                            width: '20px',
                            left: notificationSettings.weeklyReport ? '26px' : '2px',
                            bottom: '2px',
                            backgroundColor: 'white',
                            transition: '0.3s',
                            borderRadius: '50%'
                          }} />
                        </span>
                      </label>
                    </div>
                  </div>
                  <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      onClick={handleSaveNotifications}
                      disabled={loading}
                      style={{
                        padding: '10px 24px',
                        background: 'linear-gradient(135deg, #f97316, #fb923c)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '10px',
                        fontSize: '14px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      <FaSave /> Save Preferences
                    </button>
                  </div>
                </div>
              )}

              {/* Security Tab */}
              {activeTab === "security" && (
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', marginBottom: '20px' }}>
                    Security Settings
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                          Session Timeout (minutes)
                        </label>
                        <select
                          name="sessionTimeout"
                          value={securitySettings.sessionTimeout}
                          onChange={handleSecurityChange}
                          style={{
                            width: '100%',
                            padding: '10px 14px',
                            border: '1px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '14px',
                            outline: 'none',
                            background: 'white'
                          }}
                        >
                          <option value="15">15 minutes</option>
                          <option value="30">30 minutes</option>
                          <option value="60">60 minutes</option>
                          <option value="120">120 minutes</option>
                        </select>
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                          Password Expiry (days)
                        </label>
                        <select
                          name="passwordExpiry"
                          value={securitySettings.passwordExpiry}
                          onChange={handleSecurityChange}
                          style={{
                            width: '100%',
                            padding: '10px 14px',
                            border: '1px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '14px',
                            outline: 'none',
                            background: 'white'
                          }}
                        >
                          <option value="30">30 days</option>
                          <option value="60">60 days</option>
                          <option value="90">90 days</option>
                          <option value="180">180 days</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
                      <div>
                        <p style={{ fontWeight: '500', color: '#1f2937', margin: 0 }}>Two-Factor Authentication</p>
                        <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>Add an extra layer of security to your account</p>
                      </div>
                      <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '24px' }}>
                        <input
                          type="checkbox"
                          name="twoFactorAuth"
                          checked={securitySettings.twoFactorAuth}
                          onChange={handleSecurityChange}
                          style={{ opacity: 0, width: 0, height: 0 }}
                        />
                        <span style={{
                          position: 'absolute',
                          cursor: 'pointer',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          backgroundColor: securitySettings.twoFactorAuth ? '#f97316' : '#ccc',
                          transition: '0.3s',
                          borderRadius: '24px'
                        }}>
                          <span style={{
                            position: 'absolute',
                            height: '20px',
                            width: '20px',
                            left: securitySettings.twoFactorAuth ? '26px' : '2px',
                            bottom: '2px',
                            backgroundColor: 'white',
                            transition: '0.3s',
                            borderRadius: '50%'
                          }} />
                        </span>
                      </label>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
                      <div>
                        <p style={{ fontWeight: '500', color: '#1f2937', margin: 0 }}>Login Notifications</p>
                        <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>Receive email when someone logs into your account</p>
                      </div>
                      <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '24px' }}>
                        <input
                          type="checkbox"
                          name="loginNotifications"
                          checked={securitySettings.loginNotifications}
                          onChange={handleSecurityChange}
                          style={{ opacity: 0, width: 0, height: 0 }}
                        />
                        <span style={{
                          position: 'absolute',
                          cursor: 'pointer',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          backgroundColor: securitySettings.loginNotifications ? '#f97316' : '#ccc',
                          transition: '0.3s',
                          borderRadius: '24px'
                        }}>
                          <span style={{
                            position: 'absolute',
                            height: '20px',
                            width: '20px',
                            left: securitySettings.loginNotifications ? '26px' : '2px',
                            bottom: '2px',
                            backgroundColor: 'white',
                            transition: '0.3s',
                            borderRadius: '50%'
                          }} />
                        </span>
                      </label>
                    </div>
                  </div>
                  <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      onClick={handleSaveSecurity}
                      disabled={loading}
                      style={{
                        padding: '10px 24px',
                        background: 'linear-gradient(135deg, #f97316, #fb923c)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '10px',
                        fontSize: '14px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      <FaSave /> Save Security Settings
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div style={{ textAlign: 'center', padding: '20px', color: '#9ca3af', fontSize: '12px' }}>
            <p>© 2024 MediciTrack - District Management System | Version 2.0.0</p>
          </div>
        </div>
      </div>
    </>
  );
}

export default DistrictSettings;