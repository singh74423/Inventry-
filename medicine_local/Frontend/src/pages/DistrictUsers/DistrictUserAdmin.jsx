import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";


const ITEMS_PER_PAGE = 10;

// ── Pagination Component ──
const Pagination = ({ total, currentPage, onPageChange }) => {
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);
  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i++) pages.push(i);

  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "14px 24px", borderTop: "1px solid #f1f5f9", background: "#fafafa",
    }}>
      <span style={{ fontSize: "13px", color: "#94a3b8" }}>
        Showing{" "}
        <strong style={{ color: "#64748b" }}>
          {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, total)}–
          {Math.min(currentPage * ITEMS_PER_PAGE, total)}
        </strong>{" "}
        of <strong style={{ color: "#64748b" }}>{total}</strong>
      </span>

      <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          style={{
            width: "34px", height: "34px", borderRadius: "8px",
            border: "1px solid #e2e8f0",
            background: currentPage === 1 ? "#f8fafc" : "white",
            color: currentPage === 1 ? "#cbd5e1" : "#64748b",
            cursor: currentPage === 1 ? "not-allowed" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "14px", fontWeight: "600", transition: "all 0.15s",
          }}
          onMouseOver={(e) => { if (currentPage !== 1) e.currentTarget.style.borderColor = "#f97316"; }}
          onMouseOut={(e) => { e.currentTarget.style.borderColor = "#e2e8f0"; }}
        >‹</button>

        {pages.map((page) => {
          const isActive = page === currentPage;
          return (
            <button key={page} onClick={() => onPageChange(page)}
              style={{
                width: "34px", height: "34px", borderRadius: "8px",
                border: isActive ? "none" : "1px solid #e2e8f0",
                background: isActive ? "linear-gradient(135deg, #f97316, #fb923c)" : "white",
                color: isActive ? "white" : "#64748b",
                cursor: "pointer", fontSize: "13px",
                fontWeight: isActive ? "700" : "500",
                boxShadow: isActive ? "0 4px 10px rgba(249,115,22,0.35)" : "none",
                transition: "all 0.15s",
              }}
              onMouseOver={(e) => { if (!isActive) e.currentTarget.style.borderColor = "#f97316"; }}
              onMouseOut={(e) => { if (!isActive) e.currentTarget.style.borderColor = "#e2e8f0"; }}
            >{page}</button>
          );
        })}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          style={{
            width: "34px", height: "34px", borderRadius: "8px",
            border: "1px solid #e2e8f0",
            background: currentPage === totalPages ? "#f8fafc" : "white",
            color: currentPage === totalPages ? "#cbd5e1" : "#64748b",
            cursor: currentPage === totalPages ? "not-allowed" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "14px", fontWeight: "600", transition: "all 0.15s",
          }}
          onMouseOver={(e) => { if (currentPage !== totalPages) e.currentTarget.style.borderColor = "#f97316"; }}
          onMouseOut={(e) => { e.currentTarget.style.borderColor = "#e2e8f0"; }}
        >›</button>
      </div>
    </div>
  );
};

// ── Role badge colors for District Roles ──
const getRoleStyle = (role) => {
  const map = {
    DISTRICT_ADMIN:              { color: "#7c3aed", bg: "#f5f3ff", label: "District Admin" },
    DISTRICT_INVENTORY_MANAGER:  { color: "#0369a1", bg: "#e0f2fe", label: "Inventory Officer" },
    DISTRICT_APPROVER:           { color: "#047857", bg: "#d1fae5", label: "Approver" },
    INVENTORY_OFFICER:           { color: "#b45309", bg: "#fef3c7", label: "Inventory Officer" },
    APPROVER:                    { color: "#be123c", bg: "#fff1f2", label: "Approver" },
  };
  return map[role] || { color: "#475569", bg: "#f1f5f9", label: role?.replace(/_/g, " ") || "User" };
};

const DistrictUserManagement = () => {
  const [users, setUsers]                 = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [activeRole, setActiveRole]       = useState("ALL");
  const [loading, setLoading]             = useState(false);
  const [currentPage, setCurrentPage]     = useState(1);
  const [showAddModal, setShowAddModal]   = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phoneNumber: "",
    role: "DISTRICT_INVENTORY_MANAGER",
  });

  const token = localStorage.getItem("token");
 const organizationId = localStorage.getItem("organizationId");

console.log("ORG ID:", organizationId);


  const roles = [
    "ALL",
    "DISTRICT_INVENTORY_MANAGER",
    "DISTRICT_APPROVER",
  ];

  const getRoleDisplayName = (role) => {
    const map = {
      DISTRICT_INVENTORY_MANAGER: "Inventory Officer",
      DISTRICT_APPROVER: "Approver",
    };
    return map[role] || role;
  };

  // ── paginated slice ──
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const fetchUsers = async () => {
    try {
      setLoading(true);
     if (!organizationId) {
  console.log("Organization ID missing");
  toast.error("Organization ID not found. Please login again.");
  return;
}

const res = await axios.get(
  `http://localhost:5000/api/district-team?organizationId=${organizationId}`,
  {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
);
      setUsers(res.data);
      setFilteredUsers(res.data);
    } catch (err) {
      console.log(err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (role) => {
    setActiveRole(role);
    setCurrentPage(1);
    setFilteredUsers(role === "ALL" ? users : users.filter((u) => u.role === role));
  };

 const deleteUser = async (id) => {

  const result = await Swal.fire({
    title: "Delete User?",
    text: "This action cannot be undone.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#f97316",
    cancelButtonColor: "#6b7280",
    confirmButtonText: "Yes, Delete",
  });

  if (!result.isConfirmed) return;

  const toastId = toast.loading("Deleting user...");

  try {

    await axios.delete(
      `http://localhost:5000/api/district-team/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    fetchUsers();

    toast.success("User deleted successfully ✅", {
      id: toastId,
    });

  } catch (err) {

    toast.error(
      err.response?.data?.message || "Delete failed",
      {
        id: toastId,
      }
    );
  }
};
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    
    const toastId = toast.loading("Creating user...");
    
    try {
      const res = await axios.post(
  "http://localhost:5000/api/district-team",
  {
    firstName: formData.firstName,
    lastName: formData.lastName,
    email: formData.email,
    password: formData.password,
    phoneNumber: formData.phoneNumber,
    role: formData.role,

    // ✅ FIXED
    organizationId: organizationId,
  },
  {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
);

      if (res.status === 200 || res.status === 201) {
        toast.success(`${getRoleDisplayName(formData.role)} Created Successfully ✅`, { id: toastId });
        setShowAddModal(false);
        setFormData({
          firstName: "",
          lastName: "",
          email: "",
          password: "",
          phoneNumber: "",
          role: "DISTRICT_INVENTORY_MANAGER",
        });
        fetchUsers();
      }
    } catch (err) {
      console.log("ERROR:", err);
      toast.error(err.response?.data?.message || "User creation failed ❌", { id: toastId });
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const statCards = [
    { label: "Total Users",  value: users.length,           color: "#f97316", bg: "#fff7ed", icon: "👥" },
    { label: "Showing Now",  value: filteredUsers.length,    color: "#3b82f6", bg: "#eff6ff", icon: "👁️" },
    { label: "Active Roles", value: roles.filter(r => r !== "ALL" && users.some(u => u.role === r)).length, color: "#22c55e", bg: "#f0fdf4", icon: "🎭" },
  ];

  return (
    <div>
      <Sidebar />
      
      {/* Toaster Component */}
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
            borderRadius: '10px',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#22c55e',
              secondary: '#fff',
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />

      <div style={{ marginLeft: '260px', minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
        <Header/>

        <div style={{ padding: '24px 32px' }}>

          {/* ── Page Header ── */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>
                District Team Management
              </h2>
              <p style={{ fontSize: '13px', color: '#6b7280', marginTop: '4px' }}>
                Manage Inventory Officers and Approvers under your district
              </p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              style={{
                backgroundColor: '#f97316',
                color: 'white',
                padding: '10px 20px',
                borderRadius: '12px',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#ea580c'}
            >
              + Add New User
            </button>
          </div>

          {/* ── Stat Cards ── */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(3, 1fr)', 
            gap: '16px', 
            marginBottom: '24px' 
          }}>
            {statCards.map((card) => (
              <div key={card.label} style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                padding: '20px',
                border: '1px solid #e5e7eb',
                display: 'flex',
                alignItems: 'center',
                gap: '16px'
              }}>
                <div style={{
                  fontSize: '28px',
                  width: '56px',
                  height: '56px',
                  borderRadius: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: `${card.color}18`
                }}>
                  {card.icon}
                </div>
                <div>
                  <p style={{ fontSize: '28px', fontWeight: 'bold', color: card.color, margin: 0 }}>{card.value}</p>
                  <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>{card.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Role Filter Tabs ── */}
          <div style={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            gap: '10px', 
            marginBottom: '20px' 
          }}>
            {roles.map((role) => {
              const isActive = activeRole === role;
              const rs = getRoleStyle(role);
              const count = role === "ALL" ? users.length : users.filter(u => u.role === role).length;
              return (
                <button key={role} onClick={() => handleFilter(role)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 18px',
                    borderRadius: '30px',
                    fontSize: '13px',
                    fontWeight: '600',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    background: isActive 
                      ? (role === "ALL" ? "linear-gradient(135deg, #f97316, #fb923c)" : `linear-gradient(135deg, ${rs.color}, ${rs.color}cc)`)
                      : 'white',
                    color: isActive ? 'white' : '#64748b',
                    boxShadow: isActive ? `0 4px 12px ${role === "ALL" ? "rgba(249,115,22,0.35)" : rs.color + "55"}` : 'none',
                    border: isActive ? 'none' : '1px solid #e2e8f0'
                  }}
                >
                  {role === "ALL" ? "👥 All Users" : getRoleDisplayName(role)}
                  <span style={{
                    background: isActive ? "rgba(255,255,255,0.25)" : "#f1f5f9",
                    color: isActive ? "white" : "#64748b",
                    borderRadius: "20px",
                    padding: "2px 8px",
                    fontSize: "11px",
                    fontWeight: 700,
                  }}>{count}</span>
                </button>
              );
            })}
          </div>

          {/* ── Table Card ── */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            border: '1px solid #e5e7eb',
            overflow: 'hidden'
          }}>

            <div style={{
              padding: '16px 24px',
              borderBottom: '1px solid #e5e7eb',
              background: '#f9fafb',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937', margin: 0 }}>
                  {activeRole === "ALL" ? "All District Users" : getRoleDisplayName(activeRole)}
                </h3>
                <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '2px' }}>
                  {filteredUsers.length} users found
                </p>
              </div>
              <span style={{ fontSize: '24px' }}>👥</span>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '60px' }}>
                <div style={{
                  width: 40, height: 40, border: "3px solid #f3f4f6",
                  borderTop: "3px solid #f97316", borderRadius: "50%",
                  margin: "0 auto 16px", animation: "spin 1s linear infinite",
                }} />
                <p style={{ color: '#9ca3af' }}>Loading users...</p>
              </div>
            ) : (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#fff7ed', borderBottom: '1px solid #e5e7eb' }}>
                        <th style={{ padding: '14px 20px', textAlign: 'left', fontSize: '11px', fontWeight: '600', color: '#f97316', textTransform: 'uppercase' }}>#</th>
                        <th style={{ padding: '14px 20px', textAlign: 'left', fontSize: '11px', fontWeight: '600', color: '#f97316', textTransform: 'uppercase' }}>Name</th>
                        <th style={{ padding: '14px 20px', textAlign: 'left', fontSize: '11px', fontWeight: '600', color: '#f97316', textTransform: 'uppercase' }}>Email</th>
                        <th style={{ padding: '14px 20px', textAlign: 'left', fontSize: '11px', fontWeight: '600', color: '#f97316', textTransform: 'uppercase' }}>Phone</th>
                        <th style={{ padding: '14px 20px', textAlign: 'left', fontSize: '11px', fontWeight: '600', color: '#f97316', textTransform: 'uppercase' }}>Role</th>
                        <th style={{ padding: '14px 20px', textAlign: 'center', fontSize: '11px', fontWeight: '600', color: '#f97316', textTransform: 'uppercase' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedUsers.length === 0 ? (
                        <tr>
                          <td colSpan="6" style={{ textAlign: 'center', padding: '60px', color: '#9ca3af' }}>
                            No users found
                          </td>
                        </tr>
                      ) : (
                        paginatedUsers.map((user, i) => {
                          const globalIndex = (currentPage - 1) * ITEMS_PER_PAGE + i + 1;
                          const rs = getRoleStyle(user.role);
                          return (
                            <tr key={user._id} style={{ borderBottom: '1px solid #f3f4f6', transition: 'background 0.2s' }}
                              onMouseEnter={(e) => e.currentTarget.style.background = '#fefce8'}
                              onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                            >
                              <td style={{ padding: '14px 20px', fontSize: '13px', color: '#9ca3af' }}>{globalIndex}</td>
                              <td style={{ padding: '14px 20px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  <div style={{
                                    width: '32px', height: '32px', borderRadius: '50%',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    background: '#fff7ed', color: '#f97316', fontWeight: 'bold'
                                  }}>
                                    {(user.firstName?.[0] || "U").toUpperCase()}
                                  </div>
                                  <span style={{ fontSize: '14px', fontWeight: '500', color: '#1f2937' }}>
                                    {user.firstName} {user.lastName}
                                  </span>
                                </div>
                               </td>
                              <td style={{ padding: '14px 20px', fontSize: '13px', color: '#6b7280' }}>{user.email || "—"}</td>
                              <td style={{ padding: '14px 20px', fontSize: '13px', color: '#6b7280' }}>{user.phoneNumber || "—"}</td>
                              <td style={{ padding: '14px 20px' }}>
                                <span style={{
                                  fontSize: '11px', fontWeight: '600',
                                  padding: '4px 12px', borderRadius: '20px',
                                  color: rs.color, background: rs.bg
                                }}>
                                  {rs.label}
                                </span>
                              </td>
                              <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                                <button
                                  onClick={() => deleteUser(user._id)}
                                  style={{
                                    padding: '6px 14px',
                                    fontSize: '12px',
                                    fontWeight: '600',
                                    borderRadius: '8px',
                                    border: '1px solid #fecaca',
                                    background: '#fef2f2',
                                    color: '#ef4444',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#ef4444';
                                    e.currentTarget.style.color = 'white';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.background = '#fef2f2';
                                    e.currentTarget.style.color = '#ef4444';
                                  }}
                                >
                                  🗑 Delete
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                   </table>
                </div>

                <Pagination
                  total={filteredUsers.length}
                  currentPage={currentPage}
                  onPageChange={setCurrentPage}
                />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '20px',
            width: '90%',
            maxWidth: '500px',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{
              padding: '20px 24px',
              borderBottom: '1px solid #e5e7eb',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>
                Add New User
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#9ca3af'
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddUser} style={{ padding: '24px' }}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                  First Name *
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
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

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                  Last Name *
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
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

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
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

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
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

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                  Password *
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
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
                <p style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px' }}>
                  Minimum 6 characters recommended
                </p>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                  Role *
                </label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '10px',
                    fontSize: '14px',
                    outline: 'none',
                    background: 'white',
                    cursor: 'pointer'
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = '#f97316'}
                >
                  <option value="DISTRICT_INVENTORY_MANAGER">Inventory Officer</option>
                  <option value="DISTRICT_APPROVER">Approver</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{
                    padding: '10px 20px',
                    background: '#f3f4f6',
                    border: 'none',
                    borderRadius: '10px',
                    fontSize: '14px',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '10px 24px',
                    background: 'linear-gradient(135deg, #f97316, #fb923c)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
                  onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default DistrictUserManagement;