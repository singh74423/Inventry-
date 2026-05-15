import { useEffect, useState } from "react"
import { FaExchangeAlt, FaSpinner, FaCheckCircle, FaTimesCircle, FaClock } from "react-icons/fa"
import Header from "../../components/Header"
import Sidebar from "../../components/Sidebar"
// import DistrictSidebar from "../../components/DistrictSidebar"

// ─── Modal Component ───────────────────────────────────────────────────────────
function Modal({ modal, onClose }) {
  if (!modal) return null

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      style={{
        position: "fixed", inset: 0,
        background: "rgba(10,15,35,0.55)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 1000,
        animation: "fadeIn .2s ease"
      }}
    >
      <div style={{
        background: "#fff",
        borderRadius: 18,
        padding: 28,
        width: "min(600px, 90vw)",
        maxHeight: "80vh",
        overflowY: "auto",
        border: "1px solid #e4e8f0",
        animation: "slideUp .2s ease"
      }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 42, height: 42, borderRadius: 10,
              background: modal.iconBg,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18
            }}>
              {modal.icon}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16, color: "#1a2035", fontFamily: "'Syne', sans-serif" }}>
                {modal.title}
              </div>
              <div style={{ fontSize: 11, color: "#7b8aab", marginTop: 2 }}>
                {modal.sub}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 28, height: 28, borderRadius: 8,
              background: "#f4f6fb", border: "1px solid #e4e8f0",
              cursor: "pointer", fontSize: 13, color: "#7b8aab",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}
          >✕</button>
        </div>

        <div style={{
          background: "#f4f6fb", borderRadius: 12,
          padding: "20px 16px", textAlign: "center", marginBottom: 16
        }}>
          <div style={{ fontSize: 36, fontWeight: 700, color: modal.color }}>
            {modal.value ?? "—"}
          </div>
          <div style={{ fontSize: 11, color: "#7b8aab", textTransform: "uppercase", letterSpacing: ".4px", marginTop: 4 }}>
            {modal.title}
          </div>
        </div>

        {modal.body && modal.body}
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity:0 } to { opacity:1 } }
        @keyframes slideUp { from { transform:translateY(14px) scale(.97) } to { transform:translateY(0) scale(1) } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
      `}</style>
    </div>
  )
}

// ─── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon, iconBg, color, accentColor, onClick }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "#fff",
        borderRadius: 16,
        border: "1px solid #e4e8f0",
        padding: "20px 18px",
        cursor: "pointer",
        position: "relative",
        overflow: "hidden",
        transition: "transform .18s, box-shadow .18s",
        transform: hovered ? "translateY(-3px)" : "translateY(0)",
        boxShadow: hovered ? "0 8px 24px rgba(0,0,0,.09)" : "none",
      }}
    >
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 3,
        borderRadius: "16px 16px 0 0",
        background: accentColor
      }} />

      <div style={{
        width: 38, height: 38, borderRadius: 10,
        background: iconBg,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 16, marginBottom: 14
      }}>
        {icon}
      </div>

      <div style={{ fontSize: 10, color: "#7b8aab", fontWeight: 600, letterSpacing: ".5px", textTransform: "uppercase", marginBottom: 6 }}>
        {label}
      </div>
      <div style={{ fontSize: 30, fontWeight: 700, color: color, lineHeight: 1 }}>
        {value ?? "—"}
      </div>
    </div>
  )
}

// ─── Main Dashboard ────────────────────────────────────────────────────────────
function DistrictApproverDashboard() {
  const [transfers, setTransfers] = useState([])
  const [summary, setSummary] = useState({})
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)
  const [modal, setModal] = useState(null)
  const [apiError, setApiError] = useState(null)

  const token = localStorage.getItem("token")
  const districtId = localStorage.getItem("districtId")

  // Fetch transfers from API - Using full URL
  const fetchTransfers = async () => {
    try {
      setLoading(true)
      setApiError(null)
      
      // Full URL with port 5001 (change to 5000 if your backend runs on 5000)
      const url = "http://localhost:5001/api/transfers"
      
      console.log("Fetching from URL:", url)
      console.log("Token exists:", !!token)
      
      const res = await fetch(url, {
        method: "GET",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      })

      console.log("Response status:", res.status)

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }

      const data = await res.json()
      console.log("API Response data:", data)
      
      let transfersArray = []
      if (Array.isArray(data)) {
        transfersArray = data
      } else if (data.data && Array.isArray(data.data)) {
        transfersArray = data.data
      } else if (data.transfers && Array.isArray(data.transfers)) {
        transfersArray = data.transfers
      } else {
        transfersArray = []
      }

      console.log("Transfers array:", transfersArray)
      setTransfers(transfersArray)

      const pending = transfersArray.filter(t => t.status === "PENDING").length
      const approved = transfersArray.filter(t => t.status === "APPROVED").length
      const rejected = transfersArray.filter(t => t.status === "REJECTED").length
      const dispatched = transfersArray.filter(t => t.status === "DISPATCHED").length
      const completed = transfersArray.filter(t => t.status === "COMPLETED").length

      setSummary({ 
        pending, 
        approved, 
        rejected, 
        dispatched,
        completed,
        total: transfersArray.length 
      })

    } catch (err) {
      console.error("Error fetching transfers:", err)
      setApiError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      fetchTransfers()
    } else {
      setLoading(false)
      setApiError("No authentication token found. Please login again.")
    }
  }, [token])

  // Approve transfer - District Approve endpoint
  const handleApprove = async (id) => {
    setActionLoading(id)
    try {
      const url = `http://localhost:5001/api/transfers/district-approve/${id}`
      console.log("Approving at URL:", url)
      
      const res = await fetch(url, {
        method: "PUT",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      })

      console.log("Approve response status:", res.status)

      if (res.ok) {
        await fetchTransfers()
        alert("Transfer approved successfully!")
      } else {
        const error = await res.json()
        console.error("Approve failed:", error)
        alert(error.message || "Failed to approve transfer")
      }
    } catch (err) {
      console.error("Error approving transfer:", err)
      alert("Network error while approving")
    } finally {
      setActionLoading(null)
    }
  }

  // Reject transfer
  const handleReject = async (id) => {
    setActionLoading(id)
    try {
      const url = `http://localhost:5001/api/transfers/${id}/reject`
      console.log("Rejecting at URL:", url)
      
      const res = await fetch(url, {
        method: "PUT",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ reason: "Rejected by district approver" })
      })

      console.log("Reject response status:", res.status)

      if (res.ok) {
        await fetchTransfers()
        alert("Transfer rejected successfully!")
      } else {
        const error = await res.json()
        console.error("Reject failed:", error)
        alert(error.message || "Failed to reject transfer")
      }
    } catch (err) {
      console.error("Error rejecting transfer:", err)
      alert("Network error while rejecting")
    } finally {
      setActionLoading(null)
    }
  }

  // Modal body renderer
  const renderTransferTable = (filteredTransfers) => {
    if (filteredTransfers.length === 0) {
      return (
        <div style={{ textAlign: "center", padding: "40px 20px", color: "#7b8aab" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
          <p>No records found</p>
        </div>
      )
    }

    return (
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: "10px 8px", color: "#7b8aab", fontSize: 10, textTransform: "uppercase", letterSpacing: ".4px", borderBottom: "1px solid #e4e8f0" }}>Medicine</th>
              <th style={{ textAlign: "left", padding: "10px 8px", color: "#7b8aab", fontSize: 10, textTransform: "uppercase", letterSpacing: ".4px", borderBottom: "1px solid #e4e8f0" }}>From Hospital</th>
              <th style={{ textAlign: "left", padding: "10px 8px", color: "#7b8aab", fontSize: 10, textTransform: "uppercase", letterSpacing: ".4px", borderBottom: "1px solid #e4e8f0" }}>To Hospital</th>
              <th style={{ textAlign: "left", padding: "10px 8px", color: "#7b8aab", fontSize: 10, textTransform: "uppercase", letterSpacing: ".4px", borderBottom: "1px solid #e4e8f0" }}>Quantity</th>
              <th style={{ textAlign: "left", padding: "10px 8px", color: "#7b8aab", fontSize: 10, textTransform: "uppercase", letterSpacing: ".4px", borderBottom: "1px solid #e4e8f0" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransfers.map((t) => (
              <tr key={t._id}>
                <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0", color: "#1a2035" }}>
                  {t.medicine?.medicineName || t.medicineName || t.medicine?.name || "N/A"}
                </td>
                <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0", color: "#1a2035" }}>
                  {t.fromHospital?.name || t.fromHospital || "N/A"}
                </td>
                <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0", color: "#1a2035" }}>
                  {t.toHospital?.name || t.toHospital || "N/A"}
                </td>
                <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0", color: "#1a2035" }}>
                  {t.quantity}
                </td>
                <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0" }}>
                  <span style={{
                    background: t.status === "APPROVED" ? "#f0fdf4" : t.status === "REJECTED" ? "#fef2f2" : "#fff7ed",
                    color: t.status === "APPROVED" ? "#16a34a" : t.status === "REJECTED" ? "#dc2626" : "#ea580c",
                    padding: "2px 10px", borderRadius: 20, fontSize: 10, fontWeight: 500
                  }}>
                    {t.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  const openPendingModal = () => setModal({
    icon: <FaClock />, 
    iconBg: "#fff7ed", 
    color: "#ea580c",
    title: "Pending Transfers", 
    sub: "Transfer requests awaiting district approval",
    value: summary.pending ?? 0,
    body: renderTransferTable(transfers.filter(t => t.status === "PENDING"))
  })

  const openApprovedModal = () => setModal({
    icon: <FaCheckCircle />, 
    iconBg: "#f0fdf4", 
    color: "#16a34a",
    title: "Approved Transfers", 
    sub: "Successfully approved transfers",
    value: summary.approved ?? 0,
    body: renderTransferTable(transfers.filter(t => t.status === "APPROVED"))
  })

  const openRejectedModal = () => setModal({
    icon: <FaTimesCircle />, 
    iconBg: "#fef2f2", 
    color: "#dc2626",
    title: "Rejected Transfers", 
    sub: "Rejected transfer requests",
    value: summary.rejected ?? 0,
    body: renderTransferTable(transfers.filter(t => t.status === "REJECTED"))
  })

  const openTotalModal = () => setModal({
    icon: <FaExchangeAlt />, 
    iconBg: "#eff6ff", 
    color: "#2563eb",
    title: "All Transfers", 
    sub: "Complete transfer history",
    value: summary.total ?? 0,
    body: renderTransferTable(transfers)
  })

  // Status badge component
  const StatusBadge = ({ status }) => {
    const config = {
      PENDING: { bg: "#fff7ed", color: "#ea580c", icon: <FaClock size={10} /> },
      APPROVED: { bg: "#f0fdf4", color: "#16a34a", icon: <FaCheckCircle size={10} /> },
      REJECTED: { bg: "#fef2f2", color: "#dc2626", icon: <FaTimesCircle size={10} /> },
      DISPATCHED: { bg: "#eff6ff", color: "#3b82f6", icon: <FaExchangeAlt size={10} /> },
      COMPLETED: { bg: "#ecfdf5", color: "#059669", icon: <FaCheckCircle size={10} /> }
    }
    const style = config[status] || config.PENDING
    
    return (
      <span style={{ 
        background: style.bg, color: style.color, 
        padding: "4px 10px", borderRadius: 20, fontSize: 10, 
        fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 
      }}>
        {style.icon} {status}
      </span>
    )
  }

  const statCards = [
    { label: "Pending", value: summary.pending, icon: <FaClock />, iconBg: "#fff7ed", color: "#ea580c", accentColor: "#f97316", onClick: openPendingModal },
    { label: "Approved", value: summary.approved, icon: <FaCheckCircle />, iconBg: "#f0fdf4", color: "#16a34a", accentColor: "#22c55e", onClick: openApprovedModal },
    { label: "Rejected", value: summary.rejected, icon: <FaTimesCircle />, iconBg: "#fef2f2", color: "#dc2626", accentColor: "#ef4444", onClick: openRejectedModal },
    { label: "Total", value: summary.total, icon: <FaExchangeAlt />, iconBg: "#eff6ff", color: "#2563eb", accentColor: "#3b82f6", onClick: openTotalModal }
  ]

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Syne:wght@700&display=swap');
        body { font-family: 'DM Sans', sans-serif; }
        .dash-table tbody tr:hover td { background: #f8fafc; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #f1f1f1; border-radius: 10px; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}</style>

      <div style={{ display: "flex" }}>
        {/* <DistrictSidebar /> */}
        <Sidebar/>
        
        <div style={{ flex: 1, background: "#f8fafc", minHeight: "100vh" }}>
          <Header />
          
          <div style={{ padding: "28px 32px" }}>
            {/* Page Title */}
            <div style={{ marginBottom: 28 }}>
              <h1 style={{ 
                fontSize: 22, fontWeight: 700, color: "#0f172a",
                fontFamily: "'Syne', sans-serif", margin: 0, marginBottom: 6
              }}>
                District Approver Dashboard
              </h1>
              <p style={{ color: "#64748b", fontSize: 13, margin: 0 }}>
                Manage and approve medicine transfer requests across your district
              </p>
            </div>

            {/* Error Banner */}
            {apiError && (
              <div style={{
                background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 12,
                padding: "12px 16px", marginBottom: 20, display: "flex", alignItems: "center", gap: 10
              }}>
                <FaTimesCircle style={{ color: "#dc2626", fontSize: 14 }} />
                <span style={{ color: "#991b1b", fontSize: 12 }}>{apiError}</span>
                <button 
                  onClick={fetchTransfers}
                  style={{ marginLeft: "auto", background: "#dc2626", color: "white", border: "none", borderRadius: 6, padding: "4px 12px", fontSize: 11, cursor: "pointer" }}
                >
                  Retry
                </button>
              </div>
            )}

            {/* No Token Error */}
            {!token && (
              <div style={{
                background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 12,
                padding: "16px 20px", marginBottom: 20, textAlign: "center"
              }}>
                <FaTimesCircle style={{ color: "#dc2626", fontSize: 20, marginBottom: 8 }} />
                <p style={{ color: "#991b1b", margin: 0 }}>Please login to access this page</p>
                <button 
                  onClick={() => window.location.href = "/login"}
                  style={{ marginTop: 12, background: "#dc2626", color: "white", border: "none", borderRadius: 8, padding: "8px 20px", fontSize: 12, cursor: "pointer" }}
                >
                  Go to Login
                </button>
              </div>
            )}

            {/* Stats Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
              {statCards.map((card, idx) => (
                <StatCard key={idx} {...card} />
              ))}
            </div>

            {/* Transfer Table */}
            <div style={{
              background: "#fff", borderRadius: 20,
              border: "1px solid #e2e8f0", overflow: "hidden",
              boxShadow: "0 1px 3px rgba(0,0,0,0.05)"
            }}>
              <div style={{ 
                padding: "18px 24px", borderBottom: "1px solid #e2e8f0",
                display: "flex", alignItems: "center", gap: 10
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 10,
                  background: "#f3e8ff", display: "flex", alignItems: "center",
                  justifyContent: "center", color: "#9333ea"
                }}>
                  <FaExchangeAlt size={14} />
                </div>
                <h2 style={{ fontWeight: 600, fontSize: 15, color: "#0f172a", margin: 0 }}>
                  Transfer Requests
                </h2>
                {!loading && transfers.length > 0 && (
                  <span style={{ 
                    marginLeft: "auto", background: "#f1f5f9", padding: "2px 10px", 
                    borderRadius: 20, fontSize: 11, color: "#64748b"
                  }}>
                    {transfers.length} requests
                  </span>
                )}
              </div>

              <div style={{ overflowX: "auto", padding: "0 24px 24px 24px" }}>
                {loading ? (
                  <div style={{ textAlign: "center", padding: "60px 20px" }}>
                    <div style={{ width: 32, height: 32, border: "2px solid #e2e8f0", borderTopColor: "#e68a5e", borderRadius: "50%", margin: "0 auto 12px", animation: "spin 1s linear infinite" }} />
                    <p style={{ color: "#64748b", fontSize: 13 }}>Loading transfer requests...</p>
                  </div>
                ) : transfers.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "60px 20px" }}>
                    <div style={{ fontSize: 56, marginBottom: 12 }}>📦</div>
                    <p style={{ color: "#64748b", fontSize: 14, margin: 0 }}>No transfer requests found</p>
                    <p style={{ color: "#94a3b8", fontSize: 12, marginTop: 6 }}>When hospitals request transfers, they will appear here</p>
                  </div>
                ) : (
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
                        <th style={{ textAlign: "left", padding: "14px 8px", color: "#64748b", fontSize: 11, textTransform: "uppercase", letterSpacing: ".5px", fontWeight: 600 }}>Medicine</th>
                        <th style={{ textAlign: "left", padding: "14px 8px", color: "#64748b", fontSize: 11, textTransform: "uppercase", letterSpacing: ".5px", fontWeight: 600 }}>From Hospital</th>
                        <th style={{ textAlign: "left", padding: "14px 8px", color: "#64748b", fontSize: 11, textTransform: "uppercase", letterSpacing: ".5px", fontWeight: 600 }}>To Hospital</th>
                        <th style={{ textAlign: "left", padding: "14px 8px", color: "#64748b", fontSize: 11, textTransform: "uppercase", letterSpacing: ".5px", fontWeight: 600 }}>Quantity</th>
                        <th style={{ textAlign: "left", padding: "14px 8px", color: "#64748b", fontSize: 11, textTransform: "uppercase", letterSpacing: ".5px", fontWeight: 600 }}>Status</th>
                        <th style={{ textAlign: "left", padding: "14px 8px", color: "#64748b", fontSize: 11, textTransform: "uppercase", letterSpacing: ".5px", fontWeight: 600 }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transfers.map((t) => (
                        <tr key={t._id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "14px 8px", color: "#0f172a", fontWeight: 500 }}>
                            {t.medicine?.medicineName || t.medicineName || t.medicine?.name || "N/A"}
                          </td>
                          <td style={{ padding: "14px 8px", color: "#334155" }}>
                            {t.fromHospital?.name || t.fromHospital || "N/A"}
                          </td>
                          <td style={{ padding: "14px 8px", color: "#334155" }}>
                            {t.toHospital?.name || t.toHospital || "N/A"}
                          </td>
                          <td style={{ padding: "14px 8px", color: "#334155", fontWeight: 500 }}>
                            {t.quantity}
                          </td>
                          <td style={{ padding: "14px 8px" }}>
                            <StatusBadge status={t.status} />
                          </td>
                          <td style={{ padding: "14px 8px" }}>
                            {t.status === "PENDING" && (
                              <div style={{ display: "flex", gap: 8 }}>
                                <button
                                  onClick={() => handleApprove(t._id)}
                                  disabled={actionLoading === t._id}
                                  style={{
                                    background: "#10b981", color: "#fff",
                                    border: "none", borderRadius: 8,
                                    padding: "6px 16px", fontSize: 11,
                                    fontWeight: 600, cursor: "pointer",
                                    opacity: actionLoading === t._id ? 0.6 : 1
                                  }}
                                  onMouseEnter={e => e.target.style.background = "#059669"}
                                  onMouseLeave={e => e.target.style.background = "#10b981"}
                                >
                                  {actionLoading === t._id ? "..." : "Approve"}
                                </button>
                                <button
                                  onClick={() => handleReject(t._id)}
                                  disabled={actionLoading === t._id}
                                  style={{
                                    background: "#ef4444", color: "#fff",
                                    border: "none", borderRadius: 8,
                                    padding: "6px 16px", fontSize: 11,
                                    fontWeight: 600, cursor: "pointer",
                                    opacity: actionLoading === t._id ? 0.6 : 1
                                  }}
                                  onMouseEnter={e => e.target.style.background = "#dc2626"}
                                  onMouseLeave={e => e.target.style.background = "#ef4444"}
                                >
                                  {actionLoading === t._id ? "..." : "Reject"}
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* Footer */}
            <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid #e2e8f0", textAlign: "center" }}>
              <p style={{ color: "#94a3b8", fontSize: 11 }}>Version 2.0.0 | © 2024 MediTrack - District Approver Portal</p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      <Modal modal={modal} onClose={() => setModal(null)} />
    </>
  )
}

export default DistrictApproverDashboard