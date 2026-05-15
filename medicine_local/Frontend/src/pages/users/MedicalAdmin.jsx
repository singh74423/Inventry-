import { useEffect, useState } from "react";
import axios from "axios";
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

// ── Role badge colors ──
const getRoleStyle = (role) => {
  const map = {
    HOSPITAL_ADMIN:         { color: "#7c3aed", bg: "#f5f3ff" },
    MEDICAL_SUPERINTENDENT: { color: "#0369a1", bg: "#e0f2fe" },
    STORE_MANAGER:          { color: "#047857", bg: "#d1fae5" },
    PHARMACIST:             { color: "#b45309", bg: "#fef3c7" },
    AUDITOR:                { color: "#be123c", bg: "#fff1f2" },
  };
  return map[role] || { color: "#475569", bg: "#f1f5f9" };
};

const MedicalAdmin = () => {
  const [users, setUsers]                 = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [activeRole, setActiveRole]       = useState("ALL");
  const [loading, setLoading]             = useState(false);
  const [currentPage, setCurrentPage]     = useState(1);
  const [error, setError]                 = useState(null);

  const token = localStorage.getItem("token");

  const roles = [
    "ALL",
    "HOSPITAL_ADMIN",
    "MEDICAL_SUPERINTENDENT",
    "STORE_MANAGER",
    "PHARMACIST",
    "AUDITOR",
  ];

  // ── paginated slice ──
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

const fetchUsers = async () => {
  try {
    setLoading(true);
    setError(null);

    const res = await axios.get(
      "http://localhost:5000/api/hospital-team",
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    console.log("API Response:", res.data);

    const usersData = res.data.users; // 👈 IMPORTANT

    setUsers(usersData);
    setFilteredUsers(usersData);

  } catch (err) {
    console.error("Fetch error:", err);
    setError(err.response?.data?.message || "Failed to fetch users");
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
    if (!window.confirm("Are you sure to delete this user?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/hospital-team/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  useEffect(() => { 
    if (token) {
      fetchUsers(); 
    } else {
      setError("No authentication token found. Please login again.");
    }
  }, []);

  const statCards = [
    { label: "Total Users",  value: users.length,           color: "#f97316", bg: "#fff7ed", icon: "👥" },
    { label: "Showing Now",  value: filteredUsers.length,    color: "#3b82f6", bg: "#eff6ff", icon: "👁️" },
    { label: "Active Roles", value: roles.filter(r => r !== "ALL" && users.some(u => u.role === r)).length, color: "#22c55e", bg: "#f0fdf4", icon: "🎭" },
  ];

  // Function to get user display name
  const getUserName = (user) => {
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user.firstName) {
      return user.firstName;
    }
    if (user.name) {
      return user.name;
    }
    return "N/A";
  };

  return (
    <div className="flex">
      <Sidebar/>

      <div className="flex-1 bg-gray-100 min-h-screen">
        <Header/>

        <div className="p-6">

          {/* ── Page Header ── */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Hospital Admin Panel</h2>
            <p className="text-sm text-gray-500 mt-0.5">Manage all hospital staff and roles</p>
          </div>

          {/* ── Error Message ── */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
              <div className="flex items-center gap-3">
                <span className="text-2xl">⚠️</span>
                <div>
                  <p className="font-semibold text-red-700">Error Loading Users</p>
                  <p className="text-sm text-red-600">{error}</p>
                  <button 
                    onClick={fetchUsers}
                    className="mt-2 px-3 py-1 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700"
                  >
                    Retry
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── Stat Cards ── */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            {statCards.map((card) => (
              <div key={card.label} className="rounded-xl p-4 flex items-center gap-4"
                style={{ background: card.bg, border: `1px solid ${card.color}22` }}>
                <div className="text-2xl w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: `${card.color}18` }}>
                  {card.icon}
                </div>
                <div>
                  <p className="text-2xl font-bold" style={{ color: card.color }}>{card.value}</p>
                  <p className="text-xs text-gray-500 font-medium">{card.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Role Filter Tabs ── */}
          <div className="flex flex-wrap gap-2 mb-5">
            {roles.map((role) => {
              const isActive = activeRole === role;
              const rs = getRoleStyle(role);
              const count = role === "ALL" ? users.length : users.filter(u => u.role === role).length;
              return (
                <button key={role} onClick={() => handleFilter(role)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all"
                  style={isActive
                    ? {
                        background: role === "ALL"
                          ? "linear-gradient(135deg, #f97316, #fb923c)"
                          : `linear-gradient(135deg, ${rs.color}, ${rs.color}cc)`,
                        color: "white",
                        boxShadow: `0 4px 12px ${role === "ALL" ? "rgba(249,115,22,0.35)" : rs.color + "55"}`,
                        border: "none",
                      }
                    : { background: "white", color: "#64748b", border: "1px solid #e2e8f0" }
                  }
                >
                  {role === "ALL" ? "👥 All Users" : role.replace(/_/g, " ")}
                  <span style={{
                    background: isActive ? "rgba(255,255,255,0.25)" : "#f1f5f9",
                    color: isActive ? "white" : "#64748b",
                    borderRadius: "20px", padding: "1px 7px",
                    fontSize: "11px", fontWeight: 700,
                  }}>{count}</span>
                </button>
              );
            })}
          </div>

          {/* ── Table Card ── */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">

            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-gray-800 text-lg">
                  {activeRole === "ALL" ? "All Users" : activeRole.replace(/_/g, " ")}
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">{filteredUsers.length} users found</p>
              </div>
              <span className="text-2xl">👥</span>
            </div>

            {loading ? (
              <div className="py-16 text-center text-gray-400">
                <div style={{
                  width: 40, height: 40, border: "3px solid #f1f5f9",
                  borderTop: "3px solid #f97316", borderRadius: "50%",
                  margin: "0 auto 16px", animation: "spin 1s linear infinite",
                }} />
                Loading users...
              </div>
            ) : (
              <>
                <table className="w-full">
                  <thead>
                    <tr style={{ background: "#fff7ed" }}>
                      <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">#</th>
                      <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Name</th>
                      <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Email</th>
                      <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Phone</th>
                      <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Role</th>
                      <th className="py-3 px-6 text-center text-xs font-bold text-orange-500 uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedUsers.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="py-12 text-center text-gray-400">
                          {error ? "Unable to load users" : "No users found"}
                        </td>
                      </tr>
                    ) : (
                      paginatedUsers.map((user, i) => {
                        const globalIndex = (currentPage - 1) * ITEMS_PER_PAGE + i + 1;
                        const rs = getRoleStyle(user.role);
                        return (
                          <tr key={user._id || i} className="border-b border-gray-50 hover:bg-orange-50 transition-colors">
                            <td className="py-3.5 px-6 text-sm text-gray-400">{globalIndex}</td>
                            <td className="py-3.5 px-6">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                                  style={{ background: "#fff7ed", color: "#f97316" }}>
                                  {(user.firstName?.[0] || user.name?.[0] || "U").toUpperCase()}
                                </div>
                                <span className="text-sm font-semibold text-gray-800">
                                  {getUserName(user)}
                                </span>
                              </div>
                            </td>
                            <td className="py-3.5 px-6 text-sm text-gray-600">{user.email || "—"}</td>
                            <td className="py-3.5 px-6 text-sm text-gray-600">{user.phoneNumber || user.phone || "—"}</td>
                            <td className="py-3.5 px-6">
                              <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
                                style={{ color: rs.color, background: rs.bg }}>
                                {user.role?.replace(/_/g, " ") || "—"}
                              </span>
                            </td>
                            <td className="py-3.5 px-6 text-center">
                              <button
                                onClick={() => deleteUser(user._id)}
                                className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-all"
                                style={{ color: "#ef4444", background: "#fef2f2", border: "1px solid #fecaca" }}
                                onMouseOver={(e) => { e.currentTarget.style.background = "#ef4444"; e.currentTarget.style.color = "white"; }}
                                onMouseOut={(e) => { e.currentTarget.style.background = "#fef2f2"; e.currentTarget.style.color = "#ef4444"; }}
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

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default MedicalAdmin;