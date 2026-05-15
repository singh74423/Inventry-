// pages/district-approver/DistrictView.jsx
import React, { useState, useEffect } from 'react';
import { 
  FaMapMarkerAlt, FaHospital, FaBoxes, FaExclamationTriangle, 
  FaCalendarAlt, FaChartLine, FaSearch, FaEye, FaArrowRight,
  FaDownload, FaFilter, FaBuilding, FaUsers, FaPills, FaSync
} from 'react-icons/fa';
import { 
  MdAnalytics, MdTrendingUp, MdTrendingDown, MdWarning, 
  MdCheckCircle, MdAccessTime, MdLocalHospital
} from 'react-icons/md';
import Header from '../Header';
import Sidebar from '../Sidebar';
// import DistrictSidebar from '../DistrictSidebar';



const DistrictView = () => {
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedHospital, setSelectedHospital] = useState('all');
  const [districtData, setDistrictData] = useState({
    districtInfo: {
      name: '',
      code: '',
      totalHospitals: 0,
      totalPopulation: 0,
      activeUsers: 0
    },
    hospitals: [],
    stockSummary: {
      totalMedicines: 0,
      totalValue: 0,
      lowStockCount: 0,
      outOfStockCount: 0,
      nearExpiryCount: 0,
      expiredCount: 0
    },
    recentActivities: [],
    transferStats: {
      totalTransfers: 0,
      pendingApprovals: 0,
      completedTransfers: 0,
      avgTransferTime: 0
    },
    topMedicines: []
  });
  const [filteredHospitals, setFilteredHospitals] = useState([]);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  const token = localStorage.getItem('token');
  const districtId = localStorage.getItem('organizationId');
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    fetchDistrictData();
    fetchHospitals();
    fetchTransferStats();
  }, [dateRange]);

  useEffect(() => {
    let filtered = districtData.hospitals;
    
    if (searchTerm) {
      filtered = filtered.filter(h => 
        h.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.city?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedHospital !== 'all') {
      filtered = filtered.filter(h => h.id === selectedHospital);
    }
    
    setFilteredHospitals(filtered);
  }, [searchTerm, selectedHospital, districtData.hospitals]);

  const fetchDistrictData = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/district/overview?districtId=${districtId}&startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      if (response.ok) {
        const data = await response.json();
        setDistrictData(data);
      }
    } catch (err) {
      console.error('Failed to fetch district data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHospitals = async () => {
    try {
      const response = await fetch(
        `/api/district/hospitals?districtId=${districtId}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      if (response.ok) {
        const data = await response.json();
        setDistrictData(prev => ({ ...prev, hospitals: data.hospitals || [] }));
        setFilteredHospitals(data.hospitals || []);
      }
    } catch (err) {
      console.error('Failed to fetch hospitals:', err);
    }
  };

  const fetchTransferStats = async () => {
    try {
      const response = await fetch(
        `/api/transfers/stats/district?districtId=${districtId}&startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      if (response.ok) {
        const data = await response.json();
        setDistrictData(prev => ({ ...prev, transferStats: data }));
      }
    } catch (err) {
      console.error('Failed to fetch transfer stats:', err);
    }
  };

  const handleExportReport = async () => {
    try {
      const response = await fetch(
        `/api/district/export-report?districtId=${districtId}&startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `district-report-${districtData.districtInfo.name}-${new Date().toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error('Failed to export:', err);
      alert('Error exporting report');
    }
  };

  const getStockStatusColor = (status) => {
    switch(status?.toLowerCase()) {
      case 'critical': return { bg: '#fef2f2', color: '#dc2626', label: 'Critical' };
      case 'low': return { bg: '#fff7ed', color: '#ea580c', label: 'Low' };
      case 'adequate': return { bg: '#f0fdf4', color: '#22c55e', label: 'Adequate' };
      case 'excess': return { bg: '#fefce8', color: '#ca8a04', label: 'Excess' };
      default: return { bg: '#f3f4f6', color: '#6b7280', label: 'Unknown' };
    }
  };

  const statCards = [
    { 
      title: 'Total Hospitals', 
      value: districtData.districtInfo.totalHospitals, 
      icon: <FaHospital />, 
      color: '#0d9488',
      change: '+2 this month'
    },
    { 
      title: 'Total Stock Value', 
      value: `₹${districtData.stockSummary.totalValue.toLocaleString()}`, 
      icon: <FaBoxes />, 
      color: '#3b82f6',
      change: 'Across all hospitals'
    },
    { 
      title: 'Low/Out of Stock', 
      value: districtData.stockSummary.lowStockCount + districtData.stockSummary.outOfStockCount, 
      icon: <MdWarning />, 
      color: '#dc2626',
      change: `${districtData.stockSummary.lowStockCount} low, ${districtData.stockSummary.outOfStockCount} out`
    },
    { 
      title: 'Expiry Risk', 
      value: districtData.stockSummary.nearExpiryCount, 
      icon: <FaCalendarAlt />, 
      color: '#f97316',
      change: `${districtData.stockSummary.expiredCount} expired`
    }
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
          {/* Header Section */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '24px'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <FaMapMarkerAlt style={{ color: '#0d9488', fontSize: '28px' }} />
                <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>
                  {districtData.districtInfo.name || 'District View'}
                </h1>
                <span style={{ 
                  padding: '4px 12px', 
                  backgroundColor: '#e0f2fe', 
                  color: '#0369a1',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '500'
                }}>
                  Code: {districtData.districtInfo.code}
                </span>
              </div>
              <p style={{ color: '#6b7280', marginTop: '4px' }}>
                Complete overview of district healthcare infrastructure and inventory status
              </p>
            </div>
            <button
              onClick={handleExportReport}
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
              <FaDownload /> Export Report
            </button>
          </div>

          {/* Date Range Filter */}
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '16px', 
            border: '1px solid #e5e7eb',
            padding: '16px 20px',
            marginBottom: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <FaCalendarAlt style={{ color: '#6b7280' }} />
              <span style={{ fontSize: '14px', color: '#374151' }}>Report Period:</span>
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                style={{
                  padding: '8px 12px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
              <span>to</span>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                style={{
                  padding: '8px 12px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => {
                  setDateRange({
                    startDate: new Date(new Date().setDate(new Date().getDate() - 7)).toISOString().split('T')[0],
                    endDate: new Date().toISOString().split('T')[0]
                  });
                }}
                style={{
                  padding: '6px 12px',
                  backgroundColor: '#f3f4f6',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                Last 7 days
              </button>
              <button
                onClick={() => {
                  setDateRange({
                    startDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
                    endDate: new Date().toISOString().split('T')[0]
                  });
                }}
                style={{
                  padding: '6px 12px',
                  backgroundColor: '#f3f4f6',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                Last 30 days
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
                    <p style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px' }}>{card.change}</p>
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

          {/* District Overview Cards */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(3, 1fr)', 
            gap: '16px', 
            marginBottom: '24px' 
          }}>
            <div style={{ 
              backgroundColor: 'white', 
              borderRadius: '16px', 
              padding: '20px',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <FaUsers style={{ color: '#0d9488', fontSize: '20px' }} />
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937', margin: 0 }}>Population Coverage</h3>
              </div>
              <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>
                {districtData.districtInfo.totalPopulation?.toLocaleString() || 'N/A'}
              </p>
              <p style={{ fontSize: '13px', color: '#6b7280', marginTop: '8px' }}>
                Served by {districtData.districtInfo.totalHospitals} hospitals
              </p>
            </div>

            <div style={{ 
              backgroundColor: 'white', 
              borderRadius: '16px', 
              padding: '20px',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <FaSync style={{ color: '#3b82f6', fontSize: '20px' }} />
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937', margin: 0 }}>Transfer Activity</h3>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '13px', color: '#6b7280' }}>Total Transfers</span>
                <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#1f2937' }}>
                  {districtData.transferStats.totalTransfers}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '13px', color: '#6b7280' }}>Pending Approvals</span>
                <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#f97316' }}>
                  {districtData.transferStats.pendingApprovals}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '13px', color: '#6b7280' }}>Avg. Transfer Time</span>
                <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#0d9488' }}>
                  {districtData.transferStats.avgTransferTime} hrs
                </span>
              </div>
            </div>

            <div style={{ 
              backgroundColor: 'white', 
              borderRadius: '16px', 
              padding: '20px',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <MdAnalytics style={{ color: '#8b5cf6', fontSize: '20px' }} />
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937', margin: 0 }}>Inventory Health</h3>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12px', color: '#6b7280' }}>Stock Availability</span>
                  <span style={{ fontSize: '12px', fontWeight: '500', color: '#22c55e' }}>78%</span>
                </div>
                <div style={{ height: '8px', backgroundColor: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: '78%', height: '100%', backgroundColor: '#22c55e', borderRadius: '4px' }}></div>
                </div>
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '12px', color: '#6b7280' }}>Expiry Risk</span>
                  <span style={{ fontSize: '12px', fontWeight: '500', color: '#f97316' }}>15%</span>
                </div>
                <div style={{ height: '8px', backgroundColor: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: '15%', height: '100%', backgroundColor: '#f97316', borderRadius: '4px' }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Search and Filter */}
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '16px', 
            border: '1px solid #e5e7eb',
            padding: '16px 20px',
            marginBottom: '24px'
          }}>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <div style={{ flex: 2, position: 'relative' }}>
                <FaSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                <input
                  type="text"
                  placeholder="Search hospitals by name, code or location..."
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
                value={selectedHospital}
                onChange={(e) => setSelectedHospital(e.target.value)}
                style={{
                  padding: '10px 16px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  fontSize: '14px',
                  backgroundColor: 'white',
                  cursor: 'pointer'
                }}
              >
                <option value="all">All Hospitals</option>
                {districtData.hospitals.map(hospital => (
                  <option key={hospital.id} value={hospital.id}>{hospital.name}</option>
                ))}
              </select>

              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedHospital('all');
                }}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#f3f4f6',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <FaFilter /> Clear Filters
              </button>
            </div>
          </div>

          {/* Hospitals Table */}
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '16px', 
            border: '1px solid #e5e7eb',
            overflow: 'hidden',
            marginBottom: '24px'
          }}>
            <div style={{ 
              padding: '16px 20px', 
              borderBottom: '1px solid #e5e7eb',
              backgroundColor: '#f9fafb'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937', margin: 0 }}>
                    Hospitals in District
                  </h3>
                  <p style={{ fontSize: '13px', color: '#6b7280', marginTop: '4px' }}>
                    {filteredHospitals.length} hospitals found
                  </p>
                </div>
                <button
                  onClick={() => window.location.href = '/district-approver/hospitals'}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: '#0d9488',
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
            ) : filteredHospitals.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px' }}>
                <FaHospital style={{ fontSize: '48px', color: '#d1d5db', marginBottom: '12px' }} />
                <p style={{ color: '#6b7280' }}>No hospitals found</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
                      <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>HOSPITAL</th>
                      <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>LOCATION</th>
                      <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>STOCK STATUS</th>
                      <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>LOW STOCK</th>
                      <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>NEAR EXPIRY</th>
                      <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredHospitals.map((hospital) => {
                      const stockStatus = getStockStatusColor(hospital.stockStatus);
                      return (
                        <tr key={hospital.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                          <td style={{ padding: '12px 20px' }}>
                            <div>
                              <div style={{ fontSize: '14px', fontWeight: '500', color: '#1f2937' }}>
                                {hospital.name}
                              </div>
                              <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>
                                Code: {hospital.code}
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: '12px 20px', fontSize: '13px', color: '#6b7280' }}>
                            {hospital.city}, {hospital.state}
                          </td>
                          <td style={{ padding: '12px 20px' }}>
                            <span style={{ 
                              padding: '4px 10px', 
                              borderRadius: '20px', 
                              fontSize: '11px', 
                              fontWeight: '500',
                              backgroundColor: stockStatus.bg,
                              color: stockStatus.color
                            }}>
                              {stockStatus.label}
                            </span>
                          </td>
                          <td style={{ padding: '12px 20px', fontSize: '14px', fontWeight: '600', color: '#dc2626' }}>
                            {hospital.lowStockCount || 0}
                          </td>
                          <td style={{ padding: '12px 20px', fontSize: '14px', fontWeight: '600', color: '#f97316' }}>
                            {hospital.nearExpiryCount || 0}
                          </td>
                          <td style={{ padding: '12px 20px' }}>
                            <button
                              onClick={() => window.location.href = `/district-approver/hospital-details/${hospital.id}`}
                              style={{
                                padding: '6px 12px',
                                backgroundColor: '#f3f4f6',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '12px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                color: '#374151'
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
                            >
                              <FaEye style={{ fontSize: '11px' }} /> View Details
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Top Medicines and Recent Activity */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(2, 1fr)', 
            gap: '24px'
          }}>
            {/* Top Medicines */}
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
                  Top Consumed Medicines
                </h3>
              </div>
              <div style={{ padding: '20px' }}>
                {districtData.topMedicines.map((medicine, idx) => (
                  <div key={idx} style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    marginBottom: idx < districtData.topMedicines.length - 1 ? '16px' : 0,
                    paddingBottom: idx < districtData.topMedicines.length - 1 ? '12px' : 0,
                    borderBottom: idx < districtData.topMedicines.length - 1 ? '1px solid #f3f4f6' : 'none'
                  }}>
                    <div>
                      <span style={{ fontWeight: '500', color: '#1f2937' }}>{medicine.name}</span>
                      <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>
                        Consumed: {medicine.consumptionQty} {medicine.unit}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ 
                        width: '100px', 
                        height: '6px', 
                        backgroundColor: '#e5e7eb', 
                        borderRadius: '3px',
                        overflow: 'hidden'
                      }}>
                        <div style={{ 
                          width: `${medicine.consumptionPercentage}%`, 
                          height: '100%', 
                          backgroundColor: '#0d9488',
                          borderRadius: '3px'
                        }}></div>
                      </div>
                      <span style={{ fontSize: '12px', fontWeight: '500', color: '#0d9488' }}>
                        {medicine.consumptionPercentage}%
                      </span>
                    </div>
                  </div>
                ))}
                {districtData.topMedicines.length === 0 && (
                  <p style={{ color: '#9ca3af', textAlign: 'center', padding: '20px' }}>
                    No data available
                  </p>
                )}
              </div>
            </div>

            {/* Recent Activities */}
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
                  Recent Activities
                </h3>
              </div>
              <div style={{ padding: '20px' }}>
                {districtData.recentActivities.map((activity, idx) => (
                  <div key={idx} style={{ 
                    display: 'flex', 
                    gap: '12px',
                    marginBottom: idx < districtData.recentActivities.length - 1 ? '16px' : 0,
                    paddingBottom: idx < districtData.recentActivities.length - 1 ? '12px' : 0,
                    borderBottom: idx < districtData.recentActivities.length - 1 ? '1px solid #f3f4f6' : 'none'
                  }}>
                    <div style={{ 
                      backgroundColor: '#f0fdf4', 
                      padding: '8px', 
                      borderRadius: '10px',
                      color: '#22c55e'
                    }}>
                      {activity.type === 'TRANSFER' ? <FaSync /> : <MdCheckCircle />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '13px', color: '#1f2937', margin: 0 }}>{activity.description}</p>
                      <p style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px' }}>
                        {new Date(activity.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
                {districtData.recentActivities.length === 0 && (
                  <p style={{ color: '#9ca3af', textAlign: 'center', padding: '20px' }}>
                    No recent activities
                  </p>
                )}
              </div>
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

export default DistrictView;