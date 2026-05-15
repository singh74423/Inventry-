import { useEffect, useState } from "react"
import { FaCheckCircle, FaTimesCircle, FaClock, FaExchangeAlt } from "react-icons/fa"
import Header from "../../components/Header"
import Sidebar from "../../components/Sidebar"

function MSDashboard() {

const [transfers, setTransfers] = useState([])
const [allTransfers, setAllTransfers] = useState([])
const [loading, setLoading] = useState(true)

// 🔥 counts
const [approvedToday, setApprovedToday] = useState(0)
const [rejectedCount, setRejectedCount] = useState(0)
const [urgentCount, setUrgentCount] = useState(0)

const fetchTransfers = async () => {
  try {
    const token = localStorage.getItem("token")

    const res = await fetch("http://localhost:5000/api/transfers", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    const data = await res.json()

    let arr = []
    if (Array.isArray(data)) arr = data
    else if (data.data) arr = data.data

    setAllTransfers(arr)

    const pending = arr.filter(t => t.status === "PENDING")
    setTransfers(pending)

    const today = new Date().toDateString()
    const approved = arr.filter(t => 
      t.status === "APPROVED" &&
      new Date(t.updatedAt).toDateString() === today
    )
    setApprovedToday(approved.length)

    const rejected = arr.filter(t => t.status === "REJECTED")
    setRejectedCount(rejected.length)

    const urgent = arr.filter(t => 
      t.priority === "HIGH" && t.status === "PENDING"
    )
    setUrgentCount(urgent.length)

  } catch (err) {
    console.log(err)
  } finally {
    setLoading(false)
  }
}

useEffect(() => {
  fetchTransfers()
}, [])

// ✅ APPROVE (FIXED API)
const handleApprove = async (id) => {
  const token = localStorage.getItem("token")

  await fetch(`http://localhost:5000/api/transfers/hospital-approve/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  fetchTransfers()
}

// ❌ REJECT (FIXED API)
const handleReject = async (id) => {
  const token = localStorage.getItem("token")

  await fetch(`http://localhost:5000/api/transfers/hospital-reject/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  fetchTransfers()
}

// 🚨 Alerts
const alerts = [
  ...allTransfers.filter(t => t.priority === "HIGH" && t.status === "PENDING")
]

return (
<div className="flex">
  <Sidebar/>

  <div className="flex-1 bg-gray-50 min-h-screen">
    <Header/>

    <div className="p-8">

      <h1 className="text-2xl font-bold mb-6">
        Medical Superintendent Dashboard
      </h1>

      {/* STATS */}
      <div className="grid grid-cols-4 gap-6 mb-8">

        <div className="bg-white p-6 rounded-xl shadow">
          <p className="text-gray-400 text-sm">Pending Transfers</p>
          <h2 className="text-3xl font-bold text-orange-500">
            {transfers.length}
          </h2>
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <p className="text-gray-400 text-sm">Approved Today</p>
          <h2 className="text-3xl font-bold text-green-500">
            {approvedToday}
          </h2>
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <p className="text-gray-400 text-sm">Rejected</p>
          <h2 className="text-3xl font-bold text-red-500">
            {rejectedCount}
          </h2>
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <p className="text-gray-400 text-sm">Urgent Requests</p>
          <h2 className="text-3xl font-bold text-red-600">
            {urgentCount}
          </h2>
        </div>

      </div>

      <div className="grid grid-cols-3 gap-6">

        {/* TABLE */}
        <div className="col-span-2 bg-white p-6 rounded-xl shadow">

          <div className="flex items-center gap-2 mb-4">
            <FaExchangeAlt />
            <h2 className="font-semibold text-lg">Pending Transfers</h2>
          </div>

          {loading ? (
            <p>Loading...</p>
          ) : transfers.length === 0 ? (
            <p className="text-gray-400">No pending transfers</p>
          ) : (

            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th>Medicine</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Qty</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {transfers.map((t) => (
                  <tr key={t._id} className="border-b">

                    <td>{t.medicineName}</td>
                    <td>{t.from}</td>
                    <td>{t.to}</td>
                    <td>{t.quantity}</td>

                    <td>
                      <span className="px-2 py-1 bg-gray-100 text-xs rounded">
                        {t.priority || "NORMAL"}
                      </span>
                    </td>

                    <td className="text-orange-500 flex items-center gap-1">
                      <FaClock /> Pending
                    </td>

                    <td className="flex gap-2 py-2">

                      <button
                        onClick={() => handleApprove(t._id)}
                        className="bg-green-500 text-white px-3 py-1 rounded flex items-center gap-1"
                      >
                        <FaCheckCircle /> Approve
                      </button>

                      <button
                        onClick={() => handleReject(t._id)}
                        className="bg-red-500 text-white px-3 py-1 rounded flex items-center gap-1"
                      >
                        <FaTimesCircle /> Reject
                      </button>

                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          )}

        </div>

        {/* ALERT */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h2 className="font-semibold text-lg mb-4">Alerts</h2>

          {alerts.length === 0 ? (
            <p className="text-gray-400">No alerts</p>
          ) : (
            alerts.map(a => (
              <div key={a._id}>
                🔥 {a.medicineName}
              </div>
            ))
          )}
        </div>

      </div>

    </div>
  </div>
</div>
)
}

export default MSDashboard