import { useEffect, useState } from "react"
import Header from "../../components/Header"
import Sidebar from "../../components/Sidebar"

function PharmaDashboard() {

  const [stock, setStock] = useState([])
  const [selectedModal, setSelectedModal] = useState(null)
  const [modalData, setModalData] = useState([])
  const [alerts, setAlerts] = useState([])
  const [tasks, setTasks] = useState([])
  const [summary, setSummary] = useState({
    totalStock: 0,
    lowStock: 0,
    nearExpiry: 0,
    pendingTasks: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const token = localStorage.getItem("token")

  const safeJson = async (res) => {
    try {
      if (!res || !res.ok) return {}
      const text = await res.text()
      return text ? JSON.parse(text) : {}
    } catch {
      return {}
    }
  }

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)

      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }

      console.log("Fetching Pharma Dashboard Data...")

      // ✅ ALL API CALLS
      const [
        stockRes,
        nearExpiryRes,
        lowStockRes,
        expiredRes,
        transferRes,
        receiptRes
      ] = await Promise.all([
        fetch("http://localhost:5000/api/batches", { headers }),
        fetch("http://localhost:5000/api/alerts/near-expiry", { headers }),
        fetch("http://localhost:5000/api/alerts/below-reorder", { headers }),
        fetch("http://localhost:5000/api/alerts/expired", { headers }),
        fetch("http://localhost:5000/api/alerts/pending-transfers", { headers }),
        fetch("http://localhost:5000/api/alerts/receipt-pending", { headers })
      ])

      const stockData = await safeJson(stockRes)
      const nearExpiryData = await safeJson(nearExpiryRes)
      const lowStockData = await safeJson(lowStockRes)
      const expiredData = await safeJson(expiredRes)
      const transferData = await safeJson(transferRes)
      const receiptData = await safeJson(receiptRes)

      console.log("API Responses:", {
        stockData,
        nearExpiryData,
        lowStockData,
        expiredData,
        transferData,
        receiptData
      })

      // ✅ EXTRACT STOCK DATA (batches)
      let stockArray = []
      if (Array.isArray(stockData)) {
        stockArray = stockData
      } else if (stockData?.data && Array.isArray(stockData.data)) {
        stockArray = stockData.data
      } else if (stockData?.batches && Array.isArray(stockData.batches)) {
        stockArray = stockData.batches
      }
      setStock(stockArray)

      // ✅ EXTRACT ALERTS
      let nearExpiryArray = []
      let lowStockArray = []
      let expiredArray = []

      if (nearExpiryData?.data && Array.isArray(nearExpiryData.data)) {
        nearExpiryArray = nearExpiryData.data
      } else if (Array.isArray(nearExpiryData)) {
        nearExpiryArray = nearExpiryData
      }

      if (lowStockData?.data && Array.isArray(lowStockData.data)) {
        lowStockArray = lowStockData.data
      } else if (Array.isArray(lowStockData)) {
        lowStockArray = lowStockData
      }

      if (expiredData?.data && Array.isArray(expiredData.data)) {
        expiredArray = expiredData.data
      } else if (Array.isArray(expiredData)) {
        expiredArray = expiredData
      }

      const allAlerts = [
        ...nearExpiryArray.map(a => ({ ...a, type: "NEAR_EXPIRY", message: `${a.medicine?.medicineName || 'Medicine'} will expire soon` })),
        ...lowStockArray.map(a => ({ ...a, type: "LOW_STOCK", message: `${a.medicine?.medicineName || 'Medicine'} is below reorder level` })),
        ...expiredArray.map(a => ({ ...a, type: "EXPIRED", message: `${a.medicine?.medicineName || 'Medicine'} has expired` }))
      ]
      setAlerts(allAlerts)

      // ✅ EXTRACT TASKS
      let transferArray = []
      let receiptArray = []

      if (transferData?.data && Array.isArray(transferData.data)) {
        transferArray = transferData.data
      } else if (Array.isArray(transferData)) {
        transferArray = transferData
      }

      if (receiptData?.data && Array.isArray(receiptData.data)) {
        receiptArray = receiptData.data
      } else if (Array.isArray(receiptData)) {
        receiptArray = receiptData
      }

      const allTasks = [
        ...transferArray.map(t => ({ ...t, type: "TRANSFER", title: `Transfer Request: ${t.medicine?.name || 'Medicine'}`, status: t.status })),
        ...receiptArray.map(r => ({ ...r, type: "RECEIPT", title: `Receipt Pending: ${r.medicine?.name || 'Medicine'}`, status: r.status }))
      ]
      setTasks(allTasks)

      // ✅ UPDATE SUMMARY
      const totalStockCount = stockArray.length
      const lowStockCount = lowStockArray.length
      const nearExpiryCount =
  stockArray.filter(item => {

    const expiryDate =
      item.expiryDate
        ? new Date(item.expiryDate)
        : null

    if (!expiryDate)
      return false

    const today =
      new Date()

    const isExpired =
      expiryDate < today

    const diffDays =
      (expiryDate - today) /
      (1000 * 60 * 60 * 24)

    return (
      !isExpired &&
      diffDays <= 30
    )

  }).length
      const pendingTasksCount = transferArray.length + receiptArray.length

      setSummary({
        totalStock: totalStockCount,
        lowStock: lowStockCount,
        nearExpiry: nearExpiryCount,
        pendingTasks: pendingTasksCount
      })

      console.log("Summary Updated:", { totalStockCount, lowStockCount, nearExpiryCount, pendingTasksCount })

    } catch (err) {
      console.error("Dashboard Error:", err)
      setError(err.message || "Failed to fetch data")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const getAlertIcon = (type) => {
    switch (type) {
      case "NEAR_EXPIRY": return "⏰"
      case "LOW_STOCK": return "⚠️"
      case "EXPIRED": return "💀"
      default: return "🔔"
    }
  }

  const handleCardClick = (type) => {
    if (type === "totalStock") {
      setModalData(stock)
    }

    if (type === "lowStock") {
      const filtered = stock.filter(item => {
        const qty = item.availableQty || item.quantity || 0
        return qty < 50
      })
      setModalData(filtered)
    }

    if (type === "nearExpiry") {
      const filtered = stock.filter(item => {
        const expiry = new Date(item.expiryDate)
        const today = new Date()
        const diffDays = (expiry - today) / (1000 * 60 * 60 * 24)
        return (diffDays <= 30 && diffDays >= 0)
      })
      setModalData(filtered)
    }

    if (type === "pendingTasks") {
      setModalData(tasks)
    }

    setSelectedModal(type)
  }

  const closeModal = () => {
    setSelectedModal(null)
    setModalData([])
  }

  const getAlertColor = (type) => {
    switch (type) {
      case "NEAR_EXPIRY": return "text-orange-600 bg-orange-50"
      case "LOW_STOCK": return "text-red-600 bg-red-50"
      case "EXPIRED": return "text-red-600 bg-red-50"
      default: return "text-gray-600 bg-gray-50"
    }
  }

  const getTaskIcon = (type) => {
    switch (type) {
      case "TRANSFER": return "🔄"
      case "RECEIPT": return "📋"
      default: return "📌"
    }
  }

  // Modal Component
  const Modal = ({ title, data, onClose, type }) => {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
        <div className="bg-white rounded-xl shadow-xl max-w-5xl w-full max-h-[85vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
          <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white flex justify-between items-center sticky top-0">
            <div>
              <h2 className="text-xl font-bold text-gray-800">{title}</h2>
              <p className="text-sm text-gray-500 mt-1">Total: {data.length} items</p>
            </div>
            <button 
              onClick={onClose} 
              className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-lg"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div className="overflow-y-auto max-h-[calc(85vh-80px)]">
            {data.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-4xl mb-2">📭</div>
                <p className="text-gray-400 text-sm">No data available</p>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    {(type === "totalStock" || type === "lowStock" || type === "nearExpiry") ? (
                      <>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Medicine</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Batch No.</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Quantity</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Expiry Date</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                      </>
                    ) : (
                      <>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">#</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Description</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {data.map((item, idx) => {
                    if (type === "totalStock" || type === "lowStock" || type === "nearExpiry") {
                      const expiryDate = item.expiryDate ? new Date(item.expiryDate) : null
                      const today = new Date()
                      const isExpired = expiryDate && expiryDate < today
                      const isNearExpiry = expiryDate && !isExpired && (expiryDate - today) / (1000 * 60 * 60 * 24) <= 30
                      const qty = item.availableQty || item.quantity || item.stock || 0
                      const isLowStock = qty < 50 && qty > 0

                      let statusText = ""
                      let statusColor = ""
                      if (isExpired) {
                        statusText = "Expired"
                        statusColor = "text-red-600 bg-red-100"
                      } else if (isNearExpiry) {
                        statusText = "Near Expiry"
                        statusColor = "text-orange-600 bg-orange-100"
                      } else if (isLowStock) {
                        statusText = "Low Stock"
                        statusColor = "text-red-600 bg-red-100"
                      } else {
                        statusText = "Healthy"
                        statusColor = "text-green-600 bg-green-100"
                      }

                      return (
                        <tr key={item._id || idx} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-6 py-3 text-sm font-medium text-gray-800">
               {item.medicine?.medicineName || "N/A"}
                          </td>
                          <td className="px-6 py-3 text-sm text-gray-600">
                            {item.batchNumber || item.batchNo || "N/A"}
                          </td>
                          <td className="px-6 py-3 text-sm font-semibold text-gray-800">
                            {qty}
                          </td>
                          <td className="px-6 py-3 text-sm text-gray-600">
                            {expiryDate ? expiryDate.toLocaleDateString() : "N/A"}
                          </td>
                          <td className="px-6 py-3">
                            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${statusColor}`}>
                              {statusText}
                            </span>
                          </td>
                        </tr>
                      )
                    } else {
                      return (
                        <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-6 py-3 text-sm text-gray-400">{idx + 1}</td>
                          <td className="px-6 py-3">
                            <div className="flex items-center gap-2">
                              <span className="text-base">{getTaskIcon(item.type)}</span>
                              <span className="text-sm font-medium text-gray-700">{item.type}</span>
                            </div>
                          </td>
                          <td className="px-6 py-3 text-sm text-gray-800">
                            {item.title || item.medicineName || item.description || "Task pending"}
                          </td>
                          <td className="px-6 py-3">
                            <span className="text-xs font-semibold px-2 py-1 rounded-full bg-yellow-100 text-yellow-700">
                              {item.status || "PENDING"}
                            </span>
                          </td>
                          <td className="px-6 py-3 text-sm text-gray-500">
                            {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A"}
                          </td>
                        </tr>
                      )
                    }
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex">
        <Sidebar />
        <div className="flex-1 bg-gray-50 min-h-screen">
          <Header />
          <div className="p-8">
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

      <div className="flex-1 bg-gray-50 min-h-screen">
        <Header />

        <div className="p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Pharmacist Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage medicine inventory, expiry alerts and receive requests
            </p>
          </div>

          {/* STATS CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card
              title="Total Stock"
              value={summary.totalStock}
              icon="📦"
              color="text-blue-600"
              bg="bg-blue-50"
              onClick={() => handleCardClick("totalStock")}
            />
            <Card
              title="Low Stock"
              value={summary.lowStock}
              icon="⚠️"
              color="text-red-600"
              bg="bg-red-50"
              onClick={() => handleCardClick("lowStock")}
            />
            <Card
              title="Near Expiry"
              value={summary.nearExpiry}
              icon="⏰"
              color="text-orange-600"
              bg="bg-orange-50"
              onClick={() => handleCardClick("nearExpiry")}
            />
            <Card
              title="Receive Requests"
              value={summary.pendingTasks}
              icon="📋"
              color="text-purple-600"
              bg="bg-purple-50"
              onClick={() => handleCardClick("pendingTasks")}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* STOCK TABLE */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white">
                <h2 className="font-semibold text-gray-800">Batch-wise Stock</h2>
                <p className="text-xs text-gray-500 mt-0.5">Current inventory by batch</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Medicine</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Batch No.</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Quantity</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Expiry Date</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="5" className="text-center py-12">
                          <div className="inline-block w-8 h-8 border-3 border-gray-200 border-t-orange-500 rounded-full animate-spin"></div>
                          <p className="text-gray-400 text-sm mt-2">Loading...</p>
                        </td>
                      </tr>
                    ) : stock.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-12">
                          <div className="text-4xl mb-2">📦</div>
                          <p className="text-gray-400 text-sm">No stock data available</p>
                        </td>
                      </tr>
                    ) : (
                      stock.slice(0, 10).map((item, idx) => {
                        const expiryDate = item.expiryDate ? new Date(item.expiryDate) : null
                        const today = new Date()
                        const isExpired = expiryDate && expiryDate < today
                        const isNearExpiry = expiryDate && !isExpired && (expiryDate - today) / (1000 * 60 * 60 * 24) <= 30
                        const qty = item.availableQty || item.quantity || item.stock || 0
                        const isLowStock = qty < 50 && qty > 0

                        let statusText = ""
                        let statusColor = ""
                        if (isExpired) {
                          statusText = "Expired"
                          statusColor = "text-red-600 bg-red-100"
                        } else if (isNearExpiry) {
                          statusText = "Near Expiry"
                          statusColor = "text-orange-600 bg-orange-100"
                        } else if (isLowStock) {
                          statusText = "Low Stock"
                          statusColor = "text-red-600 bg-red-100"
                        } else {
                          statusText = "Healthy"
                          statusColor = "text-green-600 bg-green-100"
                        }

                        return (
                          <tr key={item._id || idx} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-3 text-sm font-medium text-gray-800">
                           {item.medicine?.medicineName || "N/A"}
                            </td>
                            <td className="px-6 py-3 text-sm text-gray-600">
                              {item.batchNumber || item.batchNo || "N/A"}
                            </td>
                            <td className="px-6 py-3 text-sm font-semibold text-gray-800">
                              {qty}
                            </td>
                            <td className="px-6 py-3 text-sm text-gray-600">
                              {expiryDate ? expiryDate.toLocaleDateString() : "N/A"}
                            </td>
                            <td className="px-6 py-3">
                              <span className={`text-xs font-semibold px-2 py-1 rounded-full ${statusColor}`}>
                                {statusText}
                              </span>
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ALERTS SECTION */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-red-50 to-white">
                <div className="flex items-center gap-2">
                  <span className="text-xl">⚠️</span>
                  <h2 className="font-semibold text-gray-800">Alerts</h2>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">Items requiring attention</p>
              </div>

              <div className="p-4 max-h-[500px] overflow-y-auto">
                {loading ? (
                  <div className="text-center py-8">
                    <div className="inline-block w-6 h-6 border-3 border-gray-200 border-t-orange-500 rounded-full animate-spin"></div>
                    <p className="text-gray-400 text-sm mt-2">Loading alerts...</p>
                  </div>
                ) : alerts.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-2">✅</div>
                    <p className="text-gray-400 text-sm">No active alerts</p>
                    <p className="text-xs text-gray-300 mt-1">All stocks are healthy</p>
                  </div>
                ) : (
                  alerts.slice(0, 10).map((alert, i) => (
                    <div
                      key={i}
                      className={`mb-3 p-3 rounded-lg border ${getAlertColor(alert.type)} transition-all hover:shadow-sm`}
                    >
                      <div className="flex items-start gap-2">
                        <span className="text-lg">{getAlertIcon(alert.type)}</span>
                        <div className="flex-1">
                          <p className="text-sm font-medium">
                         {alert.medicine?.medicineName || "Medicine"}
                          </p>
                          <p className="text-xs opacity-75 mt-0.5">
                            {alert.message || `${alert.type?.replace("_", " ")} alert`}
                          </p>
                          {alert.expiryDate && (
                            <p className="text-xs opacity-60 mt-1">
                              Expires: {new Date(alert.expiryDate).toLocaleDateString()}
                            </p>
                          )}
                          {alert.availableQty && (
                            <p className="text-xs opacity-60 mt-1">
                              Stock: {alert.availableQty} units
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* TASKS SECTION */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mt-6">
            <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-white">
              <div className="flex items-center gap-2">
                <span className="text-xl">📋</span>
                <h2 className="font-semibold text-gray-800">Receive Requests</h2>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Medicines waiting for receive confirmation
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">#</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Description</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="text-center py-12">
                        <div className="inline-block w-8 h-8 border-3 border-gray-200 border-t-orange-500 rounded-full animate-spin"></div>
                        <p className="text-gray-400 text-sm mt-2">Loading tasks...</p>
                      </td>
                    </tr>
                  ) : tasks.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-12">
                        <div className="text-4xl mb-2">✅</div>
                        <p className="text-gray-400 text-sm">No pending tasks</p>
                        <p className="text-xs text-gray-300 mt-1">All caught up!</p>
                      </td>
                    </tr>
                  ) : (
                    tasks.slice(0, 8).map((task, i) => (
                      <tr key={i} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-3 text-sm text-gray-400">{i + 1}</td>
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-2">
                            <span className="text-base">{getTaskIcon(task.type)}</span>
                            <span className="text-sm font-medium text-gray-700">{task.type}</span>
                          </div>
                        </td>
                        <td className="px-6 py-3 text-sm text-gray-800">
                          {task.title || task.medicineName || task.description || "Task pending"}
                        </td>
                        <td className="px-6 py-3">
                          <span className="text-xs font-semibold px-2 py-1 rounded-full bg-yellow-100 text-yellow-700">
                            {task.status || "PENDING"}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-sm text-gray-500">
                          {task.createdAt ? new Date(task.createdAt).toLocaleDateString() : "N/A"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>

      {/* Modals */}
      {selectedModal === "totalStock" && (
        <Modal title="Total Stock Details" data={modalData} onClose={closeModal} type="totalStock" />
      )}
      {selectedModal === "lowStock" && (
        <Modal title="Low Stock Items" data={modalData} onClose={closeModal} type="lowStock" />
      )}
      {selectedModal === "nearExpiry" && (
        <Modal title="Near Expiry Items" data={modalData} onClose={closeModal} type="nearExpiry" />
      )}
      {selectedModal === "pendingTasks" && (
        <Modal title="Pending Receive Requests" data={modalData} onClose={closeModal} type="pendingTasks" />
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  )
}

export default PharmaDashboard

// CARD COMPONENT
function Card({
  title,
  value,
  icon,
  color,
  bg,
  onClick
}) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 transition-all hover:shadow-md hover:-translate-y-1 cursor-pointer"
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center text-2xl`}>
          {icon}
        </div>
        <span className="text-2xl font-bold text-gray-800">
          {value || 0}
        </span>
      </div>
      <p className="text-gray-500 text-sm font-medium">
        {title}
      </p>
    </div>
  )
}