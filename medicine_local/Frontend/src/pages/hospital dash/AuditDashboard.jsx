import { useEffect, useState } from "react"
import { FaFileAlt, FaExchangeAlt, FaChartLine, FaBell } from "react-icons/fa"
import Header from "../../components/Header"
import Sidebar from "../../components/Sidebar"

function AuditorDashboard() {
   
  const [transfers, setTransfers] = useState([])
  const [logs, setLogs] = useState([])
  const [summary, setSummary] = useState({})
  const [loading, setLoading] = useState(true)
const [alerts, setAlerts] = useState([])
  const token = localStorage.getItem("token")

  const fetchData = async () => {
    try {
      
  console.log("🚀 fetchData running")
      // 🔹 Transfers
      const tRes = await fetch("http://localhost:5000/api/transfers/", {
        headers: { Authorization: `Bearer ${token}` }
      })
      const tData = await tRes.json()

      // 🔹 Audit Logs (✅ FIXED)
      const logRes = await fetch("http://localhost:5000/api/audit/logs", {
        headers: { Authorization: `Bearer ${token}` }
      })
      const logData = await logRes.json()

      // 🔹 Reports (✅ FIXED - 3 APIs)

      const stockRes = await fetch("http://localhost:5000/api/reports/stock", {
        headers: { Authorization: `Bearer ${token}` }
      })
      const stockData = await stockRes.json()

      const expiryRes = await fetch("http://localhost:5000/api/expiry/expired", {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      const expiryData = await expiryRes.json()
      setAlerts(
  Array.isArray(expiryData.data) ? expiryData.data : []
)

      const transferRes = await fetch("http://localhost:5000/api/reports/transfers", {
        headers: { Authorization: `Bearer ${token}` }
      })
      const transferData = await transferRes.json()

      // 🔥 SET DATA (FIXED)
  setTransfers(
  Array.isArray(tData) ? tData : tData.data || []
)

     setLogs(Array.isArray(logData.data) ? logData.data : [])

console.log("STOCK:", stockData)
console.log("TRANSFER:", transferData)
console.log("EXPIRY:", expiryData)

setSummary({
  totalStock: stockData.data?.length || 0,
  transferCount: transferData.count || 0,
  rejectedCount: 0, 
  expiredValue: expiryData.count || 0
})

    } catch (err) {
      console.log(err)
    } finally {
      setLoading(false)
    }
  }

useEffect(() => {
  console.log("🔥 useEffect called")
  fetchData()
}, [])

  return (
    <div className="flex">
      <Sidebar />

      <div className="flex-1 bg-gray-50 min-h-screen">
        <Header />

        <div className="p-8">

          <h1 className="text-2xl font-bold mb-6">
            Auditor Dashboard
          </h1>

          {/* 🔝 STATS */}
          <div className="grid grid-cols-4 gap-6 mb-8">

            <div className="bg-white p-6 rounded-xl shadow">
              <p className="text-gray-400 text-sm">Total Stock</p>
              <h2 className="text-3xl font-bold text-blue-500">
                {summary.totalStock || 0}
              </h2>
            </div>

            <div className="bg-white p-6 rounded-xl shadow">
              <p className="text-gray-400 text-sm">Total Transfers</p>
              <h2 className="text-3xl font-bold text-purple-500">
                {summary.transferCount || 0}
              </h2>
            </div>

            {/* <div className="bg-white p-6 rounded-xl shadow">
              <p className="text-gray-400 text-sm">Rejected</p>
              <h2 className="text-3xl font-bold text-red-500">
                {summary.rejectedCount || 0}
              </h2>
            </div> */}

            <div className="bg-white p-6 rounded-xl shadow">
              <p className="text-gray-400 text-sm">Expired</p>
              <h2 className="text-3xl font-bold text-orange-500">
                 {summary.expiredValue || 0}
              </h2>
            </div>

          </div>

          <div className="grid grid-cols-3 gap-6">

            {/* 🔁 TRANSFER HISTORY */}
            <div className="col-span-2 bg-white p-6 rounded-xl shadow">

              <div className="flex items-center gap-2 mb-4">
                <FaExchangeAlt />
                <h2 className="font-semibold text-lg">Transfer History</h2>
              </div>

              {loading ? (
                <p>Loading...</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Medicine</th>
                      <th className="text-left py-2">From</th>
                      <th className="text-left py-2">To</th>
                      <th className="text-left py-2">Qty</th>
                      <th className="text-left py-2">Status</th>
                      <th className="text-left py-2">Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {transfers.slice(0, 8).map((t) => (
                      <tr key={t._id} className="border-b">

                        <td className="py-2">{t.medicine?.name || t.medicine?.medicineName || "N/A"}</td>
                        <td>{t.from || t.fromHospital?.name}</td>
                        <td>{t.to || t.toHospital?.name}</td>
                        <td>{t.quantity}</td>

                        <td>
                          <span className={`px-2 py-1 rounded text-xs ${
                            t.status === "APPROVED"
                              ? "bg-green-100 text-green-600"
                              : t.status === "REJECTED"
                              ? "bg-red-100 text-red-600"
                              : "bg-orange-100 text-orange-600"
                          }`}>
                            {t.status}
                          </span>
                        </td>

                        <td>
                          {new Date(t.createdAt).toLocaleDateString()}
                        </td>

                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

            </div>

            {/* 🚨 ALERTS */}
            <div className="bg-white p-6 rounded-xl shadow">
              <div className="flex items-center gap-2 mb-4">
                <FaBell />
                <h2 className="font-semibold text-lg">Alerts</h2>
              </div>

      {alerts.length === 0 ? (
  <p className="text-gray-400 text-sm">No alerts available</p>
) : (
<ul className="space-y-3">
  {alerts.slice(0, 5).map((item) => (
    <li
      key={item._id}
      className="bg-red-50 border border-red-200 rounded-lg p-3"
    >
      <div className="flex justify-between items-start">

        {/* LEFT */}
        <div>
          <p className="font-semibold text-red-600">
            {item.medicine?.name || "Unknown Medicine"}
          </p>

          <p className="text-xs text-gray-500 mt-1">
            Expired on{" "}
            {new Date(item.expiryDate).toLocaleDateString()}
          </p>

          <p className="text-xs text-gray-400">
            {item.hospitalId?.name || "Unknown Hospital"}
          </p>
        </div>

        {/* RIGHT BADGE */}
        <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded">
          Expired
        </span>

      </div>
    </li>
  ))}
</ul>
)}
            </div>

          </div>

          {/* 📜 AUDIT LOGS */}
          <div className="bg-white p-6 rounded-xl shadow mt-8">

            <div className="flex items-center gap-2 mb-4">
              <FaFileAlt />
              <h2 className="font-semibold text-lg">Audit Logs</h2>
            </div>

            {loading ? (
              <p>Loading...</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">User</th>
                    <th className="text-left py-2">Action</th>
                    <th className="text-left py-2">Module</th>
                    <th className="text-left py-2">Time</th>
                    <th className="text-left py-2">Details</th>
                  </tr>
                </thead>

                <tbody>
                  {logs.slice(0, 8).map((log) => (
                    <tr key={log._id} className="border-b">

                      <td className="py-2">{log.user?.name || "N/A"}</td>
                      <td>{log.action}</td>
                      <td>{log.module}</td>

                      <td>
                        {new Date(log.createdAt || log.timestamp).toLocaleString()}
                      </td>

                      <td className="text-gray-500 text-xs">
                        {log.description || log.details}
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            )}

          </div>

        </div>
      </div>
    </div>
  )
}

export default AuditorDashboard