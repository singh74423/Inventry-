import { useEffect, useState } from "react"
import Sidebar from "../components/Sidebar"
import Header from "../components/Header"

function Transfers() {

  const [transfers, setTransfers] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [medicines, setMedicines] = useState([])
  
  // 🔥 MULTIPLE MEDICINE STATE (replaces single medicine/quantity)
  const [selectedMedicines, setSelectedMedicines] = useState([
    { medicine: "", quantity: "" }
  ])
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [fetchLoading, setFetchLoading] = useState(true)

  // Get hospitalId from localStorage on component mount
  useEffect(() => {
    const hospitalId = localStorage.getItem("hospitalId")
    if (!hospitalId) {
      const user = JSON.parse(localStorage.getItem("user") || "{}")
      if (user.hospitalId) {
        localStorage.setItem("hospitalId", user.hospitalId)
      }
    }
  }, [])

  const user = JSON.parse(localStorage.getItem("user") || "{}");
const hospitalId = user.hospitalId;

  const fetchTransfersData = async () => {
    const token = localStorage.getItem("token")

    if (!token) {
      console.error("No token found")
      setFetchLoading(false)
      return
    }

    try {
      setFetchLoading(true)

      const res = await fetch("http://localhost:5000/api/transfers", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await res.json()
      console.log("API RESPONSE:", data)

      if (!res.ok) {
        throw new Error(data.message || "Failed to fetch transfers")
      }

      if (Array.isArray(data.data)) {
        setTransfers(data.data)
      } else if (Array.isArray(data.transfers)) {
        setTransfers(data.transfers)
      } else if (Array.isArray(data)) {
        setTransfers(data)
      } else {
        setTransfers([])
      }

    } catch (err) {
      console.error("Error fetching transfers:", err)
      setError(err.message)
      setTransfers([])
    } finally {
      setFetchLoading(false)
    }
  }

  const fetchMedicines = async () => {
    const token = localStorage.getItem("token")

    if (!token) {
      console.error("No token found")
      return
    }

    try {
      const res = await fetch("http://localhost:5000/api/medicines", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message || "Failed to fetch medicines")
      }

      if (Array.isArray(data.data)) {
        setMedicines(data.data)
      } else if (Array.isArray(data.medicines)) {
        setMedicines(data.medicines)
      } else if (Array.isArray(data)) {
        setMedicines(data)
      } else {
        setMedicines([])
      }

    } catch (err) {
      console.error("Error fetching medicines:", err)
      setMedicines([])
    }
  }

  useEffect(() => {
    fetchTransfersData()
    fetchMedicines()
  }, [])

  // 🔥 MULTI MEDICINE HANDLERS (new functions)
  const handleMedicineChange = (index, field, value) => {
    const updated = [...selectedMedicines]
    updated[index][field] = value
    setSelectedMedicines(updated)
  }

  const addRow = () => {
    setSelectedMedicines([
      ...selectedMedicines,
      { medicine: "", quantity: "" }
    ])
  }

  const removeRow = (index) => {
    setSelectedMedicines(
      selectedMedicines.filter((_, i) => i !== index)
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // 🔥 NEW VALIDATION for multiple medicines
    // Filter out empty medicines
    const validMedicines = selectedMedicines.filter(
      m => m.medicine && m.quantity && m.quantity > 0
    )

    if (validMedicines.length === 0) {
      setError("Please add at least one medicine with valid quantity")
      setLoading(false)
      return
    }

    // Check if any medicine has invalid quantity
    const hasInvalidQuantity = selectedMedicines.some(
      m => m.medicine && (!m.quantity || m.quantity <= 0)
    )
    
    if (hasInvalidQuantity) {
      setError("Please enter valid quantity for all selected medicines")
      setLoading(false)
      return
    }

    try {
      const token = localStorage.getItem("token")
      const fromHospital = localStorage.getItem("hospitalId")

      if (!token) {
        throw new Error("Please login first")
      }

      if (!fromHospital) {
        throw new Error("Hospital ID not found")
      }

      // 🔥 NEW FORMAT for multiple medicines
      const medicinesData = selectedMedicines
        .filter(m => m.medicine && m.quantity)
        .map(m => ({
          medicine: m.medicine,
          quantity: parseInt(m.quantity)
        }))

      const res = await fetch("http://localhost:5000/api/transfers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          medicines: medicinesData,  // 🔥 Changed from single medicine to array
          fromHospital
        })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message || "Failed to create transfer")
      }

      // Refresh transfers list
      await fetchTransfersData()
      
      // 🔥 RESET with single row
      setSelectedMedicines([{ medicine: "", quantity: "" }])
      setShowModal(false)
      setError(null)

    } catch (err) {
      console.error("Error creating transfer:", err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

const getStatusColor = (status) => {
  switch (status) {
    case "PENDING":
      return { bg: "bg-orange-50", color: "text-orange-600", label: "Pending" }

    case "HOSPITAL_APPROVED":
      return { bg: "bg-blue-50", color: "text-blue-600", label: "Hospital Approved" }

    case "DISTRICT_APPROVED":
      return { bg: "bg-green-50", color: "text-green-600", label: "District Approved" }

    case "DISPATCHED":
      return { bg: "bg-purple-50", color: "text-purple-600", label: "Dispatched" }

    case "COMPLETED":
      return { bg: "bg-emerald-50", color: "text-emerald-600", label: "Completed" }

    case "REJECTED":
      return { bg: "bg-red-50", color: "text-red-600", label: "Rejected" }

    default:
      return { bg: "bg-gray-50", color: "text-gray-500", label: status || "Unknown" }
  }
}

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A"
    try {
      const date = new Date(dateStr)
      return date.toLocaleDateString()
    } catch {
      return dateStr
    }
  }

const dispatchTransfers = transfers.filter(t => {
  const toHospitalId =
    typeof t.toHospital === "object"
      ? t.toHospital?._id
      : t.toHospital;

  const fromHospitalId =
    typeof t.fromHospital === "object"
      ? t.fromHospital?._id
      : t.fromHospital;

  return (
    toHospitalId?.toString() === hospitalId?.toString() ||
    fromHospitalId?.toString() === hospitalId?.toString()
  );
});

  return (
    <div className="flex font-sans">
      <Sidebar />

      <div className="flex-1 min-h-screen bg-gray-50">
        <Header />

        <div className="p-8 md:p-10">

          {/* Header Section */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">
                Transfers
              </h2>
              <p className="text-sm text-gray-500">
                Manage medicine transfers between hospitals
              </p>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="bg-gradient-to-r from-[#e68a5e] to-[#e89b6e] text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
            >
              + New Transfer
            </button>
            
          </div>

          {/* Transfers Table */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-5">
              Transfer History
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b-2 border-gray-100">
                    <th className="text-left text-xs font-bold text-gray-400 pb-3">S.No</th>
                    <th className="text-left text-xs font-bold text-gray-400 pb-3">Medicine</th>
                    <th className="text-left text-xs font-bold text-gray-400 pb-3">Batch</th>
                    <th className="text-left text-xs font-bold text-gray-400 pb-3">Quantity</th>
                    <th className="text-left text-xs font-bold text-gray-400 pb-3">From</th>
                    <th className="text-left text-xs font-bold text-gray-400 pb-3">To</th>
                    <th className="text-left text-xs font-bold text-gray-400 pb-3">Status</th>
                    <th className="text-left text-xs font-bold text-gray-400 pb-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {fetchLoading ? (
                    <tr>
                      <td colSpan="8" className="text-center py-12 text-gray-400">
                        <div className="w-10 h-10 border-4 border-gray-100 border-t-orange-500 rounded-full animate-spin mx-auto mb-4" />
                        Loading transfers...
                      </td>
                    </tr>
                  ) : dispatchTransfers.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="text-center py-12 text-gray-400">
                        <div className="text-5xl mb-3">📦</div>
                        <div className="text-base font-semibold text-gray-600 mb-1">No transfers found</div>
                        <div className="text-xs">Click "New Transfer" to create one</div>
                      </td>
                    </tr>
                  ) : (
                   dispatchTransfers.map((t, index) => {
                      const statusStyle = getStatusColor(t.status)
                      return (
                        <tr key={t._id || index} className="border-b border-gray-100 hover:bg-gray-50 transition">
                          <td className="py-4 text-xs text-gray-400">{index + 1}</td>
                          <td className="py-4 font-semibold text-sm text-gray-800">
                         {t.medicine?.medicineName || t.medicine?.name || "N/A"}
                          </td>
                          <td className="py-4 text-sm text-gray-600">
                            {t.batch?.batchNumber || t.batchNumber || "N/A"}
                          </td>
                          <td className="py-4 text-sm text-gray-600">{t.quantity} units</td>
                          <td className="py-4 text-sm text-gray-600">
                            {t.fromHospital?.hospitalName || t.fromHospital?.name || "N/A"}
                          </td>
                          <td className="py-4 text-sm text-gray-600">
                            {t.toHospital?.hospitalName || t.toHospital?.name || "N/A"}
                          </td>
                          <td className="py-4">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${statusStyle.bg} ${statusStyle.color}`}>
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                              {statusStyle.label}
                            </span>
                          </td>
                          <td className="py-4 text-xs text-gray-400">{formatDate(t.createdAt)}</td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Modal - UPDATED with multiple medicines */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000] backdrop-blur-sm overflow-y-auto py-8"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-2xl p-7 w-[90%] max-w-lg shadow-xl my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-xl font-bold text-gray-800">Create New Transfer</h3>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-gray-100 transition text-gray-400 text-xl flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-5 border border-red-100">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="max-h-[60vh] overflow-y-auto px-1">
              
              {/* 🔥 MULTIPLE MEDICINE ROWS */}
              {selectedMedicines.map((item, index) => (
                <div key={index} className="mb-4 p-3 border border-gray-100 rounded-lg bg-gray-50">
                  
                  {/* Medicine Dropdown */}
                  <div className="mb-3">
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                      Medicine {index + 1} *
                    </label>
                    <select
                      value={item.medicine}
                      onChange={(e) => handleMedicineChange(index, "medicine", e.target.value)}
                      required
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#e68a5e] focus:ring-1 focus:ring-[#e68a5e]"
                    >
                      <option value="">Select Medicine</option>
                      {medicines.map(m => (
                        <option key={m._id} value={m._id}>
                          {m.medicineName || m.name} {m.medicineCode ? `(${m.medicineCode})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Quantity Input */}
                  <div className="mb-2">
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                      Quantity *
                    </label>
                    <input
                      type="number"
                      placeholder="Enter quantity"
                      value={item.quantity}
                      onChange={(e) => handleMedicineChange(index, "quantity", e.target.value)}
                      required
                      min="1"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#e68a5e] focus:ring-1 focus:ring-[#e68a5e]"
                    />
                  </div>

                  {/* Remove Button */}
                  {selectedMedicines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRow(index)}
                      className="text-red-500 text-xs hover:text-red-700 mt-1"
                    >
                      ✕ Remove
                    </button>
                  )}
                </div>
              ))}

              {/* Add More Medicines Button */}
              <button
                type="button"
                onClick={addRow}
                className="w-full mb-4 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-semibold text-gray-600 transition"
              >
                + Add Another Medicine
              </button>

              {/* Buttons */}
              <div className="flex gap-3 sticky bottom-0 bg-white pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-semibold text-gray-600 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-[#e68a5e] to-[#e89b6e] hover:shadow-md rounded-lg text-sm font-semibold text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Creating..." : "Create Transfer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Transfers