// pages/district/StockOverview.jsx
import React, { useState, useEffect } from 'react';
import { 
  FaBoxes, FaSearch, FaDownload, FaEye, FaChartLine, 
  FaHospital, FaPills, FaCalendarAlt, FaExclamationTriangle, 
  FaSpinner, FaTimesCircle, FaArrowRight 
} from 'react-icons/fa';
// import DistrictSidebar from '../../components/DistrictSidebar';
import Header from '../../components/Header';
import Sidebar from '../Sidebar';

const StockOverviewDistrict = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedHospital, setSelectedHospital] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [hospitals, setHospitals] = useState([]);
  const [stockSummary, setStockSummary] = useState({
    totalValue: 0,
    totalItems: 0,
    nearExpiry: 0,
    lowStock: 0,
    expired: 0
  });
  const [hospitalStock, setHospitalStock] = useState([]);
  const [inventoryDetails, setInventoryDetails] = useState([]);
  const [allBatches, setAllBatches] = useState([]);
  const [allMedicines, setAllMedicines] = useState([]);

  const token = localStorage.getItem('token');
  const districtId = localStorage.getItem('districtId');

  useEffect(() => {
    if (token) {
      fetchAllData();
    } else {
      setLoading(false);
      setError("No authentication token found. Please login again.");
    }
  }, [token]);

  useEffect(() => {
    if (selectedHospital !== 'all' && allBatches.length > 0) {
      filterInventoryByHospital(selectedHospital);
    } else if (selectedHospital === 'all' && allBatches.length > 0) {
      setInventoryDetails(allBatches);
    }
  }, [selectedHospital, allBatches]);

  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all([
        fetchHospitals(),
        fetchMedicines(),
        fetchBatchesAndCalculateSummary()
      ]);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchHospitals = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/hospitals`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        let hospitalsArray = Array.isArray(data) ? data : (data.data || []);
        setHospitals(hospitalsArray);
      } else {
        console.error('Failed to fetch hospitals');
      }
    } catch (err) {
      console.error('Failed to fetch hospitals:', err);
    }
  };

  const fetchMedicines = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/medicines`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        let medicinesArray = Array.isArray(data) ? data : (data.data || []);
        setAllMedicines(medicinesArray);
      }
    } catch (err) {
      console.error('Failed to fetch medicines:', err);
    }
  };

  const fetchBatchesAndCalculateSummary = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/batches`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      let batches = Array.isArray(data) ? data : (data.data || []);
      
      setAllBatches(batches);
      
      // Transform batches for inventory display
      const transformedInventory = batches.map(batch => ({
        id: batch._id,
        medicineName: batch.medicine?.medicineName || batch.medicineName || "N/A",
        medicineId: batch.medicine?._id || batch.medicineId,
        batchNumber: batch.batchNumber,
        batchId: batch._id,
        hospitalName: batch.hospitalId?.name || batch.hospitalName || "N/A",
        hospitalId: batch.hospitalId?._id || batch.hospitalId,
        availableQuantity: batch.availableQty || 0,
        expiryDate: batch.expiryDate,
        unitCost: batch.unitCost || 10,
        batchStatus: batch.batchStatus || "ACTIVE"
      }));
      
      setInventoryDetails(transformedInventory);
      
      // Calculate summary
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const next30Days = new Date();
      next30Days.setDate(today.getDate() + 30);
      next30Days.setHours(23, 59, 59, 999);
      
      let totalItems = 0;
      let nearExpiry = 0;
      let lowStock = 0;
      let expired = 0;
      let totalValue = 0;
      
      batches.forEach(batch => {
        const quantity = batch.availableQty || 0;
        const cost = batch.unitCost || 10;
        totalItems += quantity;
        totalValue += quantity * cost;
        
        // Check low stock (less than 50 units)
        if (quantity > 0 && quantity < 50) {
          lowStock++;
        }
        
        // Check expiry
        if (batch.expiryDate) {
          const expiryDate = new Date(batch.expiryDate);
          expiryDate.setHours(0, 0, 0, 0);
          if (expiryDate < today) {
            expired++;
          } else if (expiryDate <= next30Days) {
            nearExpiry++;
          }
        }
      });
      
      setStockSummary({
        totalValue,
        totalItems,
        nearExpiry,
        lowStock,
        expired
      });
      
      // Calculate hospital-wise stock
      const hospitalMap = new Map();
      batches.forEach(batch => {
        const hospitalId = batch.hospitalId?._id || batch.hospitalId;
        const hospitalName = batch.hospitalId?.name || batch.hospitalName || "Unknown Hospital";
        const quantity = batch.availableQty || 0;
        const cost = batch.unitCost || 10;
        const value = quantity * cost;
        
        if (!hospitalMap.has(hospitalId)) {
          hospitalMap.set(hospitalId, {
            id: hospitalId,
            name: hospitalName,
            stockValue: 0,
            itemsCount: 0,
            nearExpiryCount: 0,
            lowStockCount: 0
          });
        }
        
        const hospitalData = hospitalMap.get(hospitalId);
        hospitalData.stockValue += value;
        hospitalData.itemsCount += quantity;
        
        if (quantity > 0 && quantity < 50) {
          hospitalData.lowStockCount++;
        }
        
        if (batch.expiryDate) {
          const expiryDate = new Date(batch.expiryDate);
          expiryDate.setHours(0, 0, 0, 0);
          if (expiryDate <= next30Days && expiryDate >= today) {
            hospitalData.nearExpiryCount++;
          }
        }
      });
      
      setHospitalStock(Array.from(hospitalMap.values()));
      
    } catch (err) {
      console.error('Failed to fetch batches:', err);
      setError('Failed to fetch batches data: ' + err.message);
    }
  };

  const filterInventoryByHospital = (hospitalId) => {
    const filtered = allBatches.filter(batch => {
      const batchHospitalId = batch.hospitalId?._id || batch.hospitalId;
      return batchHospitalId === hospitalId;
    }).map(batch => ({
      id: batch._id,
      medicineName: batch.medicine?.medicineName || batch.medicineName || "N/A",
      medicineId: batch.medicine?._id || batch.medicineId,
      batchNumber: batch.batchNumber,
      batchId: batch._id,
      hospitalName: batch.hospitalId?.name || batch.hospitalName || "N/A",
      hospitalId: batch.hospitalId?._id || batch.hospitalId,
      availableQuantity: batch.availableQty || 0,
      expiryDate: batch.expiryDate,
      unitCost: batch.unitCost || 10,
      batchStatus: batch.batchStatus || "ACTIVE"
    }));
    setInventoryDetails(filtered);
  };

  const handleExportReport = () => {
    try {
      let csvContent = "Medicine Name,Batch Number,Hospital,Quantity Available,Expiry Date,Status\n";
      
      const dataToExport = inventoryDetails;
      dataToExport.forEach(item => {
        const status = getStockStatus(item.availableQuantity, item.expiryDate);
        csvContent += `"${item.medicineName}","${item.batchNumber}","${item.hospitalName}",${item.availableQuantity},"${item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : 'N/A'}","${status.text}"\n`;
      });
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `stock_report_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
    } catch (err) {
      console.error('Failed to export report:', err);
      alert('Failed to export report. Please try again.');
    }
  };

  const getStockStatus = (currentStock, expiryDate) => {
    if (!expiryDate) return { background: '#f3f4f6', color: '#6b7280', text: 'Unknown' };
    
    const expiry = new Date(expiryDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    expiry.setHours(0, 0, 0, 0);
    
    if (expiry < today) {
      return { background: '#fef2f2', color: '#dc2626', text: 'Expired' };
    }
    const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
    if (daysLeft <= 30) {
      return { background: '#fefce8', color: '#ca8a04', text: 'Near Expiry' };
    }
    if (currentStock === 0) {
      return { background: '#fef2f2', color: '#dc2626', text: 'Out of Stock' };
    }
    if (currentStock < 50) {
      return { background: '#fff7ed', color: '#ea580c', text: 'Low Stock' };
    }
    return { background: '#f0fdf4', color: '#22c55e', text: 'Healthy' };
  };

  const filteredInventory = inventoryDetails.filter(item =>
    item?.medicineName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item?.batchNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item?.hospitalName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const statCards = [
    { title: "Total Stock Value", value: `₹${(stockSummary?.totalValue || 0).toLocaleString()}`, icon: <FaBoxes />, color: "#8b5cf6" },
    { title: "Total Items", value: stockSummary?.totalItems || 0, icon: <FaPills />, color: "#3b82f6" },
    { title: "Near Expiry", value: stockSummary?.nearExpiry || 0, icon: <FaCalendarAlt />, color: "#f97316" },
    { title: "Low Stock Items", value: stockSummary?.lowStock || 0, icon: <FaExclamationTriangle />, color: "#ef4444" },
  ];

  if (loading) {
    return (
      <>
        {/* <DistrictSidebar /> */}
        <Sidebar/>
        <div style={{ 
          marginLeft: '260px', 
          minHeight: '100vh', 
          backgroundColor: '#f8fafc',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{ textAlign: 'center' }}>
            <FaSpinner className="animate-spin" style={{ fontSize: '48px', color: '#e68a5e', marginBottom: '16px' }} />
            <p style={{ color: '#64748b' }}>Loading stock overview...</p>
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
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#0f172a', margin: 0 }}>Stock Overview</h1>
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
                Live Inventory
              </span>
            </div>
            <p style={{ color: '#64748b', marginTop: '4px' }}>Monitor medicine inventory across all hospitals in your district</p>
          </div>

          {/* Error Message */}
          {error && (
            <div style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '12px',
              padding: '12px 16px',
              marginBottom: '24px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <FaTimesCircle style={{ color: '#dc2626', fontSize: '14px' }} />
              <span style={{ color: '#991b1b', fontSize: '12px', flex: 1 }}>{error}</span>
              <button 
                onClick={() => fetchAllData()}
                style={{
                  padding: '4px 12px',
                  backgroundColor: '#dc2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '11px'
                }}
              >
                Retry
              </button>
            </div>
          )}

          {/* Stat Cards */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(4, 1fr)', 
            gap: '16px', 
            marginBottom: '24px' 
          }}>
            {statCards.map((stat, index) => (
              <div key={index} style={{ 
                backgroundColor: 'white', 
                borderRadius: '16px', 
                padding: '20px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ color: '#64748b', fontSize: '13px', margin: 0 }}>{stat.title}</p>
                    <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#0f172a', marginTop: '8px' }}>{stat.value}</p>
                  </div>
                  <div style={{ 
                    backgroundColor: `${stat.color}15`, 
                    padding: '12px', 
                    borderRadius: '12px', 
                    color: stat.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {stat.icon}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Filters Section */}
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '16px', 
            border: '1px solid #e2e8f0',
            marginBottom: '24px',
            padding: '16px 20px',
            display: 'flex',
            gap: '16px',
            flexWrap: 'wrap',
            alignItems: 'center'
          }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
              <FaSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Search by medicine name, batch or hospital..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 36px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  fontSize: '14px',
                  outline: 'none',
                  transition: 'border-color 0.2s'
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = '#e68a5e'}
                onBlur={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
              />
            </div>

            <select
              value={selectedHospital}
              onChange={(e) => setSelectedHospital(e.target.value)}
              style={{
                padding: '10px 16px',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                fontSize: '14px',
                outline: 'none',
                backgroundColor: 'white',
                cursor: 'pointer',
                minWidth: '180px'
              }}
            >
              <option value="all">All Hospitals</option>
              {hospitals.map(h => (
                <option key={h._id} value={h._id}>{h.name}</option>
              ))}
            </select>

            <button 
              onClick={handleExportReport}
              style={{
                backgroundColor: '#e68a5e',
                color: 'white',
                padding: '10px 20px',
                borderRadius: '10px',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#d97706'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#e68a5e'}
            >
              <FaDownload /> Export Report
            </button>
          </div>

          {/* Inventory Table */}
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '16px', 
            border: '1px solid #e2e8f0',
            overflow: 'hidden',
            marginBottom: '24px'
          }}>
            <div style={{ 
              padding: '16px 20px', 
              borderBottom: '1px solid #e2e8f0',
              backgroundColor: '#f8fafc'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a', margin: 0 }}>Inventory Details</h3>
                  <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                    {filteredInventory.length} items found
                  </p>
                </div>
              </div>
            </div>

            <div style={{ overflowX: 'auto', padding: '0 20px 20px 20px' }}>
              {filteredInventory.length > 0 ? (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <th style={{ padding: '12px 8px', textAlign: 'left', fontSize: '11px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>Medicine</th>
                      <th style={{ padding: '12px 8px', textAlign: 'left', fontSize: '11px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>Batch No.</th>
                      <th style={{ padding: '12px 8px', textAlign: 'left', fontSize: '11px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>Hospital</th>
                      <th style={{ padding: '12px 8px', textAlign: 'center', fontSize: '11px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>Qty</th>
                      <th style={{ padding: '12px 8px', textAlign: 'left', fontSize: '11px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>Expiry</th>
                      <th style={{ padding: '12px 8px', textAlign: 'left', fontSize: '11px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>Status</th>
                      <th style={{ padding: '12px 8px', textAlign: 'left', fontSize: '11px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInventory.map((item, idx) => {
                      const status = getStockStatus(item.availableQuantity, item.expiryDate);
                      return (
                        <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '12px 8px', fontSize: '14px', fontWeight: '500', color: '#0f172a' }}>{item.medicineName}</td>
                          <td style={{ padding: '12px 8px', fontSize: '13px', color: '#64748b' }}>{item.batchNumber}</td>
                          <td style={{ padding: '12px 8px', fontSize: '13px', color: '#64748b' }}>{item.hospitalName}</td>
                          <td style={{ padding: '12px 8px', fontSize: '14px', fontWeight: '600', color: '#0f172a', textAlign: 'center' }}>{item.availableQuantity}</td>
                          <td style={{ padding: '12px 8px', fontSize: '13px', color: '#64748b' }}>{item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : 'N/A'}</td>
                          <td style={{ padding: '12px 8px' }}>
                            <span style={{ 
                              padding: '4px 10px', 
                              borderRadius: '20px', 
                              fontSize: '11px', 
                              fontWeight: '500',
                              backgroundColor: status.background,
                              color: status.color
                            }}>
                              {status.text}
                            </span>
                          </td>
                          <td style={{ padding: '12px 8px' }}>
                            <button 
                              onClick={() => window.location.href = `/district/transfers?create=true&medicine=${item.medicineId}&batch=${item.batchId}`}
                              style={{
                                color: '#e68a5e',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '13px',
                                fontWeight: '500',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                            >
                              Transfer <FaArrowRight style={{ fontSize: '10px' }} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                  <FaBoxes style={{ color: '#cbd5e1', fontSize: '48px', marginBottom: '12px' }} />
                  <p style={{ color: '#64748b', fontSize: '14px', margin: 0 }}>No inventory items found</p>
                  <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '8px' }}>Try adjusting your search or filter</p>
                </div>
              )}
            </div>
          </div>

          {/* Hospital-wise Stock Breakdown */}
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '16px', 
            border: '1px solid #e2e8f0',
            overflow: 'hidden'
          }}>
            <div style={{ 
              padding: '16px 20px', 
              borderBottom: '1px solid #e2e8f0',
              backgroundColor: '#f8fafc'
            }}>
              <h3 style={{ 
                fontSize: '16px', 
                fontWeight: '600', 
                color: '#0f172a', 
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <FaChartLine style={{ color: '#e68a5e' }} /> Hospital-wise Stock Breakdown
              </h3>
            </div>
            
            <div style={{ padding: '0 20px' }}>
              {hospitalStock.length > 0 ? (
                hospitalStock.map((hospital, idx) => (
                  <div key={idx} style={{ 
                    padding: '16px 0', 
                    borderBottom: idx !== hospitalStock.length - 1 ? '1px solid #f1f5f9' : 'none'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ 
                          backgroundColor: '#fef3e8', 
                          padding: '10px', 
                          borderRadius: '12px', 
                          color: '#e68a5e'
                        }}>
                          <FaHospital style={{ fontSize: '20px' }} />
                        </div>
                        <div>
                          <h4 style={{ fontWeight: '600', color: '#0f172a', margin: 0 }}>{hospital.name}</h4>
                          <p style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>{hospital.itemsCount || 0} units in stock</p>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '24px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <div style={{ textAlign: 'center' }}>
                          <p style={{ fontSize: '11px', color: '#64748b', margin: 0 }}>Stock Value</p>
                          <p style={{ fontWeight: '600', color: '#0f172a', marginTop: '2px', fontSize: '14px' }}>₹{(hospital.stockValue || 0).toLocaleString()}</p>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <p style={{ fontSize: '11px', color: '#64748b', margin: 0 }}>Near Expiry</p>
                          <p style={{ fontWeight: '600', color: '#f97316', marginTop: '2px', fontSize: '14px' }}>{hospital.nearExpiryCount || 0}</p>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <p style={{ fontSize: '11px', color: '#64748b', margin: 0 }}>Low Stock</p>
                          <p style={{ fontWeight: '600', color: '#ef4444', marginTop: '2px', fontSize: '14px' }}>{hospital.lowStockCount || 0}</p>
                        </div>
                        <button 
                          onClick={() => setSelectedHospital(hospital.id)}
                          style={{
                            color: '#e68a5e',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: '500',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 12px',
                            borderRadius: '8px'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fef3e8'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          View Details <FaEye style={{ fontSize: '11px' }} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                  <FaHospital style={{ color: '#cbd5e1', fontSize: '40px', marginBottom: '12px' }} />
                  <p style={{ color: '#64748b', margin: 0 }}>No hospitals found</p>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #e2e8f0', textAlign: 'center' }}>
            <p style={{ color: '#94a3b8', fontSize: '11px' }}>Version 2.0.0 | © 2024 MediTrack - District Stock Overview</p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </>
  );
};

export default StockOverviewDistrict;