import { useEffect, useState } from "react"
import { FaExchangeAlt, FaHospital, FaBell, FaSpinner, FaTimesCircle, FaCheckCircle, FaClock, FaExclamationTriangle, FaBoxes } from "react-icons/fa"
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
        width: "min(650px, 90vw)",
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
function DistrictInventoryDashboard() {
  const [hospitals, setHospitals] = useState([])
  const [transfers, setTransfers] = useState([])
  const [batches, setBatches] = useState([])
  const [nearExpiryData, setNearExpiryData] = useState([])
  const [summary, setSummary] = useState({})
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [apiError, setApiError] = useState(null)

  const token = localStorage.getItem("token")
  const districtId = localStorage.getItem("districtId")

  // Fetch all hospitals in district
  const fetchHospitals = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/hospitals?districtId=${districtId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        let hospitalsArray = Array.isArray(data) ? data : (data.data || [])
        setHospitals(hospitalsArray)
        return hospitalsArray
      }
      return []
    } catch (err) {
      console.error("Error fetching hospitals:", err)
      return []
    }
  }

  // Fetch all batches in district
  const fetchBatches = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/batches?districtId=${districtId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        let batchesArray = Array.isArray(data) ? data : (data.data || [])
        setBatches(batchesArray)
        
        // Calculate stock summary per hospital
        const hospitalStockMap = {}
        batchesArray.forEach(batch => {
          const hospitalId = batch.hospitalId?._id || batch.hospitalId
          const qty = batch.availableQty || 0
          if (hospitalId) {
            if (!hospitalStockMap[hospitalId]) {
              hospitalStockMap[hospitalId] = { stock: 0, lowCount: 0, nearExpiryCount: 0 }
            }
            hospitalStockMap[hospitalId].stock += qty
            if (qty < 50) hospitalStockMap[hospitalId].lowCount++
            
            const expiryDate = new Date(batch.expiryDate)
            const today = new Date()
            const daysLeft = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24))
            if (daysLeft <= 30 && daysLeft > 0) {
              hospitalStockMap[hospitalId].nearExpiryCount++
            }
          }
        })
        
        return hospitalStockMap
      }
      return {}
    } catch (err) {
      console.error("Error fetching batches:", err)
      return {}
    }
  }

  // Fetch near expiry medicines
  const fetchNearExpiry = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/expiry/near?districtId=${districtId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        let expiryArray = data.data || []
        setNearExpiryData(expiryArray)
        return expiryArray.length
      }
      return 0
    } catch (err) {
      console.error("Error fetching near expiry:", err)
      return 0
    }
  }

  // Fetch all transfers
  const fetchTransfers = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/transfers?districtId=${districtId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        let transfersArray = Array.isArray(data) ? data : (data.data || [])
        setTransfers(transfersArray)
        
        const pending = transfersArray.filter(t => t.status === "PENDING").length
        return { pending, total: transfersArray.length }
      }
      return { pending: 0, total: 0 }
    } catch (err) {
      console.error("Error fetching transfers:", err)
      return { pending: 0, total: 0 }
    }
  }

  // Fetch low stock alerts
  const fetchLowStockAlerts = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/alerts/low-stock?districtId=${districtId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        return data.count || 0
      }
      return 0
    } catch (err) {
      console.error("Error fetching low stock alerts:", err)
      return 0
    }
  }

  // Load all dashboard data
  const fetchData = async () => {
    try {
      setLoading(true)
      setApiError(null)
      
      const [hospitalsList, nearExpiryCount, transferStats, lowStockCount] = await Promise.all([
        fetchHospitals(),
        fetchNearExpiry(),
        fetchTransfers(),
        fetchLowStockAlerts()
      ])
      
      const hospitalStockMap = await fetchBatches()
      
      // Enhance hospitals with stock data
      const enhancedHospitals = hospitalsList.map(hospital => ({
        ...hospital,
        stock: hospitalStockMap[hospital._id]?.stock || 0,
        low: (hospitalStockMap[hospital._id]?.lowCount || 0) > 0,
        nearExpiry: hospitalStockMap[hospital._id]?.nearExpiryCount || 0
      }))
      
      setHospitals(enhancedHospitals)
      
      setSummary({
        totalHospitals: hospitalsList.length,
        lowStock: lowStockCount,
        nearExpiry: nearExpiryCount,
        pendingTransfers: transferStats.pending,
        totalTransfers: transferStats.total,
        totalStock: Object.values(hospitalStockMap).reduce((sum, h) => sum + h.stock, 0)
      })
      
    } catch (err) {
      console.error("Error fetching district data:", err)
      setApiError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // ── Card click handlers ──────────────────────────────────────────────────────
  const openHospitalsModal = () => setModal({
    icon: <FaHospital />, iconBg: "#eff6ff", color: "#2563eb",
    title: "Total Hospitals", sub: "District-wide hospital count",
    value: summary.totalHospitals ?? 0,
    body: (
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
          <thead>
            <tr>
              {["Hospital Name", "Total Stock", "Low Stock", "Near Expiry"].map(h => (
                <th key={h} style={{ textAlign: "left", padding: "10px 8px", color: "#7b8aab", fontSize: 10, textTransform: "uppercase", borderBottom: "1px solid #e4e8f0" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {hospitals.map((h, i) => (
              <tr key={i}>
                <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0", color: "#1a2035", fontWeight: 500 }}>{h.name}</td>
                <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0", color: "#1a2035" }}>{h.stock?.toLocaleString() || 0}</td>
                <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0" }}>
                  {h.low ? (
                    <span style={{ background: "#fef2f2", color: "#dc2626", padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 500 }}>⚠ Low Stock</span>
                  ) : (
                    <span style={{ background: "#f0fdf4", color: "#16a34a", padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 500 }}>✓ Adequate</span>
                  )}
                </td>
                <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0", color: "#1a2035" }}>{h.nearExpiry || 0} items</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  })

  const openLowStockModal = () => {
    const lowStockHospitals = hospitals.filter(h => h.low)
    return setModal({
      icon: <FaExclamationTriangle />, iconBg: "#fef2f2", color: "#dc2626",
      title: "Low Stock Hospitals", sub: "Hospitals below minimum threshold",
      value: summary.lowStock ?? 0,
      body: lowStockHospitals.length > 0 ? (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr>
                {["Hospital Name", "Total Stock", "Status"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 8px", color: "#7b8aab", fontSize: 10, textTransform: "uppercase", borderBottom: "1px solid #e4e8f0" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lowStockHospitals.map((h, i) => (
                <tr key={i}>
                  <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0", color: "#1a2035", fontWeight: 500 }}>{h.name}</td>
                  <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0", color: "#1a2035" }}>{h.stock?.toLocaleString() || 0}</td>
                  <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0" }}>
                    <span style={{ background: "#fef2f2", color: "#dc2626", padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 500 }}>Critical Stock</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p style={{ textAlign: "center", color: "#7b8aab", padding: 40 }}>No low stock hospitals</p>
    })
  }

  const openNearExpiryModal = () => setModal({
    icon: <FaClock />, iconBg: "#fff7ed", color: "#ea580c",
    title: "Near Expiry Items", sub: "Medicines expiring within 30 days",
    value: summary.nearExpiry ?? 0,
    body: nearExpiryData.length > 0 ? (
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
          <thead>
            <tr>
              {["Medicine", "Batch No.", "Quantity", "Expiry Date", "Hospital"].map(h => (
                <th key={h} style={{ textAlign: "left", padding: "10px 8px", color: "#7b8aab", fontSize: 10, textTransform: "uppercase", borderBottom: "1px solid #e4e8f0" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {nearExpiryData.slice(0, 10).map((item, i) => (
              <tr key={i}>
                <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0", color: "#1a2035", fontWeight: 500 }}>{item.medicine?.medicineName || "N/A"}</td>
                <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0", color: "#1a2035" }}>{item.batchNumber}</td>
                <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0", color: "#ea580c" }}>{item.availableQty || 0}</td>
                <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0", color: "#ea580c" }}>{new Date(item.expiryDate).toLocaleDateString()}</td>
                <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0", color: "#1a2035" }}>{item.hospitalId?.name || "N/A"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : <p style={{ textAlign: "center", color: "#7b8aab", padding: 40 }}>No near expiry items</p>
  })

  const openPendingModal = () => {
    const pendingTransfers = transfers.filter(t => t.status === "PENDING")
    return setModal({
      icon: <FaExchangeAlt />, iconBg: "#faf5ff", color: "#9333ea",
      title: "Pending Transfers", sub: "Transfer requests awaiting approval",
      value: summary.pendingTransfers ?? 0,
      body: pendingTransfers.length > 0 ? (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr>
                {["Medicine", "From Hospital", "To Hospital", "Quantity"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 8px", color: "#7b8aab", fontSize: 10, textTransform: "uppercase", borderBottom: "1px solid #e4e8f0" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pendingTransfers.map((t) => (
                <tr key={t._id}>
                  <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0", color: "#1a2035", fontWeight: 500 }}>{t.medicine?.medicineName || t.medicineName || "N/A"}</td>
                  <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0", color: "#1a2035" }}>{t.fromHospital?.name || t.fromHospital || "N/A"}</td>
                  <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0", color: "#1a2035" }}>{t.toHospital?.name || t.toHospital || "N/A"}</td>
                  <td style={{ padding: "10px 8px", borderBottom: "1px solid #e4e8f0", color: "#1a2035" }}>{t.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p style={{ textAlign: "center", color: "#7b8aab", padding: 40 }}>No pending transfers</p>
    })
  }

  const statCards = [
    { label: "Total Hospitals", value: summary.totalHospitals, icon: <FaHospital />, iconBg: "#eff6ff", color: "#2563eb", accentColor: "#3b82f6", onClick: openHospitalsModal },
    { label: "Low Stock", value: summary.lowStock, icon: <FaExclamationTriangle />, iconBg: "#fef2f2", color: "#dc2626", accentColor: "#ef4444", onClick: openLowStockModal },
    { label: "Near Expiry", value: summary.nearExpiry, icon: <FaClock />, iconBg: "#fff7ed", color: "#ea580c", accentColor: "#f97316", onClick: openNearExpiryModal },
    { label: "Pending Transfers", value: summary.pendingTransfers, icon: <FaExchangeAlt />, iconBg: "#faf5ff", color: "#9333ea", accentColor: "#a855f7", onClick: openPendingModal }
  ]

  // Status badge helper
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
      <span style={{ background: style.bg, color: style.color, padding: "4px 10px", borderRadius: 20, fontSize: 10, fontWeight: 500, display: "inline-flex", alignItems: "center", gap: 4 }}>
        {style.icon} {status}
      </span>
    )
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Syne:wght@700&display=swap');
        body { font-family: 'DM Sans', sans-serif; }
        .dash-table tbody tr:hover td { background: #f8fafc; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #f1f1f1; border-radius: 10px; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
      `}</style>

      <div style={{ display: "flex" }}>
        {/* <DistrictSidebar /> */}
        <Sidebar/>

        <div style={{ flex: 1, background: "#f8fafc", minHeight: "100vh" }}>
          <Header />

          <div style={{ padding: "28px 32px" }}>
            {/* Page Title */}
            <div style={{ marginBottom: 28 }}>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: "#0f172a", fontFamily: "'Syne', sans-serif", margin: 0, marginBottom: 6 }}>
                District Inventory Dashboard
              </h1>
              <p style={{ color: "#64748b", fontSize: 13, margin: 0 }}>
                Monitor hospital stocks, expiry alerts, and transfer requests across your district
              </p>
            </div>

            {/* Error Banner */}
            {apiError && (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 12, padding: "12px 16px", marginBottom: 20, display: "flex", alignItems: "center", gap: 10 }}>
                <FaTimesCircle style={{ color: "#dc2626", fontSize: 14 }} />
                <span style={{ color: "#991b1b", fontSize: 12 }}>{apiError}</span>
                <button onClick={fetchData} style={{ marginLeft: "auto", background: "#dc2626", color: "white", border: "none", borderRadius: 6, padding: "4px 12px", fontSize: 11, cursor: "pointer" }}>Retry</button>
              </div>
            )}

            {/* Stats Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
              {statCards.map((card, idx) => (
                <StatCard key={idx} {...card} />
              ))}
            </div>

            {/* Hospital Stock + Alerts */}
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 28 }}>
              {/* Hospital Stock Panel */}
              <div style={{ background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0", overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
                <div style={{ padding: "18px 24px", borderBottom: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", color: "#3b82f6" }}>
                    <FaHospital size={14} />
                  </div>
                  <h2 style={{ fontWeight: 600, fontSize: 15, color: "#0f172a", margin: 0 }}>Hospital Stock Summary</h2>
                  <span style={{ marginLeft: "auto", background: "#f1f5f9", padding: "2px 10px", borderRadius: 20, fontSize: 11, color: "#64748b" }}>
                    {hospitals.length} hospitals
                  </span>
                </div>
                <div style={{ overflowX: "auto", padding: "0 24px" }}>
                  {loading ? (
                    <div style={{ textAlign: "center", padding: "60px 20px" }}>
                      <div style={{ width: 32, height: 32, border: "2px solid #e2e8f0", borderTopColor: "#e68a5e", borderRadius: "50%", margin: "0 auto 12px", animation: "spin 1s linear infinite" }} />
                      <p style={{ color: "#64748b", fontSize: 13 }}>Loading hospitals...</p>
                    </div>
                  ) : hospitals.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "60px 20px", color: "#64748b" }}>No hospitals found in this district</div>
                  ) : (
                    <table className="dash-table" style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                      <thead>
                        <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
                          {["Hospital Name", "Total Stock", "Status", "Near Expiry"].map(h => (
                            <th key={h} style={{ textAlign: "left", padding: "14px 8px", color: "#64748b", fontSize: 11, textTransform: "uppercase", letterSpacing: ".5px", fontWeight: 600 }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {hospitals.slice(0, 8).map((h, i) => (
                          <tr key={i} style={{ borderBottom: "1px solid #f1f5f9" }}>
                            <td style={{ padding: "12px 8px", color: "#0f172a", fontWeight: 500 }}>{h.name}</td>
                            <td style={{ padding: "12px 8px", color: "#334155" }}>{h.stock?.toLocaleString() || 0} units</td>
                            <td style={{ padding: "12px 8px" }}>
                              {h.low ? (
                                <span style={{ background: "#fef2f2", color: "#dc2626", padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 500 }}>⚠ Low Stock</span>
                              ) : (
                                <span style={{ background: "#f0fdf4", color: "#16a34a", padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 500 }}>✓ Adequate</span>
                              )}
                            </td>
                            <td style={{ padding: "12px 8px", color: h.nearExpiry > 0 ? "#ea580c" : "#64748b", fontSize: 12 }}>
                              {h.nearExpiry > 0 ? `${h.nearExpiry} items` : "None"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  {hospitals.length > 8 && (
                    <div style={{ padding: "12px 0", textAlign: "center", borderTop: "1px solid #f1f5f9" }}>
                      <button onClick={openHospitalsModal} style={{ background: "none", border: "none", color: "#e68a5e", fontSize: 12, cursor: "pointer" }}>View all {hospitals.length} hospitals →</button>
                    </div>
                  )}
                </div>
              </div>

              {/* Alerts Panel */}
              <div style={{ background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0", overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
                <div style={{ padding: "18px 24px", borderBottom: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: "#fff7ed", display: "flex", alignItems: "center", justifyContent: "center", color: "#f97316" }}>
                    <FaBell size={14} />
                  </div>
                  <h2 style={{ fontWeight: 600, fontSize: 15, color: "#0f172a", margin: 0 }}>Critical Alerts</h2>
                </div>
                <div style={{ padding: "20px 24px" }}>
                  {summary.lowStock > 0 && (
                    <div onClick={openLowStockModal} style={{ cursor: "pointer", background: "#fef2f2", borderRadius: 12, padding: "14px", marginBottom: 12, border: "1px solid #fecaca" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <FaExclamationTriangle style={{ color: "#dc2626", fontSize: 14 }} />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13, color: "#991b1b" }}>{summary.lowStock} Hospital{summary.lowStock !== 1 ? 's' : ''} with Low Stock</div>
                          <div style={{ fontSize: 11, color: "#b91c1c", marginTop: 2 }}>Requires immediate attention</div>
                        </div>
                      </div>
                    </div>
                  )}
                  {summary.nearExpiry > 0 && (
                    <div onClick={openNearExpiryModal} style={{ cursor: "pointer", background: "#fff7ed", borderRadius: 12, padding: "14px", marginBottom: 12, border: "1px solid #fed7aa" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <FaClock style={{ color: "#ea580c", fontSize: 14 }} />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13, color: "#9a3412" }}>{summary.nearExpiry} Medicine{summary.nearExpiry !== 1 ? 's' : ''} Near Expiry</div>
                          <div style={{ fontSize: 11, color: "#c2410c", marginTop: 2 }}>Expiring within 30 days</div>
                        </div>
                      </div>
                    </div>
                  )}
                  {summary.pendingTransfers > 0 && (
                    <div onClick={openPendingModal} style={{ cursor: "pointer", background: "#faf5ff", borderRadius: 12, padding: "14px", border: "1px solid #e9d5ff" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <FaExchangeAlt style={{ color: "#9333ea", fontSize: 14 }} />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13, color: "#6b21a5" }}>{summary.pendingTransfers} Pending Transfer{summary.pendingTransfers !== 1 ? 's' : ''}</div>
                          <div style={{ fontSize: 11, color: "#7e22ce", marginTop: 2 }}>Awaiting district approval</div>
                        </div>
                      </div>
                    </div>
                  )}
                  {summary.lowStock === 0 && summary.nearExpiry === 0 && summary.pendingTransfers === 0 && (
                    <div style={{ textAlign: "center", padding: "40px 20px", color: "#94a3b8" }}>
                      <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
                      <p style={{ margin: 0, fontSize: 13 }}>No critical alerts</p>
                      <p style={{ fontSize: 11, marginTop: 4 }}>All metrics are within normal range</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Transfer Requests Table */}
            <div style={{ background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0", overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
              <div style={{ padding: "18px 24px", borderBottom: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: 10, justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: "#faf5ff", display: "flex", alignItems: "center", justifyContent: "center", color: "#9333ea" }}>
                    <FaExchangeAlt size={14} />
                  </div>
                  <h2 style={{ fontWeight: 600, fontSize: 15, color: "#0f172a", margin: 0 }}>Transfer Requests</h2>
                </div>
                {!loading && transfers.length > 0 && (
                  <button onClick={openPendingModal} style={{ background: "#f1f5f9", border: "none", padding: "4px 12px", borderRadius: 20, fontSize: 11, color: "#64748b", cursor: "pointer" }}>
                    {summary.pendingTransfers} pending
                  </button>
                )}
              </div>
              <div style={{ overflowX: "auto", padding: "0 24px" }}>
                {loading ? (
                  <div style={{ textAlign: "center", padding: "60px 20px" }}>
                    <div style={{ width: 32, height: 32, border: "2px solid #e2e8f0", borderTopColor: "#e68a5e", borderRadius: "50%", margin: "0 auto 12px", animation: "spin 1s linear infinite" }} />
                    <p style={{ color: "#64748b", fontSize: 13 }}>Loading transfers...</p>
                  </div>
                ) : transfers.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "60px 20px", color: "#64748b" }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
                    <p style={{ margin: 0 }}>No transfer requests</p>
                    <p style={{ fontSize: 12, marginTop: 4 }}>When hospitals request transfers, they will appear here</p>
                  </div>
                ) : (
                  <table className="dash-table" style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
                        {["Medicine", "From Hospital", "To Hospital", "Quantity", "Status"].map(h => (
                          <th key={h} style={{ textAlign: "left", padding: "14px 8px", color: "#64748b", fontSize: 11, textTransform: "uppercase", letterSpacing: ".5px", fontWeight: 600 }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {transfers.slice(0, 10).map((t) => (
                        <tr key={t._id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "12px 8px", color: "#0f172a", fontWeight: 500 }}>{t.medicine?.medicineName || t.medicineName || "N/A"}</td>
                          <td style={{ padding: "12px 8px", color: "#334155" }}>{t.fromHospital?.name || t.fromHospital || "N/A"}</td>
                          <td style={{ padding: "12px 8px", color: "#334155" }}>{t.toHospital?.name || t.toHospital || "N/A"}</td>
                          <td style={{ padding: "12px 8px", color: "#334155" }}>{t.quantity}</td>
                          <td style={{ padding: "12px 8px" }}><StatusBadge status={t.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                {transfers.length > 10 && (
                  <div style={{ padding: "12px 0", textAlign: "center", borderTop: "1px solid #f1f5f9" }}>
                    <button onClick={openPendingModal} style={{ background: "none", border: "none", color: "#e68a5e", fontSize: 12, cursor: "pointer" }}>View all {transfers.length} transfers →</button>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div style={{ marginTop: 28, paddingTop: 20, borderTop: "1px solid #e2e8f0", textAlign: "center" }}>
              <p style={{ color: "#94a3b8", fontSize: 11 }}>Version 2.0.0 | © 2024 MediTrack - District Inventory Portal</p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      <Modal modal={modal} onClose={() => setModal(null)} />
    </>
  )
}

export default DistrictInventoryDashboard