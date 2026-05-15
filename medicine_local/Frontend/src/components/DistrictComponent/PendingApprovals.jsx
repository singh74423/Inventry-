// pages/district-approver/PendingApprovals.jsx
import React, { useState, useEffect } from 'react';
import { 
  MdOutlinePendingActions, MdHistory, MdCheckCircle, MdCancel,
  MdAccessTime, MdLocalHospital, MdMedication, MdNumbers,
  MdSearch, MdFilterList, MdDescription, MdSend
} from 'react-icons/md';
import { FaClipboardCheck, FaMapMarkerAlt, FaEye, FaCheck, FaTimes, FaComment } from 'react-icons/fa';

import Header from '../Header';
import Sidebar from '../Sidebar';
// import DistrictDashboard from '../../pages/District/DistrictDashboard';
// import DistrictSidebar from '../DistrictSidebar';


const PendingApprovals = () => {
  const [loading, setLoading] = useState(true);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showRemarksModal, setShowRemarksModal] = useState(false);
  const [remarks, setRemarks] = useState('');
  const [actionType, setActionType] = useState('');
  const [stats, setStats] = useState({
    totalPending: 0,
    highPriority: 0,
    waitingSince: 0,
    avgResponseTime: 0
  });

  const token = localStorage.getItem('token');
  const districtId = localStorage.getItem('organizationId');
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    fetchPendingRequests();
    fetchStats();
  }, []);

  useEffect(() => {
    let filtered = pendingRequests;
    
    if (searchTerm) {
      filtered = filtered.filter(req => 
        req.medicineName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.requestingHospital?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.requestId?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(req => req.priority === filterStatus);
    }
    
    setFilteredRequests(filtered);
  }, [searchTerm, filterStatus, pendingRequests]);

  const fetchPendingRequests = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/approvals/pending/district?districtId=${districtId}&approverId=${userId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setPendingRequests(data.requests || []);
        setFilteredRequests(data.requests || []);
      }
    } catch (err) {
      console.error('Failed to fetch pending requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(`/api/approvals/stats/district?districtId=${districtId}&approverId=${userId}`, {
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

  const handleApprove = async (request) => {
    setSelectedRequest(request);
    setActionType('approve');
    setShowRemarksModal(true);
  };

  const handleReject = async (request) => {
    setSelectedRequest(request);
    setActionType('reject');
    setShowRemarksModal(true);
  };

  const submitDecision = async () => {
    try {
      const response = await fetch(`/api/approvals/${selectedRequest.id}/decide`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          action: actionType,
          remarks: remarks,
          approvedBy: userId,
          approvedAt: new Date().toISOString()
        })
      });
      
      if (response.ok) {
        setShowRemarksModal(false);
        setRemarks('');
        fetchPendingRequests();
        fetchStats();
        alert(`Request ${actionType}d successfully`);
      }
    } catch (err) {
      console.error('Failed to submit decision:', err);
      alert('Error processing request');
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority?.toUpperCase()) {
      case 'CRITICAL': return { bg: '#fef2f2', color: '#dc2626', text: 'Critical' };
      case 'HIGH': return { bg: '#fff7ed', color: '#ea580c', text: 'High' };
      case 'MEDIUM': return { bg: '#fefce8', color: '#ca8a04', text: 'Medium' };
      default: return { bg: '#f3f4f6', color: '#6b7280', text: 'Low' };
    }
  };

  const getRequestTypeIcon = (type) => {
    switch(type) {
      case 'TRANSFER': return <FaClipboardCheck style={{ color: '#0d9488' }} />;
      case 'EMERGENCY': return <MdAccessTime style={{ color: '#dc2626' }} />;
      default: return <MdDescription style={{ color: '#6b7280' }} />;
    }
  };

  const statCards = [
    { title: 'Total Pending', value: stats.totalPending, icon: <MdOutlinePendingActions />, color: '#f97316' },
    { title: 'High Priority', value: stats.highPriority, icon: <MdAccessTime />, color: '#dc2626' },
    { title: 'Waiting > 24hrs', value: stats.waitingSince, icon: <MdHistory />, color: '#ca8a04' },
    { title: 'Avg Response', value: `${stats.avgResponseTime}hrs`, icon: <MdAccessTime />, color: '#0d9488' }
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
            <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>Pending Approvals</h1>
            <p style={{ color: '#6b7280', marginTop: '8px' }}>Review and manage inter-hospital transfer requests</p>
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
                <MdSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                <input
                  type="text"
                  placeholder="Search by medicine, hospital or request ID..."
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
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{
                  padding: '10px 16px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  fontSize: '14px',
                  backgroundColor: 'white',
                  cursor: 'pointer'
                }}
              >
                <option value="all">All Priorities</option>
                <option value="CRITICAL">Critical</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>
          </div>

          {/* Pending Requests List */}
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '16px', 
            border: '1px solid #e5e7eb',
            overflow: 'hidden'
          }}>
            <div style={{ 
              padding: '16px 20px', 
              borderBottom: '1px solid #e5e7eb',
              backgroundColor: '#f9fafb'
            }}>
              <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937', margin: 0 }}>
                Transfer Requests ({filteredRequests.length})
              </h3>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '60px' }}>
                <div style={{ 
                  border: '2px solid #0d9488', 
                  borderTop: '2px solid transparent', 
                  borderRadius: '50%', 
                  width: '40px', 
                  height: '40px', 
                  animation: 'spin 1s linear infinite', 
                  margin: '0 auto' 
                }}></div>
              </div>
            ) : filteredRequests.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px' }}>
                <MdCheckCircle style={{ color: '#d1d5db', fontSize: '48px', marginBottom: '12px' }} />
                <p style={{ color: '#6b7280' }}>No pending approvals at this time</p>
              </div>
            ) : (
              <div>
                {filteredRequests.map((request) => {
                  const priority = getPriorityColor(request.priority);
                  return (
                    <div key={request.id} style={{ padding: '20px', borderBottom: '1px solid #f3f4f6' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                            {getRequestTypeIcon(request.type)}
                            <span style={{ 
                              fontWeight: '600', 
                              color: '#0d9488',
                              fontSize: '14px'
                            }}>
                              {request.requestId}
                            </span>
                            <span style={{ 
                              padding: '4px 12px', 
                              borderRadius: '20px', 
                              fontSize: '11px', 
                              fontWeight: '500',
                              backgroundColor: priority.bg,
                              color: priority.color
                            }}>
                              {priority.text}
                            </span>
                            {request.type === 'EMERGENCY' && (
                              <span style={{ 
                                padding: '4px 12px', 
                                borderRadius: '20px', 
                                fontSize: '11px', 
                                fontWeight: '500',
                                backgroundColor: '#fef2f2',
                                color: '#dc2626'
                              }}>
                                🚨 Emergency
                              </span>
                            )}
                          </div>
                          
                          <div style={{ marginBottom: '12px' }}>
                            <p style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937', margin: 0 }}>
                              {request.medicineName}
                            </p>
                            <div style={{ display: 'flex', gap: '24px', marginTop: '8px', fontSize: '13px', color: '#6b7280' }}>
                              <span>Quantity: <strong style={{ color: '#1f2937' }}>{request.quantity} {request.unit}</strong></span>
                              <span>From: <strong>{request.requestingHospital}</strong></span>
                              <span>To: <strong>{request.supplyingHospital}</strong></span>
                            </div>
                          </div>
                          
                          <div style={{ 
                            display: 'flex', 
                            gap: '16px', 
                            fontSize: '12px', 
                            color: '#9ca3af',
                            marginBottom: '12px'
                          }}>
                            <span>Requested: {new Date(request.requestedAt).toLocaleString()}</span>
                            <span>Waiting: {request.waitingHours} hours</span>
                            {request.justification && (
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <FaComment /> {request.justification}
                              </span>
                            )}
                          </div>
                          
                          {request.notes && (
                            <div style={{ 
                              backgroundColor: '#f9fafb', 
                              padding: '8px 12px', 
                              borderRadius: '8px',
                              fontSize: '13px',
                              color: '#6b7280',
                              marginTop: '8px'
                            }}>
                              <strong>Notes:</strong> {request.notes}
                            </div>
                          )}
                        </div>
                        
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => handleApprove(request)}
                            style={{
                              padding: '8px 16px',
                              backgroundColor: '#22c55e',
                              color: 'white',
                              border: 'none',
                              borderRadius: '8px',
                              fontSize: '13px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#16a34a'}
                          >
                            <FaCheck /> Approve
                          </button>
                          <button
                            onClick={() => handleReject(request)}
                            style={{
                              padding: '8px 16px',
                              backgroundColor: '#ef4444',
                              color: 'white',
                              border: 'none',
                              borderRadius: '8px',
                              fontSize: '13px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#dc2626'}
                          >
                            <FaTimes /> Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Remarks Modal */}
      {showRemarksModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 50
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            width: '90%',
            maxWidth: '500px',
            padding: '24px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
              {actionType === 'approve' ? 'Approve Request' : 'Reject Request'}
            </h3>
            <p style={{ color: '#6b7280', marginBottom: '16px', fontSize: '14px' }}>
              {actionType === 'approve' 
                ? 'Please add any remarks before approving this request'
                : 'Please provide a reason for rejection'}
            </p>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Enter remarks..."
              rows="4"
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                fontSize: '14px',
                marginBottom: '20px',
                resize: 'vertical'
              }}
            />
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowRemarksModal(false)}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#f3f4f6',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={submitDecision}
                style={{
                  padding: '8px 16px',
                  backgroundColor: actionType === 'approve' ? '#22c55e' : '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                {actionType === 'approve' ? 'Approve' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
};

export default PendingApprovals;