// pages/district/Transfers.jsx
import React, { useState, useEffect } from 'react';
import { FaExchangeAlt, FaSearch, FaFilter, FaCheckCircle, FaTimesCircle, FaClock, FaEye, FaPlus } from 'react-icons/fa';
// import DistrictSidebar from '../../components/DistrictSidebar';
import Header from '../Header';
import Sidebar from '../Sidebar';

const TransfersDistrict = () => {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('PENDING');
  const [transfers, setTransfers] = useState({ PENDING: [], APPROVED: [], COMPLETED: [], REJECTED: [] });
  const [searchTerm, setSearchTerm] = useState('');
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [newRequest, setNewRequest] = useState({
    requestingHospitalId: '',
    supplyingHospitalId: '',
    medicineId: '',
    batchId: '',
    quantity: '',
    priority: 'MEDIUM',
    reason: ''
  });
  const [availableHospitals, setAvailableHospitals] = useState([]);
  const [availableMedicines, setAvailableMedicines] = useState([]);

  const token = localStorage.getItem('token');
  const districtId = localStorage.getItem('organizationId');

  useEffect(() => {
    fetchTransfers();
    fetchHospitals();
    fetchMedicines();
  }, []);

  const fetchTransfers = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/transfers/district?districtId=${districtId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setTransfers(data);
      }
    } catch (err) {
      console.error('Failed to fetch transfers:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHospitals = async () => {
    try {
      const response = await fetch(`/api/district/hospitals?districtId=${districtId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAvailableHospitals(data.hospitals);
      }
    } catch (err) {
      console.error('Failed to fetch hospitals:', err);
    }
  };

  const fetchMedicines = async () => {
    try {
      const response = await fetch(`/api/inventory/medicines?districtId=${districtId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAvailableMedicines(data.medicines);
      }
    } catch (err) {
      console.error('Failed to fetch medicines:', err);
    }
  };

  const handleApproveTransfer = async (transferId) => {
    try {
      const response = await fetch(`/api/transfers/${transferId}/approve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          approvedBy: localStorage.getItem('userId'), 
          level: 'DISTRICT',
          remarks: 'Approved by District Admin'
        })
      });
      if (response.ok) {
        fetchTransfers();
      } else {
        const error = await response.json();
        alert(error.message || 'Failed to approve transfer');
      }
    } catch (err) {
      console.error('Failed to approve transfer:', err);
      alert('Network error. Please try again.');
    }
  };

  const handleRejectTransfer = async (transferId) => {
    const reason = prompt('Enter reason for rejection:');
    if (reason) {
      try {
        const response = await fetch(`/api/transfers/${transferId}/reject`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ 
            rejectedBy: localStorage.getItem('userId'), 
            reason,
            level: 'DISTRICT'
          })
        });
        if (response.ok) {
          fetchTransfers();
        }
      } catch (err) {
        console.error('Failed to reject transfer:', err);
      }
    }
  };

  const handleCreateTransfer = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/transfers/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...newRequest,
          requestedBy: localStorage.getItem('userId'),
          districtId,
          status: 'PENDING'
        })
      });
      if (response.ok) {
        setShowRequestModal(false);
        setNewRequest({
          requestingHospitalId: '',
          supplyingHospitalId: '',
          medicineId: '',
          batchId: '',
          quantity: '',
          priority: 'MEDIUM',
          reason: ''
        });
        fetchTransfers();
      }
    } catch (err) {
      console.error('Failed to create transfer:', err);
    }
  };

  const filterTransfers = () => {
    if (!searchTerm) return transfers[activeTab];
    return transfers[activeTab].filter(t => 
      t.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.medicineName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.fromHospital?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.toHospital?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'CRITICAL': return { background: '#fef2f2', color: '#dc2626' };
      case 'HIGH': return { background: '#fff7ed', color: '#ea580c' };
      case 'MEDIUM': return { background: '#fefce8', color: '#ca8a04' };
      default: return { background: '#f3f4f6', color: '#6b7280' };
    }
  };

  const tabs = [
    { key: 'PENDING', label: 'Pending', icon: <FaClock style={{ color: '#eab308' }} /> },
    { key: 'APPROVED', label: 'Approved', icon: <FaCheckCircle style={{ color: '#3b82f6' }} /> },
    { key: 'COMPLETED', label: 'Completed', icon: <FaCheckCircle style={{ color: '#22c55e' }} /> },
    { key: 'REJECTED', label: 'Rejected', icon: <FaTimesCircle style={{ color: '#ef4444' }} /> }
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
            <div style={{ 
              border: '2px solid #0d9488', 
              borderTop: '2px solid transparent', 
              borderRadius: '50%', 
              width: '48px', 
              height: '48px', 
              animation: 'spin 1s linear infinite', 
              margin: '0 auto' 
            }}></div>
            <p style={{ marginTop: '16px', color: '#6b7280' }}>Loading transfers...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Sidebar */}
      <DistrictSidebar />
     
      {/* Main Content */}
      <div style={{ 
        marginLeft: '260px', 
        minHeight: '100vh', 
        backgroundColor: '#f3f4f6',
        transition: 'margin-left 0.3s ease'
      }}>
        <Header/>
        <div style={{ padding: '24px 32px' }}>
          {/* Header Section */}
           
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>Transfers</h1>
              <p style={{ color: '#6b7280', marginTop: '8px' }}>Manage inter-hospital stock transfers in your district</p>
            </div>
            <button 
              onClick={() => setShowRequestModal(true)}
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
                fontWeight: '500',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0f766e'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0d9488'}
            >
              <FaPlus /> New Transfer Request
            </button>
          </div>

          {/* Tabs */}
          <div style={{ borderBottom: '1px solid #e5e7eb', marginBottom: '24px' }}>
            <nav style={{ display: 'flex', gap: '32px' }}>
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  style={{
                    padding: '8px 0',
                    borderBottom: activeTab === tab.key ? '2px solid #0d9488' : '2px solid transparent',
                    color: activeTab === tab.key ? '#0d9488' : '#6b7280',
                    fontSize: '14px',
                    fontWeight: '500',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    transition: 'all 0.2s'
                  }}
                >
                  {tab.icon}
                  {tab.label} ({transfers[tab.key]?.length || 0})
                </button>
              ))}
            </nav>
          </div>

          {/* Search Bar */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ position: 'relative' }}>
              <FaSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input
                type="text"
                placeholder="Search transfers by ID, medicine, or hospital..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 36px',
                  border: '1px solid #d1d5db',
                  borderRadius: '12px',
                  fontSize: '14px',
                  outline: 'none'
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = '#0d9488'}
                onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
              />
            </div>
          </div>

          {/* Transfers List */}
          <div style={{ backgroundColor: 'white', borderRadius: '16px', border: '1px solid #e5e7eb' }}>
            {filterTransfers().length > 0 ? (
              <div>
                {filterTransfers().map((transfer) => {
                  const priorityColors = getPriorityColor(transfer.priority);
                  return (
                    <div key={transfer.id} style={{ padding: '20px', borderBottom: '1px solid #f3f4f6' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div style={{ flex: 1 }}>
                          {/* Header with ID and badges */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                            <h3 style={{ fontWeight: '600', color: '#1f2937', margin: 0 }}>{transfer.id}</h3>
                            {transfer.priority && (
                              <span style={{ 
                                padding: '4px 10px', 
                                borderRadius: '20px', 
                                fontSize: '11px', 
                                fontWeight: '500',
                                backgroundColor: priorityColors.background,
                                color: priorityColors.color
                              }}>
                                {transfer.priority}
                              </span>
                            )}
                            <span style={{ 
                              padding: '4px 10px', 
                              borderRadius: '20px', 
                              fontSize: '11px', 
                              fontWeight: '500',
                              backgroundColor: 
                                activeTab === 'PENDING' ? '#fefce8' :
                                activeTab === 'APPROVED' ? '#eff6ff' :
                                activeTab === 'COMPLETED' ? '#f0fdf4' : '#fef2f2',
                              color:
                                activeTab === 'PENDING' ? '#ca8a04' :
                                activeTab === 'APPROVED' ? '#3b82f6' :
                                activeTab === 'COMPLETED' ? '#22c55e' : '#ef4444'
                            }}>
                              {activeTab}
                            </span>
                          </div>
                          
                          {/* From → To */}
                          <p style={{ color: '#4b5563', fontSize: '13px', marginBottom: '12px' }}>
                            {transfer.fromHospital} → {transfer.toHospital}
                          </p>
                          
                          {/* Details Grid */}
                          <div style={{ 
                            display: 'grid', 
                            gridTemplateColumns: 'repeat(2, 1fr)',
                            gap: '8px',
                            fontSize: '13px'
                          }}>
                            <div><span style={{ color: '#6b7280' }}>Medicine:</span> <span style={{ fontWeight: '500', color: '#1f2937' }}>{transfer.medicineName}</span></div>
                            <div><span style={{ color: '#6b7280' }}>Batch:</span> {transfer.batchNumber}</div>
                            <div><span style={{ color: '#6b7280' }}>Quantity:</span> <span style={{ fontWeight: '500', color: '#1f2937' }}>{transfer.quantity}</span></div>
                            <div><span style={{ color: '#6b7280' }}>Requested by:</span> {transfer.requestedByName}</div>
                            <div><span style={{ color: '#6b7280' }}>Request Date:</span> {new Date(transfer.createdAt).toLocaleDateString()}</div>
                            {transfer.approvedByName && <div><span style={{ color: '#6b7280' }}>Approved by:</span> {transfer.approvedByName}</div>}
                            {transfer.reason && <div><span style={{ color: '#6b7280' }}>Reason:</span> <span style={{ color: '#dc2626' }}>{transfer.reason}</span></div>}
                          </div>
                        </div>
                        
                        {/* Action Buttons */}
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button 
                            style={{ 
                              padding: '8px', 
                              color: '#0d9488', 
                              background: 'none', 
                              border: 'none', 
                              cursor: 'pointer',
                              borderRadius: '8px'
                            }}
                            title="View Details"
                          >
                            <FaEye />
                          </button>
                          {activeTab === 'PENDING' && (
                            <>
                              <button 
                                onClick={() => handleApproveTransfer(transfer.id)}
                                style={{ 
                                  padding: '8px', 
                                  color: '#16a34a', 
                                  background: 'none', 
                                  border: 'none', 
                                  cursor: 'pointer',
                                  borderRadius: '8px'
                                }}
                                title="Approve"
                              >
                                <FaCheckCircle />
                              </button>
                              <button 
                                onClick={() => handleRejectTransfer(transfer.id)}
                                style={{ 
                                  padding: '8px', 
                                  color: '#dc2626', 
                                  background: 'none', 
                                  border: 'none', 
                                  cursor: 'pointer',
                                  borderRadius: '8px'
                                }}
                                title="Reject"
                              >
                                <FaTimesCircle />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                <FaClock style={{ color: '#d1d5db', fontSize: '48px', marginBottom: '12px' }} />
                <p style={{ color: '#6b7280', margin: 0 }}>No {activeTab.toLowerCase()} transfers found</p>
                <p style={{ color: '#9ca3af', fontSize: '13px', marginTop: '8px' }}>
                  {activeTab === 'PENDING' ? 'Click "New Transfer Request" to create one' : 'No transfers in this category'}
                </p>
              </div>
            )}
          </div>

          {/* Modal */}
          {showRequestModal && (
            <div style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000
            }}>
              <div style={{
                backgroundColor: 'white',
                borderRadius: '20px',
                width: '90%',
                maxWidth: '600px',
                maxHeight: '90vh',
                overflowY: 'auto'
              }}>
                <div style={{
                  padding: '20px 24px',
                  borderBottom: '1px solid #e5e7eb',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>New Transfer Request</h2>
                  <button 
                    onClick={() => setShowRequestModal(false)}
                    style={{ fontSize: '24px', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}
                  >
                    ×
                  </button>
                </div>
                
                <form onSubmit={handleCreateTransfer} style={{ padding: '24px' }}>
                  <div style={{ display: 'grid', gap: '16px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      <div>
                        <label style={{ display: 'block', color: '#374151', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>
                          Requesting Hospital *
                        </label>
                        <select
                          required
                          value={newRequest.requestingHospitalId}
                          onChange={(e) => setNewRequest({...newRequest, requestingHospitalId: e.target.value})}
                          style={{
                            width: '100%',
                            padding: '10px 12px',
                            border: '1px solid #d1d5db',
                            borderRadius: '10px',
                            fontSize: '14px',
                            outline: 'none'
                          }}
                          onFocus={(e) => e.currentTarget.style.borderColor = '#0d9488'}
                        >
                          <option value="">Select Hospital</option>
                          {availableHospitals.map(h => (
                            <option key={h.id} value={h.id}>{h.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', color: '#374151', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>
                          Supplying Hospital *
                        </label>
                        <select
                          required
                          value={newRequest.supplyingHospitalId}
                          onChange={(e) => setNewRequest({...newRequest, supplyingHospitalId: e.target.value})}
                          style={{
                            width: '100%',
                            padding: '10px 12px',
                            border: '1px solid #d1d5db',
                            borderRadius: '10px',
                            fontSize: '14px',
                            outline: 'none'
                          }}
                          onFocus={(e) => e.currentTarget.style.borderColor = '#0d9488'}
                        >
                          <option value="">Select Hospital</option>
                          {availableHospitals.filter(h => h.id !== newRequest.requestingHospitalId).map(h => (
                            <option key={h.id} value={h.id}>{h.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      <div>
                        <label style={{ display: 'block', color: '#374151', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>
                          Medicine *
                        </label>
                        <select
                          required
                          value={newRequest.medicineId}
                          onChange={(e) => setNewRequest({...newRequest, medicineId: e.target.value})}
                          style={{
                            width: '100%',
                            padding: '10px 12px',
                            border: '1px solid #d1d5db',
                            borderRadius: '10px',
                            fontSize: '14px',
                            outline: 'none'
                          }}
                          onFocus={(e) => e.currentTarget.style.borderColor = '#0d9488'}
                        >
                          <option value="">Select Medicine</option>
                          {availableMedicines.map(m => (
                            <option key={m.id} value={m.id}>{m.name} {m.strength ? `(${m.strength})` : ''}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', color: '#374151', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>
                          Priority *
                        </label>
                        <select
                          required
                          value={newRequest.priority}
                          onChange={(e) => setNewRequest({...newRequest, priority: e.target.value})}
                          style={{
                            width: '100%',
                            padding: '10px 12px',
                            border: '1px solid #d1d5db',
                            borderRadius: '10px',
                            fontSize: '14px',
                            outline: 'none'
                          }}
                          onFocus={(e) => e.currentTarget.style.borderColor = '#0d9488'}
                        >
                          <option value="LOW">Low</option>
                          <option value="MEDIUM">Medium</option>
                          <option value="HIGH">High</option>
                          <option value="CRITICAL">Critical</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', color: '#374151', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>
                        Quantity *
                      </label>
                      <input
                        type="number"
                        required
                        value={newRequest.quantity}
                        onChange={(e) => setNewRequest({...newRequest, quantity: e.target.value})}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '10px',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = '#0d9488'}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', color: '#374151', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>
                        Reason for Transfer *
                      </label>
                      <textarea
                        required
                        rows="3"
                        value={newRequest.reason}
                        onChange={(e) => setNewRequest({...newRequest, reason: e.target.value})}
                        placeholder="Please provide reason for this transfer request..."
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '10px',
                          fontSize: '14px',
                          outline: 'none',
                          resize: 'vertical'
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = '#0d9488'}
                      />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                      <button
                        type="button"
                        onClick={() => setShowRequestModal(false)}
                        style={{
                          padding: '10px 20px',
                          border: '1px solid #d1d5db',
                          borderRadius: '10px',
                          backgroundColor: 'white',
                          cursor: 'pointer',
                          fontSize: '14px'
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        style={{
                          padding: '10px 20px',
                          border: 'none',
                          borderRadius: '10px',
                          backgroundColor: '#0d9488',
                          color: 'white',
                          cursor: 'pointer',
                          fontSize: '14px',
                          fontWeight: '500'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0f766e'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0d9488'}
                      >
                        Submit Request
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Animation Keyframes */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
};

export default TransfersDistrict;