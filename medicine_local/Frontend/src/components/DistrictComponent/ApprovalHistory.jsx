// pages/district-approver/ApprovalHistory.jsx
import React, { useState, useEffect } from 'react';
import { 
  MdHistory, MdSearch, MdFilterList, MdDownload, MdVisibility,
  MdCheckCircle, MdCancel, MdAccessTime, MdLocalHospital, MdMedication
} from 'react-icons/md';
import { FaCalendarAlt, FaChartLine, FaFileExport, FaEye } from 'react-icons/fa';

import Header from '../Header';
import Sidebar from '../Sidebar';
// import DistrictSidebar from '../DistrictSidebar';


const ApprovalHistory = () => {
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  const [actionFilter, setActionFilter] = useState('all');
  const [stats, setStats] = useState({
    totalApprovals: 0,
    approved: 0,
    rejected: 0,
    avgDecisionTime: 0
  });

  const token = localStorage.getItem('token');
  const districtId = localStorage.getItem('organizationId');
  const approverId = localStorage.getItem('userId');

  useEffect(() => {
    fetchHistory();
    fetchStats();
  }, [dateRange]);

  useEffect(() => {
    let filtered = history;
    
    if (searchTerm) {
      filtered = filtered.filter(h => 
        h.medicineName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.requestId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.hospitalName?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (actionFilter !== 'all') {
      filtered = filtered.filter(h => h.action === actionFilter);
    }
    
    setFilteredHistory(filtered);
  }, [searchTerm, actionFilter, history]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/approvals/history/district?districtId=${districtId}&approverId=${approverId}&startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      if (response.ok) {
        const data = await response.json();
        setHistory(data.history || []);
        setFilteredHistory(data.history || []);
      }
    } catch (err) {
      console.error('Failed to fetch history:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(
        `/api/approvals/history/stats/district?districtId=${districtId}&approverId=${approverId}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const handleExport = async () => {
    try {
      const response = await fetch(
        `/api/approvals/history/export?districtId=${districtId}&approverId=${approverId}&startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `approval-history-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      } else {
        alert('Failed to export data');
      }
    } catch (err) {
      console.error('Failed to export:', err);
      alert('Error exporting data');
    }
  };

  const getActionColor = (action) => {
    switch(action?.toUpperCase()) {
      case 'APPROVED':
        return { bg: '#f0fdf4', color: '#22c55e', icon: <MdCheckCircle /> };
      case 'REJECTED':
        return { bg: '#fef2f2', color: '#dc2626', icon: <MdCancel /> };
      default:
        return { bg: '#f3f4f6', color: '#6b7280', icon: <MdAccessTime /> };
    }
  };

  const statCards = [
    { title: 'Total Approvals', value: stats.totalApprovals, icon: <MdHistory />, color: '#0d9488' },
    { title: 'Approved', value: stats.approved, icon: <MdCheckCircle />, color: '#22c55e' },
    { title: 'Rejected', value: stats.rejected, icon: <MdCancel />, color: '#dc2626' },
    { title: 'Avg Decision Time', value: `${stats.avgDecisionTime} hrs`, icon: <MdAccessTime />, color: '#f97316' }
  ];

  return (
    <>
      {/* <DistrictSidebar/> */}
      <Sidebar/>
      <div style={{ 
        marginLeft: '260px', 
        minHeight: '100vh', 
        backgroundColor: '#f3f4f6'
      }}>
        <Header/>
        
        <div style={{ padding: '24px 32px' }}>
          {/* Header */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>Approval History</h1>
                <p style={{ color: '#6b7280', marginTop: '8px' }}>Track and review all your approval decisions</p>
              </div>
              <button
                onClick={handleExport}
                style={{
                  backgroundColor: '#0d9488',
                  color: 'white',
                  padding: '10px 20px',
                  borderRadius: '12px',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0f766e'}
              >
                <MdDownload /> Export History
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(4, 1fr)', 
            gap: '16px', 
            marginBottom: '24px' 
          }}>
            {statCards.map((card, idx) => (
              <div key={idx} style={{ 
                backgroundColor: 'white', 
                borderRadius: '16px', 
                padding: '20px',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ color: '#6b7280', fontSize: '13px', margin: 0 }}>{card.title}</p>
                    <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937', marginTop: '8px' }}>{card.value}</p>
                  </div>
                  <div style={{ 
                    backgroundColor: `${card.color}10`, 
                    padding: '12px', 
                    borderRadius: '12px',
                    color: card.color
                  }}>
                    {card.icon}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '16px', 
            border: '1px solid #e5e7eb',
            padding: '16px 20px',
            marginBottom: '24px'
          }}>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ flex: 2, position: 'relative' }}>
                <MdSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                <input
                  type="text"
                  placeholder="Search by medicine, request ID or hospital..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px 10px 40px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
              </div>
              
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                style={{
                  padding: '10px 16px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  fontSize: '14px',
                  backgroundColor: 'white',
                  cursor: 'pointer'
                }}
              >
                <option value="all">All Actions</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>

              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <FaCalendarAlt style={{ color: '#9ca3af' }} />
                <input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                  style={{
                    padding: '10px 12px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
                <span style={{ color: '#6b7280' }}>to</span>
                <input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                  style={{
                    padding: '10px 12px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>
          </div>

          {/* History Table */}
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '16px', 
            border: '1px solid #e5e7eb',
            overflow: 'hidden'
          }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
                    <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>REQUEST ID</th>
                    <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>MEDICINE</th>
                    <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>HOSPITALS</th>
                    <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>QUANTITY</th>
                    <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>DECISION</th>
                    <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>DECISION DATE</th>
                    <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>REMARKS</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '60px' }}>
                        <div style={{ 
                          border: '2px solid #0d9488', 
                          borderTop: '2px solid transparent', 
                          borderRadius: '50%', 
                          width: '40px', 
                          height: '40px', 
                          animation: 'spin 1s linear infinite', 
                          margin: '0 auto' 
                        }}></div>
                      </td>
                    </tr>
                  ) : filteredHistory.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '60px', color: '#6b7280' }}>
                        <MdHistory style={{ fontSize: '48px', color: '#d1d5db', marginBottom: '12px' }} />
                        <p>No approval history found</p>
                      </td>
                    </tr>
                  ) : (
                    filteredHistory.map((item) => {
                      const action = getActionColor(item.action);
                      return (
                        <tr key={item.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                          <td style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '500', color: '#0d9488' }}>
                            {item.requestId}
                          </td>
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ fontSize: '14px', fontWeight: '500', color: '#1f2937' }}>
                              {item.medicineName}
                            </div>
                            <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>
                              {item.batchNumber}
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px', fontSize: '13px', color: '#6b7280' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <MdLocalHospital style={{ fontSize: '12px' }} />
                                From: {item.fromHospital}
                              </span>
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <MdLocalHospital style={{ fontSize: '12px' }} />
                                To: {item.toHospital}
                              </span>
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px', fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
                            {item.quantity} {item.unit}
                          </td>
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ color: action.color }}>{action.icon}</span>
                              <span style={{ 
                                padding: '4px 10px', 
                                borderRadius: '20px', 
                                fontSize: '11px', 
                                fontWeight: '500',
                                backgroundColor: action.bg,
                                color: action.color
                              }}>
                                {item.action}
                              </span>
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px', fontSize: '13px', color: '#6b7280' }}>
                            {new Date(item.decisionDate).toLocaleDateString()}
                            <div style={{ fontSize: '11px', color: '#9ca3af' }}>
                              {new Date(item.decisionDate).toLocaleTimeString()}
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px', fontSize: '13px', color: '#6b7280', maxWidth: '250px' }}>
                            {item.remarks || '-'}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {filteredHistory.length > 0 && (
              <div style={{ 
                padding: '16px 20px', 
                borderTop: '1px solid #e5e7eb',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: '#f9fafb'
              }}>
                <span style={{ fontSize: '13px', color: '#6b7280' }}>
                  Showing {filteredHistory.length} of {history.length} entries
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button style={{
                    padding: '6px 12px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    backgroundColor: 'white',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}>
                    Previous
                  </button>
                  <button style={{
                    padding: '6px 12px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    backgroundColor: '#0d9488',
                    color: 'white',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}>
                    1
                  </button>
                  <button style={{
                    padding: '6px 12px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    backgroundColor: 'white',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}>
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
};

export default ApprovalHistory;