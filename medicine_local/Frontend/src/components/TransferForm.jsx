import { useState, useEffect } from "react";

function TransferForm({ onAdd, medicinesList = [] }) { // 🔥 medicinesList prop from parent

  const [medicines, setMedicines] = useState([
    { medicineId: "", batchId: "", quantity: "" }
  ]);

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [batches, setBatches] = useState({}); // 🔥 Store batches for each medicine

  // 🔥 Fetch batches when medicine is selected
  const fetchBatches = async (medicineId, index) => {
    if (!medicineId) return;
    
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/batches?medicineId=${medicineId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (data.data) {
        setBatches(prev => ({
          ...prev,
          [index]: data.data
        }));
      }
    } catch (err) {
      console.error("Error fetching batches:", err);
    }
  };

  // 🔥 Handle change for medicine, batch, quantity
  const handleChange = async (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    
    // If medicine changes, reset batch for this row
    if (field === "medicineId") {
      updated[index].batchId = "";
      setBatches(prev => ({ ...prev, [index]: [] }));
      await fetchBatches(value, index);
    }
    
    setMedicines(updated);
  };

  // ➕ Add row
  const addRow = () => {
    setMedicines([...medicines, { medicineId: "", batchId: "", quantity: "" }]);
  };

  // ❌ Remove row
  const removeRow = (index) => {
    const updated = medicines.filter((_, i) => i !== index);
    setMedicines(updated);
    // Clean up batches for removed row
    setBatches(prev => {
      const newBatches = { ...prev };
      delete newBatches[index];
      return newBatches;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate all rows have data
    const isValid = medicines.every(item => 
      item.medicineId && item.batchId && item.quantity && item.quantity > 0
    );

    if (!isValid) {
      alert("Please fill all medicine, batch, and quantity fields");
      return;
    }

    if (!from || !to) {
      alert("Please select From and To hospitals");
      return;
    }

    const formatted = medicines.map(item => ({
      medicineId: item.medicineId,
      batchId: item.batchId,
      quantity: Number(item.quantity)
    }));

    await onAdd({
      medicines: formatted,
      from,
      to
    });

    // Reset form
    setMedicines([{ medicineId: "", batchId: "", quantity: "" }]);
    setFrom("");
    setTo("");
    setBatches({});
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">

      <h2 className="text-xl font-bold mb-4">
        New Transfer (Multiple Medicines)
      </h2>

      {medicines.map((item, index) => (
        <div key={index} className="border p-4 mb-3 rounded-lg bg-gray-50">
          
          {/* Medicine Dropdown */}
          <div className="mb-3">
            <label className="block text-sm font-medium mb-1">Medicine *</label>
            <select
              className="border p-2 w-full rounded"
              value={item.medicineId}
              onChange={(e) => handleChange(index, "medicineId", e.target.value)}
              required
            >
              <option value="">Select Medicine</option>
              {medicinesList.map(med => (
                <option key={med._id} value={med._id}>
                  {med.medicineName || med.name} {med.medicineCode ? `(${med.medicineCode})` : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Batch Dropdown - shows only when medicine selected */}
          <div className="mb-3">
            <label className="block text-sm font-medium mb-1">Batch *</label>
            <select
              className="border p-2 w-full rounded"
              value={item.batchId}
              onChange={(e) => handleChange(index, "batchId", e.target.value)}
              disabled={!item.medicineId}
              required
            >
              <option value="">Select Batch</option>
              {batches[index]?.map(batch => (
                <option key={batch._id} value={batch._id}>
                  {batch.batchNumber} - {batch.quantity} units available
                </option>
              ))}
            </select>
          </div>

          {/* Quantity Input */}
          <div className="mb-3">
            <label className="block text-sm font-medium mb-1">Quantity *</label>
            <input
              type="number"
              placeholder="Enter quantity"
              className="border p-2 w-full rounded"
              value={item.quantity}
              onChange={(e) => handleChange(index, "quantity", e.target.value)}
              min="1"
              required
            />
          </div>

          {/* Remove Button */}
          {medicines.length > 1 && (
            <button
              type="button"
              onClick={() => removeRow(index)}
              className="text-red-500 text-sm hover:text-red-700"
            >
              ✕ Remove this medicine
            </button>
          )}
        </div>
      ))}

      {/* ➕ Add Medicine Button */}
      <button
        type="button"
        onClick={addRow}
        className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded text-sm font-medium transition"
      >
        + Add Another Medicine
      </button>

      {/* From Hospital Dropdown */}
      <div className="mt-4">
        <label className="block text-sm font-medium mb-1">From Hospital *</label>
        <select
          className="border p-2 w-full rounded"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          required
        >
          <option value="">Select Source Hospital</option>
          <option value="hospital1">City Hospital</option>
          <option value="hospital2">District Hospital</option>
          <option value="hospital3">Medical College</option>
        </select>
      </div>

      {/* To Hospital Dropdown */}
      <div>
        <label className="block text-sm font-medium mb-1">To Hospital *</label>
        <select
          className="border p-2 w-full rounded"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          required
        >
          <option value="">Select Destination Hospital</option>
          <option value="hospital1">City Hospital</option>
          <option value="hospital2">District Hospital</option>
          <option value="hospital3">Medical College</option>
        </select>
      </div>

      {/* Submit Button */}
      <button 
        type="submit"
        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded w-full font-semibold transition"
      >
        Create Transfer
      </button>

    </form>
  );
}

export default TransferForm;