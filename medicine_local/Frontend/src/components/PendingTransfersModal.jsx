import { FaTimes, FaCheckCircle, FaClock, FaHospital, FaBoxes, FaArrowRight } from "react-icons/fa"
import { useState } from "react";

function PendingTransfersModal({ show, onClose, transfers, loading, onTransferUpdate }) {
  const [approvedIds, setApprovedIds] = useState([]);
  const [approvingId, setApprovingId] = useState(null);

const handleApprove = async (id) => {
  try {
    setApprovingId(id);
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role"); // 🔥 IMPORTANT

    // 🔥 ROLE BASED API
    const url =
      role === "district_admin"
        ? `http://localhost:5000/api/transfers/district-approve/${id}`
        : `http://localhost:5000/api/transfers/hospital-approve/${id}`;

    const response = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });

    if (response.ok) {
      setApprovedIds(prev => [...prev, id]);

      if (onTransferUpdate) {
        onTransferUpdate();
      }
    } else {
      alert("Approval failed");
    }

  } catch (err) {
    console.error(err);
  } finally {
    setApprovingId(null);
  }
};

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString();
    } catch (e) {
      return dateStr;
    }
  };

  if (!show) return null;

 const role = localStorage.getItem("role");

const pendingTransfers = (transfers || []).filter(t => {
  if (role === "district_admin") {
    return t.status === "APPROVED" && !t.districtApproved;
  }
  return t.status === "PENDING";
});

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000] backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-[90%] max-w-5xl max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-extrabold text-gray-800 m-0">Pending Transfers</h2>
            <p className="text-xs text-gray-400 mt-1">
              Total {pendingTransfers.length} pending transfer request{pendingTransfers.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="w-9 h-9 rounded-lg bg-gray-50 border-none cursor-pointer text-lg hover:bg-gray-100 transition flex items-center justify-center"
          >
            <FaTimes className="text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-auto flex-1">
          {loading ? (
            <div className="text-center py-16 text-gray-400">
              <div className="w-10 h-10 border-4 border-gray-100 border-t-orange-500 rounded-full animate-spin mx-auto mb-4" />
              <div className="text-base font-semibold text-gray-600 mb-2">Loading transfers...</div>
            </div>
          ) : pendingTransfers.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-5xl mb-4">✅</div>
              <div className="text-base font-semibold text-gray-600 mb-2">No Pending Transfers</div>
              <div className="text-xs">All transfers have been processed</div>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingTransfers.map((t, i) => {
               const isApproved =
  approvedIds.includes(t._id) ||
  t.status === "APPROVED" ||
  t.status === "DISTRICT_APPROVED";
                const isApproving = approvingId === t._id;
                
                return (
                  <div key={t._id || i} className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        {/* Medicine Info */}
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center">
                            <FaBoxes className="w-6 h-6 text-[#e68a5e]" />
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-800 text-lg">
                              {t.medicineName || "Unknown Medicine"}
                            </h3>
                            <p className="text-xs text-gray-400">
                              Transfer ID: {t._id?.slice(-8) || "N/A"}
                            </p>
                          </div>
                        </div>

                        {/* Transfer Details Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                          <div>
                            <p className="text-xs text-gray-400 mb-1 flex items-center gap-1">
                              <FaHospital className="w-3 h-3" />
                              From Hospital
                            </p>
                            <p className="text-sm font-semibold text-gray-700">
                              {typeof t.fromHospital === "object"
                                ? t.fromHospital?.hospitalName || t.fromHospital?.name || "N/A"
                                : t.fromHospital || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-400 mb-1 flex items-center gap-1">
                              <FaArrowRight className="w-3 h-3" />
                              To Hospital
                            </p>
                            <p className="text-sm font-semibold text-gray-700">
                              {typeof t.toHospital === "object"
                                ? t.toHospital?.hospitalName || t.toHospital?.name || "N/A"
                                : t.toHospital || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-400 mb-1">Quantity</p>
                            <p className="text-sm font-semibold text-gray-700">
                              {t.quantity || 0} units
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-400 mb-1">Request Date</p>
                            <p className="text-sm font-semibold text-gray-700">
                              {formatDate(t.createdAt)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-400 mb-1">Status</p>
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-semibold">
                              <FaClock className="w-3 h-3" />
                             {role === "district_admin"
  ? "Waiting District Approval"
  : t.status}
                            </span>
                          </div>
                        </div>

                        {/* Notes if available */}
                        {t.notes && (
                          <div className="bg-gray-50 rounded-lg p-3">
                            <p className="text-xs text-gray-400 mb-1">Notes</p>
                            <p className="text-sm text-gray-600">{t.notes}</p>
                          </div>
                        )}
                      </div>

                      {/* Action Button */}
                      <div className="ml-4">
                        {isApproved ? (
                          <div className="px-6 py-2.5 rounded-lg bg-green-50 text-green-600 text-sm font-semibold flex items-center gap-2">
                            <FaCheckCircle className="w-4 h-4" />
                            Approved
                          </div>
                        ) : (
                          <button
                            onClick={() => handleApprove(t._id)}
                            disabled={isApproving}
                            className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-green-500 to-green-600 text-white text-sm font-semibold border-none cursor-pointer hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                          >
                            {isApproving ? (
                              <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                Approving...
                              </>
                            ) : (
                              <>
                                <FaCheckCircle className="w-4 h-4" />
                         {role === "district_admin" ? "Final Approve" : "Approve Transfer"}
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-2.5 rounded-lg border border-gray-200 bg-white text-xs font-semibold cursor-pointer hover:bg-gray-50 transition"
          >
            Close
          </button>
          <button 
            onClick={() => {
              onClose();
              // You can add navigation to full transfers page here if needed
            }}
            className="px-6 py-2.5 rounded-lg border-none bg-gradient-to-r from-[#e68a5e] to-[#e89b6e] text-white text-xs font-semibold cursor-pointer hover:shadow-lg transition"
          >
            View All Transfers →
          </button>
        </div>
      </div>
    </div>
  );
}

export default PendingTransfersModal;