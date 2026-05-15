import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

const ITEMS_PER_PAGE = 10;

// ── Pagination Component ──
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

const Medicine = () => {
  const [medicines, setMedicines] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const [form, setForm] = useState({
    medicineCode: "",
    medicineName: "",
    genericName: "",
    brandName: "",
    category: "",
    dosageForm: "",
    strength: "",
    unitOfMeasure: "",
    packSize: "",
    minStockLevel: "",
    reorderLevel: "",
    maxStockLevel: ""
  });

  const token = localStorage.getItem("token");

  // ── Paginated slice ──
  const paginatedMedicines = medicines.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const fetchMedicines = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/medicines");
      setMedicines(res.data.data || res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const resetForm = () => {
    setForm({
      medicineCode: "",
      medicineName: "",
      genericName: "",
      brandName: "",
      category: "",
      dosageForm: "",
      strength: "",
      unitOfMeasure: "",
      packSize: "",
      minStockLevel: "",
      reorderLevel: "",
      maxStockLevel: ""
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/medicines", form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchMedicines();
      resetForm();
      setOpenModal(false);
      setCurrentPage(1);
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    }
  };

  // Stat cards
  const categories = [...new Set(medicines.map(m => m.category).filter(Boolean))];
  const statCards = [
    { label: "Total Medicines", value: medicines.length, color: "#f97316", bg: "#fff7ed", icon: "💊" },
    { label: "Categories", value: categories.length, color: "#3b82f6", bg: "#eff6ff", icon: "🗂️" },
    { label: "Total Stock", value: medicines.reduce((sum, m) => sum + (Number(m.maxStockLevel) || 0), 0), color: "#22c55e", bg: "#f0fdf4", icon: "📦" },
  ];

  // Input style helper
  const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
    fontSize: "13px",
    outline: "none",
    fontFamily: "inherit",
    transition: "border 0.2s",
    boxSizing: "border-box",
    color: "#0f172a",
  };

  const labelStyle = {
    display: "block",
    fontSize: "11px",
    fontWeight: "600",
    color: "#94a3b8",
    marginBottom: "6px",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  };

  return (
    <div className="flex">
      <Sidebar />

      <div className="flex-1 bg-gray-100 min-h-screen">
        <Header />

        <div className="p-6">

          {/* ── Page Header ── */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Medicine Management</h2>
              <p className="text-sm text-gray-500 mt-0.5">Manage and track all medicines in inventory</p>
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
              Add Medicine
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
                <h3 className="font-bold text-gray-800 text-lg">Medicine List</h3>
                <p className="text-xs text-gray-400 mt-0.5">{medicines.length} medicines in inventory</p>
              </div>
              <span className="text-2xl">💊</span>
            </div>

            {loading ? (
              <div className="py-16 text-center text-gray-400">
                <div style={{
                  width: 40, height: 40,
                  border: "3px solid #f1f5f9",
                  borderTop: "3px solid #f97316",
                  borderRadius: "50%",
                  margin: "0 auto 16px",
                  animation: "spin 1s linear infinite",
                }} />
                Loading medicines...
              </div>
            ) : (
              <>
                <table className="w-full">
                  <thead>
                    <tr style={{ background: "#fff7ed" }}>
                      <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">#</th>
                      <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Code</th>
                      <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Medicine Name</th>
                      <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Generic</th>
                      <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Brand</th>
                      <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Category</th>
                      <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Stock Levels</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedMedicines.length > 0 ? (
                      paginatedMedicines.map((m, i) => {
                        const globalIndex = (currentPage - 1) * ITEMS_PER_PAGE + i + 1;
                        return (
                          <tr key={m._id || i} className="border-b border-gray-50 hover:bg-orange-50 transition-colors">
                            <td className="py-3.5 px-6 text-sm text-gray-400">{globalIndex}</td>
                            <td className="py-3.5 px-6">
                              <span
                                className="text-xs font-semibold px-2.5 py-1 rounded-full"
                                style={{ color: "#f97316", background: "#fff7ed" }}
                              >
                                {m.medicineCode || "—"}
                              </span>
                            </td>
                            <td className="py-3.5 px-6 text-sm font-semibold text-gray-800">
                              <div className="flex items-center gap-2">
                                <div
                                  className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                                  style={{ background: "#fff7ed", color: "#f97316" }}
                                >
                                  {m.medicineName?.charAt(0)?.toUpperCase() || "M"}
                                </div>
                                {m.medicineName || "—"}
                              </div>
                            </td>
                            <td className="py-3.5 px-6 text-sm text-gray-600">{m.genericName || "—"}</td>
                            <td className="py-3.5 px-6 text-sm text-gray-600">{m.brandName || "—"}</td>
                            <td className="py-3.5 px-6 text-sm text-gray-600">{m.category || "—"}</td>
                            <td className="py-3.5 px-6 text-sm text-gray-500">
                              <span className="flex items-center gap-1.5 text-xs">
                                <span style={{ color: "#22c55e", fontWeight: 600 }}>Min: {m.minStockLevel || 0}</span>
                                <span className="text-gray-300">|</span>
                                <span style={{ color: "#f97316", fontWeight: 600 }}>Re: {m.reorderLevel || 0}</span>
                                <span className="text-gray-300">|</span>
                                <span style={{ color: "#3b82f6", fontWeight: 600 }}>Max: {m.maxStockLevel || 0}</span>
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="7" className="py-16 text-center">
                          <div className="text-4xl mb-3">💊</div>
                          <p className="text-gray-500 font-medium">No medicines found</p>
                          <p className="text-xs text-gray-400 mt-1">Click "Add Medicine" to add your first medicine</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                <Pagination
                  total={medicines.length}
                  currentPage={currentPage}
                  onPageChange={setCurrentPage}
                  accentColor="#f97316"
                />
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Modal — via Portal so it renders above everything ── */}
      {openModal && createPortal((
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 99999,
            backdropFilter: "blur(4px)",
          }}
          onClick={() => setOpenModal(false)}
        >
          <div
            style={{
              background: "white",
              borderRadius: "20px",
              width: "90%",
              maxWidth: "760px",
              zIndex: 100000,
              position: "relative",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 25px 60px rgba(0,0,0,0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{
              padding: "20px 28px",
              borderBottom: "1px solid #f1f5f9",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              position: "sticky",
              top: 0,
              background: "white",
              borderRadius: "20px 20px 0 0",
              zIndex: 1,
            }}>
              <div>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: 0 }}>Add Medicine</h3>
                <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>Fill in the details to add a new medicine</p>
              </div>
              <button
                onClick={() => setOpenModal(false)}
                style={{
                  width: 32, height: 32, borderRadius: 8,
                  border: "none", background: "#f1f5f9",
                  cursor: "pointer", fontSize: 16, color: "#94a3b8",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "background 0.2s",
                }}
                onMouseOver={(e) => e.currentTarget.style.background = "#e2e8f0"}
                onMouseOut={(e) => e.currentTarget.style.background = "#f1f5f9"}
              >✕</button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} style={{ padding: "24px 28px" }}>

              {/* Section: Basic Info */}
              <p style={{ fontSize: 11, fontWeight: 700, color: "#f97316", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
                Basic Information
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 20 }}>
                <div>
                  <label style={labelStyle}>medicineCode *</label>
                  <input name="medicineCode" placeholder='e.g. "009"' value={form.medicineCode} onChange={handleChange} required style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = "#f97316"}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"} />
                </div>
                <div>
                  <label style={labelStyle}>medicineName *</label>
                  <input name="medicineName" placeholder='e.g. "Zoloo"' value={form.medicineName} onChange={handleChange} required style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = "#f97316"}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"} />
                </div>
                <div>
                  <label style={labelStyle}>genericName</label>
                  <input name="genericName" placeholder='e.g. "ZOOOO"' value={form.genericName} onChange={handleChange} style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = "#f97316"}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"} />
                </div>
                <div>
                  <label style={labelStyle}>brandName</label>
                  <input name="brandName" placeholder='e.g. "Test Brand"' value={form.brandName} onChange={handleChange} style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = "#f97316"}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"} />
                </div>
                <div>
                  <label style={labelStyle}>category</label>
                  <input name="category" placeholder='e.g. "Tablet"' value={form.category} onChange={handleChange} style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = "#f97316"}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"} />
                </div>
                <div>
                  <label style={labelStyle}>dosageForm</label>
                  <input name="dosageForm" placeholder='e.g. "Tablet"' value={form.dosageForm} onChange={handleChange} style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = "#f97316"}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"} />
                </div>
              </div>

              {/* Section: Details */}
              <p style={{ fontSize: 11, fontWeight: 700, color: "#f97316", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
                Dosage & Packaging
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 20 }}>
                <div>
                  <label style={labelStyle}>strength</label>
                  <input name="strength" placeholder='e.g. "500mg"' value={form.strength} onChange={handleChange} style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = "#f97316"}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"} />
                </div>
                <div>
                  <label style={labelStyle}>unitOfMeasure</label>
                  <input name="unitOfMeasure" placeholder='e.g. "Strip"' value={form.unitOfMeasure} onChange={handleChange} style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = "#f97316"}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"} />
                </div>
                <div>
                  <label style={labelStyle}>packSize</label>
                  <input type="number" name="packSize" placeholder="e.g. 100" value={form.packSize} onChange={handleChange} style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = "#f97316"}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"} />
                </div>
              </div>

              {/* Section: Stock Levels */}
              <p style={{ fontSize: 11, fontWeight: 700, color: "#f97316", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
                Stock Levels
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 28 }}>
                <div>
                  <label style={labelStyle}>minStockLevel</label>
                  <input type="number" name="minStockLevel" placeholder="e.g. 89" value={form.minStockLevel} onChange={handleChange} style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = "#22c55e"}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"} />
                </div>
                <div>
                  <label style={labelStyle}>reorderLevel</label>
                  <input type="number" name="reorderLevel" placeholder="e.g. 50" value={form.reorderLevel} onChange={handleChange} style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = "#f97316"}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"} />
                </div>
                <div>
                  <label style={labelStyle}>maxStockLevel</label>
                  <input type="number" name="maxStockLevel" placeholder="e.g. 500" value={form.maxStockLevel} onChange={handleChange} style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = "#3b82f6"}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"} />
                </div>
              </div>

              {/* Buttons */}
              <div style={{ display: "flex", gap: 12 }}>
                <button
                  type="button"
                  onClick={() => { setOpenModal(false); resetForm(); }}
                  style={{
                    flex: 1, padding: "11px 16px",
                    background: "#f1f5f9", border: "none",
                    borderRadius: "12px", fontSize: "14px",
                    fontWeight: "600", color: "#64748b",
                    cursor: "pointer", fontFamily: "inherit",
                    transition: "background 0.2s",
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = "#e2e8f0"}
                  onMouseOut={(e) => e.currentTarget.style.background = "#f1f5f9"}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 1, padding: "11px 16px",
                    background: "linear-gradient(135deg, #f97316, #fb923c)",
                    border: "none", borderRadius: "12px",
                    fontSize: "14px", fontWeight: "600",
                    color: "white", cursor: "pointer",
                    fontFamily: "inherit",
                    boxShadow: "0 4px 14px rgba(249,115,22,0.35)",
                    transition: "opacity 0.2s",
                  }}
                  onMouseOver={(e) => e.currentTarget.style.opacity = "0.88"}
                  onMouseOut={(e) => e.currentTarget.style.opacity = "1"}
                >
                  Add Medicine
                </button>
              </div>
            </form>
          </div>
        </div>
      ), document.body)}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Medicine;