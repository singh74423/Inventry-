// pages/district/Reports.jsx
import React, { useState, useEffect } from 'react';
import { 
  FaChartLine, FaFileAlt, FaDownload, FaCalendarAlt, 
  FaHospital, FaBoxes, FaSearch, FaFilePdf,
  FaArrowUp, FaArrowDown, FaMinus, FaEye,
  FaSpinner, FaTimesCircle, FaCheckCircle,
  FaChevronLeft, FaChevronRight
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
        width: 'min(760px, 93vw)', maxHeight: '88vh', overflowY: 'auto',
        border: '1px solid #e4e8f0', boxShadow: '0 24px 48px rgba(0,0,0,0.12)'
      }}>
        {/* Modal header row */}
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

        {/* Big value banner */}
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
const ReportsDistrict = () => {
  const [loading, setLoading]           = useState(false);
  const [activeTab, setActiveTab]       = useState('stock');
  const [dateRange, setDateRange]       = useState({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    endDate:   new Date().toISOString().split('T')[0]
  });
  const [selectedHospital, setSelectedHospital] = useState('all');
  const [hospitals, setHospitals]   = useState([]);
  const [reportData, setReportData] = useState([]);
  const [summary, setSummary]       = useState({ totalMedicines: 0, expiredExpiring: 0, totalTransfers: 0, totalStock: 0 });
  const [searchTerm, setSearchTerm] = useState('');
  const [apiError, setApiError]     = useState(null);

  // raw data kept for modal rendering
  const [allBatches,   setAllBatches]   = useState([]);
  const [allTransfers, setAllTransfers] = useState([]);
  const [allExpiry,    setAllExpiry]    = useState([]);

  // info modal
  const [infoModal, setInfoModal] = useState(null);

  // per-modal pagination
  const [medPage,      setMedPage]      = useState(1);
  const [stockPage,    setStockPage]    = useState(1);
  const [expiryPage,   setExpiryPage]   = useState(1);
  const [transferPage, setTransferPage] = useState(1);

  const token      = localStorage.getItem('token');
  const districtId = localStorage.getItem('districtId');

  useEffect(() => { if (token) { fetchHospitals(); fetchSummaryData(); } }, [token]);
  useEffect(() => { if (token) fetchReportData(); }, [activeTab, dateRange, selectedHospital, token]);

  // ─── Data fetchers ───────────────────────────────────────────────────────

  const fetchHospitals = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/hospitals?districtId=${districtId}`, { headers: { 'Authorization': `Bearer ${token}` } });
      if (res.ok) { const d = await res.json(); setHospitals(Array.isArray(d) ? d : (d.data || [])); }
    } catch (e) { console.error(e); }
  };

  const fetchSummaryData = async () => {
    try {
      const [medRes, nearRes, expRes, transRes, stockRes] = await Promise.all([
        fetch('http://localhost:5000/api/medicines',     { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('http://localhost:5000/api/expiry/near',   { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('http://localhost:5000/api/expiry/expired',{ headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('http://localhost:5000/api/transfers',     { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('http://localhost:5000/api/batches',       { headers: { 'Authorization': `Bearer ${token}` } }),
      ]);

      let totalMedicines = 0, nearExpiry = 0, expired = 0, totalTransfers = 0, totalStock = 0;
      let batchesArr = [], transfersArr = [], expiryArr = [];

      if (medRes.ok)   { const d = await medRes.json();   totalMedicines = Array.isArray(d) ? d.length : (d.data?.length || 0); }
      if (nearRes.ok)  { const d = await nearRes.json();  const a = d.data || (Array.isArray(d) ? d : []); nearExpiry = a.length; expiryArr = [...expiryArr, ...a.map(i => ({ ...i, status: 'Near Expiry' }))]; }
      if (expRes.ok)   { const d = await expRes.json();   const a = d.data || (Array.isArray(d) ? d : []); expired = a.length;   expiryArr = [...expiryArr, ...a.map(i => ({ ...i, status: 'Expired' }))]; }
      if (transRes.ok) { const d = await transRes.json(); transfersArr = Array.isArray(d) ? d : (d.data || []); totalTransfers = transfersArr.length; }
      if (stockRes.ok) { const d = await stockRes.json(); batchesArr = Array.isArray(d) ? d : (d.data || []); totalStock = batchesArr.reduce((s, b) => s + (b.availableQty || 0), 0); }

      setAllBatches(batchesArr);
      setAllTransfers(transfersArr);
      setAllExpiry(expiryArr);
      setSummary({ totalMedicines, expiredExpiring: nearExpiry + expired, totalTransfers, totalStock });
    } catch (e) { console.error(e); }
  };

  const fetchReportData = async () => {
    setLoading(true); setApiError(null);
    try {
      if (activeTab === 'stock') {
        const res = await fetch('http://localhost:5000/api/batches', { headers: { 'Authorization': `Bearer ${token}` } });
        if (res.ok) {
          const data = await res.json();
          let batches = Array.isArray(data) ? data : (data.data || []);
          if (selectedHospital !== 'all') batches = batches.filter(b => b.hospitalId?._id === selectedHospital || b.hospitalId === selectedHospital);
          setReportData(batches.map(b => ({
            medicineName: b.medicine?.medicineName || b.medicineName || 'N/A',
            quantity:     b.availableQty || 0,
            hospitalName: b.hospitalId?.name || b.hospitalName || 'N/A',
            batchNumber:  b.batchNumber,
            expiryDate:   b.expiryDate
          })));
        } else setReportData([]);

      } else if (activeTab === 'expiry') {
        const [nearRes, expRes] = await Promise.all([
          fetch('http://localhost:5001/api/expiry/near',    { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('http://localhost:5001/api/expiry/expired', { headers: { 'Authorization': `Bearer ${token}` } }),
        ]);
        let all = [];
        if (nearRes.ok) { const d = await nearRes.json(); all = [...all, ...(d.data || (Array.isArray(d) ? d : [])).map(i => ({ ...i, status: 'Near Expiry' }))]; }
        if (expRes.ok)  { const d = await expRes.json();  all = [...all, ...(d.data || (Array.isArray(d) ? d : [])).map(i => ({ ...i, status: 'Expired' }))]; }
        if (selectedHospital !== 'all') all = all.filter(i => i.hospitalId?._id === selectedHospital || i.hospitalId === selectedHospital);
        setReportData(all);

      } else if (activeTab === 'transfer') {
        const res = await fetch('http://localhost:5001/api/transfers', { headers: { 'Authorization': `Bearer ${token}` } });
        if (res.ok) {
          const data = await res.json();
          let transfers = Array.isArray(data) ? data : (data.data || []);
          if (selectedHospital !== 'all') transfers = transfers.filter(t => t.fromHospital?._id === selectedHospital || t.toHospital?._id === selectedHospital || t.fromHospital === selectedHospital || t.toHospital === selectedHospital);
          if (dateRange.startDate && dateRange.endDate) {
            const start = new Date(dateRange.startDate), end = new Date(dateRange.endDate);
            transfers = transfers.filter(t => { const d = new Date(t.createdAt || t.date); return d >= start && d <= end; });
          }
          setReportData(transfers);
        } else setReportData([]);
      }
    } catch (e) { console.error(e); setApiError(e.message); setReportData([]); }
    finally { setLoading(false); }
  };

  const handleExportCSV = () => {
    try {
      let csv = '';
      if (activeTab === 'stock') {
        csv = 'Medicine Name,Quantity,Hospital,Batch Number,Expiry Date\n';
        reportData.forEach(i => { csv += `"${i.medicineName}",${i.quantity},"${i.hospitalName}","${i.batchNumber || 'N/A'}","${i.expiryDate ? new Date(i.expiryDate).toLocaleDateString() : 'N/A'}"\n`; });
      } else if (activeTab === 'expiry') {
        csv = 'Medicine Name,Batch Number,Expiry Date,Status,Hospital\n';
        reportData.forEach(i => { csv += `"${i.medicine?.medicineName || i.medicineName || 'N/A'}","${i.batchNumber || 'N/A'}","${new Date(i.expiryDate).toLocaleDateString()}","${i.status}","${i.hospitalId?.name || i.hospitalName || 'N/A'}"\n`; });
      } else {
        csv = 'Transfer ID,From Hospital,To Hospital,Medicine,Quantity,Date,Status\n';
        reportData.forEach(i => { csv += `"${i._id?.slice(-8) || 'N/A'}","${i.fromHospital?.name || i.fromHospital || 'N/A'}","${i.toHospital?.name || i.toHospital || 'N/A'}","${i.medicine?.medicineName || i.medicineName || 'N/A'}","${i.quantity}","${new Date(i.createdAt || i.date).toLocaleDateString()}","${i.status}"\n`; });
      }
      const blob = new Blob([csv], { type: 'text/csv' });
      const url  = window.URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href = url; a.download = `${activeTab}-report-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (e) { alert('Error generating report'); }
  };

  // ─── Colour helpers ──────────────────────────────────────────────────────
  const getStockLevelColor = qty => {
    if (qty > 200) return { background: '#f0fdf4', color: '#22c55e' };
    if (qty > 50)  return { background: '#fefce8', color: '#ca8a04' };
    return { background: '#fef2f2', color: '#dc2626' };
  };

  const getStatusColor = status => {
    if (!status) return { background: '#f3f4f6', color: '#6b7280' };
    const s = status.toLowerCase();
    if (s === 'near expiry')                  return { background: '#fefce8', color: '#ca8a04' };
    if (s === 'expired')                      return { background: '#fef2f2', color: '#dc2626' };
    if (s === 'completed')                    return { background: '#f0fdf4', color: '#22c55e' };
    if (s === 'pending')                      return { background: '#fefce8', color: '#ca8a04' };
    if (s === 'approved' || s === 'dispatched') return { background: '#eff6ff', color: '#3b82f6' };
    return { background: '#f3f4f6', color: '#6b7280' };
  };

  // ─── Shared table header style ───────────────────────────────────────────
  const TH = ({ children }) => (
    <th style={{ padding: '11px 14px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>{children}</th>
  );

  // ─── Modal body renderers ────────────────────────────────────────────────

  const renderMedicinesModalBody = () => {
    // deduplicate by medicine name
    const map = {};
    allBatches.forEach(b => {
      const name = b.medicine?.medicineName || b.medicineName || 'N/A';
      if (!map[name]) map[name] = { name, totalQty: 0, hospitals: new Set() };
      map[name].totalQty += b.availableQty || 0;
      const h = b.hospitalId?.name || b.hospitalName;
      if (h) map[name].hospitals.add(h);
    });
    const rows = Object.values(map).sort((a, b) => b.totalQty - a.totalQty);
    const paged = rows.slice((medPage - 1) * ITEMS_PER_PAGE, medPage * ITEMS_PER_PAGE);

    if (!rows.length) return <div style={{ textAlign: 'center', padding: 40, color: '#7b8aab' }}><FaBoxes size={40} style={{ marginBottom: 10, opacity: 0.4 }} /><p>No medicine data</p></div>;

    return (
      <>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead><tr style={{ borderBottom: '2px solid #e4e8f0', background: '#f8fafc' }}>
              <TH>S.No</TH><TH>Medicine Name</TH><TH>Total Stock (units)</TH><TH>Hospitals</TH>
            </tr></thead>
            <tbody>
              {paged.map((row, idx) => {
                const sc = getStockLevelColor(row.totalQty);
                return (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '11px 14px', color: '#94a3b8' }}>{(medPage - 1) * ITEMS_PER_PAGE + idx + 1}</td>
                    <td style={{ padding: '11px 14px', fontWeight: 600, color: '#0f172a' }}>{row.name}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 500, backgroundColor: sc.background, color: sc.color }}>
                        {row.totalQty.toLocaleString()} units
                      </span>
                    </td>
                    <td style={{ padding: '11px 14px', color: '#64748b' }}>{row.hospitals.size} hospital{row.hospitals.size !== 1 ? 's' : ''}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={medPage} totalItems={rows.length} onPageChange={setMedPage} />
      </>
    );
  };

  const renderTotalStockModalBody = () => {
    const rows = [...allBatches].sort((a, b) => (b.availableQty || 0) - (a.availableQty || 0));
    const paged = rows.slice((stockPage - 1) * ITEMS_PER_PAGE, stockPage * ITEMS_PER_PAGE);

    if (!rows.length) return <div style={{ textAlign: 'center', padding: 40, color: '#7b8aab' }}><FaBoxes size={40} style={{ marginBottom: 10, opacity: 0.4 }} /><p>No stock data</p></div>;

    return (
      <>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead><tr style={{ borderBottom: '2px solid #e4e8f0', background: '#f8fafc' }}>
              <TH>S.No</TH><TH>Medicine</TH><TH>Available Qty</TH><TH>Hospital</TH><TH>Expiry Date</TH><TH>Level</TH>
            </tr></thead>
            <tbody>
              {paged.map((b, idx) => {
                const qty = b.availableQty || 0;
                const sc  = getStockLevelColor(qty);
                return (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '11px 14px', color: '#94a3b8' }}>{(stockPage - 1) * ITEMS_PER_PAGE + idx + 1}</td>
                    <td style={{ padding: '11px 14px', fontWeight: 600, color: '#0f172a' }}>{b.medicine?.medicineName || b.medicineName || 'N/A'}</td>
                    <td style={{ padding: '11px 14px', fontWeight: 700, color: '#e68a5e' }}>{qty.toLocaleString()}</td>
                    <td style={{ padding: '11px 14px', color: '#64748b' }}>{b.hospitalId?.name || b.hospitalName || 'N/A'}</td>
                    <td style={{ padding: '11px 14px', color: '#64748b' }}>{b.expiryDate ? new Date(b.expiryDate).toLocaleDateString() : '—'}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 500, backgroundColor: sc.background, color: sc.color }}>
                        {qty <= 50 ? 'Low' : qty <= 200 ? 'Adequate' : 'Good'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={stockPage} totalItems={rows.length} onPageChange={setStockPage} />
      </>
    );
  };

  const renderExpiryModalBody = () => {
    const today = new Date();
    const rows  = [...allExpiry].sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));
    const paged = rows.slice((expiryPage - 1) * ITEMS_PER_PAGE, expiryPage * ITEMS_PER_PAGE);

    if (!rows.length) return <div style={{ textAlign: 'center', padding: 40, color: '#7b8aab' }}><FaCalendarAlt size={40} style={{ marginBottom: 10, opacity: 0.4 }} /><p>No expiry data</p></div>;

    return (
      <>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead><tr style={{ borderBottom: '2px solid #e4e8f0', background: '#f8fafc' }}>
              <TH>S.No</TH><TH>Medicine</TH><TH>Batch No</TH><TH>Expiry Date</TH><TH>Days</TH><TH>Status</TH><TH>Hospital</TH>
            </tr></thead>
            <tbody>
              {paged.map((item, idx) => {
                const daysLeft = Math.ceil((new Date(item.expiryDate) - today) / 86400000);
                const sc = getStatusColor(item.status);
                return (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '11px 14px', color: '#94a3b8' }}>{(expiryPage - 1) * ITEMS_PER_PAGE + idx + 1}</td>
                    <td style={{ padding: '11px 14px', fontWeight: 600, color: '#0f172a' }}>{item.medicine?.medicineName || item.medicineName || 'N/A'}</td>
                    <td style={{ padding: '11px 14px', color: '#64748b' }}>{item.batchNumber || '—'}</td>
                    <td style={{ padding: '11px 14px', color: '#64748b' }}>{new Date(item.expiryDate).toLocaleDateString()}</td>
                    <td style={{ padding: '11px 14px', fontWeight: 600, color: daysLeft < 0 ? '#dc2626' : daysLeft <= 30 ? '#ca8a04' : '#22c55e' }}>
                      {daysLeft < 0 ? `${Math.abs(daysLeft)}d ago` : `${daysLeft}d`}
                    </td>
                    <td style={{ padding: '11px 14px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 500, backgroundColor: sc.background, color: sc.color }}>{item.status}</span>
                    </td>
                    <td style={{ padding: '11px 14px', color: '#64748b' }}>{item.hospitalId?.name || item.hospitalName || 'N/A'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={expiryPage} totalItems={rows.length} onPageChange={setExpiryPage} />
      </>
    );
  };

  const renderTransfersModalBody = () => {
    const rows  = [...allTransfers].sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date));
    const paged = rows.slice((transferPage - 1) * ITEMS_PER_PAGE, transferPage * ITEMS_PER_PAGE);

    if (!rows.length) return <div style={{ textAlign: 'center', padding: 40, color: '#7b8aab' }}><FaHospital size={40} style={{ marginBottom: 10, opacity: 0.4 }} /><p>No transfer data</p></div>;

    return (
      <>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead><tr style={{ borderBottom: '2px solid #e4e8f0', background: '#f8fafc' }}>
              <TH>S.No</TH><TH>Transfer ID</TH><TH>From</TH><TH>To</TH><TH>Medicine</TH><TH>Qty</TH><TH>Date</TH><TH>Status</TH>
            </tr></thead>
            <tbody>
              {paged.map((item, idx) => {
                const sc = getStatusColor(item.status);
                return (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '11px 14px', color: '#94a3b8' }}>{(transferPage - 1) * ITEMS_PER_PAGE + idx + 1}</td>
                    <td style={{ padding: '11px 14px', fontWeight: 600, color: '#e68a5e', fontFamily: 'monospace' }}>{item._id?.slice(-8) || 'N/A'}</td>
                    <td style={{ padding: '11px 14px', color: '#64748b' }}>{item.fromHospital?.name || item.fromHospital || 'N/A'}</td>
                    <td style={{ padding: '11px 14px', color: '#64748b' }}>{item.toHospital?.name || item.toHospital || 'N/A'}</td>
                    <td style={{ padding: '11px 14px', color: '#0f172a' }}>{item.medicine?.medicineName || item.medicineName || 'N/A'}</td>
                    <td style={{ padding: '11px 14px', fontWeight: 600, color: '#3b82f6' }}>{item.quantity}</td>
                    <td style={{ padding: '11px 14px', color: '#64748b' }}>{new Date(item.createdAt || item.date).toLocaleDateString()}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 500, backgroundColor: sc.background, color: sc.color }}>{item.status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={transferPage} totalItems={rows.length} onPageChange={setTransferPage} />
      </>
    );
  };

  // ─── Modal openers ───────────────────────────────────────────────────────

  const openMedicinesModal = () => {
    setMedPage(1);
    setInfoModal({
      icon: <FaBoxes size={20} />, iconBg: '#f0fdfa', color: '#0d9488',
      title: 'Total Medicines',
      sub: 'Unique medicines tracked across all district hospitals',
      value: summary.totalMedicines,
      body: renderMedicinesModalBody()
    });
  };

  const openStockModal = () => {
    setStockPage(1);
    setInfoModal({
      icon: <FaBoxes size={20} />, iconBg: '#fff7ed', color: '#e68a5e',
      title: 'Total Stock',
      sub: 'Combined available stock units across all hospitals',
      value: summary.totalStock.toLocaleString(),
      body: renderTotalStockModalBody()
    });
  };

  const openExpiryModal = () => {
    setExpiryPage(1);
    setInfoModal({
      icon: <FaCalendarAlt size={20} />, iconBg: '#fff7ed', color: '#f97316',
      title: 'Expired / Expiring',
      sub: 'Medicines that are expired or expiring soon',
      value: summary.expiredExpiring,
      body: renderExpiryModalBody()
    });
  };

  const openTransfersModal = () => {
    setTransferPage(1);
    setInfoModal({
      icon: <FaHospital size={20} />, iconBg: '#eff6ff', color: '#3b82f6',
      title: 'Total Transfers',
      sub: 'All inter-hospital medicine transfers in the district',
      value: summary.totalTransfers,
      body: renderTransfersModalBody()
    });
  };

  // ─── Derived data ────────────────────────────────────────────────────────
  const filteredData = reportData.filter(item => {
    if (!searchTerm) return true;
    const sl = searchTerm.toLowerCase();
    if (activeTab === 'stock')  return item.medicineName?.toLowerCase().includes(sl) || item.hospitalName?.toLowerCase().includes(sl);
    if (activeTab === 'expiry') return item.medicine?.medicineName?.toLowerCase().includes(sl) || item.medicineName?.toLowerCase().includes(sl) || item.batchNumber?.toLowerCase().includes(sl);
    return item._id?.toLowerCase().includes(sl) || item.medicine?.medicineName?.toLowerCase().includes(sl) || item.medicineName?.toLowerCase().includes(sl) || item.fromHospital?.name?.toLowerCase().includes(sl) || item.toHospital?.name?.toLowerCase().includes(sl);
  });

  const tabs = [
    { key: 'stock',    label: 'Stock',     icon: <FaBoxes /> },
    { key: 'expiry',   label: 'Expiry',    icon: <FaCalendarAlt /> },
    { key: 'transfer', label: 'Transfers', icon: <FaHospital /> }
  ];

  // all 4 cards clickable
  const statCards = [
    { title: 'Total Medicines',  value: summary.totalMedicines,              icon: <FaBoxes />,       color: '#0d9488', onClick: openMedicinesModal },
    { title: 'Total Stock',      value: summary.totalStock.toLocaleString(), icon: <FaBoxes />,       color: '#e68a5e', onClick: openStockModal    },
    { title: 'Expired/Expiring', value: summary.expiredExpiring,             icon: <FaCalendarAlt />, color: '#f97316', onClick: openExpiryModal   },
    { title: 'Total Transfers',  value: summary.totalTransfers,              icon: <FaHospital />,    color: '#3b82f6', onClick: openTransfersModal }
  ];

  return (
    <>
      {/* <DistrictSidebar /> */}
<Sidebar/>
      <div style={{ marginLeft: '260px', minHeight: '100vh', backgroundColor: '#f8fafc' }}>
        <Header />

        <div style={{ padding: '24px 32px' }}>

          {/* Page header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#0f172a', margin: 0 }}>Reports Dashboard</h1>
              <p style={{ color: '#64748b', marginTop: '8px' }}>Comprehensive stock, expiry & transfer reports</p>
            </div>
            <button onClick={handleExportCSV}
              style={{ backgroundColor: '#dc2626', color: 'white', padding: '10px 20px', borderRadius: '12px', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#b91c1c'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#dc2626'}
            >
              <FaFilePdf /> Export Report
            </button>
          </div>

          {/* Error banner */}
          {apiError && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', padding: '12px 16px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FaTimesCircle style={{ color: '#dc2626', fontSize: '14px' }} />
              <span style={{ color: '#991b1b', fontSize: '12px' }}>{apiError}</span>
              <button onClick={fetchReportData} style={{ marginLeft: 'auto', background: '#dc2626', color: 'white', border: 'none', borderRadius: '6px', padding: '4px 12px', fontSize: '11px', cursor: 'pointer' }}>Retry</button>
            </div>
          )}

          {/* Filters */}
          <div style={{ marginBottom: '24px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
              <FaSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input type="text" placeholder="Search medicines, transfers, hospitals..."
                value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                style={{ width: '100%', padding: '12px 12px 12px 40px', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', backgroundColor: 'white', outline: 'none' }}
                onFocus={e => e.currentTarget.style.borderColor = '#e68a5e'}
                onBlur={e => e.currentTarget.style.borderColor = '#e2e8f0'}
              />
            </div>
            <select value={selectedHospital} onChange={e => setSelectedHospital(e.target.value)}
              style={{ padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', backgroundColor: 'white', cursor: 'pointer', minWidth: '160px' }}>
              <option value="all">All Hospitals</option>
              {hospitals.map(h => <option key={h._id} value={h._id}>{h.name}</option>)}
            </select>
            {activeTab !== 'expiry' && (
              <>
                <input type="date" value={dateRange.startDate} onChange={e => setDateRange({ ...dateRange, startDate: e.target.value })}
                  style={{ padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', backgroundColor: 'white' }} />
                <input type="date" value={dateRange.endDate} onChange={e => setDateRange({ ...dateRange, endDate: e.target.value })}
                  style={{ padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', backgroundColor: 'white' }} />
              </>
            )}
          </div>

          {/* ── Stat Cards — all 4 clickable ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
            {statCards.map((card, idx) => (
              <div key={idx} onClick={card.onClick}
                style={{
                  backgroundColor: 'white', borderRadius: '16px', padding: '20px',
                  border: '1px solid #e2e8f0', cursor: 'pointer',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  transition: 'box-shadow 0.15s, transform 0.15s'
                }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 6px 24px rgba(0,0,0,0.10)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'; e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ color: '#64748b', fontSize: '13px', margin: 0 }}>{card.title}</p>
                    <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#0f172a', marginTop: '8px' }}>{card.value}</p>
                  </div>
                  <div style={{ backgroundColor: `${card.color}18`, padding: '12px', borderRadius: '12px', color: card.color }}>
                    {card.icon}
                  </div>
                </div>
                <p style={{ fontSize: 11, color: '#cbd5e1', marginTop: 10, marginBottom: 0 }}>Click to view details →</p>
              </div>
            ))}
          </div>

          {/* Tabs + Report content */}
          <div style={{ backgroundColor: 'white', borderRadius: '20px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', padding: '0 24px', gap: '32px' }}>
              {tabs.map(tab => (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                  style={{
                    padding: '16px 0',
                    borderBottom: activeTab === tab.key ? '2px solid #e68a5e' : '2px solid transparent',
                    borderLeft: 'none', borderRight: 'none', borderTop: 'none',
                    color: activeTab === tab.key ? '#e68a5e' : '#64748b',
                    background: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '8px',
                    fontSize: '14px', fontWeight: '500'
                  }}>
                  {tab.icon} {tab.label} Report
                </button>
              ))}
            </div>

            <div style={{ padding: '24px' }}>
              {loading ? (
                <div style={{ textAlign: 'center', padding: '60px' }}>
                  <FaSpinner className="animate-spin" style={{ fontSize: '40px', color: '#e68a5e', marginBottom: '16px' }} />
                  <p style={{ color: '#64748b' }}>Loading report data...</p>
                </div>
              ) : filteredData.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
                  <p style={{ fontSize: '14px', margin: 0 }}>No data available</p>
                  <p style={{ fontSize: '12px', marginTop: '4px' }}>Try adjusting your filters or date range</p>
                </div>
              ) : (
                <>
                  {/* ── Stock Report ── */}
                  {activeTab === 'stock' && (
                    <div>
                      <div style={{ marginBottom: 16 }}>
                        <h3 style={{ fontSize: 16, fontWeight: 600, color: '#0f172a', margin: 0 }}>Stock Report</h3>
                        <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>{filteredData.length} medicines tracked</p>
                      </div>
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                          <thead>
                            <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                              {['MEDICINE','QUANTITY','STOCK LEVEL','HOSPITAL'].map(h => (
                                <th key={h} style={{ padding: '12px 0', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {filteredData.map((item, idx) => {
                              const sc = getStockLevelColor(item.quantity);
                              return (
                                <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                  <td style={{ padding: '12px 0', fontSize: 14, fontWeight: 500, color: '#0f172a' }}>{item.medicineName}</td>
                                  <td style={{ padding: '12px 0', fontSize: 14, color: '#64748b' }}>{item.quantity} units</td>
                                  <td style={{ padding: '12px 0' }}>
                                    <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 500, backgroundColor: sc.background, color: sc.color }}>
                                      {item.quantity <= 50 ? 'Low Stock' : item.quantity <= 200 ? 'Adequate' : 'Good Stock'}
                                    </span>
                                  </td>
                                  <td style={{ padding: '12px 0', fontSize: 13, color: '#64748b' }}>{item.hospitalName}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* ── Expiry Report ── */}
                  {activeTab === 'expiry' && (
                    <div>
                      <div style={{ marginBottom: 16 }}>
                        <h3 style={{ fontSize: 16, fontWeight: 600, color: '#0f172a', margin: 0 }}>Expiry Report</h3>
                        <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>Medicines nearing expiry or expired</p>
                      </div>
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                          <thead>
                            <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                              {['MEDICINE','BATCH NO','EXPIRY DATE','DAYS LEFT','STATUS','HOSPITAL'].map(h => (
                                <th key={h} style={{ padding: '12px 0', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {filteredData.map((item, idx) => {
                              const daysLeft  = Math.ceil((new Date(item.expiryDate) - new Date()) / 86400000);
                              const status    = daysLeft < 0 ? 'Expired' : daysLeft <= 30 ? 'Near Expiry' : 'Good';
                              const sc        = getStatusColor(status);
                              return (
                                <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                  <td style={{ padding: '12px 0', fontSize: 14, fontWeight: 500, color: '#0f172a' }}>{item.medicine?.medicineName || item.medicineName || 'N/A'}</td>
                                  <td style={{ padding: '12px 0', fontSize: 13, color: '#64748b' }}>{item.batchNumber || 'N/A'}</td>
                                  <td style={{ padding: '12px 0', fontSize: 13, color: '#64748b' }}>{new Date(item.expiryDate).toLocaleDateString()}</td>
                                  <td style={{ padding: '12px 0', fontSize: 13, color: daysLeft < 0 ? '#dc2626' : '#64748b' }}>
                                    {daysLeft < 0 ? `Expired ${Math.abs(daysLeft)} days ago` : `${daysLeft} days`}
                                  </td>
                                  <td style={{ padding: '12px 0' }}>
                                    <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 500, backgroundColor: sc.background, color: sc.color }}>{status}</span>
                                  </td>
                                  <td style={{ padding: '12px 0', fontSize: 13, color: '#64748b' }}>{item.hospitalId?.name || item.hospitalName || 'N/A'}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* ── Transfer Report ── */}
                  {activeTab === 'transfer' && (
                    <div>
                      <div style={{ marginBottom: 16 }}>
                        <h3 style={{ fontSize: 16, fontWeight: 600, color: '#0f172a', margin: 0 }}>Transfer Report</h3>
                        <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>Recent inter-hospital transfers</p>
                      </div>
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                          <thead>
                            <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                              {['TRANSFER ID','FROM','TO','MEDICINE','QUANTITY','DATE','STATUS'].map(h => (
                                <th key={h} style={{ padding: '12px 0', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#64748b' }}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {filteredData.map((item, idx) => {
                              const sc = getStatusColor(item.status);
                              return (
                                <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                  <td style={{ padding: '12px 0', fontSize: 13, fontWeight: 500, color: '#e68a5e' }}>{item._id?.slice(-8) || 'N/A'}</td>
                                  <td style={{ padding: '12px 0', fontSize: 13, color: '#64748b' }}>{item.fromHospital?.name || item.fromHospital || 'N/A'}</td>
                                  <td style={{ padding: '12px 0', fontSize: 13, color: '#64748b' }}>{item.toHospital?.name || item.toHospital || 'N/A'}</td>
                                  <td style={{ padding: '12px 0', fontSize: 13, color: '#0f172a' }}>{item.medicine?.medicineName || item.medicineName || 'N/A'}</td>
                                  <td style={{ padding: '12px 0', fontSize: 13, color: '#64748b' }}>{item.quantity}</td>
                                  <td style={{ padding: '12px 0', fontSize: 13, color: '#64748b' }}>{new Date(item.createdAt || item.date).toLocaleDateString()}</td>
                                  <td style={{ padding: '12px 0' }}>
                                    <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 500, backgroundColor: sc.background, color: sc.color }}>{item.status}</span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Footer */}
          <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #e2e8f0', textAlign: 'center' }}>
            <p style={{ color: '#94a3b8', fontSize: '11px' }}>Version 2.0.0 | © 2024 MediTrack - District Reports Portal</p>
          </div>
        </div>
      </div>

      {/* Info Modal */}
      <InfoModal modal={infoModal} onClose={() => setInfoModal(null)} />

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
      `}</style>
    </>
  );
};

export default ReportsDistrict;