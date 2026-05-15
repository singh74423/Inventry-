import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

const ITEMS_PER_PAGE = 10;

// ── Reusable Pagination Component ──
const Pagination = ({ total, currentPage, onPageChange, accentColor = "#ef4444" }) => {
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

const Alerts = () => {
  const [expired, setExpired] = useState([]);
  const [nearExpiry, setNearExpiry] = useState([]);
  const [activeTab, setActiveTab] = useState("expired");
  const [loading, setLoading] = useState(false);

  // ── Pagination State ──
  const [expiredPage, setExpiredPage] = useState(1);
  const [nearPage, setNearPage] = useState(1);

  const token = localStorage.getItem("token");

useEffect(() => {
  fetchAlerts();
}, []);

  // Reset pages when tab changes
  useEffect(() => {
    setExpiredPage(1);
    setNearPage(1);
  }, [activeTab]);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const expRes = await axios.get("http://localhost:5000/api/expiry/expired", config);
      const nearRes = await axios.get("http://localhost:5000/api/expiry/near", config);

      setExpired(expRes.data?.data || expRes.data || []);
      setNearExpiry(nearRes.data?.data || nearRes.data || []);
    } catch (error) {
      console.error(error);
      setExpired([]);
      setNearExpiry([]);
    } finally {
      setLoading(false);
    }
  };

  // ── Paginated slices ──
  const paginatedExpired = expired.slice((expiredPage - 1) * ITEMS_PER_PAGE, expiredPage * ITEMS_PER_PAGE);
  const paginatedNearExpiry = nearExpiry.slice((nearPage - 1) * ITEMS_PER_PAGE, nearPage * ITEMS_PER_PAGE);

  const getDaysLeft = (date) => {
    const today = new Date();
    const exp = new Date(date);
    return Math.floor((exp - today) / (1000 * 60 * 60 * 24));
  };

  const tabs = [
    { id: "expired", label: "Expired", icon: "🔴" },
    { id: "near", label: "Near Expiry", icon: "🟠" },
  ];

  const statCards = [
    { label: "Expired Medicines", value: expired.length, color: "#dc2626", bg: "#fff1f2", icon: "🔴" },
    { label: "Near Expiry", value: nearExpiry.length, color: "#f97316", bg: "#fff7ed", icon: "🟠" },
  ];

  const activeColor = activeTab === "near" ? "#f97316" : "#dc2626";
  const activeGradient = activeTab === "near"
    ? "linear-gradient(135deg, #f97316, #fb923c)"
    : "linear-gradient(135deg, #dc2626, #ef4444)";
  const activeGlow = activeTab === "near"
    ? "0 4px 12px rgba(249,115,22,0.3)"
    : "0 4px 12px rgba(220,38,38,0.3)";

  return (
    <div className="flex">
      <Sidebar />

      <div className="flex-1 bg-gray-100 min-h-screen">
        <Header />

        <div className="p-6">

          {/* ── Page Header ── */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Alerts</h2>
              <p className="text-sm text-gray-500 mt-0.5">Real-time expiry monitoring</p>
            </div>
            <div className="flex items-center gap-2 bg-white border border-gray-100 rounded-xl px-4 py-2 shadow-sm">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
              </span>
              {/* <span className="text-xs font-semibold text-gray-500">Live • refreshes every 5s</span> */}
            </div>
          </div>

          {/* ── Stat Cards ── */}
          <div className="grid grid-cols-2 gap-4 mb-6">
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

          {/* ── Tabs ── */}
          <div className="flex gap-2 mb-5">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
                style={
                  activeTab === tab.id
                    ? { background: activeGradient, color: "white", boxShadow: activeGlow }
                    : { background: "white", color: "#64748b", border: "1px solid #e2e8f0" }
                }
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* ── EXPIRED ── */}
          {activeTab === "expired" && (
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-800 text-lg">Expired Medicines</h3>
                  <p className="text-xs text-gray-400 mt-0.5">{expired.length} medicines have expired</p>
                </div>
                <span className="text-2xl">🔴</span>
              </div>

              {loading ? (
                <div className="py-16 text-center text-gray-400">Loading...</div>
              ) : (
                <>
                  <table className="w-full">
                    <thead>
                      <tr style={{ background: "#fef2f2" }}>
                        <th className="py-3 px-6 text-left text-xs font-bold text-red-400 uppercase tracking-wider">#</th>
                        <th className="py-3 px-6 text-left text-xs font-bold text-red-400 uppercase tracking-wider">Medicine</th>
                        <th className="py-3 px-6 text-left text-xs font-bold text-red-400 uppercase tracking-wider">Expiry Date</th>
                        <th className="py-3 px-6 text-left text-xs font-bold text-red-400 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedExpired.length > 0 ? (
                        paginatedExpired.map((item, i) => {
                          const globalIndex = (expiredPage - 1) * ITEMS_PER_PAGE + i + 1;
                          return (
                            <tr key={i} className="border-b border-gray-50 hover:bg-red-50 transition-colors">
                              <td className="py-3.5 px-6 text-sm text-gray-400">{globalIndex}</td>
                              <td className="py-3.5 px-6 text-sm font-medium text-gray-700">
                                {item.medicine?.medicineName || "Unknown"}
                              </td>
                              <td className="py-3.5 px-6 text-sm text-gray-600">
                                {new Date(item.expiryDate).toDateString()}
                              </td>
                              <td className="py-3.5 px-6">
                                <span
                                  className="text-xs font-semibold px-2.5 py-1 rounded-full"
                                  style={{ color: "#dc2626", background: "#fef2f2" }}
                                >
                                  🔴 Expired
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="4" className="py-12 text-center text-gray-400">No expired medicines</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  <Pagination
                    total={expired.length}
                    currentPage={expiredPage}
                    onPageChange={setExpiredPage}
                    accentColor="#dc2626"
                  />
                </>
              )}
            </div>
          )}

          {/* ── NEAR EXPIRY ── */}
          {activeTab === "near" && (
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-800 text-lg">Near Expiry Medicines</h3>
                  <p className="text-xs text-gray-400 mt-0.5">{nearExpiry.length} medicines expiring soon</p>
                </div>
                <span className="text-2xl">🟠</span>
              </div>

              {loading ? (
                <div className="py-16 text-center text-gray-400">Loading...</div>
              ) : (
                <>
                  <table className="w-full">
                    <thead>
                      <tr style={{ background: "#fff7ed" }}>
                        <th className="py-3 px-6 text-left text-xs font-bold text-orange-400 uppercase tracking-wider">#</th>
                        <th className="py-3 px-6 text-left text-xs font-bold text-orange-400 uppercase tracking-wider">Medicine</th>
                        <th className="py-3 px-6 text-left text-xs font-bold text-orange-400 uppercase tracking-wider">Expiry Date</th>
                        <th className="py-3 px-6 text-left text-xs font-bold text-orange-400 uppercase tracking-wider">Days Left</th>
                        <th className="py-3 px-6 text-left text-xs font-bold text-orange-400 uppercase tracking-wider">Urgency</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedNearExpiry.length > 0 ? (
                        paginatedNearExpiry.map((item, i) => {
                          const globalIndex = (nearPage - 1) * ITEMS_PER_PAGE + i + 1;
                          const days = getDaysLeft(item.expiryDate);
                          const isUrgent = days <= 7;
                          return (
                            <tr key={i} className="border-b border-gray-50 hover:bg-orange-50 transition-colors">
                              <td className="py-3.5 px-6 text-sm text-gray-400">{globalIndex}</td>
                              <td className="py-3.5 px-6 text-sm font-medium text-gray-700">
                                {item.medicine?.medicineName || "Unknown"}
                              </td>
                              <td className="py-3.5 px-6 text-sm text-gray-600">
                                {new Date(item.expiryDate).toDateString()}
                              </td>
                              <td className="py-3.5 px-6 text-sm font-bold" style={{ color: "#f97316" }}>
                                {days} days
                              </td>
                              <td className="py-3.5 px-6">
                                <span
                                  className="text-xs font-semibold px-2.5 py-1 rounded-full"
                                  style={
                                    isUrgent
                                      ? { color: "#dc2626", background: "#fef2f2" }
                                      : { color: "#f97316", background: "#fff7ed" }
                                  }
                                >
                                  {isUrgent ? "🔥 Urgent" : "⏳ Soon"}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="5" className="py-12 text-center text-gray-400">No near expiry medicines</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  <Pagination
                    total={nearExpiry.length}
                    currentPage={nearPage}
                    onPageChange={setNearPage}
                    accentColor="#f97316"
                  />
                </>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Alerts;