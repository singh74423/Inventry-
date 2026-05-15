// pages/district/Hospitals.jsx
import React, { useState, useEffect } from 'react';
import { 
  FaHospital, FaSearch, FaPlus, FaEye, FaEdit, FaTrash, 
  FaMapMarkerAlt, FaPhone, FaEnvelope, FaBed, FaBoxes, 
  FaExclamationTriangle, FaTimes, FaSpinner,
  FaChevronLeft, FaChevronRight, FaCheckCircle
} from 'react-icons/fa';
// import DistrictSidebar from '../../components/DistrictSidebar';
import Header from '../../components/Header';
import Sidebar from '../Sidebar';

// ─── Reusable Info Modal ─────────────────────────────────────────────────────
function InfoModal({ modal, onClose }) {
  if (!modal) return null;
  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(10,15,35,0.55)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1100
      }}
    >
      <div style={{
        background: '#fff', borderRadius: 18, padding: 28,
        width: 'min(720px, 92vw)', maxHeight: '88vh', overflowY: 'auto',
        border: '1px solid #e4e8f0', boxShadow: '0 24px 48px rgba(0,0,0,0.12)'
      }}>
        {/* Header row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: modal.iconBg, color: modal.color,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20
            }}>
              {modal.icon}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16, color: '#1a2035' }}>{modal.title}</div>
              <div style={{ fontSize: 12, color: '#7b8aab', marginTop: 2 }}>{modal.sub}</div>
            </div>
          </div>
          <button onClick={onClose} style={{
            width: 30, height: 30, borderRadius: 8,
            background: '#f4f6fb', border: '1px solid #e4e8f0',
            cursor: 'pointer', fontSize: 14, color: '#7b8aab',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>✕</button>
        </div>

        {/* Big number banner */}
        <div style={{
          background: '#f4f6fb', borderRadius: 12,
          padding: '20px 16px', textAlign: 'center', marginBottom: 20
        }}>
          <div style={{ fontSize: 40, fontWeight: 700, color: modal.color }}>{modal.value ?? '—'}</div>
          <div style={{ fontSize: 12, color: '#7b8aab', textTransform: 'uppercase', marginTop: 4 }}>{modal.title}</div>
        </div>

        {modal.body}
      </div>
    </div>
  );
}

// ─── Pagination ──────────────────────────────────────────────────────────────
const ITEMS_PER_PAGE = 8;

function Pagination({ currentPage, totalItems, onPageChange }) {
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  if (totalPages <= 1) return null;
  return (
    <div style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      gap: 8, padding: '16px 0', borderTop: '1px solid #e2e8f0', marginTop: 12
    }}>
      <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}
        style={{
          padding: '7px 12px',
          backgroundColor: currentPage === 1 ? '#f1f5f9' : '#e68a5e',
          color: currentPage === 1 ? '#94a3b8' : 'white',
          border: 'none', borderRadius: 8,
          cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
          display: 'flex', alignItems: 'center', gap: 4, fontSize: 13
        }}>
        <FaChevronLeft size={10} /> Prev
      </button>

      <div style={{ display: 'flex', gap: 6 }}>
        {[...Array(totalPages)].map((_, i) => {
          const p = i + 1;
          if (p === 1 || p === totalPages || (p >= currentPage - 1 && p <= currentPage + 1)) {
            return (
              <button key={p} onClick={() => onPageChange(p)} style={{
                padding: '7px 13px',
                backgroundColor: currentPage === p ? '#e68a5e' : '#f1f5f9',
                color: currentPage === p ? 'white' : '#64748b',
                border: 'none', borderRadius: 8, cursor: 'pointer',
                fontSize: 13, fontWeight: currentPage === p ? 600 : 400
              }}>{p}</button>
            );
          } else if (p === currentPage - 2 || p === currentPage + 2) {
            return <span key={p} style={{ padding: '7px 4px', color: '#94a3b8' }}>…</span>;
          }
          return null;
        })}
      </div>

      <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages}
        style={{
          padding: '7px 12px',
          backgroundColor: currentPage === totalPages ? '#f1f5f9' : '#e68a5e',
          color: currentPage === totalPages ? '#94a3b8' : 'white',
          border: 'none', borderRadius: 8,
          cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
          display: 'flex', alignItems: 'center', gap: 4, fontSize: 13
        }}>
        Next <FaChevronRight size={10} />
      </button>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────
const HospitalsDistrict = () => {
  const [loading, setLoading] = useState(true);
  const [hospitals, setHospitals] = useState([]);
  const [filteredHospitals, setFilteredHospitals] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingHospital, setEditingHospital] = useState(null);
  const [error, setError] = useState(null);
  const [batches, setBatches] = useState([]);
  const [newHospital, setNewHospital] = useState({
    name: '', address: '', phone: '', email: '', totalBeds: '', status: 'ACTIVE'
  });
  const [stats, setStats] = useState({
    totalHospitals: 0, districtsCovered: 0, totalBeds: 0, totalStockValue: 0
  });

  // Info modal (stat cards)
  const [infoModal, setInfoModal] = useState(null);

  // Per-modal pagination
  const [hospitalsModalPage, setHospitalsModalPage] = useState(1);
  const [bedsModalPage, setBedsModalPage] = useState(1);
  const [stockModalPage, setStockModalPage] = useState(1);

  const token = localStorage.getItem('token');
  const districtId = localStorage.getItem('districtId');

  useEffect(() => {
    if (token) { fetchHospitals(); }
    else { setLoading(false); setError('No authentication token found. Please login again.'); }
  }, [token]);

  useEffect(() => {
    const filtered = hospitals.filter(h =>
      h.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      h.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      h._id?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredHospitals(filtered);
  }, [searchTerm, hospitals]);

  useEffect(() => {
    if (hospitals.length > 0) fetchStats();
  }, [hospitals]);

  const fetchHospitals = async () => {
    setLoading(true); setError(null);
    try {
      const response = await fetch('http://localhost:5000/api/hospitals', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch hospitals');
      const data = await response.json();
      let arr = Array.isArray(data) ? data : (data.data || []);
      if (districtId) {
        arr = arr.filter(h => {
          if (!h.districtId) return false;
          if (typeof h.districtId === 'object') return String(h.districtId._id) === String(districtId);
          return String(h.districtId) === String(districtId);
        });
      }
      setHospitals(arr);
      setFilteredHospitals(arr);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const batchesResponse = await fetch('http://localhost:5000/api/batches', {
        headers: { Authorization: `Bearer ${token}` }
      });
      let totalStockValue = 0;
      let batchesArr = [];
      if (batchesResponse.ok) {
        const batchesData = await batchesResponse.json();
        batchesArr = Array.isArray(batchesData) ? batchesData : (batchesData.data || []);
        totalStockValue = batchesArr.reduce((sum, b) =>
          sum + ((b.availableQty || 0) * (b.unitCost || 10)), 0);
        setBatches(batchesArr);
      }
      setStats({
        totalHospitals: hospitals.length,
        districtsCovered: 1,
        totalBeds: hospitals.reduce((sum, h) => sum + (parseInt(h.totalBeds) || 0), 0),
        totalStockValue
      });
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  // ─── Modal body renderers ─────────────────────────────────────────────────

  const renderHospitalsModalBody = () => {
    const paginated = hospitals.slice(
      (hospitalsModalPage - 1) * ITEMS_PER_PAGE,
      hospitalsModalPage * ITEMS_PER_PAGE
    );
    if (hospitals.length === 0) return (
      <div style={{ textAlign: 'center', padding: 40, color: '#7b8aab' }}>
        <FaHospital size={40} style={{ marginBottom: 10, opacity: 0.4 }} />
        <p>No hospitals found</p>
      </div>
    );
    return (
      <>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e4e8f0', background: '#f8fafc' }}>
                {['S.No', 'Hospital Name', 'Address', 'Phone', 'Status'].map(h => (
                  <th key={h} style={{ padding: '11px 14px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.map((h, idx) => (
                <tr key={h._id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '11px 14px', color: '#94a3b8' }}>
                    {(hospitalsModalPage - 1) * ITEMS_PER_PAGE + idx + 1}
                  </td>
                  <td style={{ padding: '11px 14px', fontWeight: 600, color: '#0f172a' }}>{h.name}</td>
                  <td style={{ padding: '11px 14px', color: '#64748b' }}>{h.address || '—'}</td>
                  <td style={{ padding: '11px 14px', color: '#64748b' }}>{h.phone || '—'}</td>
                  <td style={{ padding: '11px 14px' }}>
                    <span style={{
                      padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 500,
                      backgroundColor: h.status === 'ACTIVE' ? '#f0fdf4' : '#fef2f2',
                      color: h.status === 'ACTIVE' ? '#16a34a' : '#dc2626'
                    }}>{h.status || 'ACTIVE'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={hospitalsModalPage} totalItems={hospitals.length} onPageChange={setHospitalsModalPage} />
      </>
    );
  };

  const renderDistrictsModalBody = () => (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ borderBottom: '2px solid #e4e8f0', background: '#f8fafc' }}>
            {['District ID', 'Hospitals Under District', 'Authority'].map(h => (
              <th key={h} style={{ padding: '11px 14px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
            <td style={{ padding: '11px 14px', color: '#64748b', fontFamily: 'monospace', fontSize: 12 }}>{districtId}</td>
            <td style={{ padding: '11px 14px', fontWeight: 700, color: '#22c55e', fontSize: 18 }}>{hospitals.length}</td>
            <td style={{ padding: '11px 14px' }}>
              <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 500, backgroundColor: '#f0fdf4', color: '#16a34a' }}>
                Your District
              </span>
            </td>
          </tr>
        </tbody>
      </table>
      <div style={{ marginTop: 16, padding: '12px 14px', background: '#f8fafc', borderRadius: 10, fontSize: 13, color: '#64748b' }}>
        <strong style={{ color: '#0f172a' }}>Note:</strong> As a district admin, you have full authority over this district. All hospitals listed above fall under your jurisdiction.
      </div>
    </div>
  );

  const renderBedsModalBody = () => {
    const hospitalsWithBeds = hospitals.filter(h => parseInt(h.totalBeds) > 0);
    const paginated = hospitalsWithBeds.slice(
      (bedsModalPage - 1) * ITEMS_PER_PAGE,
      bedsModalPage * ITEMS_PER_PAGE
    );
    if (hospitalsWithBeds.length === 0) return (
      <div style={{ textAlign: 'center', padding: 40, color: '#7b8aab' }}>
        <FaBed size={40} style={{ marginBottom: 10, opacity: 0.4 }} />
        <p>No bed data available for hospitals</p>
      </div>
    );
    return (
      <>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e4e8f0', background: '#f8fafc' }}>
                {['S.No', 'Hospital Name', 'Total Beds', 'Status', 'Share (%)'].map(h => (
                  <th key={h} style={{ padding: '11px 14px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.map((h, idx) => {
                const beds = parseInt(h.totalBeds) || 0;
                const share = ((beds / (stats.totalBeds || 1)) * 100).toFixed(1);
                return (
                  <tr key={h._id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '11px 14px', color: '#94a3b8' }}>
                      {(bedsModalPage - 1) * ITEMS_PER_PAGE + idx + 1}
                    </td>
                    <td style={{ padding: '11px 14px', fontWeight: 600, color: '#0f172a' }}>{h.name}</td>
                    <td style={{ padding: '11px 14px', fontWeight: 700, color: '#8b5cf6', fontSize: 15 }}>{beds}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <span style={{
                        padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 500,
                        backgroundColor: h.status === 'ACTIVE' ? '#f0fdf4' : '#fef2f2',
                        color: h.status === 'ACTIVE' ? '#16a34a' : '#dc2626'
                      }}>{h.status || 'ACTIVE'}</span>
                    </td>
                    <td style={{ padding: '11px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 6, borderRadius: 3, background: '#e2e8f0', overflow: 'hidden' }}>
                          <div style={{ width: `${share}%`, height: '100%', background: '#8b5cf6', borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: 11, color: '#64748b', minWidth: 36 }}>{share}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={bedsModalPage} totalItems={hospitalsWithBeds.length} onPageChange={setBedsModalPage} />
      </>
    );
  };

  const renderStockModalBody = () => {
    // Group batches by hospital
    const hospitalStockMap = {};
    batches.forEach(b => {
      const hId = typeof b.hospitalId === 'object' ? b.hospitalId?._id : b.hospitalId;
      if (!hId) return;
      if (!hospitalStockMap[hId]) hospitalStockMap[hId] = { value: 0, qty: 0 };
      hospitalStockMap[hId].value += (b.availableQty || 0) * (b.unitCost || 10);
      hospitalStockMap[hId].qty += (b.availableQty || 0);
    });

    const rows = hospitals.map(h => ({
      ...h,
      stockValue: hospitalStockMap[h._id]?.value || 0,
      stockQty: hospitalStockMap[h._id]?.qty || 0
    })).sort((a, b) => b.stockValue - a.stockValue);

    const paginated = rows.slice(
      (stockModalPage - 1) * ITEMS_PER_PAGE,
      stockModalPage * ITEMS_PER_PAGE
    );

    if (rows.length === 0) return (
      <div style={{ textAlign: 'center', padding: 40, color: '#7b8aab' }}>
        <FaBoxes size={40} style={{ marginBottom: 10, opacity: 0.4 }} />
        <p>No stock data available</p>
      </div>
    );

    return (
      <>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e4e8f0', background: '#f8fafc' }}>
                {['S.No', 'Hospital Name', 'Stock Qty', 'Stock Value (₹)', 'Share (%)'].map(h => (
                  <th key={h} style={{ padding: '11px 14px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.map((h, idx) => {
                const share = ((h.stockValue / (stats.totalStockValue || 1)) * 100).toFixed(1);
                return (
                  <tr key={h._id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '11px 14px', color: '#94a3b8' }}>
                      {(stockModalPage - 1) * ITEMS_PER_PAGE + idx + 1}
                    </td>
                    <td style={{ padding: '11px 14px', fontWeight: 600, color: '#0f172a' }}>{h.name}</td>
                    <td style={{ padding: '11px 14px', fontWeight: 600, color: '#f97316' }}>{h.stockQty.toLocaleString()} units</td>
                    <td style={{ padding: '11px 14px', fontWeight: 700, color: '#f97316', fontSize: 14 }}>
                      ₹{h.stockValue.toLocaleString()}
                    </td>
                    <td style={{ padding: '11px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 6, borderRadius: 3, background: '#e2e8f0', overflow: 'hidden' }}>
                          <div style={{ width: `${share}%`, height: '100%', background: '#f97316', borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: 11, color: '#64748b', minWidth: 36 }}>{share}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={stockModalPage} totalItems={rows.length} onPageChange={setStockModalPage} />
      </>
    );
  };

  // ─── Modal openers ────────────────────────────────────────────────────────

  const openHospitalsModal = () => {
    setHospitalsModalPage(1);
    setInfoModal({
      icon: <FaHospital size={20} />,
      iconBg: '#eff6ff', color: '#0d9488',
      title: 'Total Hospitals',
      sub: `All ${hospitals.length} hospitals registered under your district`,
      value: hospitals.length,
      body: renderHospitalsModalBody()
    });
  };

  const openDistrictsModal = () => {
    setInfoModal({
      icon: <FaMapMarkerAlt size={20} />,
      iconBg: '#f0fdf4', color: '#22c55e',
      title: 'Districts Covered',
      sub: 'District authority and jurisdiction overview',
      value: 1,
      body: renderDistrictsModalBody()
    });
  };

  const openBedsModal = () => {
    setBedsModalPage(1);
    setInfoModal({
      icon: <FaBed size={20} />,
      iconBg: '#f5f3ff', color: '#8b5cf6',
      title: 'Total Beds',
      sub: `Combined bed capacity across ${hospitals.length} hospitals`,
      value: stats.totalBeds.toLocaleString(),
      body: renderBedsModalBody()
    });
  };

  const openStockModal = () => {
    setStockModalPage(1);
    setInfoModal({
      icon: <FaBoxes size={20} />,
      iconBg: '#fff7ed', color: '#f97316',
      title: 'Total Stock Value',
      sub: 'Current inventory value across all district hospitals',
      value: `₹${(stats.totalStockValue || 0).toLocaleString()}`,
      body: renderStockModalBody()
    });
  };

  // ─── CRUD handlers ────────────────────────────────────────────────────────

  const handleAddHospital = async (e) => {
    e.preventDefault(); setError(null);
    try {
      const dId = localStorage.getItem('districtId');
      const stateId = localStorage.getItem('stateId');
      if (!dId || !stateId) { setError('Missing districtId or stateId. Please login again.'); return; }
      const response = await fetch('http://localhost:5000/api/hospitals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          name: newHospital.name, address: newHospital.address,
          phone: newHospital.phone, email: newHospital.email,
          totalBeds: parseInt(newHospital.totalBeds) || 0,
          status: newHospital.status, districtId: dId, stateId
        })
      });
      if (response.ok) {
        setShowAddModal(false);
        setNewHospital({ name: '', address: '', phone: '', email: '', totalBeds: '', status: 'ACTIVE' });
        fetchHospitals();
        alert('Hospital added successfully');
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to add hospital');
      }
    } catch (err) { setError('Error adding hospital: ' + err.message); }
  };

  const handleEditHospital = async (e) => {
    e.preventDefault(); setError(null);
    try {
      const response = await fetch(`http://localhost:5000/api/hospitals/${editingHospital._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          name: editingHospital.name, address: editingHospital.address,
          phone: editingHospital.phone, email: editingHospital.email,
          totalBeds: parseInt(editingHospital.totalBeds) || 0, status: editingHospital.status
        })
      });
      if (response.ok) {
        setShowEditModal(false); setEditingHospital(null);
        fetchHospitals(); alert('Hospital updated successfully');
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to update hospital');
      }
    } catch (err) { setError('Error updating hospital: ' + err.message); }
  };

  const handleDeleteHospital = async (hospitalId) => {
    if (window.confirm('Are you sure you want to delete this hospital?')) {
      try {
        const response = await fetch(`http://localhost:5000/api/hospitals/${hospitalId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) { fetchHospitals(); alert('Hospital deleted successfully'); }
        else { const e = await response.json(); alert(e.message || 'Failed to delete hospital'); }
      } catch (err) { alert('Error deleting hospital'); }
    }
  };

  const openEditModal = (hospital) => {
    setEditingHospital({ ...hospital, totalBeds: hospital.totalBeds || 0 });
    setShowEditModal(true);
  };

  // ─── Stat cards — all 4 clickable ────────────────────────────────────────
  const statCards = [
    {
      label: 'Total Hospitals', value: stats.totalHospitals,
      change: 'Under your district', color: '#0d9488',
      onClick: openHospitalsModal
    },
    {
      label: 'Districts Covered', value: stats.districtsCovered,
      change: 'Your authority', color: '#22c55e',
      onClick: openDistrictsModal
    },
    {
      label: 'Total Beds', value: stats.totalBeds.toLocaleString(),
      change: 'Combined capacity', color: '#8b5cf6',
      onClick: openBedsModal
    },
    {
      label: 'Total Stock Value', value: `₹${(stats.totalStockValue || 0).toLocaleString()}`,
      change: 'Current inventory', color: '#f97316',
      onClick: openStockModal
    }
  ];

  // Shared styles
  const inputStyle = {
    width: '100%', padding: '10px 12px',
    border: '1px solid #e2e8f0', borderRadius: 10,
    fontSize: 14, outline: 'none'
  };
  const labelStyle = {
    display: 'block', color: '#334155',
    fontSize: 13, fontWeight: 500, marginBottom: 6
  };

  if (loading) {
    return (
      <>
        {/* <DistrictSidebar /> */}
        <div style={{
          marginLeft: 260, minHeight: '100vh', backgroundColor: '#f8fafc',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{ textAlign: 'center' }}>
            <FaSpinner className="animate-spin" style={{ fontSize: 48, color: '#e68a5e', marginBottom: 16 }} />
            <p style={{ color: '#64748b' }}>Loading hospitals...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* <DistrictSidebar /> */}
<Sidebar/>
      <div style={{ marginLeft: 260, minHeight: '100vh', backgroundColor: '#f8fafc' }}>
        <Header />

        <div style={{ padding: '24px 32px' }}>
          {/* Page header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 'bold', color: '#0f172a', margin: 0 }}>Hospitals</h1>
              <p style={{ color: '#64748b', marginTop: 8 }}>Manage all registered hospitals under your district</p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              style={{
                backgroundColor: '#e68a5e', color: 'white',
                padding: '10px 20px', borderRadius: 12, border: 'none',
                display: 'flex', alignItems: 'center', gap: 8,
                cursor: 'pointer', fontSize: 14, fontWeight: 500
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#d97706'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#e68a5e'}
            >
              <FaPlus /> Add Hospital
            </button>
          </div>

          {/* Error banner */}
          {error && (
            <div style={{
              backgroundColor: '#fef2f2', border: '1px solid #fecaca',
              borderRadius: 12, padding: '12px 16px', marginBottom: 24,
              display: 'flex', alignItems: 'center', gap: 10
            }}>
              <FaExclamationTriangle style={{ color: '#dc2626', fontSize: 14 }} />
              <span style={{ color: '#991b1b', fontSize: 12, flex: 1 }}>{error}</span>
              <button onClick={fetchHospitals}
                style={{ padding: '4px 12px', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 11 }}>
                Retry
              </button>
            </div>
          )}

          {/* ── Stat Cards — all 4 clickable ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
            {statCards.map((card, idx) => (
              <div
                key={idx}
                onClick={card.onClick}
                style={{
                  backgroundColor: 'white', borderRadius: 16, padding: 20,
                  border: '1px solid #e2e8f0', cursor: 'pointer',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  transition: 'box-shadow 0.15s, transform 0.15s'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.boxShadow = '0 6px 24px rgba(0,0,0,0.10)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <p style={{ color: '#64748b', fontSize: 13, margin: 0 }}>{card.label}</p>
                <p style={{ fontSize: 32, fontWeight: 'bold', color: card.color, marginTop: 8 }}>{card.value}</p>
                <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>{card.change}</p>
                <p style={{ fontSize: 11, color: '#cbd5e1', marginTop: 8, marginBottom: 0 }}>Click to view details →</p>
              </div>
            ))}
          </div>

          {/* Search bar */}
          <div style={{
            backgroundColor: 'white', borderRadius: 16,
            border: '1px solid #e2e8f0', padding: '16px 20px', marginBottom: 24
          }}>
            <div style={{ position: 'relative' }}>
              <FaSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Search hospitals by name or address..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ ...inputStyle, paddingLeft: 40 }}
                onFocus={e => e.currentTarget.style.borderColor = '#e68a5e'}
                onBlur={e => e.currentTarget.style.borderColor = '#e2e8f0'}
              />
            </div>
          </div>

          {/* Hospitals list */}
          <div style={{ backgroundColor: 'white', borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            {filteredHospitals.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 60 }}>
                <FaHospital style={{ fontSize: 48, color: '#cbd5e1', marginBottom: 12 }} />
                <p style={{ color: '#64748b' }}>No hospitals found</p>
                <p style={{ color: '#94a3b8', fontSize: 13, marginTop: 8 }}>Click "Add Hospital" to register a new hospital</p>
              </div>
            ) : (
              filteredHospitals.map(hospital => (
                <div
                  key={hospital._id}
                  style={{ padding: 20, borderBottom: '1px solid #f1f5f9', transition: 'background-color 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f8fafc'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = 'white'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
                        <FaHospital style={{ color: '#e68a5e', fontSize: 18 }} />
                        <h3 style={{ fontSize: 16, fontWeight: 600, color: '#0f172a', margin: 0 }}>{hospital.name}</h3>
                        <span style={{
                          padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 500,
                          backgroundColor: hospital.status === 'ACTIVE' ? '#f0fdf4' : '#fef2f2',
                          color: hospital.status === 'ACTIVE' ? '#22c55e' : '#dc2626'
                        }}>{hospital.status || 'ACTIVE'}</span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 12 }}>
                        {hospital.address && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#64748b' }}>
                            <FaMapMarkerAlt style={{ fontSize: 12, color: '#94a3b8' }} />{hospital.address}
                          </div>
                        )}
                        {hospital.phone && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#64748b' }}>
                            <FaPhone style={{ fontSize: 12, color: '#94a3b8' }} />{hospital.phone}
                          </div>
                        )}
                        {hospital.email && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#64748b' }}>
                            <FaEnvelope style={{ fontSize: 12, color: '#94a3b8' }} />{hospital.email}
                          </div>
                        )}
                      </div>
                      {hospital.totalBeds > 0 && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: 13 }}>
                          <FaBed style={{ fontSize: 12 }} /> Beds: <strong style={{ color: '#0f172a' }}>{hospital.totalBeds}</strong>
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        onClick={() => window.location.href = `/district/stock-overview?hospital=${hospital._id}`}
                        style={{ padding: 8, backgroundColor: '#f1f5f9', border: 'none', borderRadius: 8, cursor: 'pointer', color: '#e68a5e' }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#e2e8f0'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                        title="View Stock"
                      ><FaEye /></button>
                      <button
                        onClick={() => openEditModal(hospital)}
                        style={{ padding: 8, backgroundColor: '#f1f5f9', border: 'none', borderRadius: 8, cursor: 'pointer', color: '#3b82f6' }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#e2e8f0'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                        title="Edit"
                      ><FaEdit /></button>
                      <button
                        onClick={() => handleDeleteHospital(hospital._id)}
                        style={{ padding: 8, backgroundColor: '#f1f5f9', border: 'none', borderRadius: 8, cursor: 'pointer', color: '#dc2626' }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#e2e8f0'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                        title="Delete"
                      ><FaTrash /></button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid #e2e8f0', textAlign: 'center' }}>
            <p style={{ color: '#94a3b8', fontSize: 11 }}>Version 2.0.0 | © 2024 MediTrack - District Hospitals Portal</p>
          </div>
        </div>
      </div>

      {/* ── Info Modal (stat cards) ── */}
      <InfoModal modal={infoModal} onClose={() => setInfoModal(null)} />

      {/* ── Add Hospital Modal ── */}
      {showAddModal && (
        <div style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, backdropFilter: 'blur(4px)'
        }}>
          <div style={{
            backgroundColor: 'white', borderRadius: 20, width: '90%', maxWidth: 550,
            maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'
          }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: 20, fontWeight: 'bold', color: '#0f172a', margin: 0 }}>Add New Hospital</h2>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8' }}><FaTimes /></button>
            </div>
            <form onSubmit={handleAddHospital} style={{ padding: 24 }}>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Hospital Name *</label>
                <input type="text" required value={newHospital.name}
                  onChange={e => setNewHospital({ ...newHospital, name: e.target.value })}
                  style={inputStyle}
                  onFocus={e => e.currentTarget.style.borderColor = '#e68a5e'}
                  onBlur={e => e.currentTarget.style.borderColor = '#e2e8f0'} />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Address</label>
                <input type="text" value={newHospital.address}
                  onChange={e => setNewHospital({ ...newHospital, address: e.target.value })}
                  style={inputStyle}
                  onFocus={e => e.currentTarget.style.borderColor = '#e68a5e'}
                  onBlur={e => e.currentTarget.style.borderColor = '#e2e8f0'} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={labelStyle}>Phone</label>
                  <input type="tel" value={newHospital.phone}
                    onChange={e => setNewHospital({ ...newHospital, phone: e.target.value })}
                    style={inputStyle}
                    onFocus={e => e.currentTarget.style.borderColor = '#e68a5e'}
                    onBlur={e => e.currentTarget.style.borderColor = '#e2e8f0'} />
                </div>
                <div>
                  <label style={labelStyle}>Email</label>
                  <input type="email" value={newHospital.email}
                    onChange={e => setNewHospital({ ...newHospital, email: e.target.value })}
                    style={inputStyle}
                    onFocus={e => e.currentTarget.style.borderColor = '#e68a5e'}
                    onBlur={e => e.currentTarget.style.borderColor = '#e2e8f0'} />
                </div>
              </div>
              <div style={{ marginBottom: 24 }}>
                <label style={labelStyle}>Total Beds</label>
                <input type="number" value={newHospital.totalBeds}
                  onChange={e => setNewHospital({ ...newHospital, totalBeds: e.target.value })}
                  style={inputStyle}
                  onFocus={e => e.currentTarget.style.borderColor = '#e68a5e'}
                  onBlur={e => e.currentTarget.style.borderColor = '#e2e8f0'} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                <button type="button" onClick={() => setShowAddModal(false)}
                  style={{ padding: '10px 20px', backgroundColor: '#f1f5f9', border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer', color: '#334155' }}>
                  Cancel
                </button>
                <button type="submit"
                  style={{ padding: '10px 20px', backgroundColor: '#e68a5e', color: 'white', border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#d97706'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = '#e68a5e'}>
                  Add Hospital
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Edit Hospital Modal ── */}
      {showEditModal && editingHospital && (
        <div style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, backdropFilter: 'blur(4px)'
        }}>
          <div style={{
            backgroundColor: 'white', borderRadius: 20, width: '90%', maxWidth: 550,
            maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'
          }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: 20, fontWeight: 'bold', color: '#0f172a', margin: 0 }}>Edit Hospital</h2>
              <button onClick={() => setShowEditModal(false)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8' }}><FaTimes /></button>
            </div>
            <form onSubmit={handleEditHospital} style={{ padding: 24 }}>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Hospital Name *</label>
                <input type="text" required value={editingHospital.name}
                  onChange={e => setEditingHospital({ ...editingHospital, name: e.target.value })}
                  style={inputStyle}
                  onFocus={e => e.currentTarget.style.borderColor = '#e68a5e'}
                  onBlur={e => e.currentTarget.style.borderColor = '#e2e8f0'} />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Address</label>
                <input type="text" value={editingHospital.address}
                  onChange={e => setEditingHospital({ ...editingHospital, address: e.target.value })}
                  style={inputStyle}
                  onFocus={e => e.currentTarget.style.borderColor = '#e68a5e'}
                  onBlur={e => e.currentTarget.style.borderColor = '#e2e8f0'} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={labelStyle}>Phone</label>
                  <input type="tel" value={editingHospital.phone}
                    onChange={e => setEditingHospital({ ...editingHospital, phone: e.target.value })}
                    style={inputStyle}
                    onFocus={e => e.currentTarget.style.borderColor = '#e68a5e'}
                    onBlur={e => e.currentTarget.style.borderColor = '#e2e8f0'} />
                </div>
                <div>
                  <label style={labelStyle}>Email</label>
                  <input type="email" value={editingHospital.email}
                    onChange={e => setEditingHospital({ ...editingHospital, email: e.target.value })}
                    style={inputStyle}
                    onFocus={e => e.currentTarget.style.borderColor = '#e68a5e'}
                    onBlur={e => e.currentTarget.style.borderColor = '#e2e8f0'} />
                </div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Total Beds</label>
                <input type="number" value={editingHospital.totalBeds}
                  onChange={e => setEditingHospital({ ...editingHospital, totalBeds: e.target.value })}
                  style={inputStyle}
                  onFocus={e => e.currentTarget.style.borderColor = '#e68a5e'}
                  onBlur={e => e.currentTarget.style.borderColor = '#e2e8f0'} />
              </div>
              <div style={{ marginBottom: 24 }}>
                <label style={labelStyle}>Status</label>
                <select value={editingHospital.status}
                  onChange={e => setEditingHospital({ ...editingHospital, status: e.target.value })}
                  style={{ ...inputStyle, backgroundColor: 'white' }}>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                <button type="button" onClick={() => setShowEditModal(false)}
                  style={{ padding: '10px 20px', backgroundColor: '#f1f5f9', border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer', color: '#334155' }}>
                  Cancel
                </button>
                <button type="submit"
                  style={{ padding: '10px 20px', backgroundColor: '#e68a5e', color: 'white', border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#d97706'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = '#e68a5e'}>
                  Update Hospital
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
      `}</style>
    </>
  );
};

export default HospitalsDistrict;