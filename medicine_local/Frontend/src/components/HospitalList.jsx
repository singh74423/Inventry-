import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

function HospitalList() {
  const { id } = useParams();
  const [hospitals, setHospitals] = useState([]);
  const [stats, setStats] = useState({
    totalHospitals: 0,
    totalStock: 0,
    nearExpiry: 0,
    lowStock: 0
  });

  const fetchHospitals = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/api/hospitals", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      // 🔥 DEBUG
      console.log("URL ID:", id);
      console.log("API DATA:", data);

      // Calculate stats from the data
      let totalStockCount = 0;
      let nearExpiryCount = 0;
      let lowStockCount = 0;

      // Assuming each hospital has inventory/stock data
      // Adjust these calculations based on your actual data structure
      data.forEach(hospital => {
        // Calculate total stock (adjust property names as needed)
        if (hospital.stock) {
          totalStockCount += hospital.stock;
        }
        
        // Count near expiry items
        if (hospital.nearExpiry) {
          nearExpiryCount++;
        }
        
        // Count low stock items
        if (hospital.lowStock) {
          lowStockCount++;
        }
      });

      // Update stats
      setStats({
        totalHospitals: data.length,
        totalStock: totalStockCount,
        nearExpiry: nearExpiryCount,
        lowStock: lowStockCount
      });

      // Set hospitals data
      setHospitals(data);

    } catch (err) {
      console.error("Error fetching hospitals:", err);
    }
  };

  useEffect(() => {
    fetchHospitals();
  }, []); // Add dependency if needed: [id]

  return (
    <div className="p-8">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">All Hospitals</h2>

        <button
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          onClick={() => alert("Open Add Hospital Form")}
        >
          + Add Hospital
        </button>
      </div>

      {/* 🔥 TOP STATS CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Total Hospitals</div>
          <div className="text-2xl font-bold">{stats.totalHospitals}</div>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Total Stock</div>
          <div className="text-2xl font-bold">{stats.totalStock}</div>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Near Expiry</div>
          <div className="text-2xl font-bold text-orange-500">{stats.nearExpiry}</div>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Low Stock</div>
          <div className="text-2xl font-bold text-red-500">{stats.lowStock}</div>
        </div>
      </div>

      {/* 🔥 HOSPITAL CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {hospitals.length > 0 ? (
          hospitals.map((h) => (
            <div
              key={h._id}
              className="bg-white p-4 rounded-xl shadow cursor-pointer hover:shadow-md transition"
              onClick={() => alert(`View details for ${h.name}`)}
            >
              <h3 className="font-semibold text-lg">{h.name}</h3>
              <p className="text-sm text-gray-500 mt-1">{h.address}</p>
              
              <div className="mt-3 text-xs space-y-1">
                <p>Phone: {h.phone || "N/A"}</p>
                <p>Email: {h.email || "N/A"}</p>
                <p className={h.lowStock ? "text-red-500 font-medium" : "text-green-500"}>
                  Low Stock: {h.lowStock ? "Yes" : "No"}
                </p>
                <p className={h.nearExpiry ? "text-orange-500 font-medium" : "text-green-500"}>
                  Near Expiry: {h.nearExpiry ? "Yes" : "No"}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-8 text-gray-500">
            No hospitals found. Click "Add Hospital" to get started.
          </div>
        )}
      </div>
    </div>
  );
}

export default HospitalList;