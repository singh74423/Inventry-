// pages/district-approver/TransferDecisions.jsx
import React, { useState, useEffect } from 'react';
import { 
  FaClipboardCheck, FaSearch, FaFilter, FaCheckCircle, FaTimesCircle,
  FaClock, FaHospital, FaBoxes, FaCalendarAlt, FaEye, FaChartLine
} from 'react-icons/fa';
import { MdAnalytics, MdCompareArrows, MdAssignmentTurnedIn } from 'react-icons/md';

import Header from '../Header';
import Sidebar from '../Sidebar';
// import DistrictDashboard from '../DistrictDashboard';
// import DistrictSidebar from '../DistrictSidebar';



const TransferDecisions = () => {
  const [loading, setLoading] = useState(true);
  const [transfers, setTransfers] = useState([]);
  const [filteredTransfers, setFilteredTransfers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [stats, setStats] = useState({
    totalDecisions: 0,
    approved: 0,
    rejected: 0,
    pending: 0
  });

  const token = localStorage.getItem('token');
  const districtId = localStorage.getItem('organizationId');
  const approverId = localStorage.getItem('userId');

  useEffect(() => {
    fetchTransfers();
    fetchStats();
  }, []);

  useEffect(() => {
    let filtered = transfers;
    
    if (searchTerm) {
      filtered = filtered.filter(t => 
        t.medicineName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.fromHospital?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.toHospital?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.transferId?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(t => t.status === statusFilter);
    }
    
    setFilteredTransfers(filtered);
  }, [searchTerm, statusFilter, transfers]);

  const fetchTransfers = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/transfers/decisions/district?districtId=${districtId}&approverId=${approverId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setTransfers(data.transfers || []);
        setFilteredTransfers(data.transfers || []);
      }
    } catch (err) {
      console.error('Failed to fetch transfers:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(`/api/transfers/decisions/stats/district?districtId=${districtId}&approverId=${approverId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const getStatusColor = (status) => {
    switch(status?.toUpperCase()) {
      case 'APPROVED': return { bg: '#f0fdf4', color: '#22c55e', icon: <FaCheckCircle /> };
      case 'REJECTED': return { bg: '#fef2f2', color: '#dc2626', icon: <FaTimesCircle /> };
      case 'PENDING': return { bg: '#fefce8', color: '#ca8a04', icon: <FaClock /> };
      default: return { bg: '#f3f4f6', color: '#6b7280', icon: <FaEye /> };
    }
  };

  const statCards = [
    { title: 'Total Decisions', value: stats.totalDecisions, icon: <MdAssignmentTurnedIn />, color: '#0d9488' },
    { title: 'Approved', value: stats.approved, icon: <FaCheckCircle />, color: '#22c55e' },
    { title: 'Rejected', value: stats.rejected, icon: <FaTimesCircle />, color: '#dc2626' },
    { title: 'Pending', value: stats.pending, icon: <FaClock />, color: '#f97316' }
  ];

  return (
    <>
     {/* <DistrictSidebar/> */}
      {/* <DistrictDashboard/>></DistrictDashboard> */}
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
            <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>Transfer Decisions</h1>
            <p style={{ color: '#6b7280', marginTop: '8px' }}>Track and monitor all your transfer approval decisions</p>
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
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <FaSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                <input
                  type="text"
                  placeholder="Search by medicine, hospital or transfer ID..."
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
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{
                  padding: '10px 16px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  fontSize: '14px',
                  backgroundColor: 'white',
                  cursor: 'pointer'
                }}
              >
                <option value="all">All Status</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
                <option value="PENDING">Pending</option>
              </select>
            </div>
          </div>

          {/* Transfers Table */}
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
                    <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>TRANSFER ID</th>
                    <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>MEDICINE</th>
                    <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>FROM → TO</th>
                    <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>QUANTITY</th>
                    <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>DECISION</th>
                    <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>DATE</th>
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
                  ) : filteredTransfers.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '60px', color: '#6b7280' }}>
                        No transfer decisions found
                      </td>
                    </tr>
                  ) : (
                    filteredTransfers.map((transfer) => {
                      const status = getStatusColor(transfer.status);
                      return (
                        <tr key={transfer.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                          <td style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '500', color: '#0d9488' }}>
                            {transfer.transferId}
                          </td>
                          <td style={{ padding: '16px 20px', fontSize: '14px', fontWeight: '500', color: '#1f2937' }}>
                            {transfer.medicineName}
                            <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>
                              Batch: {transfer.batchNumber}
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px', fontSize: '13px', color: '#6b7280' }}>
                            <div>{transfer.fromHospital}</div>
                            <div style={{ fontSize: '11px', color: '#9ca3af' }}>↓</div>
                            <div>{transfer.toHospital}</div>
                          </td>
                          <td style={{ padding: '16px 20px', fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
                            {transfer.quantity} {transfer.unit}
                          </td>
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ color: status.color }}>{status.icon}</span>
                              <span style={{ 
                                padding: '4px 10px', 
                                borderRadius: '20px', 
                                fontSize: '11px', 
                                fontWeight: '500',
                                backgroundColor: status.bg,
                                color: status.color
                              }}>
                                {transfer.status}
                              </span>
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px', fontSize: '13px', color: '#6b7280' }}>
                            {new Date(transfer.decisionDate || transfer.createdAt).toLocaleDateString()}
                           </td>
                          <td style={{ padding: '16px 20px', fontSize: '13px', color: '#6b7280', maxWidth: '200px' }}>
                            {transfer.remarks || '-'}
                           </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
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

export default TransferDecisions;