import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import Sidebar from "../components/Sidebar"
import Header from "../components/Header"
import { 
  FaBoxes, 
  FaExchangeAlt, 
  FaExclamationTriangle, 
  FaArrowRight,
  FaCheckCircle,
  FaClock,
  FaTruck,
  FaBell,
  FaMedkit,
  FaTimes,
  FaSpinner,
  FaArrowDown,
  FaArrowUp,
  FaCalendarAlt,
  FaBoxOpen,
  FaHourglassHalf
} from "react-icons/fa"

function Dashboard() {
  // Get user from localStorage
  const user = JSON.parse(localStorage.getItem("user") || "{}")
  const role = user?.role
  const navigate = useNavigate()
  
  const [stats, setStats] = useState({
    totalMedicines: 0,
    totalStock: 0,
    nearExpiry: 0,
    pendingTransfers: 0,
    incoming: 0,
    outgoing: 0,
    outOfStock: 0,
    expired: 0,
    totalHospitals: 0,
    lowStockHospitals: 0
  })
  
  const [showOutgoingModal, setShowOutgoingModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showMedicineModal, setShowMedicineModal] = useState(false)
  const [showStockModal, setShowStockModal] = useState(false)
  const [showExpiryModal, setShowExpiryModal] = useState(false)
  const [showPendingModal, setShowPendingModal] = useState(false)
  const [showOutOfStockModal, setShowOutOfStockModal] = useState(false)
  const [showExpiredModal, setShowExpiredModal] = useState(false)
  const [showDispatchModal, setShowDispatchModal] = useState(false)
  const [showReceiveModal, setShowReceiveModal] = useState(false)
  const [showIncomingModal, setShowIncomingModal] = useState(false)
  const [allTransfers, setAllTransfers] = useState([])
  const [allMedicines, setAllMedicines] = useState([])
  const [allBatches, setAllBatches] = useState([])
  const [medicinesLoading, setMedicinesLoading] = useState(false)
  const [batchesLoading, setBatchesLoading] = useState(false)
  const [apiError, setApiError] = useState(null)
  const [recentTransfers, setRecentTransfers] = useState([])
  const [alerts, setAlerts] = useState([])
  const [transfersLoading, setTransfersLoading] = useState(false)
  const [expiredData, setExpiredData] = useState([])
  const [expiredLoading, setExpiredLoading] = useState(false)
  const [incomingTransfersList, setIncomingTransfersList] = useState([])

  // Get hospital ID
  const hospitalId = user?.hospitalId || user?.hospital?._id || user?.hospital

  // Get pending transfers for this hospital (incoming pending)
  const pendingTransfersList = allTransfers.filter(
    (t) => t.toHospital?._id?.toString() === hospitalId?.toString() && t.status === "PENDING"
  )

  // Get approved transfers for dispatch (outgoing approved)
  const approvedTransfers = allTransfers.filter(
    (t) => t.status === "DISTRICT_APPROVED" && t.toHospital?._id?.toString() === hospitalId?.toString()
  )
  
  const outgoingTransfersList = allTransfers.filter(
    (t) => t.fromHospital?._id?.toString() === hospitalId?.toString()
  )  

  // Received transfers (to be received by this hospital)
  const receivedTransfers = allTransfers.filter(
    (t) => t.fromHospital?._id?.toString() === hospitalId?.toString() && t.status === "DISPATCHED"
  )
  
  // Fetch batches from API
  const fetchBatches = async () => {
    try {
      setBatchesLoading(true)
      const token = localStorage.getItem("token")
      
      const batchRes = await fetch("http://localhost:5000/api/batches", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token && { "Authorization": `Bearer ${token}` })
        }
      })
      
      if (batchRes.ok) {
        const batchData = await batchRes.json()
        
        let batchesArray = []
        if (Array.isArray(batchData)) {
          batchesArray = batchData
        } else if (batchData.batches && Array.isArray(batchData.batches)) {
          batchesArray = batchData.batches
        } else if (batchData.data && Array.isArray(batchData.data)) {
          batchesArray = batchData.data
        } else {
          batchesArray = []
        }
        
        setAllBatches(batchesArray)
        return batchesArray
      } else {
        setAllBatches([])
        return []
      }
    } catch (error) {
      console.error("Error fetching batches:", error)
      setAllBatches([])
      return []
    } finally {
      setBatchesLoading(false)
    }
  }

  // Fetch expired medicines
  const fetchExpiredMedicines = async () => {
    try {
      setExpiredLoading(true)
      const token = localStorage.getItem("token")
      
      const res = await fetch("http://localhost:5000/api/batches/expired", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` })
        }
      })
      
      if (res.ok) {
        const data = await res.json()
        let expiredArray = []
        
        if (Array.isArray(data)) {
          expiredArray = data
        } else if (data.batches && Array.isArray(data.batches)) {
          expiredArray = data.batches
        } else if (data.data && Array.isArray(data.data)) {
          expiredArray = data.data
        } else {
          expiredArray = []
        }
        
        setExpiredData(expiredArray)
      } else {
        const expired = allBatches.filter(batch => {
          const expiryDateStr = batch.expiryDate || batch.expiry
          if (!expiryDateStr) return false
          const expiryDate = new Date(expiryDateStr)
          expiryDate.setHours(0, 0, 0, 0)
          const today = new Date()
          today.setHours(0, 0, 0, 0)
          return expiryDate < today
        })
        setExpiredData(expired)
      }
    } catch (error) {
      console.error("Error fetching expired medicines:", error)
      const expired = allBatches.filter(batch => {
        const expiryDateStr = batch.expiryDate || batch.expiry
        if (!expiryDateStr) return false
        const expiryDate = new Date(expiryDateStr)
        expiryDate.setHours(0, 0, 0, 0)
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        return expiryDate < today
      })
      setExpiredData(expired)
    } finally {
      setExpiredLoading(false)
    }
  }

  // Fetch alerts from API
  const fetchAlerts = async () => {
    try {
      const token = localStorage.getItem("token")
      
      const res = await fetch("http://localhost:5000/api/alerts", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` })
        }
      })
      
      if (res.ok) {
        const data = await res.json()
        let alertsArray = []
        
        if (Array.isArray(data)) {
          alertsArray = data
        } else if (data.alerts && Array.isArray(data.alerts)) {
          alertsArray = data.alerts
        } else if (data.data && Array.isArray(data.data)) {
          alertsArray = data.data
        }
        
        setAlerts(alertsArray.slice(0, 3))
      } else {
        setAlerts([])
      }
    } catch (error) {
      console.error("Error fetching alerts:", error)
      setAlerts([])
    }
  }

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem("token")
      const user = JSON.parse(localStorage.getItem("user") || "{}")
      const role = user?.role

      let url = "";

      if (role === "state_admin" || role === "STATE_ADMIN") {
        url = "http://localhost:5000/api/dashboard/state"
      } else if (role === "district_admin" || role === "DISTRICT_ADMIN") {
        url = "http://localhost:5000/api/dashboard/district"
      } else {
        url = "http://localhost:5000/api/dashboard/hospital"
      }
      
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await res.json()

      setStats(prev => ({
        ...prev,
        totalMedicines: data.totalMedicines ?? data.medicines ?? prev.totalMedicines,
        totalStock: data.totalStockQuantity ?? data.totalStock ?? prev.totalStock,
        nearExpiry: data.nearExpiry ?? prev.nearExpiry,
        expired: data.expired ?? prev.expired,
        outOfStock: data.outOfStockMedicines ?? prev.outOfStock,
        totalHospitals: data.totalHospitals ?? prev.totalHospitals,
        lowStockHospitals: data.lowStockHospitals ?? prev.lowStockHospitals
      }))

    } catch (err) {
      console.error(err)
    }
  }

  const fetchTransfers = async () => {
    try {
      setTransfersLoading(true)
      const token = localStorage.getItem("token")

      const res = await fetch("http://localhost:5000/api/transfers", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await res.json()

      let transfersArray = []

      if (Array.isArray(data)) {
        transfersArray = data
      } else if (data.transfers) {
        transfersArray = data.transfers
      } else if (data.data) {
        transfersArray = data.data
      }

      setAllTransfers(transfersArray)

      const user = JSON.parse(localStorage.getItem("user") || "{}")
      const hospitalId = user?.hospitalId || user?.hospital?._id || user?.hospital

      // Incoming (dispatched to this hospital)
      const incomingTransfers = transfersArray.filter(
        t => t.fromHospital?._id?.toString() === hospitalId?.toString() && t.status === "DISPATCHED"
      )

      // Outgoing (pending from this hospital)
      const outgoingTransfers = transfersArray.filter(
        t => t.fromHospital?._id?.toString() === hospitalId?.toString() && (
          t.status === "PENDING" ||
          t.status === "HOSPITAL_APPROVED" ||
          t.status === "UNDER_REVIEW" ||
          t.status === "DISTRICT_APPROVED" ||
          t.status === "DISPATCHED"
        )
      )
      
      // Pending (incoming pending)
      const pendingCount = transfersArray.filter(
        t => t.toHospital?._id?.toString() === hospitalId?.toString() && t.status === "PENDING"
      ).length
      
      setStats(prev => ({
        ...prev,
        incoming: incomingTransfers.length,
        outgoing: outgoingTransfers.length,
        pendingTransfers: pendingCount
      }))

      setIncomingTransfersList(incomingTransfers)
      setRecentTransfers(incomingTransfers.slice(0, 5))

    } catch (err) {
      console.error(err)
    } finally {
      setTransfersLoading(false)
    }
  }

  // Dispatch Transfer Function
  const dispatchTransfer = async (id) => {
    try {
      const token = localStorage.getItem("token")

      const response = await fetch(
        `http://localhost:5000/api/transfers/dispatch/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      )

      if (response.ok) {
        await fetchTransfers()
        alert("Transfer dispatched successfully!")
        setShowDispatchModal(false)
      } else {
        alert("Failed to dispatch transfer")
      }

    } catch (err) {
      console.error(err)
      alert("Error dispatching transfer")
    }
  }

  // Receive Transfer Function
  const receiveTransfer = async (id) => {
    try {
      const token = localStorage.getItem("token")

      const response = await fetch(
        `http://localhost:5000/api/transfers/receive/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      )

      if (response.ok) {
        await fetchTransfers()
        alert("Transfer received successfully!")
        setShowReceiveModal(false)
        setShowIncomingModal(false)
      } else {
        alert("Failed to receive transfer")
      }

    } catch (err) {
      console.error(err)
      alert("Error receiving transfer")
    }
  }

  // Approve Transfer Function
  const approveTransfer = async (id) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/transfers/hospital-approve/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        await fetchTransfers();
        alert("Hospital Approved ✅");
        setShowPendingModal(false);
      } else {
        alert(data.message || "Failed to approve transfer");
      }
    } catch (err) {
      console.error(err);
      alert("Error approving transfer");
    }
  };

  // Fetch medicines from API
  const fetchMedicines = async () => {
    try {
      setMedicinesLoading(true)
      setApiError(null)

      const token = localStorage.getItem("token")

      const res = await fetch("http://localhost:5000/api/medicines", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` })
        }
      })

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }

      const data = await res.json()

      let medicinesArray = []
      if (Array.isArray(data)) {
        medicinesArray = data
      } else if (data.medicines && Array.isArray(data.medicines)) {
        medicinesArray = data.medicines
      } else if (data.data && Array.isArray(data.data)) {
        medicinesArray = data.data
      } else {
        medicinesArray = []
      }

      setAllMedicines(medicinesArray)

      const batchesArray = await fetchBatches()

      let totalStockCount = 0
      let nearExpiryCount = 0
      let outOfStockCount = 0
      let expiredCount = 0

      if (batchesArray.length > 0) {
        totalStockCount = batchesArray.reduce((sum, batch) => {
          return sum + (
            parseInt(batch.availableQty) ||
            parseInt(batch.quantity) ||
            parseInt(batch.stock) ||
            0
          )
        }, 0)

        const today = new Date()
        today.setHours(0, 0, 0, 0)

        batchesArray.forEach(batch => {
          const qty = parseInt(batch.availableQty) || parseInt(batch.quantity) || 0

          if (qty === 0) {
            outOfStockCount++
          }

          const expiryDateStr = batch.expiryDate || batch.expiry
          if (expiryDateStr) {
            const expiryDate = new Date(expiryDateStr)
            expiryDate.setHours(0, 0, 0, 0)
            
            if (expiryDate < today) {
              expiredCount++
            }
          }
        })

        nearExpiryCount = batchesArray.filter(batch => {
          const expiryDateStr = batch.expiryDate || batch.expiry
          if (!expiryDateStr) return false

          const expiryDate = new Date(expiryDateStr)
          expiryDate.setHours(0, 0, 0, 0)
          const daysDiff = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24))

          return daysDiff <= 30 && daysDiff > 0
        }).length
      }
      
      setStats(prev => ({
        ...prev,
        totalMedicines: medicinesArray.length || prev.totalMedicines,
        totalStock: totalStockCount || prev.totalStock,
        nearExpiry: nearExpiryCount || prev.nearExpiry,
        outOfStock: outOfStockCount || prev.outOfStock,
        expired: expiredCount || prev.expired
      }))

    } catch (error) {
      console.error("Error fetching medicines:", error)
      setApiError(error.message)
      setAllMedicines([])
    } finally {
      setMedicinesLoading(false)
      setLoading(false)
    }
  }

  useEffect(() => {
    const loadAllData = async () => {
      setLoading(true)
      await Promise.all([
        fetchMedicines(),
        fetchDashboard(),
        fetchTransfers(),
        fetchAlerts()
      ])
      setLoading(false)
    }

    loadAllData()
  }, [])

  const handleTotalMedicinesClick = () => {
    setShowMedicineModal(true)
  }

  const handleTotalStockClick = () => {
    setShowStockModal(true)
  }

  const handleNearExpiryClick = () => {
    setShowExpiryModal(true)
  }

  const handleExpiredClick = () => {
    setShowExpiredModal(true)
    fetchExpiredMedicines()
  }

  const handleViewInventory = () => {
    navigate("/medicines")
  }

  const handleRetryFetch = () => {
    fetchMedicines()
    fetchDashboard()
    fetchTransfers()
    fetchAlerts()
  }

  const getStatusIcon = (status) => {
    switch(status) {
      case "PENDING":
        return <FaClock className="w-3 h-3" />
      case "HOSPITAL_APPROVED":
        return <FaCheckCircle className="w-3 h-3" />
      case "UNDER_REVIEW":
        return <FaHourglassHalf className="w-3 h-3" />
      case "DISTRICT_APPROVED":
        return <FaCheckCircle className="w-3 h-3" />
      case "DISPATCHED":
        return <FaTruck className="w-3 h-3" />
      case "COMPLETED":
        return <FaBoxOpen className="w-3 h-3" />
      case "REJECTED":
        return <FaTimes className="w-3 h-3" />
      default:
        return <FaClock className="w-3 h-3" />
    }
  }
  
  const getStatusColor = (status) => {
    switch(status) {
      case "PENDING":
        return {
          bg: "bg-orange-50",
          color: "text-orange-600"
        }
      case "HOSPITAL_APPROVED":
        return {
          bg: "bg-purple-50",
          color: "text-purple-600"
        }
      case "UNDER_REVIEW":
        return {
          bg: "bg-yellow-50",
          color: "text-yellow-600"
        }
      case "DISTRICT_APPROVED":
        return {
          bg: "bg-green-50",
          color: "text-green-600"
        }
      case "DISPATCHED":
        return {
          bg: "bg-blue-50",
          color: "text-blue-500"
        }
      case "COMPLETED":
        return {
          bg: "bg-emerald-50",
          color: "text-emerald-600"
        }
      case "REJECTED":
        return {
          bg: "bg-red-50",
          color: "text-red-600"
        }
      default:
        return {
          bg: "bg-gray-50",
          color: "text-gray-500"
        }
    }
  }

  const nearExpiryBatches = allBatches.filter(batch => {
    const expiryDateStr = batch.expiryDate || batch.expiry
    if (!expiryDateStr) return false

    const expiryDate = new Date(expiryDateStr)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const daysDiff = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24))

    return daysDiff <= 30 && daysDiff > 0
  })

  // Inventory data for stock overview
  const inventory = allBatches.slice(0, 5).map((batch, idx) => ({
    id: batch._id || idx,
    name: batch.medicineName || batch.medicine?.name || "Unknown",
    category: batch.category || "General",
    units: parseInt(batch.availableQty) || parseInt(batch.quantity) || 0,
    max: 500,
    level: (parseInt(batch.availableQty) || 0) < 50 ? "LOW" : 
           (parseInt(batch.availableQty) || 0) < 200 ? "MEDIUM" : "GOOD",
    expiry: batch.expiryDate ? new Date(batch.expiryDate).toLocaleDateString() : "N/A",
    status: (parseInt(batch.availableQty) || 0) < 50 ? "Critical" : "Healthy"
  }))

  return (
    <div className="flex font-sans">
      <Sidebar />
      <div className="flex-1 min-h-screen bg-gray-50">
        <Header />
        
        <div className="p-8 md:p-10">
   
          {apiError && (
            <div className="bg-red-100 rounded-2xl p-5 mb-6 flex items-center justify-between border border-red-200">
              <div className="flex items-center gap-3">
                <FaExclamationTriangle className="text-red-600 w-5 h-5" />
                <div>
                  <div className="font-semibold text-red-800 text-sm">API Connection Error</div>
                  <div className="text-xs text-red-700">{apiError}</div>
                </div>
              </div>
              <button onClick={handleRetryFetch} className="bg-red-600 text-white border-none rounded-lg px-4 py-1.5 text-xs font-semibold cursor-pointer hover:bg-red-700 transition">
                Retry
              </button>
            </div>
          )}

          {/* Alert Banner */}
          {stats.nearExpiry > 0 && !apiError && (
            <div 
              className="rounded-2xl p-5 mb-8 flex items-center justify-between cursor-pointer transition-all hover:shadow-md"
              style={{
                background: "linear-gradient(135deg, #e68a5e 0%, #e89b6e 50%, #eaac7e 100%)"
              }}
              onClick={handleNearExpiryClick}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                  <FaBell className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="font-extrabold text-lg text-white mb-1">
                    {stats.nearExpiry} Medicine{stats.nearExpiry !== 1 ? 's' : ''} Need Attention
                  </div>
                  <div className="text-sm text-white/90">
                    Click to view near expiry medicines
                  </div>
                </div>
              </div>
              <FaArrowRight className="text-white w-5 h-5" />
            </div>
          )}

          {/* Stats Cards - 9 Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
            
            {/* TOTAL MEDICINES */}
            <div 
              onClick={handleTotalMedicinesClick}
              className="bg-white rounded-2xl p-6 cursor-pointer transition-all duration-200 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1"
            >
              <div className="mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-[#e68a5e] to-[#e89b6e] rounded-2xl flex items-center justify-center">
                  <FaMedkit className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-xs font-semibold text-gray-400 mb-2">TOTAL MEDICINES</div>
              <div className="text-4xl font-extrabold text-gray-800">
                {loading && medicinesLoading ? <FaSpinner className="animate-spin" /> : stats.totalMedicines}
              </div>
            </div>

            {/* TOTAL STOCK */}
            <div 
              onClick={handleTotalStockClick}
              className="bg-white rounded-2xl p-6 cursor-pointer transition-all duration-200 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1"
            >
              <div className="mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-[#e89b6e] to-[#eaac7e] rounded-2xl flex items-center justify-center">
                  <FaBoxes className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-xs font-semibold text-gray-400 mb-2">TOTAL STOCK</div>
              <div className="text-4xl font-extrabold text-gray-800">
                {loading && batchesLoading ? <FaSpinner className="animate-spin" /> : (stats.totalStock ?? 0).toLocaleString()}
              </div>
            </div>

            {/* NEAR EXPIRY */}
            <div 
              onClick={handleNearExpiryClick}
              className="bg-white rounded-2xl p-6 cursor-pointer transition-all duration-200 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1"
            >
              <div className="mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-[#f59e0b] to-[#f97316] rounded-2xl flex items-center justify-center">
                  <FaHourglassHalf className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-xs font-semibold text-gray-400 mb-2">NEAR EXPIRY</div>
              <div className="text-4xl font-extrabold text-[#e68a5e]">
                {loading ? <FaSpinner className="animate-spin" /> : stats.nearExpiry}
              </div>
            </div>

            {/* PENDING TRANSFERS */}
            <div 
              onClick={() => setShowPendingModal(true)}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm cursor-pointer hover:shadow-lg hover:-translate-y-1"
            >
              <div className="mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-400 rounded-2xl flex items-center justify-center">
                  <FaExchangeAlt className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-xs font-semibold text-gray-400 mb-2">PENDING TRANSFERS</div>
              <div className="text-4xl font-extrabold text-gray-800">
                {loading ? <FaSpinner className="animate-spin" /> : pendingTransfersList.length}
              </div>
              {pendingTransfersList.length > 0 && (
                <div className="text-xs text-purple-600 mt-1">Click to approve →</div>
              )}
            </div>

            {/* DISPATCH REQUESTS */}
            <div 
              onClick={() => setShowDispatchModal(true)}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm cursor-pointer hover:shadow-lg hover:-translate-y-1"
            >
              <div className="mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-400 rounded-2xl flex items-center justify-center">
                  <FaTruck className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-xs font-semibold text-gray-400 mb-2">DISPATCH REQUESTS</div>
              <div className="text-4xl font-extrabold text-blue-500">
                {approvedTransfers.length}
              </div>
            </div>

            {/* RECEIVE REQUESTS */}
            <div 
              onClick={() => setShowReceiveModal(true)}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm cursor-pointer hover:shadow-lg hover:-translate-y-1"
            >
              <div className="mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-400 rounded-2xl flex items-center justify-center">
                  <FaArrowDown className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-xs font-semibold text-gray-400 mb-2">RECEIVE REQUESTS</div>
              <div className="text-4xl font-extrabold text-green-500">
                {receivedTransfers.length}
              </div>
            </div>

            {/* INCOMING TRANSFERS */}
            <div 
              onClick={() => setShowIncomingModal(true)}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm cursor-pointer hover:shadow-lg hover:-translate-y-1"
            >
              <div className="mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-2xl flex items-center justify-center">
                  <FaArrowDown className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-xs font-semibold text-gray-400 mb-2">INCOMING</div>
              <div className="text-4xl font-extrabold text-emerald-500">
                {loading ? <FaSpinner className="animate-spin" /> : stats.incoming}
              </div>
              {stats.incoming > 0 && (
                <div className="text-xs text-emerald-600 mt-1">Click to view →</div>
              )}
            </div>

            {/* OUTGOING TRANSFERS */}
            <div 
              onClick={() => setShowOutgoingModal(true)}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm cursor-pointer hover:shadow-lg hover:-translate-y-1"
            >
              <div className="mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-red-400 rounded-2xl flex items-center justify-center">
                  <FaArrowUp className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-xs font-semibold text-gray-400 mb-2">OUTGOING</div>
              <div className="text-4xl font-extrabold text-red-500">
                {loading ? <FaSpinner className="animate-spin" /> : stats.outgoing}
              </div>
            </div>

            {/* EXPIRED */}
            <div 
              onClick={handleExpiredClick}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm cursor-pointer hover:shadow-lg hover:-translate-y-1"
            >
              <div className="mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-gray-500 to-gray-400 rounded-2xl flex items-center justify-center">
                  <FaCalendarAlt className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-xs font-semibold text-gray-400 mb-2">EXPIRED</div>
              <div className="text-4xl font-extrabold text-gray-500">
                {loading ? <FaSpinner className="animate-spin" /> : stats.expired}
              </div>
            </div>
          </div>

          {/* Total Medicines Modal */}
          {showMedicineModal && (
            <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
              <div className="bg-white rounded-xl w-[600px] max-h-[80vh] overflow-hidden">
                <div className="bg-gradient-to-r from-[#e68a5e] to-[#e89b6e] p-4 flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white">All Medicines</h2>
                  <button onClick={() => setShowMedicineModal(false)} className="text-white hover:text-gray-200"><FaTimes /></button>
                </div>
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                  {medicinesLoading ? (
                    <div className="text-center py-8"><FaSpinner className="animate-spin w-6 h-6 mx-auto text-[#e68a5e]" /></div>
                  ) : allMedicines.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No medicines found</p>
                  ) : (
                    allMedicines.map((m, idx) => (
                      <div key={m._id || idx} className="border border-gray-200 p-4 mb-3 rounded-lg hover:shadow-md transition">
                        <p className="text-sm font-semibold text-gray-800">{m.name || m.medicineName || "Unknown"}</p>
                        <p className="text-xs text-gray-500 mt-1">{m.category || "—"} · {m.type || ""}</p>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-4 border-t border-gray-200">
                  <button onClick={() => setShowMedicineModal(false)} className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition w-full">Close</button>
                </div>
              </div>
            </div>
          )}

          {/* Total Stock Modal */}
          {showStockModal && (
            <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
              <div className="bg-white rounded-xl w-[600px] max-h-[80vh] overflow-hidden">
                <div className="bg-gradient-to-r from-[#e89b6e] to-[#eaac7e] p-4 flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white">Stock Batches</h2>
                  <button onClick={() => setShowStockModal(false)} className="text-white hover:text-gray-200"><FaTimes /></button>
                </div>
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                  {batchesLoading ? (
                    <div className="text-center py-8"><FaSpinner className="animate-spin w-6 h-6 mx-auto" /></div>
                  ) : allBatches.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No stock batches found</p>
                  ) : (
                    allBatches.map((b, idx) => {
                      const qty = parseInt(b.availableQty) || parseInt(b.quantity) || parseInt(b.stock) || 0
                      return (
                        <div key={b._id || idx} className="border border-gray-200 p-4 mb-3 rounded-lg hover:shadow-md transition">
                          <div className="flex justify-between items-start">
                            <p className="text-sm font-semibold text-gray-800">{b.medicineName || b.medicine?.name || "Unknown Medicine"}</p>
                            <span className={`text-xs font-bold ${qty === 0 ? "text-red-500" : qty < 50 ? "text-amber-500" : "text-green-600"}`}>{qty} units</span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">Batch: {b.batchNumber || b.batchNo || "—"} · Expiry: {b.expiryDate ? new Date(b.expiryDate).toLocaleDateString() : "N/A"}</p>
                        </div>
                      )
                    })
                  )}
                </div>
                <div className="p-4 border-t border-gray-200">
                  <button onClick={() => setShowStockModal(false)} className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition w-full">Close</button>
                </div>
              </div>
            </div>
          )}

          {/* Near Expiry Modal */}
          {showExpiryModal && (
            <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
              <div className="bg-white rounded-xl w-[600px] max-h-[80vh] overflow-hidden">
                <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-4 flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white">Near Expiry Medicines</h2>
                  <button onClick={() => setShowExpiryModal(false)} className="text-white hover:text-gray-200"><FaTimes /></button>
                </div>
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                  {batchesLoading ? (
                    <div className="text-center py-8"><FaSpinner className="animate-spin w-6 h-6 mx-auto text-amber-500" /></div>
                  ) : nearExpiryBatches.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No near-expiry medicines</p>
                  ) : (
                    nearExpiryBatches.map((item, idx) => {
                      const expiry = new Date(item.expiryDate || item.expiry)
                      const days = Math.ceil((expiry - new Date()) / (1000 * 60 * 60 * 24))
                      return (
                        <div key={item._id || idx} className="border border-amber-100 bg-amber-50 p-4 mb-3 rounded-lg">
                          <div className="flex justify-between items-start">
                            <p className="text-sm font-semibold text-gray-800">{item.medicineName || item.medicine?.name || "Unknown"}</p>
                            <span className="text-xs font-bold text-orange-600 bg-orange-100 px-2 py-0.5 rounded-full">{days}d left</span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">Qty: {item.availableQty || item.quantity || 0} · Expires: {expiry.toLocaleDateString()}</p>
                        </div>
                      )
                    })
                  )}
                </div>
                <div className="p-4 border-t border-gray-200">
                  <button onClick={() => setShowExpiryModal(false)} className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition w-full">Close</button>
                </div>
              </div>
            </div>
          )}

          {/* Expired Modal */}
          {showExpiredModal && (
            <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
              <div className="bg-white rounded-xl w-[600px] max-h-[80vh] overflow-hidden">
                <div className="bg-gradient-to-r from-gray-600 to-gray-500 p-4 flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white">Expired Medicines</h2>
                  <button onClick={() => setShowExpiredModal(false)} className="text-white hover:text-gray-200"><FaTimes /></button>
                </div>
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                  {expiredLoading ? (
                    <div className="text-center py-8"><FaSpinner className="animate-spin w-6 h-6 mx-auto text-gray-500" /></div>
                  ) : expiredData.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No expired medicines</p>
                  ) : (
                    expiredData.map((item, idx) => (
                      <div key={item._id || idx} className="border border-gray-200 bg-gray-50 p-4 mb-3 rounded-lg">
                        <div className="flex justify-between items-start">
                          <p className="text-sm font-semibold text-gray-800">{item.medicineName || item.medicine?.name || "Unknown"}</p>
                          <span className="text-xs font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">Expired</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Qty: {item.availableQty || item.quantity || 0} · Expired: {item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : "N/A"}</p>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-4 border-t border-gray-200">
                  <button onClick={() => setShowExpiredModal(false)} className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition w-full">Close</button>
                </div>
              </div>
            </div>
          )}

          {/* PENDING TRANSFERS MODAL */}
          {showPendingModal && (
            <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
              <div className="bg-white rounded-xl w-[650px] max-h-[80vh] overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-4 flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white">Pending Transfers</h2>
                  <button onClick={() => setShowPendingModal(false)} className="text-white hover:text-gray-200"><FaTimes /></button>
                </div>
                
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                  {pendingTransfersList.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No pending transfers</p>
                  ) : (
                    pendingTransfersList.map((t) => {
                      const statusStyle = getStatusColor(t.status)
                      return (
                        <div key={t._id} className="border border-gray-200 p-4 mb-4 rounded-lg hover:shadow-md transition">
                          <div className="flex justify-between items-start mb-2">
                            <p className="text-sm font-medium text-gray-800">
                              <strong>Medicine:</strong> {t.medicineName || t.medicine?.name || "N/A"}
                            </p>
                            <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${statusStyle.bg} ${statusStyle.color}`}>
                              <span className="text-xs">{getStatusIcon(t.status)}</span>
                              <span className="text-xs font-semibold">{t.status}</span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-1">
                            <strong>Quantity:</strong> {t.quantity}
                          </p>
                          <p className="text-sm text-gray-600 mb-1">
                            <strong>From:</strong> {t.fromHospital?.hospitalName || t.fromHospital?.name || "N/A"}
                          </p>
                          <p className="text-xs text-gray-400 mb-3">
                            <strong>Requested:</strong> {new Date(t.createdAt).toLocaleString()}
                          </p>

                          {(role === "hospital_admin" || role === "store_manager") && (
                            <button
                              onClick={() => approveTransfer(t._id)}
                              className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded mt-1 w-full transition"
                            >
                              Approve Transfer
                            </button>
                          )}
                        </div>
                      )
                    })
                  )}
                </div>
                
                <div className="p-4 border-t border-gray-200">
                  <button onClick={() => setShowPendingModal(false)} className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition w-full">Close</button>
                </div>
              </div>
            </div>
          )}

          {/* INCOMING MODAL */}
          {showIncomingModal && (
            <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
              <div className="bg-white rounded-xl w-[600px] max-h-[80vh] overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 p-4 flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white">Incoming Transfers</h2>
                  <button onClick={() => setShowIncomingModal(false)} className="text-white hover:text-gray-200"><FaTimes /></button>
                </div>
                
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                  {incomingTransfersList.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No incoming transfers</p>
                  ) : (
                    incomingTransfersList.map((t) => {
                      const statusStyle = getStatusColor(t.status)
                      return (
                        <div key={t._id} className="border border-gray-200 p-4 mb-4 rounded-lg hover:shadow-md transition">
                          <div className="flex justify-between items-start mb-2">
                            <p className="text-sm font-medium text-gray-800">
                              <strong>Medicine:</strong> {t.medicineName || t.medicine?.name || "N/A"}
                            </p>
                            <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${statusStyle.bg} ${statusStyle.color}`}>
                              <span className="text-xs">{getStatusIcon(t.status)}</span>
                              <span className="text-xs font-semibold">{t.status}</span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-1">
                            <strong>Quantity:</strong> {t.quantity}
                          </p>
                          <p className="text-sm text-gray-600 mb-1">
                            <strong>From:</strong> {t.fromHospital?.hospitalName || t.fromHospital?.name || "N/A"}
                          </p>
                          <p className="text-xs text-gray-400 mb-3">
                            <strong>Requested:</strong> {new Date(t.createdAt).toLocaleString()}
                          </p>

                          <button
                            onClick={() => receiveTransfer(t._id)}
                            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded mt-1 w-full transition"
                          >
                            Accept & Receive
                          </button>
                        </div>
                      )
                    })
                  )}
                </div>
                
                <div className="p-4 border-t border-gray-200">
                  <button onClick={() => setShowIncomingModal(false)} className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition w-full">Close</button>
                </div>
              </div>
            </div>
          )}

          {/* DISPATCH MODAL */}
          {showDispatchModal && (
            <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
              <div className="bg-white rounded-xl w-[500px] max-h-[80vh] overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-4 flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white">Dispatch Requests</h2>
                  <button onClick={() => setShowDispatchModal(false)} className="text-white hover:text-gray-200"><FaTimes /></button>
                </div>
                
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                  {approvedTransfers.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No approved requests to dispatch</p>
                  ) : (
                    approvedTransfers.map((t) => (
                      <div key={t._id} className="border border-gray-200 p-4 mb-4 rounded-lg hover:shadow-md transition">
                        <p className="text-sm font-medium text-gray-800 mb-1">
                          <strong>Medicine:</strong> {t.medicineName || t.medicine?.name || "N/A"}
                        </p>
                        <p className="text-sm text-gray-600 mb-1">
                          <strong>Quantity:</strong> {t.quantity}
                        </p>
                        <p className="text-sm text-gray-600 mb-3">
                          <strong>To:</strong> {t.toHospital?.hospitalName || t.toHospital?.name || "N/A"}
                        </p>
                        {(role === "hospital_admin" || role === "store_manager") && (
                          <button
                            onClick={() => dispatchTransfer(t._id)}
                            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm transition w-full"
                          >
                            Dispatch Now
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
                
                <div className="p-4 border-t border-gray-200">
                  <button onClick={() => setShowDispatchModal(false)} className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition w-full">Close</button>
                </div>
              </div>
            </div>
          )}

          {/* RECEIVE MODAL */}
          {showReceiveModal && (
            <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
              <div className="bg-white rounded-xl w-[500px] max-h-[80vh] overflow-hidden">
                <div className="bg-gradient-to-r from-green-500 to-green-600 p-4 flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white">Receive Medicines</h2>
                  <button onClick={() => setShowReceiveModal(false)} className="text-white hover:text-gray-200"><FaTimes /></button>
                </div>
                
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                  {receivedTransfers.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No dispatched medicines to receive</p>
                  ) : (
                    receivedTransfers.map((t) => (
                      <div key={t._id} className="border border-gray-200 p-4 mb-4 rounded-lg hover:shadow-md transition">
                        <p className="text-sm font-medium text-gray-800 mb-1">
                          <strong>Medicine:</strong> {t.medicineName || t.medicine?.name || "N/A"}
                        </p>
                        <p className="text-sm text-gray-600 mb-1">
                          <strong>Quantity:</strong> {t.quantity}
                        </p>
                        <p className="text-sm text-gray-600 mb-3">
                          <strong>From:</strong> {t.fromHospital?.hospitalName || t.fromHospital?.name || "N/A"}
                        </p>
                        {(role === "store_manager" || role === "pharmacist") && (
                          <button
                            onClick={() => receiveTransfer(t._id)}
                            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm transition w-full"
                          >
                            Receive Now
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
                
                <div className="p-4 border-t border-gray-200">
                  <button onClick={() => setShowReceiveModal(false)} className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition w-full">Close</button>
                </div>
              </div>
            </div>
          )}
          
          {/* OUTGOING MODAL */}
          {showOutgoingModal && (
            <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
              <div className="bg-white rounded-xl w-[600px] max-h-[80vh] overflow-hidden">
                <div className="bg-gradient-to-r from-red-500 to-red-600 p-4 flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white">Outgoing Transfers</h2>
                  <button onClick={() => setShowOutgoingModal(false)} className="text-white"><FaTimes /></button>
                </div>

                <div className="p-6 overflow-y-auto max-h-[60vh]">
                  {outgoingTransfersList.length === 0 ? (
                    <p className="text-gray-500 text-center">No outgoing transfers</p>
                  ) : (
                    outgoingTransfersList.map((t) => (
                      <div key={t._id} className="border p-4 mb-3 rounded-lg">
                        <p className="text-sm font-semibold">{t.medicineName || "N/A"}</p>
                        <p className="text-sm">Qty: {t.quantity}</p>
                        <p className="text-sm">To: {t.toHospital?.hospitalName || "N/A"}</p>
                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full mt-2 ${getStatusColor(t.status).bg} ${getStatusColor(t.status).color}`}>
                          {getStatusIcon(t.status)}
                          <span className="text-xs font-semibold">{t.status}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="p-4 border-t">
                  <button onClick={() => setShowOutgoingModal(false)} className="w-full bg-gray-300 px-4 py-2 rounded">Close</button>
                </div>
              </div>
            </div>
          )}

          {/* Middle Section - Recent Transfers & Alerts */}
          <div className="flex flex-col lg:flex-row gap-6 mb-8">
            {/* Recent Transfers */}
            <div className="flex-1 bg-white rounded-2xl p-7 border border-gray-100 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-1 h-6 bg-gradient-to-r from-[#e68a5e] to-[#e89b6e] rounded-full" />
                  <span className="font-bold text-lg text-gray-800">
                    {role === "district_admin" ? "Transfer Requests" : "Recent Transfers"}
                  </span>
                </div>
                <button 
                  onClick={() => navigate("/transfers")}
                  className="text-[#e68a5e] text-xs font-semibold bg-none border-none cursor-pointer flex items-center gap-1.5 hover:text-[#e89b6e] transition"
                >
                  View all <FaArrowRight className="w-3 h-3" />
                </button>
              </div>
              {transfersLoading ? (
                <div className="text-center py-10">
                  <FaSpinner className="animate-spin w-6 h-6 text-[#e68a5e] mx-auto" />
                </div>
              ) : recentTransfers.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  No recent transfers
                </div>
              ) : (
                recentTransfers.map((transfer, idx) => {
                  const statusStyle = getStatusColor(transfer.status)

                  return (
                    <div key={transfer._id} className={`flex items-center justify-between py-4 ${idx < recentTransfers.length - 1 ? 'border-b border-gray-100' : ''}`}>
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center text-lg font-bold text-[#e68a5e]">
                          {(transfer.medicine?.name || "M").substring(0, 2) || "M"}
                        </div>
                        <div>
                          <div className="font-semibold text-sm text-gray-800 mb-1">
                            {transfer.medicine?.name || "Unknown Medicine"}
                          </div>
                          <div className="text-xs text-gray-400">
                            → {transfer.toHospital?.hospitalName || "Unknown"} · {transfer.quantity || 0} units
                          </div>
                        </div>
                      </div>
                      <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full ${statusStyle.bg} ${statusStyle.color}`}>
                        <span className="text-xs">{getStatusIcon(transfer.status)}</span>
                        <span className="text-xs font-semibold">{transfer.status}</span>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Low Stock Alerts */}
            <div className="w-full lg:w-96 bg-white rounded-2xl p-7 border border-gray-100 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-1 h-6 bg-gradient-to-r from-[#e68a5e] to-[#e89b6e] rounded-full" />
                  <span className="font-bold text-lg text-gray-800">Low Stock Alerts</span>
                </div>
                <button 
                  onClick={() => navigate("/alerts")}
                  className="text-[#e68a5e] text-xs font-semibold bg-none border-none cursor-pointer flex items-center gap-1.5 hover:text-[#e89b6e] transition"
                >
                  View all <FaArrowRight className="w-3 h-3" />
                </button>
              </div>
              {alerts.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  No alerts
                </div>
              ) : (
                alerts.map((alert, idx) => (
                  <div key={alert.id || idx} className={`p-4 rounded-xl mb-3 ${alert.severity === "high" ? 'bg-orange-50 border border-orange-100' : 'bg-amber-50 border border-amber-100'}`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-2 h-2 rounded-full mt-1.5 ${alert.severity === "high" ? 'bg-[#e68a5e]' : 'bg-[#e89b6e]'}`} />
                      <div>
                        <div className="font-semibold text-sm text-gray-800 mb-1">
                          {alert.name}
                        </div>
                        <div className="text-xs text-gray-400">
                          {alert.sub}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Stock Overview Table - Only show for HOSPITAL_ADMIN */}
          {(role === "HOSPITAL_ADMIN" || role === "hospital_admin") && allBatches.length > 0 && (
            <div className="bg-white rounded-2xl p-7 border border-gray-100 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-1 h-6 bg-gradient-to-r from-[#e68a5e] to-[#e89b6e] rounded-full" />
                  <span className="font-bold text-lg text-gray-800">Stock Overview</span>
                </div>
                <button onClick={handleViewInventory} className="text-[#e68a5e] text-xs font-semibold bg-none border-none cursor-pointer flex items-center gap-1.5 hover:text-[#e89b6e] transition">
                  Full Inventory <FaArrowRight className="w-3 h-3" />
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b-2 border-gray-100">
                      <th className="text-left text-xs font-bold text-gray-400 pb-4">MEDICINE</th>
                      <th className="text-left text-xs font-bold text-gray-400 pb-4">CATEGORY</th>
                      <th className="text-left text-xs font-bold text-gray-400 pb-4">STOCK</th>
                      <th className="text-left text-xs font-bold text-gray-400 pb-4">EXPIRY</th>
                      <th className="text-left text-xs font-bold text-gray-400 pb-4">LEVEL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.map((item) => (
                      <tr key={item.id} className="border-b border-gray-50">
                        <td className="py-4 text-sm font-medium text-gray-800">{item.name}</td>
                        <td className="py-4 text-sm text-gray-500">{item.category}</td>
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <span className={`text-sm font-semibold ${item.level === "LOW" ? "text-red-500" : item.level === "MEDIUM" ? "text-amber-500" : "text-green-500"}`}>
                              {item.units} units
                            </span>
                            {item.level === "LOW" && (
                              <span className="text-xs px-2 py-0.5 bg-red-50 text-red-500 rounded-full">Critical</span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 text-sm text-gray-500">{item.expiry}</td>
                        <td className="py-4">
                          <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${
                                item.level === "LOW" ? "w-1/12 bg-red-500" : 
                                item.level === "MEDIUM" ? "w-1/2 bg-amber-500" : 
                                "w-4/5 bg-green-500"
                              }`}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard