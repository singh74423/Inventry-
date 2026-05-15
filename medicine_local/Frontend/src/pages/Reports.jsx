import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

const ITEMS_PER_PAGE = 10;

// ── Reusable Pagination Component ──
const Pagination = ({ total, currentPage, onPageChange, accentColor = "#f97316" }) => {
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);
  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i++) pages.push(i);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 24px",
        borderTop: "1px solid #f1f5f9",
        background: "#fafafa",
      }}
    >
      <span style={{ fontSize: "13px", color: "#94a3b8" }}>
        Showing{" "}
        <strong style={{ color: "#64748b" }}>
          {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, total)}–
          {Math.min(currentPage * ITEMS_PER_PAGE, total)}
        </strong>{" "}
        of <strong style={{ color: "#64748b" }}>{total}</strong>
      </span>

      <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          style={{
            width: "34px",
            height: "34px",
            borderRadius: "8px",
            border: "1px solid #e2e8f0",
            background: currentPage === 1 ? "#f8fafc" : "white",
            color: currentPage === 1 ? "#cbd5e1" : "#64748b",
            cursor: currentPage === 1 ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "14px",
            fontWeight: "600",
            transition: "all 0.15s",
          }}
          onMouseOver={(e) => { if (currentPage !== 1) e.currentTarget.style.borderColor = accentColor; }}
          onMouseOut={(e) => { e.currentTarget.style.borderColor = "#e2e8f0"; }}
        >
          ‹
        </button>

        {pages.map((page) => {
          const isActive = page === currentPage;
          return (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              style={{
                width: "34px",
                height: "34px",
                borderRadius: "8px",
                border: isActive ? "none" : "1px solid #e2e8f0",
                background: isActive
                  ? `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)`
                  : "white",
                color: isActive ? "white" : "#64748b",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: isActive ? "700" : "500",
                boxShadow: isActive ? `0 4px 10px ${accentColor}44` : "none",
                transition: "all 0.15s",
              }}
              onMouseOver={(e) => { if (!isActive) e.currentTarget.style.borderColor = accentColor; }}
              onMouseOut={(e) => { if (!isActive) e.currentTarget.style.borderColor = "#e2e8f0"; }}
            >
              {page}
            </button>
          );
        })}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          style={{
            width: "34px",
            height: "34px",
            borderRadius: "8px",
            border: "1px solid #e2e8f0",
            background: currentPage === totalPages ? "#f8fafc" : "white",
            color: currentPage === totalPages ? "#cbd5e1" : "#64748b",
            cursor: currentPage === totalPages ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "14px",
            fontWeight: "600",
            transition: "all 0.15s",
          }}
          onMouseOver={(e) => { if (currentPage !== totalPages) e.currentTarget.style.borderColor = accentColor; }}
          onMouseOut={(e) => { e.currentTarget.style.borderColor = "#e2e8f0"; }}
        >
          ›
        </button>
      </div>
    </div>
  );
};

const Reports = () => {
  const [stock, setStock] = useState([]);
  const [expiry, setExpiry] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [activeTab, setActiveTab] = useState("stock");
  const [loading, setLoading] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState(null);

  // ── Pagination State ──
  const [stockPage, setStockPage] = useState(1);
  const [expiryPage, setExpiryPage] = useState(1);
  const [transfersPage, setTransfersPage] = useState(1);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchReports();
  }, []);

  // Reset pages when tab changes
  useEffect(() => {
    setStockPage(1);
    setExpiryPage(1);
    setTransfersPage(1);
  }, [activeTab]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };
      const stockRes = await axios.get("http://localhost:5000/api/reports/stock", config);
      const expiryRes = await axios.get("http://localhost:5000/api/reports/expiry", config);
      const transferRes = await axios.get("http://localhost:5000/api/reports/transfers", config);

      setStock(stockRes?.data?.data || []);
      setExpiry(expiryRes?.data?.data || []);
      setTransfers(transferRes?.data?.data || []);
    } catch (error) {
      console.error(error);
      setStock([]);
      setExpiry([]);
      setTransfers([]);
    } finally {
      setLoading(false);
    }
  };

  // ── Paginated slices ──
  const paginatedStock = stock.slice((stockPage - 1) * ITEMS_PER_PAGE, stockPage * ITEMS_PER_PAGE);
  const paginatedExpiry = expiry.slice((expiryPage - 1) * ITEMS_PER_PAGE, expiryPage * ITEMS_PER_PAGE);
  const paginatedTransfers = transfers.slice((transfersPage - 1) * ITEMS_PER_PAGE, transfersPage * ITEMS_PER_PAGE);

  // ✅ NEW: Generate and download detailed transfer report
  const handleTransferClick = (transfer) => {
    setSelectedTransfer(transfer);
    
    const printWindow = window.open("", "_blank");
    const today = new Date().toLocaleDateString("en-IN", {
      year: "numeric", month: "long", day: "numeric",
    });
    const currentTime = new Date().toLocaleTimeString();

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Transfer Report - ${transfer.medicine?.name || "Medicine Transfer"}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: 'Segoe UI', 'Arial', sans-serif; 
              background: #fff; 
              color: #1e293b; 
              padding: 40px;
              max-width: 900px;
              margin: 0 auto;
            }
            .header { 
              display: flex; 
              justify-content: space-between; 
              align-items: flex-start; 
              margin-bottom: 32px; 
              border-bottom: 3px solid #f97316; 
              padding-bottom: 20px;
            }
            .brand { display: flex; align-items: center; gap: 12px; }
            .brand-icon { 
              width: 50px; 
              height: 50px; 
              background: linear-gradient(135deg, #f97316, #fb923c); 
              border-radius: 12px; 
              display: flex; 
              align-items: center; 
              justify-content: center; 
              color: white; 
              font-weight: 800; 
              font-size: 20px;
            }
            .brand-name { font-size: 24px; font-weight: 800; color: #f97316; }
            .brand-sub { font-size: 12px; color: #94a3b8; margin-top: 4px; }
            .meta { text-align: right; }
            .meta strong { 
              display: block; 
              font-size: 20px; 
              color: #1e293b; 
              font-weight: 700; 
              margin-bottom: 4px;
            }
            .meta p { font-size: 12px; color: #64748b; margin: 2px 0; }
            .report-title {
              background: linear-gradient(135deg, #f97316, #fb923c);
              color: white;
              padding: 12px 20px;
              border-radius: 10px;
              margin: 20px 0;
              font-weight: bold;
              font-size: 16px;
            }
            .details-card {
              background: #f8fafc;
              border-radius: 12px;
              padding: 20px;
              margin: 20px 0;
              border: 1px solid #e2e8f0;
            }
            .detail-row {
              display: flex;
              padding: 12px 0;
              border-bottom: 1px solid #e2e8f0;
            }
            .detail-label {
              font-weight: 700;
              width: 180px;
              color: #475569;
            }
            .detail-value {
              flex: 1;
              color: #1e293b;
              font-weight: 500;
            }
            .status-badge {
              display: inline-block;
              padding: 4px 12px;
              border-radius: 20px;
              font-size: 12px;
              font-weight: 600;
            }
            .status-approved { background: #d1fae5; color: #065f46; }
            .status-pending { background: #fed7aa; color: #92400e; }
            .status-rejected { background: #fee2e2; color: #991b1b; }
            .footer { 
              margin-top: 40px; 
              font-size: 11px; 
              color: #94a3b8; 
              text-align: center; 
              border-top: 1px solid #f1f5f9; 
              padding-top: 20px;
            }
            @media print {
              body { padding: 20px; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="brand">
              <div class="brand-icon">📋</div>
              <div>
                <div class="brand-name">MediciTrack</div>
                <div class="brand-sub">Inventory Management System</div>
              </div>
            </div>
            <div class="meta">
              <strong>Transfer Transaction Report</strong>
              <p>Generated on ${today} at ${currentTime}</p>
              <p>Report ID: ${transfer._id?.slice(-8) || "N/A"}</p>
            </div>
          </div>

          <div class="report-title">
            📦 Transfer Details - ${transfer.medicine?.name || "Medicine Transfer"}
          </div>

          <div class="details-card">
            <div class="detail-row">
              <div class="detail-label">🔬 Medicine Name:</div>
              <div class="detail-value">${transfer.medicine?.name || transfer.medicine?.medicineName || "N/A"}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">📊 Quantity:</div>
              <div class="detail-value">${transfer.quantity || transfer.requestedQuantity || 0} units</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">🏥 From Hospital:</div>
              <div class="detail-value">${transfer.fromHospital?.name || transfer.from || "N/A"}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">🏥 To Hospital:</div>
              <div class="detail-value">${transfer.toHospital?.name || transfer.to || "N/A"}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">📅 Transfer Date:</div>
              <div class="detail-value">${new Date(transfer.createdAt || transfer.date).toLocaleString()}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">⚡ Status:</div>
              <div class="detail-value">
                <span class="status-badge status-${(transfer.status || "PENDING").toLowerCase()}">
                  ${transfer.status || "PENDING"}
                </span>
              </div>
            </div>
            ${transfer.notes ? `
            <div class="detail-row">
              <div class="detail-label">📝 Notes:</div>
              <div class="detail-value">${transfer.notes}</div>
            </div>
            ` : ''}
          </div>

          <div class="footer">
            This is a computer-generated document. No signature is required.<br/>
            MediciTrack Inventory System © ${new Date().getFullYear()}
          </div>
          
          <div class="no-print" style="text-align: center; margin-top: 20px;">
            <button onclick="window.print()" style="
              background: #f97316;
              color: white;
              border: none;
              padding: 10px 20px;
              border-radius: 8px;
              cursor: pointer;
              font-weight: 600;
              margin: 0 10px;
            ">🖨️ Print / Save as PDF</button>
            <button onclick="window.close()" style="
              background: #64748b;
              color: white;
              border: none;
              padding: 10px 20px;
              border-radius: 8px;
              cursor: pointer;
              font-weight: 600;
              margin: 0 10px;
            ">❌ Close</button>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
  };

  // ✅ PDF DOWNLOAD FUNCTION (existing)
  const handleDownloadPDF = () => {
    const printWindow = window.open("", "_blank");

    const tabLabel = activeTab.charAt(0).toUpperCase() + activeTab.slice(1);
    const today = new Date().toLocaleDateString("en-IN", {
      year: "numeric", month: "long", day: "numeric",
    });

    let tableHTML = "";

    if (activeTab === "stock") {
      tableHTML = `
        <table>
          <thead>
            <tr><th>Medicine</th><th>Quantity</th></tr>
          </thead>
          <tbody>
            ${stock.length > 0
              ? stock.map((item) => `<tr><td>${item.medicine?.medicineName || "Unknown"}</td><td>${item.totalQuantity}</td></tr>`).join("")
              : `<tr><td colspan="2" class="empty">No Data</td></tr>`}
          </tbody>
        </table>`;
    } else if (activeTab === "expiry") {
      tableHTML = `
        <table>
          <thead>
            <tr><th>Medicine</th><th>Expiry Date</th><th>Status</th></tr>
          </thead>
          <tbody>
            ${expiry.length > 0
              ? expiry.map((item) => {
                  const exp = new Date(item.expiryDate);
                  const isExpired = exp < new Date();
                  return `<tr>
                    <td>${item.medicine?.name || "Unknown"}</td>
                    <td>${exp.toDateString()}</td>
                    <td class="${isExpired ? "badge-expired" : "badge-expiring"}">${isExpired ? "Expired" : "Expiring Soon"}</td>
                  </tr>`;
                }).join("")
              : `<tr><td colspan="3" class="empty">No expired medicines</td></tr>`}
          </tbody>
        </table>`;
    } else {
      tableHTML = `
        <table>
          <thead>
            <tr><th>Medicine</th><th>From Hospital</th><th>To Hospital</th></tr>
          </thead>
          <tbody>
            ${transfers.length > 0
              ? transfers.map((t) => `<tr>
                  <td>${t.medicine?.name || "Medicine"}</td>
                  <td>${t.fromHospital?.name || "—"}</td>
                  <td>${t.toHospital?.name || "—"}</td>
                </tr>`).join("")
              : `<tr><td colspan="3" class="empty">No transfers</td></tr>`}
          </tbody>
        </table>`;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>MediciTrack — ${tabLabel} Report</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Segoe UI', sans-serif; background: #fff; color: #1e293b; padding: 40px; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; border-bottom: 2px solid #f97316; padding-bottom: 16px; }
            .brand { display: flex; align-items: center; gap: 12px; }
            .brand-icon { width: 44px; height: 44px; background: linear-gradient(135deg, #f97316, #fb923c); border-radius: 10px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 800; font-size: 18px; }
            .brand-name { font-size: 22px; font-weight: 800; color: #f97316; }
            .brand-sub { font-size: 11px; color: #94a3b8; }
            .meta { text-align: right; font-size: 12px; color: #64748b; }
            .meta strong { display: block; font-size: 18px; color: #1e293b; font-weight: 700; margin-bottom: 4px; }
            table { width: 100%; border-collapse: collapse; margin-top: 8px; }
            thead tr { background: #fff7ed; }
            th { padding: 12px 16px; text-align: left; font-size: 12px; font-weight: 700; color: #f97316; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 2px solid #fed7aa; }
            td { padding: 11px 16px; font-size: 13px; border-bottom: 1px solid #f1f5f9; color: #334155; }
            tr:nth-child(even) td { background: #fafafa; }
            .empty { text-align: center; color: #94a3b8; font-style: italic; padding: 24px; }
            .badge-expired { color: #ef4444; font-weight: 600; }
            .badge-expiring { color: #f97316; font-weight: 600; }
            .footer { margin-top: 40px; font-size: 11px; color: #94a3b8; text-align: center; border-top: 1px solid #f1f5f9; padding-top: 16px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="brand">
              <div class="brand-icon">M</div>
              <div>
                <div class="brand-name">MediciTrack</div>
                <div class="brand-sub">Inventory System</div>
              </div>
            </div>
            <div class="meta">
              <strong>${tabLabel} Report</strong>
              Generated on ${today}
            </div>
          </div>
          ${tableHTML}
          <div class="footer">This report was auto-generated by MediciTrack Inventory System</div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 400);
  };

  const tabs = [
    { id: "stock", label: "Stock", icon: "📦" },
    { id: "expiry", label: "Expiry", icon: "⏰" },
    { id: "transfers", label: "Transfers", icon: "🔄" },
  ];

  const statCards = [
    { label: "Total Medicines", value: stock.length, color: "#f97316", bg: "#fff7ed", icon: "💊" },
    { label: "Expired / Expiring", value: expiry.length, color: "#ef4444", bg: "#fef2f2", icon: "⚠️" },
    { label: "Total Transfers", value: transfers.length, color: "#3b82f6", bg: "#eff6ff", icon: "🔄" },
  ];

  return (
    <div className="flex">
      <Sidebar />

      <div className="flex-1 bg-gray-100 min-h-screen">
        <Header />

        <div className="p-6">

          {/* ── Page Header ── */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Reports</h2>
              <p className="text-sm text-gray-500 mt-0.5">Overview of stock, expiry & transfers</p>
            </div>

            {/* DOWNLOAD PDF BUTTON */}
            <button
              onClick={handleDownloadPDF}
              style={{
                background: "linear-gradient(135deg, #f97316, #fb923c)",
                color: "white",
                border: "none",
                borderRadius: "10px",
                padding: "10px 20px",
                fontWeight: "600",
                fontSize: "14px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                boxShadow: "0 4px 14px rgba(249,115,22,0.35)",
                transition: "opacity 0.2s",
              }}
              onMouseOver={(e) => (e.currentTarget.style.opacity = "0.88")}
              onMouseOut={(e) => (e.currentTarget.style.opacity = "1")}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download PDF
            </button>
          </div>

          {/* ── Stat Cards ── */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            {statCards.map((card) => (
              <div
                key={card.label}
                className="rounded-xl p-4 flex items-center gap-4"
                style={{ background: card.bg, border: `1px solid ${card.color}22` }}
              >
                <div
                  className="text-2xl w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: `${card.color}18` }}
                >
                  {card.icon}
                </div>
                <div>
                  <p className="text-2xl font-bold" style={{ color: card.color }}>{card.value}</p>
                  <p className="text-xs text-gray-500 font-medium">{card.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Tabs ── */}
          <div className="flex gap-2 mb-5">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
                style={
                  activeTab === tab.id
                    ? {
                        background: "linear-gradient(135deg, #f97316, #fb923c)",
                        color: "white",
                        boxShadow: "0 4px 12px rgba(249,115,22,0.3)",
                      }
                    : {
                        background: "white",
                        color: "#64748b",
                        border: "1px solid #e2e8f0",
                      }
                }
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* ── STOCK TABLE ── */}
          {activeTab === "stock" && (
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-800 text-lg">Stock Report</h3>
                  <p className="text-xs text-gray-400 mt-0.5">{stock.length} medicines tracked</p>
                </div>
                <span className="text-2xl">📦</span>
              </div>

              {loading ? (
                <div className="py-16 text-center text-gray-400">Loading...</div>
              ) : (
                <>
                  <table className="w-full">
                    <thead>
                      <tr style={{ background: "#fff7ed" }}>
                        <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">#</th>
                        <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Medicine</th>
                        <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Quantity</th>
                        <th className="py-3 px-6 text-left text-xs font-bold text-orange-500 uppercase tracking-wider">Stock Level</th>
                       </tr>
                    </thead>
                    <tbody>
                      {paginatedStock.length > 0 ? (
                        paginatedStock.map((item, i) => {
                          const globalIndex = (stockPage - 1) * ITEMS_PER_PAGE + i + 1;
                          const qty = item.totalQuantity;
                          const level = qty >= 200 ? "High" : qty >= 100 ? "Medium" : "Low";
                          const levelColor = qty >= 100 ? "#22c55e" : qty >= 50 ? "#f97316" : "#ef4444";
                          const levelBg = qty >= 100 ? "#f0fdf4" : qty >= 50 ? "#fff7ed" : "#fef2f2";
                          return (
                            <tr key={i} className="border-b border-gray-50 hover:bg-orange-50 transition-colors">
                              <td className="py-3.5 px-6 text-sm text-gray-400">{globalIndex}</td>
                              <td className="py-3.5 px-6 text-sm font-medium text-gray-700">{item.medicine?.medicineName || "Unknown"}</td>
                              <td className="py-3.5 px-6 text-sm font-bold text-gray-800">{qty}</td>
                              <td className="py-3.5 px-6">
                                <span
                                  className="text-xs font-semibold px-2.5 py-1 rounded-full"
                                  style={{ color: levelColor, background: levelBg }}
                                >
                                  {level}
                                </span>
                              </td>
                             </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="4" className="py-12 text-center text-gray-400">No stock data available</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  <Pagination
                    total={stock.length}
                    currentPage={stockPage}
                    onPageChange={setStockPage}
                    accentColor="#f97316"
                  />
                </>
              )}
            </div>
          )}

          {/* ── EXPIRY TABLE ── */}
          {activeTab === "expiry" && (
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-800 text-lg">Expired Medicines</h3>
                  <p className="text-xs text-gray-400 mt-0.5">{expiry.length} records found</p>
                </div>
                <span className="text-2xl">⏰</span>
              </div>

              {loading ? (
                <div className="py-16 text-center text-gray-400">Loading...</div>
              ) : (
                <>
                  <table className="w-full">
                    <thead>
                      <tr style={{ background: "#fef2f2" }}>
                        <th className="py-3 px-6 text-left text-xs font-bold text-red-400 uppercase tracking-wider">#</th>
                        <th className="py-3 px-6 text-left text-xs font-bold text-red-400 uppercase tracking-wider">Medicine</th>
                        <th className="py-3 px-6 text-left text-xs font-bold text-red-400 uppercase tracking-wider">Expiry Date</th>
                        <th className="py-3 px-6 text-left text-xs font-bold text-red-400 uppercase tracking-wider">Status</th>
                       </tr>
                    </thead>
                    <tbody>
                      {paginatedExpiry.length > 0 ? (
                        paginatedExpiry.map((item, i) => {
                          const globalIndex = (expiryPage - 1) * ITEMS_PER_PAGE + i + 1;
                          const exp = new Date(item.expiryDate);
                          const isExpired = exp < new Date();
                          return (
                            <tr key={i} className="border-b border-gray-50 hover:bg-red-50 transition-colors">
                              <td className="py-3.5 px-6 text-sm text-gray-400">{globalIndex}</td>
                              <td className="py-3.5 px-6 text-sm font-medium text-gray-700">
                                {item.medicine?.name || "Unknown"}
                               </td>
                              <td className="py-3.5 px-6 text-sm text-gray-600">{exp.toDateString()}</td>
                              <td className="py-3.5 px-6">
                                <span
                                  className="text-xs font-semibold px-2.5 py-1 rounded-full"
                                  style={
                                    isExpired
                                      ? { color: "#ef4444", background: "#fef2f2" }
                                      : { color: "#f97316", background: "#fff7ed" }
                                  }
                                >
                                  {isExpired ? "🔴 Expired" : "🟠 Expiring Soon"}
                                </span>
                               </td>
                             </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="4" className="py-12 text-center text-gray-400">No expired medicines found</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  <Pagination
                    total={expiry.length}
                    currentPage={expiryPage}
                    onPageChange={setExpiryPage}
                    accentColor="#ef4444"
                  />
                </>
              )}
            </div>
          )}

          {/* ── TRANSFERS TABLE WITH CLICK FUNCTIONALITY ── */}
          {activeTab === "transfers" && (
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-800 text-lg">Transfer History</h3>
                  <p className="text-xs text-gray-400 mt-0.5">{transfers.length} transfers logged</p>
                </div>
                <span className="text-2xl">🔄</span>
              </div>

              {loading ? (
                <div className="py-16 text-center text-gray-400">Loading...</div>
              ) : (
                <>
                  <table className="w-full">
                    <thead>
                      <tr style={{ background: "#eff6ff" }}>
                        <th className="py-3 px-6 text-left text-xs font-bold text-blue-400 uppercase tracking-wider">#</th>
                        <th className="py-3 px-6 text-left text-xs font-bold text-blue-400 uppercase tracking-wider">Medicine</th>
                        <th className="py-3 px-6 text-left text-xs font-bold text-blue-400 uppercase tracking-wider">From Hospital</th>
                        <th className="py-3 px-6 text-left text-xs font-bold text-blue-400 uppercase tracking-wider">To Hospital</th>
                        <th className="py-3 px-6 text-center text-xs font-bold text-blue-400 uppercase tracking-wider">Action</th>
                       </tr>
                    </thead>
                    <tbody>
                      {paginatedTransfers.length > 0 ? (
                        paginatedTransfers.map((t, i) => {
                          const globalIndex = (transfersPage - 1) * ITEMS_PER_PAGE + i + 1;
                          return (
                            <tr key={i} className="border-b border-gray-50 hover:bg-blue-50 transition-colors">
                              <td className="py-3.5 px-6 text-sm text-gray-400">{globalIndex}</td>
                              <td className="py-3.5 px-6 text-sm font-medium text-gray-700">
                                {t.medicine?.name || "Medicine"}
                              </td>
                              <td className="py-3.5 px-6 text-sm text-gray-600">
                                <span className="flex items-center gap-1.5">
                                  <span className="w-2 h-2 rounded-full bg-blue-400 inline-block"></span>
                                  {t.fromHospital?.name || "—"}
                                </span>
                              </td>
                              <td className="py-3.5 px-6 text-sm text-gray-600">
                                <span className="flex items-center gap-1.5">
                                  <span className="w-2 h-2 rounded-full bg-green-400 inline-block"></span>
                                  {t.toHospital?.name || "—"}
                                </span>
                              </td>
                              <td className="py-3.5 px-6 text-center">
                                <button
                                  onClick={() => handleTransferClick(t)}
                                  style={{
                                    background: "linear-gradient(135deg, #f97316, #fb923c)",
                                    color: "white",
                                    border: "none",
                                    borderRadius: "8px",
                                    padding: "6px 14px",
                                    fontSize: "12px",
                                    fontWeight: "600",
                                    cursor: "pointer",
                                    transition: "all 0.2s",
                                  }}
                                  onMouseOver={(e) => (e.currentTarget.style.opacity = "0.85")}
                                  onMouseOut={(e) => (e.currentTarget.style.opacity = "1")}
                                >
                                  📄 View Report
                                </button>
                              </td>
                             </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="5" className="py-12 text-center text-gray-400">No transfers found</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  <Pagination
                    total={transfers.length}
                    currentPage={transfersPage}
                    onPageChange={setTransfersPage}
                    accentColor="#3b82f6"
                  />
                </>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Reports;