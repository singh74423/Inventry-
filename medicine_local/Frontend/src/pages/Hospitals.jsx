import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

const ITEMS_PER_PAGE = 10;

// ── Pagination Component (same as Reports) ──
const Pagination = ({ total, currentPage, onPageChange, accentColor = "#f97316" }) => {
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);
  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i++) pages.push(i);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 24px",
        borderTop: "1px solid #f1f5f9",
        background: "#fafafa",
      }}
    >
      <span style={{ fontSize: "13px", color: "#94a3b8" }}>
        Showing{" "}
        <strong style={{ color: "#64748b" }}>
          {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, total)}–
          {Math.min(currentPage * ITEMS_PER_PAGE, total)}
        </strong>{" "}
        of <strong style={{ color: "#64748b" }}>{total}</strong>
      </span>

      <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
        {/* Prev */}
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
          onMouseOver={(e) => { if (currentPage !== 1) e.currentTarget.style.borderColor = accentColor; }}
          onMouseOut={(e) => { e.currentTarget.style.borderColor = "#e2e8f0"; }}
        >‹</button>

        {/* Page Numbers */}
        {pages.map((page) => {
          const isActive = page === currentPage;
          return (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              style={{
                width: "34px", height: "34px", borderRadius: "8px",
                border: isActive ? "none" : "1px solid #e2e8f0",
                background: isActive ? `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)` : "white",
                color: isActive ? "white" : "#64748b",
                cursor: "pointer", fontSize: "13px",
                fontWeight: isActive ? "700" : "500",
                boxShadow: isActive ? `0 4px 10px ${accentColor}44` : "none",
                transition: "all 0.15s",
              }}
              onMouseOver={(e) => { if (!isActive) e.currentTarget.style.borderColor = accentColor; }}
              onMouseOut={(e) => { if (!isActive) e.currentTarget.style.borderColor = "#e2e8f0"; }}
            >{page}</button>
          );
        })}

        {/* Next */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === Math.ceil(total / ITEMS_PER_PAGE)}
          style={{
            width: "34px", height: "34px", borderRadius: "8px",
            border: "1px solid #e2e8f0",
            background: currentPage === Math.ceil(total / ITEMS_PER_PAGE) ? "#f8fafc" : "white",
            color: currentPage === Math.ceil(total / ITEMS_PER_PAGE) ? "#cbd5e1" : "#64748b",
            cursor: currentPage === Math.ceil(total / ITEMS_PER_PAGE) ? "not-allowed" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "14px", fontWeight: "600", transition: "all 0.15s",
          }}
          onMouseOver={(e) => { if (currentPage !== Math.ceil(total / ITEMS_PER_PAGE)) e.currentTarget.style.borderColor = accentColor; }}
          onMouseOut={(e) => { e.currentTarget.style.borderColor = "#e2e8f0"; }}
        >›</button>
      </div>
    </div>
  );
};

const Hospital = () => {
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    stateId: "",
    districtId: "",
    address: ""
  });

  const [hospitals, setHospitals] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const API = "http://localhost:5000/api/hospitals";

  // ── Paginated slice ──
  const paginatedHospitals = hospitals.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const fetchHospitals = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API);
      setHospitals(res.data.data || res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStates = async () => {
    const res = await axios.get("http://localhost:5000/api/states");
    setStates(res.data.data || res.data);
  };

  const fetchDistricts = async () => {
    const res = await axios.get("http://localhost:5000/api/districts");
    setDistricts(res.data.data || res.data);
  };

  useEffect(() => {
    fetchHospitals();
    fetchStates();
    fetchDistricts();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(API, formData);
      setFormData({ name: "", stateId: "", districtId: "", address: "" });
      setOpenModal(false);
      setCurrentPage(1);
      fetchHospitals();
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    }
  };

  // Stat cards
  const statCards = [
    { label: "Total Hospitals", value: hospitals.length, color: "#f97316", bg: "#fff7ed", icon: "🏥" },
    { label: "States ", value: [...new Set(hospitals.map(h => h.stateId?.name || h.stateId).filter(Boolean))].length, color: "#3b82f6", bg: "#eff6ff", icon: "🗺️" },
    { label: "Districts", value: [...new Set(hospitals.map(h => h.districtId?.name || h.districtId).filter(Boolean))].length, color: "#22c55e", bg: "#f0fdf4", icon: "📍" },
  ];

  return (
    <div className="flex"> 
      <Sidebar />

      <div className="flex-1 bg-gray-100 min-h-screen">
        <Header />

        <div className="p-6">

          {/* ── Page Header ── */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Hospitals</h2>
              <p className="text-sm text-gray-500 mt-0.5">Manage all registered hospitals</p>
            </div>

            <button
              onClick={() => setOpenModal(true)}
              style={{
                background: "linear-gradient(135deg, #f97316, #fb923c)",
                color: "white",
                border: "none",
                borderRadius: "10px",
                padding: "10px 20px",
                fontWeight: "600",
                fontSize: "14px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                boxShadow: "0 4px 14px rgba(249,115,22,0.35)",
                transition: "opacity 0.2s",
              }}
              onMouseOver={(e) => (e.currentTarget.style.opacity = "0.88")}
              onMouseOut={(e) => (e.currentTarget.style.opacity = "1")}
            >
              <span style={{ fontSize: 18, fontWeight: 700 }}>+</span>
              Add Hospital
            </button>
          </div>

          {/* ── Stat Cards ── */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            {statCards.map((card) => (
              <div
                key={card.label}
                className="rounded-xl p-4 flex items-center gap-4"
                style={{ background: card.bg, border: `1px solid ${card.color}22` }}
              >
                <div
                  className="text-2xl w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: `${card.color}18` }}
                >
                  {card.icon}
                </div>
                <div>
                  <p className="text-2xl font-bold" style={{ color: card.color }}>{card.value}</p>
                  <p className="text-xs text-gray-500 font-medium">{card.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Table Card ── */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
            {/* Table Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-gray-800 text-lg">Hospital List</h3>
                <p className="text-xs text-gray-400 mt-0.5">{hospitals.length} hospitals registered</p>
              </div>
              <span className="text-2xl">🏥</span>
            </div>

            {/* Table */}
            {loading ? (
              <div className="py-16 text-center text-gray-400">
                <div
                  style={{
                    width: 40, height: 40,
                    border: "3px solid #f1f5f9",
                    borderTop: "3px solid #f97316",
                    borderRadius: "50%",
                    margin: "0 auto 16px",
                    animation: "spin 1s linear infinite",
                  }}
                />
                Loading hospitals...
              </div>
            ) : (
              <>
                <table className="w-full">
                  <thead>
                    <tr style={{ background: "#fff7ed" }}>
                      <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">#</th>
                      <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Hospital Name</th>
                      <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">State</th>
                      <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">District</th>
                      <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Address</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedHospitals.length > 0 ? (
                      paginatedHospitals.map((h, i) => {
                        const globalIndex = (currentPage - 1) * ITEMS_PER_PAGE + i + 1;
                        return (
                          <tr
                            key={h._id || i}
                            className="border-b border-gray-50 hover:bg-orange-50 transition-colors"
                          >
                            <td className="py-3.5 px-6 text-sm text-gray-400">{globalIndex}</td>
                            <td className="py-3.5 px-6 text-sm font-semibold text-gray-800">
                              <div className="flex items-center gap-2">
                                <div
                                  className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold"
                                  style={{ background: "#fff7ed", color: "#f97316" }}
                                >
                                  {h.name?.charAt(0)?.toUpperCase() || "H"}
                                </div>
                                {h.name}
                              </div>
                            </td>
                            <td className="py-3.5 px-6 text-sm text-gray-600">
                              {h.stateId?.name || h.stateId || "—"}
                            </td>
                            <td className="py-3.5 px-6 text-sm text-gray-600">
                              {h.districtId?.name || h.districtId || "—"}
                            </td>
                            <td className="py-3.5 px-6 text-sm text-gray-500 max-w-xs truncate">
                              {h.address || "—"}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="5" className="py-16 text-center">
                          <div className="text-4xl mb-3">🏥</div>
                          <p className="text-gray-500 font-medium">No hospitals found</p>
                          <p className="text-xs text-gray-400 mt-1">Click "Add Hospital" to register one</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                {/* Pagination */}
                <Pagination
                  total={hospitals.length}
                  currentPage={currentPage}
                  onPageChange={setCurrentPage}
                  accentColor="#f97316"
                />
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Modal ── */}
      {openModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000] backdrop-blur-sm"
          onClick={() => setOpenModal(false)}
        >
          <div
            className="bg-white rounded-2xl w-[90%] max-w-lg shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              className="px-7 py-5 flex items-center justify-between"
              style={{ borderBottom: "1px solid #f1f5f9" }}
            >
              <div>
                <h3 className="text-xl font-bold text-gray-800">Add Hospital</h3>
                <p className="text-xs text-gray-400 mt-0.5">Fill in the details to register a new hospital</p>
              </div>
              <button
                onClick={() => setOpenModal(false)}
                className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-gray-100 transition text-gray-400 text-lg flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="px-7 py-6 grid grid-cols-2 gap-4">

              {/* Hospital Name */}
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Hospital Name *</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter hospital name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  style={{
                    width: "100%", padding: "10px 12px",
                    border: "1px solid #e2e8f0", borderRadius: "10px",
                    fontSize: "13px", outline: "none", fontFamily: "inherit",
                    transition: "border 0.2s", boxSizing: "border-box",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#f97316")}
                  onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
                />
              </div>

              {/* State ID */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">State *</label>
                <select
                  name="stateId"
                  value={formData.stateId}
                  onChange={handleChange}
                  required
                  style={{
                    width: "100%", padding: "10px 12px",
                    border: "1px solid #e2e8f0", borderRadius: "10px",
                    fontSize: "13px", outline: "none", fontFamily: "inherit",
                    transition: "border 0.2s", boxSizing: "border-box",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#f97316")}
                  onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
                >
                  <option value="">Select State</option>
                  {states.map(s => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* District ID */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">District *</label>
                <select
                  name="districtId"
                  value={formData.districtId}
                  onChange={handleChange}
                  required
                  style={{
                    width: "100%", padding: "10px 12px",
                    border: "1px solid #e2e8f0", borderRadius: "10px",
                    fontSize: "13px", outline: "none", fontFamily: "inherit",
                    transition: "border 0.2s", boxSizing: "border-box",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#f97316")}
                  onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
                >
                  <option value="">Select District</option>
                  {districts.map(d => (
                    <option key={d._id} value={d._id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Address */}
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Address</label>
                <input
                  type="text"
                  name="address"
                  placeholder="Enter full address"
                  value={formData.address}
                  onChange={handleChange}
                  style={{
                    width: "100%", padding: "10px 12px",
                    border: "1px solid #e2e8f0", borderRadius: "10px",
                    fontSize: "13px", outline: "none", fontFamily: "inherit",
                    transition: "border 0.2s", boxSizing: "border-box",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#f97316")}
                  onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
                />
              </div>

              {/* Buttons */}
              <div className="col-span-2 flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setOpenModal(false)}
                  className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-xl text-sm font-semibold text-gray-600 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    background: "linear-gradient(135deg, #f97316, #fb923c)",
                    color: "white",
                    border: "none",
                    borderRadius: "12px",
                    padding: "10px 16px",
                    fontWeight: "600",
                    fontSize: "14px",
                    cursor: "pointer",
                    boxShadow: "0 4px 14px rgba(249,115,22,0.35)",
                    transition: "opacity 0.2s",
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.opacity = "0.88")}
                  onMouseOut={(e) => (e.currentTarget.style.opacity = "1")}
                >
                  Create Hospital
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

export default Hospital;