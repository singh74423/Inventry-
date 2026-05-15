// pages/district/Alerts.jsx
import React, { useState, useEffect } from 'react';
import { 
  FaCheckCircle, FaTimesCircle, FaBoxes,
  FaHospital, FaSearch, FaUserCircle, FaArrowRight,
  FaSpinner, FaHourglassHalf, FaChevronLeft, FaChevronRight, FaEye
} from 'react-icons/fa';
// import DistrictSidebar from '../../components/DistrictSidebar';
import Header from '../../components/Header';
import Sidebar from '../Sidebar';

// Modal Component
function HospitalModal({ modal, onClose }) {
  if (!modal) return null;

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(10,15,35,0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000
      }}
    >
      <div style={{
        background: "#fff",
        borderRadius: 18,
        padding: 28,
        width: "min(700px, 90vw)",
        maxHeight: "85vh",
        overflowY: "auto",
        border: "1px solid #e4e8f0"
      }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              background: modal.iconBg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
              color: modal.color
            }}>
              {modal.icon}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16, color: "#1a2035" }}>
                {modal.title}
              </div>
              <div style={{ fontSize: 12, color: "#7b8aab", marginTop: 2 }}>
                {modal.sub}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: "#f4f6fb",
              border: "1px solid #e4e8f0",
              cursor: "pointer",
              fontSize: 13,
              color: "#7b8aab",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            ✕
          </button>
        </div>

        <div style={{
          background: "#f4f6fb",
          borderRadius: 12,
          padding: "20px 16px",
          textAlign: "center",
          marginBottom: 20
        }}>
          <div style={{ fontSize: 36, fontWeight: 700, color: modal.color }}>
            {modal.value ?? "—"}
          </div>
          <div style={{ fontSize: 12, color: "#7b8aab", textTransform: "uppercase", marginTop: 4 }}>
            {modal.title}
          </div>
        </div>

        {modal.body}
      </div>
    </div>
  );
}

const AlertsDistrict = () => {
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [lowStockData, setLowStockData] = useState([]);
  const [nearExpiryData, setNearExpiryData] = useState([]);
  const [expiredData, setExpiredData] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [stats, setStats] = useState({
    lowStock: 0,
    expired: 0,
    nearExpiry: 0,
    totalHospitals: 0
  });
  const [apiError, setApiError] = useState(null);
  const [modal, setModal] = useState(null);
  const [lowStockCurrentPage, setLowStockCurrentPage] = useState(1);
  const [expiryCurrentPage, setExpiryCurrentPage] = useState(1);
  const [hospitalsCurrentPage, setHospitalsCurrentPage] = useState(1);
  // Modal-internal pagination states
  const [modalLowStockPage, setModalLowStockPage] = useState(1);
  const [modalNearExpiryPage, setModalNearExpiryPage] = useState(1);
  const [modalExpiredPage, setModalExpiredPage] = useState(1);
  
  const itemsPerPage = 10;
  const token = localStorage.getItem('token');
  const districtId = localStorage.getItem('districtId');
  const adminName = localStorage.getItem('userName') || 'Admin User';
  const adminEmail = localStorage.getItem('userEmail') || 'admin@medicitrack.com';
  const API_BASE_URL = "http://localhost:5000";

  useEffect(() => {
    if (token) {
      fetchAllAlerts();
      fetchHospitals();
    } else {
      setLoading(false);
      setApiError("No authentication token found. Please login again.");
    }
  }, [token]);

  const fetchHospitals = async () => {
    try {
      const url = `${API_BASE_URL}/api/hospitals?districtId=${districtId}`;
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        let hospitalsArray = Array.isArray(data) ? data : (data.data || []);
        setHospitals(hospitalsArray);
        setStats(prev => ({ ...prev, totalHospitals: hospitalsArray.length }));
      }
    } catch (err) {
      console.error('Failed to fetch hospitals:', err);
    }
  };

  const fetchLowStockAlerts = async () => {
    try {
      const url = `${API_BASE_URL}/api/alerts/low-stock?districtId=${districtId}`;
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        let alertsArray = [];
        if (Array.isArray(data)) alertsArray = data;
        else if (data.data && Array.isArray(data.data)) alertsArray = data.data;
        else if (data.alerts && Array.isArray(data.alerts)) alertsArray = data.alerts;
        setLowStockData(alertsArray);
        setStats(prev => ({ ...prev, lowStock: alertsArray.length }));
      }
    } catch (err) {
      console.error('Failed to fetch low stock alerts:', err);
    }
  };

  const fetchNearExpiryAlerts = async () => {
    try {
      const url = `${API_BASE_URL}/api/alerts/near-expiry?districtId=${districtId}`;
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        let alertsArray = [];
        if (Array.isArray(data)) alertsArray = data;
        else if (data.data && Array.isArray(data.data)) alertsArray = data.data;
        else if (data.alerts && Array.isArray(data.alerts)) alertsArray = data.alerts;
        setNearExpiryData(alertsArray);
        setStats(prev => ({ ...prev, nearExpiry: alertsArray.length }));
      }
    } catch (err) {
      console.error('Failed to fetch near expiry alerts:', err);
    }
  };

  const fetchExpiredAlerts = async () => {
    try {
      const url = `${API_BASE_URL}/api/alerts/expired?districtId=${districtId}`;
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        let alertsArray = [];
        if (Array.isArray(data)) alertsArray = data;
        else if (data.data && Array.isArray(data.data)) alertsArray = data.data;
        else if (data.alerts && Array.isArray(data.alerts)) alertsArray = data.alerts;
        setExpiredData(alertsArray);
        setStats(prev => ({ ...prev, expired: alertsArray.length }));
      }
    } catch (err) {
      console.error('Failed to fetch expired alerts:', err);
    }
  };

  const fetchAllAlerts = async () => {
    setLoading(true);
    setApiError(null);
    try {
      await Promise.all([
        fetchLowStockAlerts(),
        fetchNearExpiryAlerts(),
        fetchExpiredAlerts()
      ]);
      setLowStockCurrentPage(1);
      setExpiryCurrentPage(1);
    } catch (err) {
      console.error('Error fetching alerts:', err);
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const transformLowStockAlerts = () => {
    return lowStockData.map((item, index) => ({
      id: item._id || index,
      medicine: item.medicine?.medicineName || item.medicineName || "N/A",
      availableQty: item.availableQty || item.quantity || 0,
      status: item.availableQty === 0 ? "Out of Stock" : "Low Stock",
      severity: item.availableQty === 0 ? "CRITICAL" : "HIGH",
      hospital: item.hospitalId?.name || item.hospitalName || "N/A",
      medicineId: item.medicine?._id || item.medicineId,
      batchId: item._id,
      type: item.availableQty === 0 ? "STOCK_OUT" : "LOW_STOCK"
    }));
  };

  const transformNearExpiryAlerts = () => {
    const today = new Date();
    return nearExpiryData.map((item, index) => {
      const expiryDate = new Date(item.expiryDate);
      const daysLeft = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
      return {
        id: item._id || index,
        medicine: item.medicine?.medicineName || item.medicineName || "N/A",
        expiryDate: item.expiryDate,
        daysLeft: daysLeft,
        status: daysLeft <= 7 ? "Critical - Expiring Soon" : "Near Expiry",
        severity: daysLeft <= 7 ? "CRITICAL" : "HIGH",
        hospital: item.hospitalId?.name || item.hospitalName || "N/A",
        batchId: item._id,
        medicineId: item.medicine?._id,
        type: "NEAR_EXPIRY"
      };
    });
  };

  const transformExpiredAlerts = () => {
    const today = new Date();
    return expiredData.map((item, index) => {
      const expiryDate = new Date(item.expiryDate);
      const daysOverdue = Math.ceil((today - expiryDate) / (1000 * 60 * 60 * 24));
      return {
        id: item._id || index,
        medicine: item.medicine?.medicineName || item.medicineName || "N/A",
        expiryDate: item.expiryDate,
        daysOverdue: daysOverdue,
        status: "Expired",
        severity: "CRITICAL",
        hospital: item.hospitalId?.name || item.hospitalName || "N/A",
        batchId: item._id,
        medicineId: item.medicine?._id,
        type: "EXPIRED"
      };
    });
  };

  const paginateData = (data, currentPage) => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return data.slice(startIndex, startIndex + itemsPerPage);
  };

  const Pagination = ({ currentPage, totalItems, onPageChange }) => {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    if (totalPages <= 1) return null;
    
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '8px',
        padding: '20px 0',
        borderTop: '1px solid #e2e8f0',
        marginTop: '16px'
      }}>
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          style={{
            padding: '8px 12px',
            backgroundColor: currentPage === 1 ? '#f1f5f9' : '#e68a5e',
            color: currentPage === 1 ? '#94a3b8' : 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '13px'
          }}
        >
          <FaChevronLeft size={10} /> Previous
        </button>
        
        <div style={{ display: 'flex', gap: '6px' }}>
          {[...Array(totalPages)].map((_, idx) => {
            const pageNumber = idx + 1;
            if (
              pageNumber === 1 ||
              pageNumber === totalPages ||
              (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
            ) {
              return (
                <button
                  key={pageNumber}
                  onClick={() => onPageChange(pageNumber)}
                  style={{
                    padding: '8px 14px',
                    backgroundColor: currentPage === pageNumber ? '#e68a5e' : '#f1f5f9',
                    color: currentPage === pageNumber ? 'white' : '#64748b',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: currentPage === pageNumber ? '600' : '400'
                  }}
                >
                  {pageNumber}
                </button>
              );
            } else if (
              (pageNumber === currentPage - 2 && currentPage > 3) ||
              (pageNumber === currentPage + 2 && currentPage < totalPages - 2)
            ) {
              return <span key={pageNumber} style={{ padding: '8px 4px', color: '#94a3b8' }}>...</span>;
            }
            return null;
          })}
        </div>
        
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          style={{
            padding: '8px 12px',
            backgroundColor: currentPage === totalPages ? '#f1f5f9' : '#e68a5e',
            color: currentPage === totalPages ? '#94a3b8' : 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '13px'
          }}
        >
          Next <FaChevronRight size={10} />
        </button>
      </div>
    );
  };

  const getStatusColor = (status) => {
    if (status?.toLowerCase().includes('out of stock') || status?.toLowerCase().includes('expired')) {
      return { background: '#fef2f2', color: '#dc2626' };
    }
    if (status?.toLowerCase().includes('low') || status?.toLowerCase().includes('near') || status?.toLowerCase().includes('critical')) {
      return { background: '#fefce8', color: '#ca8a04' };
    }
    return { background: '#f3f4f6', color: '#6b7280' };
  };

  // ─── Modal body renderers ───────────────────────────────────────────────────

  const renderHospitalsModalBody = () => {
    const paginatedHospitals = paginateData(hospitals, hospitalsCurrentPage);
    
    if (hospitals.length === 0) {
      return (
        <div style={{ textAlign: 'center', padding: '40px', color: '#7b8aab' }}>
          <FaHospital size={48} style={{ marginBottom: 12, opacity: 0.5 }} />
          <p>No hospitals found in this district</p>
        </div>
      );
    }

    return (
      <>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e4e8f0', backgroundColor: '#f8fafc' }}>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>S.No</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Hospital Name</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Address</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {paginatedHospitals.map((hospital, idx) => {
                const serialNumber = (hospitalsCurrentPage - 1) * itemsPerPage + idx + 1;
                return (
                  <tr key={hospital._id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#94a3b8' }}>{serialNumber}</td>
                    <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 500, color: '#0f172a' }}>{hospital.name}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#64748b' }}>{hospital.address || 'N/A'}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: 11,
                        fontWeight: 500,
                        backgroundColor: hospital.status !== false ? '#f0fdf4' : '#fef2f2',
                        color: hospital.status !== false ? '#16a34a' : '#dc2626'
                      }}>
                        {hospital.status !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={hospitalsCurrentPage}
          totalItems={hospitals.length}
          onPageChange={setHospitalsCurrentPage}
        />
      </>
    );
  };

  const renderLowStockModalBody = (alerts) => {
    if (alerts.length === 0) {
      return (
        <div style={{ textAlign: 'center', padding: '40px', color: '#7b8aab' }}>
          <FaCheckCircle size={48} style={{ marginBottom: 12, opacity: 0.5 }} />
          <p>No low stock items found</p>
        </div>
      );
    }
    const paginated = paginateData(alerts, modalLowStockPage);
    return (
      <>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e4e8f0', backgroundColor: '#f8fafc' }}>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>S.No</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Medicine</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Available Qty</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Hospital</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((alert, idx) => {
                const statusColor = getStatusColor(alert.status);
                const serialNumber = (modalLowStockPage - 1) * itemsPerPage + idx + 1;
                return (
                  <tr key={alert.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#94a3b8' }}>{serialNumber}</td>
                    <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 500, color: '#0f172a' }}>{alert.medicine}</td>
                    <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 600, color: alert.availableQty === 0 ? '#dc2626' : '#ea580c' }}>
                      {alert.availableQty} units
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: 11,
                        fontWeight: 500,
                        backgroundColor: statusColor.background,
                        color: statusColor.color
                      }}>
                        {alert.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#64748b' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <FaHospital style={{ fontSize: '11px' }} /> {alert.hospital}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button
                        onClick={() => handleViewDetails(alert)}
                        style={{
                          padding: '6px 14px',
                          backgroundColor: '#f1f5f9',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: 12,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          color: '#334155'
                        }}
                      >
                        <FaEye style={{ fontSize: 11 }} /> View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={modalLowStockPage}
          totalItems={alerts.length}
          onPageChange={setModalLowStockPage}
        />
      </>
    );
  };

  const renderNearExpiryModalBody = (alerts) => {
    if (alerts.length === 0) {
      return (
        <div style={{ textAlign: 'center', padding: '40px', color: '#7b8aab' }}>
          <FaCheckCircle size={48} style={{ marginBottom: 12, opacity: 0.5 }} />
          <p>No near-expiry medicines found</p>
        </div>
      );
    }
    const paginated = paginateData(alerts, modalNearExpiryPage);
    return (
      <>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e4e8f0', backgroundColor: '#f8fafc' }}>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>S.No</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Medicine</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Expiry Date</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Days Left</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Hospital</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((alert, idx) => {
                const statusColor = getStatusColor(alert.status);
                const serialNumber = (modalNearExpiryPage - 1) * itemsPerPage + idx + 1;
                return (
                  <tr key={alert.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#94a3b8' }}>{serialNumber}</td>
                    <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 500, color: '#0f172a' }}>{alert.medicine}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#64748b' }}>
                      {new Date(alert.expiryDate).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 600, color: alert.daysLeft <= 7 ? '#dc2626' : '#ca8a04' }}>
                      {alert.daysLeft} days
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: 11,
                        fontWeight: 500,
                        backgroundColor: statusColor.background,
                        color: statusColor.color
                      }}>
                        {alert.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#64748b' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <FaHospital style={{ fontSize: '11px' }} /> {alert.hospital}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button
                        onClick={() => handleViewDetails(alert)}
                        style={{
                          padding: '6px 14px',
                          backgroundColor: '#f1f5f9',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: 12,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          color: '#334155'
                        }}
                      >
                        <FaEye style={{ fontSize: 11 }} /> View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={modalNearExpiryPage}
          totalItems={alerts.length}
          onPageChange={setModalNearExpiryPage}
        />
      </>
    );
  };

  const renderExpiredModalBody = (alerts) => {
    if (alerts.length === 0) {
      return (
        <div style={{ textAlign: 'center', padding: '40px', color: '#7b8aab' }}>
          <FaCheckCircle size={48} style={{ marginBottom: 12, opacity: 0.5 }} />
          <p>No expired medicines found</p>
        </div>
      );
    }
    const paginated = paginateData(alerts, modalExpiredPage);
    return (
      <>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e4e8f0', backgroundColor: '#f8fafc' }}>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>S.No</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Medicine</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Expiry Date</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Days Overdue</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Hospital</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((alert, idx) => {
                const serialNumber = (modalExpiredPage - 1) * itemsPerPage + idx + 1;
                return (
                  <tr key={alert.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#94a3b8' }}>{serialNumber}</td>
                    <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 500, color: '#0f172a' }}>{alert.medicine}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#64748b' }}>
                      {new Date(alert.expiryDate).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 600, color: '#dc2626' }}>
                      {alert.daysOverdue} days ago
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: 11,
                        fontWeight: 500,
                        backgroundColor: '#fef2f2',
                        color: '#dc2626'
                      }}>
                        Expired
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#64748b' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <FaHospital style={{ fontSize: '11px' }} /> {alert.hospital}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button
                        onClick={() => handleViewDetails(alert)}
                        style={{
                          padding: '6px 14px',
                          backgroundColor: '#f1f5f9',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: 12,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          color: '#334155'
                        }}
                      >
                        <FaEye style={{ fontSize: 11 }} /> View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={modalExpiredPage}
          totalItems={alerts.length}
          onPageChange={setModalExpiredPage}
        />
      </>
    );
  };

  // ─── Modal openers ──────────────────────────────────────────────────────────

  const openHospitalsModal = () => {
    setHospitalsCurrentPage(1);
    setModal({
      icon: <FaHospital size={18} />,
      iconBg: "#eff6ff",
      color: "#2563eb",
      title: "Hospitals in District",
      sub: `Total ${hospitals.length} hospitals under your district`,
      value: hospitals.length,
      body: renderHospitalsModalBody()
    });
  };

  const openLowStockModal = () => {
    setModalLowStockPage(1);
    const alerts = transformLowStockAlerts();
    setModal({
      icon: <FaBoxes size={18} />,
      iconBg: "#fff7ed",
      color: "#ea580c",
      title: "Low Stock Items",
      sub: `${alerts.length} medicines with critically low or zero stock`,
      value: alerts.length,
      body: renderLowStockModalBody(alerts)
    });
  };

  const openNearExpiryModal = () => {
    setModalNearExpiryPage(1);
    const alerts = transformNearExpiryAlerts();
    setModal({
      icon: <FaHourglassHalf size={18} />,
      iconBg: "#fefce8",
      color: "#ca8a04",
      title: "Near Expiry Medicines",
      sub: `${alerts.length} medicines expiring soon`,
      value: alerts.length,
      body: renderNearExpiryModalBody(alerts)
    });
  };

  const openExpiredModal = () => {
    setModalExpiredPage(1);
    const alerts = transformExpiredAlerts();
    setModal({
      icon: <FaTimesCircle size={18} />,
      iconBg: "#fef2f2",
      color: "#dc2626",
      title: "Expired Medicines",
      sub: `${alerts.length} medicines have already expired`,
      value: alerts.length,
      body: renderExpiredModalBody(alerts)
    });
  };

  const handleViewDetails = (alert) => {
    if (alert.type === "STOCK_OUT" || alert.type === "LOW_STOCK") {
      window.location.href = `/district/medicine-details/${alert.medicineId}`;
    } else if (alert.type === "NEAR_EXPIRY" || alert.type === "EXPIRED") {
      window.location.href = `/district/batch-details/${alert.batchId}`;
    }
  };

  const lowStockAlerts = transformLowStockAlerts();
  const nearExpiryAlertsList = transformNearExpiryAlerts();
  const expiredAlertsList = transformExpiredAlerts();
  const allExpiryAlerts = [...nearExpiryAlertsList, ...expiredAlertsList];

  const filteredLowStock = lowStockAlerts.filter(alert =>
    alert.medicine?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    alert.hospital?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredExpiry = allExpiryAlerts.filter(alert =>
    alert.medicine?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    alert.hospital?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const paginatedLowStock = paginateData(filteredLowStock, lowStockCurrentPage);
  const paginatedExpiry = paginateData(filteredExpiry, expiryCurrentPage);

  // ─── Stat cards — all 4 now have onClick ───────────────────────────────────
  const statCards = [
    {
      title: "Total Hospitals",
      value: stats.totalHospitals,
      icon: <FaHospital size={24} />,
      iconBg: "#eff6ff",
      color: "#2563eb",
      onClick: openHospitalsModal
    },
    {
      title: "Low Stock Items",
      value: stats.lowStock,
      icon: <FaBoxes size={24} />,
      iconBg: "#fff7ed",
      color: "#ea580c",
      onClick: openLowStockModal
    },
    {
      title: "Near Expiry",
      value: stats.nearExpiry,
      icon: <FaHourglassHalf size={24} />,
      iconBg: "#fefce8",
      color: "#ca8a04",
      onClick: openNearExpiryModal
    },
    {
      title: "Expired Medicines",
      value: stats.expired,
      icon: <FaTimesCircle size={24} />,
      iconBg: "#fef2f2",
      color: "#dc2626",
      onClick: openExpiredModal
    }
  ];

  if (loading) {
    return (
      <>
        {/* <DistrictSidebar /> */}
        <Sidebar/>
        <div style={{ 
          marginLeft: '260px', 
          minHeight: '100vh', 
          backgroundColor: '#f3f4f6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{ textAlign: 'center' }}>
            <FaSpinner className="animate-spin" style={{ fontSize: '48px', color: '#e68a5e', marginBottom: '16px' }} />
            <p style={{ marginTop: '16px', color: '#6b7280' }}>Loading alerts...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* <DistrictSidebar /> */}
       <Sidebar/>
      <div style={{ 
        marginLeft: '260px', 
        minHeight: '100vh', 
        backgroundColor: '#f8fafc'
      }}>
        <Header />
        
        <div style={{ padding: '24px 32px' }}>
          {/* Header Section */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'flex-start',
            marginBottom: '24px'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>Alerts Dashboard</h1>
                <span style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '6px',
                  backgroundColor: '#f0fdf4',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  color: '#22c55e'
                }}>
                  <span style={{ width: '8px', height: '8px', backgroundColor: '#22c55e', borderRadius: '50%', display: 'inline-block' }}></span>
                  Real-time Monitoring
                </span>
              </div>
              <p style={{ color: '#64748b', marginTop: '4px' }}>Track stock levels and expiry dates across your district</p>
            </div>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px',
              backgroundColor: 'white',
              padding: '8px 16px',
              borderRadius: '12px',
              border: '1px solid #e5e7eb'
            }}>
              <FaUserCircle style={{ fontSize: '32px', color: '#e68a5e' }} />
              <div>
                <p style={{ fontSize: '14px', fontWeight: '500', color: '#1f2937', margin: 0 }}>{adminName}</p>
                <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>{adminEmail}</p>
              </div>
            </div>
          </div>

          {/* Error Banner */}
          {apiError && (
            <div style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '12px',
              padding: '12px 16px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <FaTimesCircle style={{ color: '#dc2626', fontSize: '14px' }} />
              <span style={{ color: '#991b1b', fontSize: '12px' }}>{apiError}</span>
              <button 
                onClick={fetchAllAlerts}
                style={{ marginLeft: 'auto', background: '#dc2626', color: 'white', border: 'none', borderRadius: '6px', padding: '4px 12px', fontSize: '11px', cursor: 'pointer' }}
              >
                Retry
              </button>
            </div>
          )}

          {/* Stat Cards — all 4 are clickable */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(4, 1fr)', 
            gap: '16px', 
            marginBottom: '24px' 
          }}>
            {statCards.map((card, idx) => (
              <div 
                key={idx}
                onClick={card.onClick}
                style={{ 
                  backgroundColor: 'white', 
                  borderRadius: '16px', 
                  padding: '20px',
                  border: '1px solid #e2e8f0',
                  cursor: 'pointer',
                  transition: 'box-shadow 0.15s, transform 0.15s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.10)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ color: '#64748b', fontSize: '13px', margin: 0 }}>{card.title}</p>
                    <p style={{ fontSize: '36px', fontWeight: 'bold', color: card.color, marginTop: '8px' }}>{card.value}</p>
                  </div>
                  <div style={{ 
                    backgroundColor: card.iconBg, 
                    padding: '12px', 
                    borderRadius: '12px',
                    color: card.color
                  }}>
                    {card.icon}
                  </div>
                </div>
                {/* subtle "click to view" hint */}
                <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '10px', marginBottom: 0 }}>
                  Click to view details →
                </p>
              </div>
            ))}
          </div>

          {/* Search Bar */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ position: 'relative' }}>
              <FaSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Search medicines, hospitals..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setLowStockCurrentPage(1);
                  setExpiryCurrentPage(1);
                }}
                style={{
                  width: '100%',
                  padding: '12px 12px 12px 40px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  fontSize: '14px',
                  backgroundColor: 'white',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Low Stock Medicines Table */}
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '20px', 
            border: '1px solid #e2e8f0',
            overflow: 'hidden',
            marginBottom: '24px'
          }}>
            <div style={{ 
              padding: '16px 24px', 
              borderBottom: '1px solid #e2e8f0',
              backgroundColor: '#f8fafc'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a', margin: 0 }}>Low Stock Medicines</h3>
                  <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                    Showing {paginatedLowStock.length} of {filteredLowStock.length} items
                  </p>
                </div>
                <button
                  onClick={() => window.location.href = '/district/stock-overview'}
                  style={{
                    padding: '6px 14px',
                    backgroundColor: '#e68a5e',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  View All <FaArrowRight style={{ fontSize: '10px' }} />
                </button>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              {filteredLowStock.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                  <FaCheckCircle style={{ color: '#cbd5e1', fontSize: '48px', marginBottom: '12px' }} />
                  <p style={{ color: '#64748b', fontSize: '14px', margin: 0 }}>No low stock items found</p>
                </div>
              ) : (
                <>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                        <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>#</th>
                        <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>MEDICINE</th>
                        <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>AVAILABLE QTY</th>
                        <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>STATUS</th>
                        <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>HOSPITAL</th>
                        <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>ACTION</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedLowStock.map((alert, idx) => {
                        const statusColor = getStatusColor(alert.status);
                        const serialNumber = (lowStockCurrentPage - 1) * itemsPerPage + idx + 1;
                        return (
                          <tr key={alert.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '12px 20px', fontSize: 13, color: '#94a3b8' }}>{serialNumber}</td>
                            <td style={{ padding: '12px 20px', fontSize: 14, fontWeight: 500, color: '#0f172a' }}>{alert.medicine}</td>
                            <td style={{ padding: '12px 20px', fontSize: 14, fontWeight: 600, color: alert.availableQty === 0 ? '#dc2626' : '#ea580c' }}>
                              {alert.availableQty} units
                            </td>
                            <td style={{ padding: '12px 20px' }}>
                              <span style={{ 
                                padding: '4px 10px', 
                                borderRadius: '20px', 
                                fontSize: 11, 
                                fontWeight: 500,
                                backgroundColor: statusColor.background,
                                color: statusColor.color
                              }}>
                                {alert.status}
                              </span>
                            </td>
                            <td style={{ padding: '12px 20px', fontSize: 13, color: '#64748b' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <FaHospital style={{ fontSize: '11px' }} />
                                {alert.hospital}
                              </div>
                            </td>
                            <td style={{ padding: '12px 20px' }}>
                              <button
                                onClick={() => handleViewDetails(alert)}
                                style={{
                                  padding: '6px 14px',
                                  backgroundColor: '#f1f5f9',
                                  border: 'none',
                                  borderRadius: '8px',
                                  fontSize: 12,
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  color: '#334155'
                                }}
                              >
                                <FaEye style={{ fontSize: 11 }} /> View
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <Pagination
                    currentPage={lowStockCurrentPage}
                    totalItems={filteredLowStock.length}
                    onPageChange={setLowStockCurrentPage}
                  />
                </>
              )}
            </div>
          </div>

          {/* Expiry Alerts Section */}
          {filteredExpiry.length > 0 && (
            <div style={{ 
              backgroundColor: 'white', 
              borderRadius: '20px', 
              border: '1px solid #e2e8f0',
              overflow: 'hidden'
            }}>
              <div style={{ 
                padding: '16px 24px', 
                borderBottom: '1px solid #e2e8f0',
                backgroundColor: '#f8fafc'
              }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a', margin: 0 }}>Expiry Alerts</h3>
                <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                  Showing {paginatedExpiry.length} of {filteredExpiry.length} items
                </p>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                      <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>MEDICINE</th>
                      <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>EXPIRY DATE</th>
                      <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>STATUS</th>
                      <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>HOSPITAL</th>
                      <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedExpiry.map((alert) => {
                      const statusColor = getStatusColor(alert.status);
                      return (
                        <tr key={alert.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '12px 20px', fontSize: 14, fontWeight: 500, color: '#0f172a' }}>{alert.medicine}</td>
                          <td style={{ padding: '12px 20px', fontSize: 13, color: '#64748b' }}>
                            {new Date(alert.expiryDate).toLocaleDateString()}
                          </td>
                          <td style={{ padding: '12px 20px' }}>
                            <span style={{ 
                              padding: '4px 10px', 
                              borderRadius: '20px', 
                              fontSize: 11, 
                              fontWeight: 500,
                              backgroundColor: statusColor.background,
                              color: statusColor.color
                            }}>
                              {alert.status}
                            </span>
                          </td>
                          <td style={{ padding: '12px 20px', fontSize: 13, color: '#64748b' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <FaHospital style={{ fontSize: '11px' }} />
                              {alert.hospital}
                            </div>
                          </td>
                          <td style={{ padding: '12px 20px' }}>
                            <button
                              onClick={() => handleViewDetails(alert)}
                              style={{
                                padding: '6px 14px',
                                backgroundColor: '#f1f5f9',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: 12,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                color: '#334155'
                              }}
                            >
                              <FaEye style={{ fontSize: 11 }} /> View
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <Pagination
                  currentPage={expiryCurrentPage}
                  totalItems={filteredExpiry.length}
                  onPageChange={setExpiryCurrentPage}
                />
              </div>
            </div>
          )}

          {/* Footer */}
          <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #e2e8f0', textAlign: 'center' }}>
            <p style={{ color: '#94a3b8', fontSize: '11px' }}>Version 2.0.0 | © 2024 MediTrack - District Alerts Portal</p>
          </div>
        </div>
      </div>

      <HospitalModal modal={modal} onClose={() => setModal(null)} />
    </>
  );
};

export default AlertsDistrict;