import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import DistrictTable from "../components/dashboard/DistrictTable";
import {
  FaBoxes,
  FaExchangeAlt,
  FaExclamationTriangle,
  FaArrowRight,
  FaCheckCircle,
  FaClock,
  FaTruck,
  FaBell,
  FaTimes,
  FaSpinner,
  FaHospital,
  FaExclamationCircle,
  FaBoxOpen,
} from "react-icons/fa";

function DistrictDashboard() {
  const [stats, setStats] = useState({
    totalHospitals: 0,
    totalStock: 0,
    nearExpiry: 0,
    pendingTransfers: 0,
    lowStockHospitals: 0,
    outOfStock: 0,
  });

  const [hospitals, setHospitals] = useState([]);
  const [selectedTransfer, setSelectedTransfer] = useState(null);
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  // Modal states
  const [showPendingModal, setShowPendingModal] = useState(false);
  const [showHospitalsModal, setShowHospitalsModal] = useState(false);
  const [showLowStockModal, setShowLowStockModal] = useState(false);
  const [showOutOfStockModal, setShowOutOfStockModal] = useState(false);

  const fetchHospitals = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/hospitals", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setHospitals(data);

      let totalStockCount = 0;
      let nearExpiryCount = 0;
      let lowStockCount = 0;
      let outOfStockCount = 0;

      data.forEach((hospital) => {
        if (hospital.totalStock) totalStockCount += hospital.totalStock;
        if (hospital.nearExpiryCount) nearExpiryCount += hospital.nearExpiryCount;
        if (hospital.lowStock === true) lowStockCount++;
        if (hospital.outOfStock === true) outOfStockCount++;
      });

      setStats((prev) => ({
        ...prev,
        totalHospitals: data.length,
        totalStock: totalStockCount,
        nearExpiry: nearExpiryCount,
        lowStockHospitals: lowStockCount,
        outOfStock: outOfStockCount,
      }));
    } catch (err) {
      console.error("Error fetching hospitals:", err);
    }
  };

  const fetchTransfers = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/transfers/district-transfers", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch transfers");
      const data = await res.json();
      setTransfers(data);

      const pendingCount = data.filter(
        (t) => t.status === "PENDING" || t.districtApproved === false
      ).length;

      setStats((prev) => ({ ...prev, pendingTransfers: pendingCount }));
    } catch (err) {
      console.error("Error fetching transfers:", err);
    }
  };

  const approveTransfer = async (id) => {
    try {
      const token = localStorage.getItem("token");
      setLoading(true);
      const response = await fetch(
        `http://localhost:5000/api/transfers/district-approve/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to approve transfer");
      }
      setSelectedTransfer(null);
      setShowPendingModal(false);
      await fetchTransfers();
      alert("Transfer approved successfully!");
    } catch (err) {
      alert(err.message || "Error approving transfer");
    } finally {
      setLoading(false);
    }
  };

  const rejectTransfer = async (id) => {
    try {
      const token = localStorage.getItem("token");
      setLoading(true);
      const response = await fetch(
        `http://localhost:5000/api/transfers/district-reject/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to reject transfer");
      }
      setSelectedTransfer(null);
      setShowPendingModal(false);
      await fetchTransfers();
      alert("Transfer rejected!");
    } catch (err) {
      alert(err.message || "Error rejecting transfer");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadAll = async () => {
      setPageLoading(true);
      await Promise.all([fetchHospitals(), fetchTransfers()]);
      setPageLoading(false);
    };
    loadAll();
  }, []);

  const getStatusIcon = (status) => {
    switch (status) {
      case "PENDING":
      case "pending":
        return <FaClock className="w-3 h-3" />;
      case "APPROVED":
        return <FaCheckCircle className="w-3 h-3" />;
      case "DISPATCHED":
        return <FaTruck className="w-3 h-3" />;
      default:
        return <FaClock className="w-3 h-3" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "PENDING":
      case "pending":
        return { bg: "bg-orange-50", color: "text-orange-600" };
      case "APPROVED":
        return { bg: "bg-green-50", color: "text-green-600" };
      case "DISPATCHED":
        return { bg: "bg-blue-50", color: "text-blue-500" };
      default:
        return { bg: "bg-gray-50", color: "text-gray-500" };
    }
  };

  const pendingTransfersList = transfers.filter(
    (t) => t.status === "pending" || t.districtApproved === false
  );

  const lowStockHospitalsList = hospitals.filter((h) => h.lowStock === true);
  const outOfStockHospitalsList = hospitals.filter((h) => h.outOfStock === true);

  return (
    <div className="flex font-sans">
      <Sidebar />
      <div className="flex-1 min-h-screen bg-gray-50">
        <Header />

        <div className="p-8 md:p-10">

          {/* Near Expiry Alert Banner */}
          {stats.nearExpiry > 0 && (
            <div
              className="rounded-2xl p-5 mb-8 flex items-center justify-between"
              style={{
                background:
                  "linear-gradient(135deg, #e68a5e 0%, #e89b6e 50%, #eaac7e 100%)",
              }}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                  <FaBell className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="font-extrabold text-lg text-white mb-1">
                    {stats.nearExpiry} Medicine{stats.nearExpiry !== 1 ? "s" : ""} Near Expiry Across District
                  </div>
                  <div className="text-sm text-white/90">
                    Check hospitals for near expiry medicines
                  </div>
                </div>
              </div>
              <FaArrowRight className="text-white w-5 h-5" />
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6 mb-8">

            {/* TOTAL HOSPITALS */}
            <div
              onClick={() => setShowHospitalsModal(true)}
              className="bg-white rounded-2xl p-6 cursor-pointer transition-all duration-200 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1"
            >
              <div className="mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-[#e68a5e] to-[#e89b6e] rounded-2xl flex items-center justify-center">
                  <FaHospital className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-xs font-semibold text-gray-400 mb-2">TOTAL HOSPITALS</div>
              <div className="text-4xl font-extrabold text-gray-800">
                {pageLoading ? <FaSpinner className="animate-spin" /> : stats.totalHospitals}
              </div>
            </div>

            {/* TOTAL STOCK */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
              <div className="mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-[#e89b6e] to-[#eaac7e] rounded-2xl flex items-center justify-center">
                  <FaBoxes className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-xs font-semibold text-gray-400 mb-2">TOTAL STOCK</div>
              <div className="text-4xl font-extrabold text-gray-800">
                {pageLoading ? <FaSpinner className="animate-spin" /> : stats.totalStock.toLocaleString()}
              </div>
            </div>

            {/* NEAR EXPIRY */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
              <div className="mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-[#f59e0b] to-[#f97316] rounded-2xl flex items-center justify-center">
                  <FaExclamationTriangle className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-xs font-semibold text-gray-400 mb-2">NEAR EXPIRY</div>
              <div className="text-4xl font-extrabold text-[#e68a5e]">
                {pageLoading ? <FaSpinner className="animate-spin" /> : stats.nearExpiry}
              </div>
            </div>

            {/* PENDING TRANSFERS */}
            <div
              onClick={() => setShowPendingModal(true)}
              className="bg-white rounded-2xl p-6 cursor-pointer transition-all duration-200 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1"
            >
              <div className="mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-400 rounded-2xl flex items-center justify-center">
                  <FaExchangeAlt className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-xs font-semibold text-gray-400 mb-2">PENDING TRANSFERS</div>
              <div className="text-4xl font-extrabold text-gray-800">
                {pageLoading ? <FaSpinner className="animate-spin" /> : stats.pendingTransfers}
              </div>
              {stats.pendingTransfers > 0 && (
                <div className="text-xs text-purple-500 mt-1">Click to view →</div>
              )}
            </div>

            {/* LOW STOCK HOSPITALS */}
            <div
              onClick={() => setShowLowStockModal(true)}
              className="bg-white rounded-2xl p-6 cursor-pointer transition-all duration-200 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1"
            >
              <div className="mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-yellow-400 rounded-2xl flex items-center justify-center">
                  <FaExclamationCircle className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-xs font-semibold text-gray-400 mb-2">LOW STOCK HOSPITALS</div>
              <div className="text-4xl font-extrabold text-yellow-500">
                {pageLoading ? <FaSpinner className="animate-spin" /> : stats.lowStockHospitals}
              </div>
            </div>

            {/* OUT OF STOCK */}
            <div
              onClick={() => setShowOutOfStockModal(true)}
              className="bg-white rounded-2xl p-6 cursor-pointer transition-all duration-200 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1"
            >
              <div className="mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-red-400 rounded-2xl flex items-center justify-center">
                  <FaBoxOpen className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-xs font-semibold text-gray-400 mb-2">OUT OF STOCK</div>
              <div className="text-4xl font-extrabold text-red-500">
                {pageLoading ? <FaSpinner className="animate-spin" /> : stats.outOfStock}
              </div>
            </div>
          </div>

          {/* ---- MODALS ---- */}

          {/* Total Hospitals Modal */}
          {showHospitalsModal && (
            <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
              <div className="bg-white rounded-xl w-[600px] max-h-[80vh] overflow-hidden">
                <div className="bg-gradient-to-r from-[#e68a5e] to-[#e89b6e] p-4 flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white">All Hospitals</h2>
                  <button onClick={() => setShowHospitalsModal(false)} className="text-white hover:text-gray-200">
                    <FaTimes />
                  </button>
                </div>
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                  {hospitals.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No hospitals found</p>
                  ) : (
                    hospitals.map((h, idx) => (
                      <div key={h._id || idx} className="border border-gray-200 p-4 mb-3 rounded-lg hover:shadow-md transition">
                        <p className="text-sm font-semibold text-gray-800">{h.name || h.hospitalName || "Unknown"}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {h.district || "—"} · Stock: {h.totalStock || 0}
                        </p>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-4 border-t border-gray-200">
                  <button onClick={() => setShowHospitalsModal(false)} className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition w-full">
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Pending Transfers Modal */}
          {showPendingModal && (
            <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
              <div className="bg-white rounded-xl w-[600px] max-h-[80vh] overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-4 flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white">Pending Transfers</h2>
                  <button onClick={() => setShowPendingModal(false)} className="text-white hover:text-gray-200">
                    <FaTimes />
                  </button>
                </div>
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                  {pendingTransfersList.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No pending transfers</p>
                  ) : (
                    pendingTransfersList.map((t) => {
                      const statusStyle = getStatusColor(t.status);
                      return (
                        <div key={t._id} className="border border-gray-200 p-4 mb-4 rounded-lg hover:shadow-md transition">
                          <div className="flex justify-between items-start mb-2">
                            <p className="text-sm font-semibold text-gray-800">
                              {t.medicine?.name || t.medicineName || "N/A"}
                            </p>
                            <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${statusStyle.bg} ${statusStyle.color}`}>
                              <span className="text-xs">{getStatusIcon(t.status)}</span>
                              <span className="text-xs font-semibold uppercase">{t.status}</span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-1">
                            <strong>Quantity:</strong> {t.quantity}
                          </p>
                          <p className="text-sm text-gray-600 mb-1">
                            <strong>From:</strong> {t.fromHospital?.name || t.fromHospitalName || "N/A"}
                          </p>
                          <p className="text-sm text-gray-600 mb-1">
                            <strong>To:</strong> {t.toHospital?.name || t.toHospitalName || "N/A"}
                          </p>
                          <p className="text-xs text-gray-400 mb-3">
                            <strong>Requested:</strong> {new Date(t.createdAt).toLocaleString()}
                          </p>
                          <div className="flex gap-2">
                            <button
                              onClick={() => approveTransfer(t._id)}
                              disabled={loading}
                              className="flex-1 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm transition disabled:opacity-50"
                            >
                              {loading ? "Approving..." : "Approve"}
                            </button>
                            <button
                              onClick={() => rejectTransfer(t._id)}
                              disabled={loading}
                              className="flex-1 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm transition disabled:opacity-50"
                            >
                              {loading ? "Rejecting..." : "Reject"}
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
                <div className="p-4 border-t border-gray-200">
                  <button onClick={() => setShowPendingModal(false)} className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition w-full">
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Low Stock Hospitals Modal */}
          {showLowStockModal && (
            <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
              <div className="bg-white rounded-xl w-[600px] max-h-[80vh] overflow-hidden">
                <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 p-4 flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white">Low Stock Hospitals</h2>
                  <button onClick={() => setShowLowStockModal(false)} className="text-white hover:text-gray-200">
                    <FaTimes />
                  </button>
                </div>
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                  {lowStockHospitalsList.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No low stock hospitals</p>
                  ) : (
                    lowStockHospitalsList.map((h, idx) => (
                      <div key={h._id || idx} className="border border-yellow-100 bg-yellow-50 p-4 mb-3 rounded-lg">
                        <div className="flex justify-between items-start">
                          <p className="text-sm font-semibold text-gray-800">{h.name || h.hospitalName || "Unknown"}</p>
                          <span className="text-xs font-bold text-yellow-600 bg-yellow-100 px-2 py-0.5 rounded-full">Low Stock</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Stock: {h.totalStock || 0}</p>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-4 border-t border-gray-200">
                  <button onClick={() => setShowLowStockModal(false)} className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition w-full">
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Out of Stock Hospitals Modal */}
          {showOutOfStockModal && (
            <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
              <div className="bg-white rounded-xl w-[600px] max-h-[80vh] overflow-hidden">
                <div className="bg-gradient-to-r from-red-500 to-red-600 p-4 flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white">Out of Stock Hospitals</h2>
                  <button onClick={() => setShowOutOfStockModal(false)} className="text-white hover:text-gray-200">
                    <FaTimes />
                  </button>
                </div>
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                  {outOfStockHospitalsList.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No out of stock hospitals</p>
                  ) : (
                    outOfStockHospitalsList.map((h, idx) => (
                      <div key={h._id || idx} className="border border-red-100 bg-red-50 p-4 mb-3 rounded-lg">
                        <div className="flex justify-between items-start">
                          <p className="text-sm font-semibold text-gray-800">{h.name || h.hospitalName || "Unknown"}</p>
                          <span className="text-xs font-bold text-red-500 bg-red-100 px-2 py-0.5 rounded-full">Out of Stock</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Stock: {h.totalStock || 0}</p>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-4 border-t border-gray-200">
                  <button onClick={() => setShowOutOfStockModal(false)} className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition w-full">
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Recent Transfers + Table Section */}
          <div className="flex flex-col lg:flex-row gap-6 mb-8">
            {/* Recent Transfers */}
            <div className="flex-1 bg-white rounded-2xl p-7 border border-gray-100 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-1 h-6 bg-gradient-to-r from-[#e68a5e] to-[#e89b6e] rounded-full" />
                  <span className="font-bold text-lg text-gray-800">Transfer Requests</span>
                </div>
              </div>
              {transfers.slice(0, 5).length === 0 ? (
                <div className="text-center py-10 text-gray-400">No transfers found</div>
              ) : (
                transfers.slice(0, 5).map((transfer, idx) => {
                  const statusStyle = getStatusColor(transfer.status);
                  return (
                    <div
                      key={transfer._id}
                      className={`flex items-center justify-between py-4 ${idx < 4 ? "border-b border-gray-100" : ""}`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center text-lg font-bold text-[#e68a5e]">
                          {(transfer.medicine?.name || transfer.medicineName || "M").substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold text-sm text-gray-800 mb-1">
                            {transfer.medicine?.name || transfer.medicineName || "Unknown Medicine"}
                          </div>
                          <div className="text-xs text-gray-400">
                            {transfer.fromHospital?.name || "?"} → {transfer.toHospital?.name || "?"} · {transfer.quantity || 0} units
                          </div>
                        </div>
                      </div>
                      <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full ${statusStyle.bg} ${statusStyle.color}`}>
                        <span className="text-xs">{getStatusIcon(transfer.status)}</span>
                        <span className="text-xs font-semibold uppercase">{transfer.status}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Summary Panel */}
            <div className="w-full lg:w-80 bg-white rounded-2xl p-7 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-1 h-6 bg-gradient-to-r from-[#e68a5e] to-[#e89b6e] rounded-full" />
                <span className="font-bold text-lg text-gray-800">District Summary</span>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-orange-50 rounded-xl">
                  <span className="text-sm font-medium text-gray-700">Total Hospitals</span>
                  <span className="font-bold text-[#e68a5e]">{stats.totalHospitals}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-orange-50 rounded-xl">
                  <span className="text-sm font-medium text-gray-700">Total Stock</span>
                  <span className="font-bold text-[#e68a5e]">{stats.totalStock.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-xl">
                  <span className="text-sm font-medium text-gray-700">Near Expiry</span>
                  <span className="font-bold text-yellow-600">{stats.nearExpiry}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-purple-50 rounded-xl">
                  <span className="text-sm font-medium text-gray-700">Pending Transfers</span>
                  <span className="font-bold text-purple-600">{stats.pendingTransfers}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-red-50 rounded-xl">
                  <span className="text-sm font-medium text-gray-700">Out of Stock</span>
                  <span className="font-bold text-red-500">{stats.outOfStock}</span>
                </div>
              </div>
            </div>
          </div>

          {/* District Hospitals Table */}
          <div className="bg-white rounded-2xl p-7 border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="w-1 h-6 bg-gradient-to-r from-[#e68a5e] to-[#e89b6e] rounded-full" />
                <span className="font-bold text-lg text-gray-800">Hospitals Overview</span>
              </div>
            </div>
            <DistrictTable
              hospitals={hospitals}
              transfers={transfers}
              setSelectedTransfer={setSelectedTransfer}
              onHospitalClick={(id) => console.log("Hospital clicked:", id)}
            />
          </div>

        </div>
      </div>
    </div>
  );
}

export default DistrictDashboard;













// import { useEffect, useState } from "react";
// import Sidebar from "../components/Sidebar";
// import Header from "../components/Header";
// import DistrictTable from "../components/dashboard/DistrictTable";

// function DistrictDashboard() {
//   const [stats, setStats] = useState({
//     totalHospitals: 0,
//     totalStock: 0,
//     nearExpiry: 0,
//     pendingTransfers: 0,
//     lowStockHospitals: 0,
//     outOfStock: 0
//   });

//   const [hospitals, setHospitals] = useState([]);
//   const [selectedTransfer, setSelectedTransfer] = useState(null);
//   const [transfers, setTransfers] = useState([]);
//   const [loading, setLoading] = useState(false);

//   // 🔥 Fetch Hospitals with complete stats
//   const fetchHospitals = async () => {
//     try {
//       const token = localStorage.getItem("token");

//       const res = await fetch("http://localhost:5000/api/hospitals", {
//         headers: {
//           Authorization: `Bearer ${token}`
//         }
//       });

//       const data = await res.json();
//       setHospitals(data);

//       // Calculate complete stats from hospitals data
//       let totalStockCount = 0;
//       let nearExpiryCount = 0;
//       let lowStockCount = 0;
//       let outOfStockCount = 0;

//       data.forEach(hospital => {
//         if (hospital.totalStock) totalStockCount += hospital.totalStock;
//         if (hospital.nearExpiryCount) nearExpiryCount += hospital.nearExpiryCount;
//         if (hospital.lowStock === true) lowStockCount++;
//         if (hospital.outOfStock === true) outOfStockCount++;
//       });

//       setStats((prev) => ({
//         ...prev,
//         totalHospitals: data.length,
//         totalStock: totalStockCount,
//         nearExpiry: nearExpiryCount,
//         lowStockHospitals: lowStockCount,
//         outOfStock: outOfStockCount
//       }));

//     } catch (err) {
//       console.error("Error fetching hospitals:", err);
//     }
//   };

//   // 🔥 Fetch Transfers
//   const fetchTransfers = async () => {
//     try {
//       const token = localStorage.getItem("token");

//       const res = await fetch(
//         "http://localhost:5000/api/transfers/district-transfers",
//         {
//           headers: {
//             Authorization: `Bearer ${token}`
//           }
//         }
//       );

//       if (!res.ok) {
//         throw new Error("Failed to fetch transfers");
//       }

//       const data = await res.json();
//       setTransfers(data);

//       // Count only pending transfers
//       const pendingCount = data.filter(transfer => 
//         transfer.status === "pending" || transfer.districtApproved === false
//       ).length;

//       setStats((prev) => ({
//         ...prev,
//         pendingTransfers: pendingCount
//       }));

//     } catch (err) {
//       console.error("Error fetching transfers:", err);
//     }
//   };

//   // 🔥 Approve Transfer
//   const approveTransfer = async (id) => {
//     try {
//       const token = localStorage.getItem("token");
//       setLoading(true);

//       const response = await fetch(
//         `http://localhost:5000/api/transfers/district-approve/${id}`,
//         {
//           method: "PUT",
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "Content-Type": "application/json"
//           }
//         }
//       );

//       if (!response.ok) {
//         const error = await response.json();
//         throw new Error(error.message || "Failed to approve transfer");
//       }

//       const result = await response.json();
//       console.log("Transfer approved:", result);

//       // Close popup
//       setSelectedTransfer(null);

//       // Refresh data
//       await fetchTransfers();
      
//       // Show success message (optional)
//       alert("Transfer approved successfully!");

//     } catch (err) {
//       console.error("Error approving transfer:", err);
//       alert(err.message || "Error approving transfer");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // 🔥 Reject Transfer (Optional - add if needed)
//   const rejectTransfer = async (id) => {
//     try {
//       const token = localStorage.getItem("token");
//       setLoading(true);

//       const response = await fetch(
//         `http://localhost:5000/api/transfers/district-reject/${id}`,
//         {
//           method: "PUT",
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "Content-Type": "application/json"
//           }
//         }
//       );

//       if (!response.ok) {
//         const error = await response.json();
//         throw new Error(error.message || "Failed to reject transfer");
//       }

//       setSelectedTransfer(null);
//       await fetchTransfers();
//       alert("Transfer rejected!");

//     } catch (err) {
//       console.error("Error rejecting transfer:", err);
//       alert(err.message || "Error rejecting transfer");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // 🔥 Load Data
//   useEffect(() => {
//     fetchHospitals();
//     fetchTransfers();
//   }, []);

//   return (
//     <div className="flex font-sans">
//       <Sidebar />

//       <div className="flex-1 min-h-screen bg-gray-50">
//         <Header />

//         <div className="p-8">

//           {/* Header with Add Button */}
//           <div className="flex justify-between items-center mb-6">
//             <h1 className="text-2xl font-bold text-gray-800">District Dashboard</h1>
//             <button
//               onClick={() => alert("Add Hospital Form")}
//               className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
//             >
//               + Add Hospital
//             </button>
//           </div>

//           {/* 🔥 CARDS with better UI */}
        
             

//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
//             <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
//               <div className="text-sm opacity-90">Total Hospitals</div>
//               <div className="text-3xl font-bold mt-2">{stats.totalHospitals}</div>
//             </div>

//             <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
//               <div className="text-sm opacity-90">Total Stock</div>
//               <div className="text-3xl font-bold mt-2">{stats.totalStock}</div>
//             </div>

//             <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 rounded-xl shadow-lg">
//               <div className="text-sm opacity-90">Near Expiry</div>
//               <div className="text-3xl font-bold mt-2">{stats.nearExpiry}</div>
//             </div>

//             <div 
//               className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg cursor-pointer hover:opacity-90 transition"
//               onClick={() => {
//                 if (transfers.length > 0) {
//                   const pendingTransfers = transfers.filter(t => 
//                     t.status === "pending" || t.districtApproved === false
//                   );
//                   if (pendingTransfers.length > 0) {
//                     setSelectedTransfer(pendingTransfers[0]);
//                   } else {
//                     alert("No pending transfers");
//                   }
//                 } else {
//                   alert("No transfers found");
//                 }
//               }}
//             >
//               <div className="text-sm opacity-90">Pending Transfers</div>
//               <div className="text-3xl font-bold mt-2">{stats.pendingTransfers}</div>
//               {stats.pendingTransfers > 0 && (
//                 <div className="text-xs mt-1">Click to view →</div>
//               )}
//             </div>

//             <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white p-6 rounded-xl shadow-lg">
//               <div className="text-sm opacity-90">Low Stock</div>
//               <div className="text-3xl font-bold mt-2">{stats.lowStockHospitals}</div>
//             </div>

//             <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-6 rounded-xl shadow-lg">
//               <div className="text-sm opacity-90">Out of Stock</div>
//               <div className="text-3xl font-bold mt-2">{stats.outOfStock}</div>
//             </div>
//           </div>

//           {/* 🔥 TABLE */}
//           <DistrictTable 
//             hospitals={hospitals} 
//             transfers={transfers}
//             setSelectedTransfer={setSelectedTransfer}
//             onHospitalClick={(id) => console.log("Hospital clicked:", id)}
//           />

//           {/* 🔥 POPUP MODAL for Transfer Details */}
//           {selectedTransfer && (
//             <div 
//               className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
//               onClick={(e) => {
//                 if (e.target === e.currentTarget) setSelectedTransfer(null);
//               }}
//             >
//               <div className="bg-white rounded-xl shadow-2xl w-96 max-w-md mx-4">
//                 <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-4 rounded-t-xl">
//                   <h2 className="text-xl font-bold text-white">Transfer Request</h2>
//                 </div>
                
//                 <div className="p-6 space-y-3">
//                   <div className="border-b pb-2">
//                     <label className="text-xs text-gray-500 uppercase font-semibold">Medicine</label>
//                     <p className="text-gray-900 font-medium">
//                       {selectedTransfer.medicine?.name || selectedTransfer.medicineName || "N/A"}
//                     </p>
//                   </div>
                  
//                   <div className="border-b pb-2">
//                     <label className="text-xs text-gray-500 uppercase font-semibold">Quantity</label>
//                     <p className="text-gray-900 font-medium">{selectedTransfer.quantity}</p>
//                   </div>
                  
//                   <div className="border-b pb-2">
//                     <label className="text-xs text-gray-500 uppercase font-semibold">From Hospital</label>
//                     <p className="text-gray-900 font-medium">
//                       {selectedTransfer.fromHospital?.name || selectedTransfer.fromHospitalName || "N/A"}
//                     </p>
//                   </div>
                  
//                   <div className="border-b pb-2">
//                     <label className="text-xs text-gray-500 uppercase font-semibold">To Hospital</label>
//                     <p className="text-gray-900 font-medium">
//                       {selectedTransfer.toHospital?.name || selectedTransfer.toHospitalName || "N/A"}
//                     </p>
//                   </div>
                  
//                   <div>
//                     <label className="text-xs text-gray-500 uppercase font-semibold">Request Date</label>
//                     <p className="text-gray-900 font-medium">
//                       {new Date(selectedTransfer.createdAt).toLocaleString()}
//                     </p>
//                   </div>
//                 </div>

//                 <div className="flex justify-end gap-3 p-6 pt-0">
//                   <button
//                     onClick={() => setSelectedTransfer(null)}
//                     className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition font-medium"
//                     disabled={loading}
//                   >
//                     Cancel
//                   </button>
//                   <button
//                     onClick={() => approveTransfer(selectedTransfer._id)}
//                     className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition font-medium disabled:opacity-50"
//                     disabled={loading}
//                   >
//                     {loading ? "Approving..." : "Approve"}
//                   </button>
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// export default DistrictDashboard;