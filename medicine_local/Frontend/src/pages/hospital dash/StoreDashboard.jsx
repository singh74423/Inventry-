import { useEffect, useState } from "react"
import { FaCheckCircle, FaExchangeAlt, FaBoxes, FaExclamationTriangle, FaArrowUp, FaArrowDown, FaClock, FaSync, FaTimes } from "react-icons/fa"
import Header from "../../components/Header"
import Sidebar from "../../components/Sidebar"

function StoreDashboard() {

  const [approvals, setApprovals]   = useState([])
  const [transfers, setTransfers]   = useState([])
  const [stock, setStock]           = useState([])
  const [alerts, setAlerts]         = useState([])
  const [summary, setSummary]       = useState({})
  const [loading, setLoading]       = useState(true)
  const [lastRefresh, setLastRefresh] = useState(new Date())
  const [error, setError]           = useState(null)
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [modalTitle, setModalTitle] = useState("")
  const [modalData, setModalData] = useState([])
  const [modalIcon, setModalIcon] = useState("")

  const token = localStorage.getItem("token")

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const headers = { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }

      const [transferRes, dashboardRes, nearRes, expiredRes, belowReorderRes, receiptPendingRes, todayInwardRes, todayOutwardRes] = await Promise.all([
        fetch("http://localhost:5000/api/transfers", { headers }),
        fetch("http://localhost:5000/api/dashboard/hospital", { headers }),
        fetch("http://localhost:5000/api/alerts/near-expiry", { headers }),
        fetch("http://localhost:5000/api/alerts/expired", { headers }),
        fetch("http://localhost:5000/api/alerts/below-reorder", { headers }),
        fetch("http://localhost:5000/api/alerts/receipt-pending", { headers }),
        fetch("http://localhost:5000/api/alerts/today-inward", { headers }),
        fetch("http://localhost:5000/api/alerts/today-outward", { headers })
      ])

      const transferData = await transferRes.json()
      const dashboardData = await dashboardRes.json()
      const nearData = await nearRes.json()
      const expiredData = await expiredRes.json()
      const belowReorderData = await belowReorderRes.json()
      const receiptPendingData = await receiptPendingRes.json()
      const todayInwardData = await todayInwardRes.json()
      const todayOutwardData = await todayOutwardRes.json()

      const transfersList = transferData?.data || (Array.isArray(transferData) ? transferData : [])
      const dashboardInfo = dashboardData?.data || dashboardData || {}
      
      const nearList = nearData?.data || (Array.isArray(nearData) ? nearData : [])
      const expiredList = expiredData?.data || (Array.isArray(expiredData) ? expiredData : [])
      const belowReorderList = belowReorderData?.data || (Array.isArray(belowReorderData) ? belowReorderData : [])
      const receiptPendingList = receiptPendingData?.data || (Array.isArray(receiptPendingData) ? receiptPendingData : [])
      const todayInwardList = todayInwardData?.data || (Array.isArray(todayInwardData) ? todayInwardData : [])
      const todayOutwardList = todayOutwardData?.data || (Array.isArray(todayOutwardData) ? todayOutwardData : [])

      setTransfers(transfersList)

      const formattedAlerts = [
        ...nearList.map(alert => ({ 
          ...alert, 
          type: "NEAR_EXPIRY", 
          message: alert.message || `${alert.medicineName || alert.name || 'Medicine'} will expire soon (${alert.expiryDate ? new Date(alert.expiryDate).toLocaleDateString() : 'Unknown date'})` 
        })),
        ...expiredList.map(alert => ({ 
          ...alert, 
          type: "EXPIRED", 
          message: alert.message || `${alert.medicineName || alert.name || 'Medicine'} has expired` 
        })),
        ...belowReorderList.map(alert => ({ 
          ...alert, 
          type: "BELOW_REORDER", 
          message: alert.message || `${alert.medicineName || alert.name || 'Medicine'} is below reorder level` 
        })),
        ...receiptPendingList.map(alert => ({ 
          ...alert, 
          type: "RECEIPT_PENDING", 
          message: alert.message || `Receipt pending for ${alert.medicineName || alert.name || 'Medicine'}` 
        }))
      ]
      setAlerts(formattedAlerts)

      // Fix stock data extraction - remove duplicates
      let stockData = []
      if (dashboardInfo.batchStock?.length) {
        stockData = dashboardInfo.batchStock
      } else if (dashboardInfo.stock?.length) {
        stockData = dashboardInfo.stock
      } else if (dashboardInfo.medicines?.length) {
        stockData = dashboardInfo.medicines
      } else if (Array.isArray(dashboardInfo)) {
        stockData = dashboardInfo
      }
      
      // Remove duplicates by medicine name
      const uniqueStock = []
      const medicineNames = new Set()
      for (const item of stockData) {
        const name = item.medicine?.medicineName || item.medicineName || item.name
        if (name && !medicineNames.has(name)) {
          medicineNames.add(name)
          uniqueStock.push(item)
        }
      }
      
      setStock(uniqueStock)

      const pendingApprovalsList = transfersList.filter(t => 
        t.status === "PENDING" || t.status === "PENDING_APPROVAL"
      )
      setApprovals(pendingApprovalsList)

      setSummary({
        totalStock: uniqueStock.reduce((sum, item) => sum + (item.availableQty || item.quantity || item.stock || 0), 0),
        pendingApprovals: pendingApprovalsList.length,
        transfersPending: transfersList.filter(t => t.status === "PENDING").length,
        nearExpiry: nearList.length,
        belowReorder: belowReorderList.length,
        receiptPending: receiptPendingList.length,
        todayInward: todayInwardList.length,
        todayOutward: todayOutwardList.length,
        nearExpiryData: nearList,
        expiredData: expiredList,
        belowReorderData: belowReorderList,
        receiptPendingData: receiptPendingList,
        todayInwardData: todayInwardList,
        todayOutwardData: todayOutwardList,
      })

      setLastRefresh(new Date())

    } catch (err) {
      console.error("Error fetching dashboard data:", err)
      setError(err.message || "Failed to fetch data")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const openModal = (title, data, icon) => {
    setModalTitle(title)
    setModalData(data)
    setModalIcon(icon)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setModalData([])
  }

  const handleCardClick = (cardType) => {
    switch(cardType) {
      case 'nearExpiry':
        if (summary.nearExpiryData && summary.nearExpiryData.length > 0) {
          openModal(
            "Near Expiry Medicines", 
            summary.nearExpiryData.map((item, idx) => ({
              id: idx + 1,
              name: item.medicineName || item.name,
              expiryDate: item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : 'Unknown',
              batchNo: item.batchNo || 'N/A'
            })),
            "⏰"
          )
        } else {
          openModal("Near Expiry Medicines", [{ id: 1, name: "No medicines near expiry" }], "✅")
        }
        break
      case 'belowReorder':
        if (summary.belowReorderData && summary.belowReorderData.length > 0) {
          openModal(
            "Below Reorder Level", 
            summary.belowReorderData.map((item, idx) => ({
              id: idx + 1,
              name: item.medicineName || item.name,
              currentStock: item.currentStock || item.quantity || 0,
              reorderLevel: item.reorderLevel || 'Not set'
            })),
            "⚠️"
          )
        } else {
          openModal("Below Reorder Level", [{ id: 1, name: "No medicines below reorder level" }], "✅")
        }
        break
      case 'receiptPending':
        if (summary.receiptPendingData && summary.receiptPendingData.length > 0) {
          openModal(
            "Pending Receipts", 
            summary.receiptPendingData.map((item, idx) => ({
              id: idx + 1,
              name: item.medicineName || item.name,
              orderId: item.orderId || 'N/A',
              expectedDate: item.expectedDate ? new Date(item.expectedDate).toLocaleDateString() : 'Not specified'
            })),
            "📋"
          )
        } else {
          openModal("Pending Receipts", [{ id: 1, name: "No pending receipts" }], "✅")
        }
        break
      case 'todayInward':
        if (summary.todayInwardData && summary.todayInwardData.length > 0) {
          openModal(
            "Today's Inward", 
            summary.todayInwardData.map((item, idx) => ({
              id: idx + 1,
              name: item.medicineName || item.name,
              quantity: item.quantity || item.qty || 0,
              from: item.supplier || item.from || 'N/A'
            })),
            "📥"
          )
        } else {
          openModal("Today's Inward", [{ id: 1, name: "No inward transactions today" }], "📭")
        }
        break
      case 'todayOutward':
        if (summary.todayOutwardData && summary.todayOutwardData.length > 0) {
          openModal(
            "Today's Outward", 
            summary.todayOutwardData.map((item, idx) => ({
              id: idx + 1,
              name: item.medicineName || item.name,
              quantity: item.quantity || item.qty || 0,
              to: item.department || item.to || 'N/A'
            })),
            "📤"
          )
        } else {
          openModal("Today's Outward", [{ id: 1, name: "No outward transactions today" }], "📭")
        }
        break
      case 'pendingApprovals':
        if (approvals.length > 0) {
          openModal(
            "Pending Approvals", 
            approvals.map((item, idx) => ({
              id: idx + 1,
              name: item.medicine?.medicineName || item.medicineName,
              requestId: item._id?.slice(-6),
              date: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Unknown'
            })),
            "✅"
          )
        } else {
          openModal("Pending Approvals", [{ id: 1, name: "No pending approvals" }], "✅")
        }
        break
      case 'transfersPending':
        const pendingTransfers = transfers.filter(t => t.status === "PENDING")
        if (pendingTransfers.length > 0) {
          openModal(
            "Pending Transfers", 
            pendingTransfers.map((item, idx) => ({
              id: idx + 1,
              name: item.medicine?.medicineName || item.medicineName,
              toHospital: item.toHospital?.hospitalName || item.hospitalName,
              requestedDate: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Unknown'
            })),
            "🔄"
          )
        } else {
          openModal("Pending Transfers", [{ id: 1, name: "No pending transfers" }], "✅")
        }
        break
      case 'totalStock':
        if (stock.length > 0) {
          openModal(
            "Total Stock Summary", 
            stock.map((item, idx) => ({
              id: idx + 1,
              name: item.medicine?.medicineName || item.medicineName || item.name,
              quantity: item.availableQty || item.quantity || item.stock || 0,
              batchNo: item.batchNo || 'N/A'
            })),
            "📦"
          )
        } else {
          openModal("Total Stock Summary", [{ id: 1, name: "No stock data available" }], "📦")
        }
        break
      default:
        console.log('Card clicked:', cardType)
    }
  }

  const statCards = [
    { label: "Total Stock", value: summary.totalStock ?? 0, color: "#f97316", bg: "#fff7ed", icon: "📦", type: "totalStock" },
    { label: "Pending Approvals", value: summary.pendingApprovals ?? 0, color: "#3b82f6", bg: "#eff6ff", icon: "✅", type: "pendingApprovals" },
    { label: "Transfers Pending", value: summary.transfersPending ?? 0, color: "#7c3aed", bg: "#f5f3ff", icon: "🔄", type: "transfersPending" },
    { label: "Near Expiry", value: summary.nearExpiry ?? 0, color: "#ef4444", bg: "#fef2f2", icon: "⏰", type: "nearExpiry" },
    { label: "Below Reorder", value: summary.belowReorder ?? 0, color: "#f59e0b", bg: "#fffbeb", icon: "⚠️", type: "belowReorder" },
    { label: "Receipt Pending", value: summary.receiptPending ?? 0, color: "#22c55e", bg: "#f0fdf4", icon: "📋", type: "receiptPending" },
    { label: "Today Inward", value: summary.todayInward ?? 0, color: "#0369a1", bg: "#e0f2fe", icon: "📥", type: "todayInward" },
    { label: "Today Outward", value: summary.todayOutward ?? 0, color: "#be123c", bg: "#fff1f2", icon: "📤", type: "todayOutward" },
  ]

  const getTransferStatusStyle = (status) => {
    const map = {
      PENDING: { color: "#f97316", bg: "#fff7ed" },
      PENDING_APPROVAL: { color: "#f97316", bg: "#fff7ed" },
      APPROVED: { color: "#22c55e", bg: "#f0fdf4" },
      DISPATCHED: { color: "#3b82f6", bg: "#eff6ff" },
      DELIVERED: { color: "#047857", bg: "#d1fae5" },
      COMPLETED: { color: "#047857", bg: "#d1fae5" },
      REJECTED: { color: "#ef4444", bg: "#fef2f2" },
    }
    return map[status] || { color: "#64748b", bg: "#f1f5f9" }
  }

  const getAlertStyle = (type) => {
    if (!type) return { color: "#ef4444", bg: "#fef2f2", icon: "🔴" }
    const t = type.toLowerCase()
    if (t.includes("near")) return { color: "#f97316", bg: "#fff7ed", icon: "⏰" }
    if (t.includes("expired")) return { color: "#dc2626", bg: "#fef2f2", icon: "💀" }
    if (t.includes("below")) return { color: "#ef4444", bg: "#fef2f2", icon: "📉" }
    if (t.includes("receipt")) return { color: "#22c55e", bg: "#f0fdf4", icon: "📋" }
    return { color: "#ef4444", bg: "#fef2f2", icon: "🔔" }
  }

  const LoadingRow = ({ cols }) => (
    <tr>
      <td colSpan={cols} className="py-12 text-center">
        <div style={{
          width: 32, height: 32, border: "3px solid #f1f5f9",
          borderTop: "3px solid #f97316", borderRadius: "50%",
          margin: "0 auto 12px", animation: "spin 1s linear infinite",
        }} />
        <p className="text-gray-400 text-sm">Loading...</p>
      </td>
    </tr>
  )

  // Improved Modal Component with better styling
  const Modal = () => {
    if (!modalOpen) return null

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm" onClick={closeModal}>
        <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-4 max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
          {/* Modal Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-orange-50 to-white rounded-t-2xl">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{modalIcon}</span>
              <h2 className="text-xl font-bold text-gray-800">{modalTitle}</h2>
              <span className="text-xs bg-orange-100 text-orange-600 px-2 py-1 rounded-full">
                {modalData.length} items
              </span>
            </div>
            <button 
              onClick={closeModal}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
            >
              <FaTimes className="text-gray-500" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="flex-1 overflow-y-auto p-6">
            {modalData.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📭</div>
                <p className="text-gray-500">No data available</p>
              </div>
            ) : (
              <div className="space-y-3">
                {modalData.map((item) => (
                  <div key={item.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 text-lg">{item.name}</h3>
                        <div className="mt-2 space-y-1">
                          {item.quantity !== undefined && (
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Quantity:</span> {item.quantity} units
                            </p>
                          )}
                          {item.expiryDate && (
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Expiry Date:</span> {item.expiryDate}
                            </p>
                          )}
                          {item.batchNo && item.batchNo !== 'N/A' && (
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Batch No:</span> {item.batchNo}
                            </p>
                          )}
                          {item.currentStock !== undefined && (
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Current Stock:</span> {item.currentStock} units
                            </p>
                          )}
                          {item.reorderLevel && item.reorderLevel !== 'Not set' && (
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Reorder Level:</span> {item.reorderLevel}
                            </p>
                          )}
                          {item.orderId && item.orderId !== 'N/A' && (
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Order ID:</span> {item.orderId}
                            </p>
                          )}
                          {item.expectedDate && (
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Expected Date:</span> {item.expectedDate}
                            </p>
                          )}
                          {item.from && item.from !== 'N/A' && (
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">From:</span> {item.from}
                            </p>
                          )}
                          {item.to && item.to !== 'N/A' && (
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">To:</span> {item.to}
                            </p>
                          )}
                          {item.toHospital && (
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">To Hospital:</span> {item.toHospital}
                            </p>
                          )}
                          {item.requestId && (
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Request ID:</span> {item.requestId}
                            </p>
                          )}
                          {item.date && (
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Date:</span> {item.date}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="text-xs font-medium px-2 py-1 rounded-full bg-orange-100 text-orange-600">
                        #{item.id}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="flex justify-end p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
            <button
              onClick={closeModal}
              className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex">
        <Sidebar />
        <div className="flex-1 bg-gray-100 min-h-screen">
          <Header />
          <div className="p-6">
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
              <div className="text-red-500 text-5xl mb-4">⚠️</div>
              <h3 className="text-red-700 font-bold text-lg mb-2">Error Loading Dashboard</h3>
              <p className="text-red-600">{error}</p>
              <button 
                onClick={fetchData}
                className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex">
      <Sidebar />
      <Modal />

      <div className="flex-1 bg-gray-100 min-h-screen">
        <Header />

        <div className="p-6">
          {/* Page Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Store Manager Dashboard</h2>
              <p className="text-sm text-gray-500 mt-0.5">Real-time stock, approvals & transfer overview</p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-white border border-gray-100 rounded-xl px-4 py-2 shadow-sm">
                <FaClock style={{ color: "#94a3b8", fontSize: 11 }} />
                <span className="text-xs text-gray-500 font-medium">
                  Updated {lastRefresh.toLocaleTimeString()}
                </span>
              </div>

              <button
                onClick={fetchData}
                style={{
                  background: "linear-gradient(135deg, #f97316, #fb923c)",
                  color: "white", border: "none", borderRadius: "10px",
                  padding: "8px 16px", fontWeight: "600", fontSize: "13px",
                  cursor: "pointer", display: "flex", alignItems: "center", gap: "6px",
                  boxShadow: "0 4px 14px rgba(249,115,22,0.35)",
                }}
              >
                <FaSync size={11} /> Refresh
              </button>
            </div>
          </div>

          {/* 8 Stat Cards */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            {statCards.map((card) => (
              <div 
                key={card.label} 
                className="rounded-xl p-4 flex items-center gap-4 bg-white shadow-sm border border-gray-100 transition-all hover:shadow-md hover:scale-105 cursor-pointer"
                style={{ borderLeft: `4px solid ${card.color}` }}
                onClick={() => handleCardClick(card.type)}
              >
                <div className="text-2xl w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: card.bg }}>
                  {card.icon}
                </div>
                <div>
                  <p className="text-2xl font-bold" style={{ color: card.color }}>
                    {loading ? "—" : card.value}
                  </p>
                  <p className="text-xs text-gray-500 font-medium leading-tight">{card.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Rest of your dashboard UI remains exactly the same */}
          {/* Row 1: Pending Approvals + Alerts */}
          <div className="grid grid-cols-3 gap-5 mb-5">
            <div className="col-span-2 bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "#eff6ff" }}>
                    <FaCheckCircle style={{ color: "#3b82f6", fontSize: 15 }} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800">Pending Approvals</h3>
                    <p className="text-xs text-gray-400">Requests awaiting your action</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full cursor-pointer hover:opacity-80"
                  style={{ color: "#3b82f6", background: "#eff6ff" }}
                  onClick={() => handleCardClick('pendingApprovals')}>
                  {approvals.length} pending
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ background: "#fff7ed" }}>
                      <th className="py-2.5 px-5 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">#</th>
                      <th className="py-2.5 px-5 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Type</th>
                      <th className="py-2.5 px-5 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Status</th>
                      <th className="py-2.5 px-5 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? <LoadingRow cols={4} /> :
                      approvals.length === 0 ? (
                        <tr><td colSpan={4} className="py-10 text-center text-gray-400 text-sm">
                          <div className="text-3xl mb-2">✅</div>No pending approvals
                        </td></tr>
                      ) : approvals.slice(0, 6).map((a, i) => (
                        <tr key={a._id || i} className="border-b border-gray-50 hover:bg-orange-50 transition-colors">
                          <td className="py-3 px-5 text-xs text-gray-400">{i + 1}</td>
                          <td className="py-3 px-5 text-sm font-medium text-gray-700">Transfer Request</td>
                          <td className="py-3 px-5">
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ color: "#f97316", background: "#fff7ed" }}>
                              {a.status || "PENDING"}
                            </span>
                          </td>
                          <td className="py-3 px-5 text-xs text-gray-400">
                            {a.createdAt ? new Date(a.createdAt).toLocaleDateString() : "—"}
                           </td>
                        </tr>
                      ))
                    }
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "#fef2f2" }}>
                    <FaExclamationTriangle style={{ color: "#ef4444", fontSize: 15 }} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800">Alerts</h3>
                    <p className="text-xs text-gray-400">Active notifications</p>
                  </div>
                </div>
                {alerts.length > 0 && (
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ color: "#ef4444", background: "#fef2f2" }}>
                    {alerts.length}
                  </span>
                )}
              </div>
              <div className="p-4 flex flex-col gap-2.5" style={{ maxHeight: 260, overflowY: "auto" }}>
                {loading ? (
                  <div className="py-8 text-center text-gray-400 text-sm">Loading...</div>
                ) : alerts.length === 0 ? (
                  <div className="py-8 text-center">
                    <div className="text-3xl mb-2">🎉</div>
                    <p className="text-gray-400 text-sm">No active alerts</p>
                  </div>
                ) : (
                  alerts.slice(0, 7).map((a, i) => {
                    const as = getAlertStyle(a.type)
                    return (
                      <div key={i} className="flex items-start gap-2.5 p-2.5 rounded-xl" style={{ background: as.bg }}>
                        <span style={{ fontSize: 14 }}>{as.icon}</span>
                        <p className="text-xs font-medium leading-snug" style={{ color: as.color }}>
                          {a.message || a.type || "Alert"}
                        </p>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>

          {/* Row 2: Transfer Requests + Stock Overview */}
          <div className="grid grid-cols-2 gap-5 mb-5">
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "#f5f3ff" }}>
                    <FaExchangeAlt style={{ color: "#7c3aed", fontSize: 15 }} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800">Transfer Requests</h3>
                    <p className="text-xs text-gray-400">Hospital transfer request status</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full cursor-pointer hover:opacity-80"
                  style={{ color: "#7c3aed", background: "#f5f3ff" }}
                  onClick={() => handleCardClick('transfersPending')}>
                  {transfers.length} total
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ background: "#fff7ed" }}>
                      <th className="py-2.5 px-5 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">#</th>
                      <th className="py-2.5 px-5 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Medicine</th>
                      <th className="py-2.5 px-5 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">To Hospital</th>
                      <th className="py-2.5 px-5 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? <LoadingRow cols={4} /> :
                      transfers.length === 0 ? (
                        <tr><td colSpan={4} className="py-10 text-center text-gray-400 text-sm">
                          <div className="text-3xl mb-2">🔄</div>No transfers found
                        </td></tr>
                      ) : transfers.slice(0, 6).map((t, i) => {
                        const ts = getTransferStatusStyle(t.status)
                        return (
                          <tr key={t._id || i} className="border-b border-gray-50 hover:bg-orange-50 transition-colors">
                            <td className="py-3 px-5 text-xs text-gray-400">{i + 1}</td>
                            <td className="py-3 px-5 text-sm font-medium text-gray-700">
                              {t.medicine?.medicineName || t.medicineName || t.medicine?.name || "—"}
                            </td>
                            <td className="py-3 px-5 text-sm text-gray-500">
                              {t.toHospital?.hospitalName || t.toHospital?.name || t.hospitalName || "—"}
                            </td>
                            <td className="py-3 px-5">
                              <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ color: ts.color, background: ts.bg }}>
                                {t.status || "—"}
                              </span>
                            </td>
                          </tr>
                        )
                      })
                    }
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "#fff7ed" }}>
                    <FaBoxes style={{ color: "#f97316", fontSize: 15 }} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800">Stock Overview</h3>
                    <p className="text-xs text-gray-400">Current stock by medicine</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full cursor-pointer hover:opacity-80"
                  style={{ color: "#f97316", background: "#fff7ed" }}
                  onClick={() => handleCardClick('totalStock')}>
                  {stock.length} medicines
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ background: "#fff7ed" }}>
                      <th className="py-2.5 px-5 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">#</th>
                      <th className="py-2.5 px-5 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Medicine</th>
                      <th className="py-2.5 px-5 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Qty</th>
                      <th className="py-2.5 px-5 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Level</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? <LoadingRow cols={4} /> :
                      stock.length === 0 ? (
                        <tr><td colSpan={4} className="py-10 text-center text-gray-400 text-sm">
                          <div className="text-3xl mb-2">📦</div>No stock data
                        </td></tr>
                      ) : stock.slice(0, 6).map((s, i) => {
                        const qty = s.availableQty || s.quantity || s.stock || 0
                        const level = qty === 0 ? "Out" : qty <= 10 ? "Low" : qty <= 50 ? "Normal" : "High"
                        const lStyle = qty === 0
                          ? { color: "#dc2626", bg: "#fef2f2" }
                          : qty <= 10
                          ? { color: "#f97316", bg: "#fff7ed" }
                          : { color: "#22c55e", bg: "#f0fdf4" }
                        return (
                          <tr key={s._id || i} className="border-b border-gray-50 hover:bg-orange-50 transition-colors">
                            <td className="py-3 px-5 text-xs text-gray-400">{i + 1}</td>
                            <td className="py-3 px-5 text-sm font-medium text-gray-700">
                              {s.medicine?.medicineName || s.medicineName || s.medicine?.name || s.name || "—"}
                            </td>
                            <td className="py-3 px-5 text-sm font-bold text-gray-800">{qty}</td>
                            <td className="py-3 px-5">
                              <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ color: lStyle.color, background: lStyle.bg }}>
                                {level}
                              </span>
                            </td>
                          </tr>
                        )
                      })
                    }
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Row 3: Today's Transactions */}
          <div className="grid grid-cols-2 gap-5">
            <div 
              className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 cursor-pointer transition-all hover:shadow-md"
              onClick={() => handleCardClick('todayInward')}
            >
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "#e0f2fe" }}>
                    <FaArrowDown style={{ color: "#0369a1", fontSize: 15 }} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800">Today's Inward</h3>
                    <p className="text-xs text-gray-400">Stock received today</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ color: "#0369a1", background: "#e0f2fe" }}>
                  {summary.todayInward ?? 0} entries
                </span>
              </div>
              <div className="px-6 py-10 text-center">
                <p className="text-5xl font-bold mb-2" style={{ color: "#0369a1" }}>
                  {loading ? "—" : summary.todayInward ?? 0}
                </p>
                <p className="text-sm text-gray-400">Inward transactions today</p>
              </div>
            </div>

            <div 
              className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 cursor-pointer transition-all hover:shadow-md"
              onClick={() => handleCardClick('todayOutward')}
            >
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "#fff1f2" }}>
                    <FaArrowUp style={{ color: "#be123c", fontSize: 15 }} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800">Today's Outward</h3>
                    <p className="text-xs text-gray-400">Stock issued today</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ color: "#be123c", background: "#fff1f2" }}>
                  {summary.todayOutward ?? 0} entries
                </span>
              </div>
              <div className="px-6 py-10 text-center">
                <p className="text-5xl font-bold mb-2" style={{ color: "#be123c" }}>
                  {loading ? "—" : summary.todayOutward ?? 0}
                </p>
                <p className="text-sm text-gray-400">Outward transactions today</p>
              </div>
            </div>
          </div>

        </div>
      </div>

      <style>{`
        @keyframes spin {
          0%   { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default StoreDashboard