import { useState, useEffect } from "react";
import axios from "axios";

function AddStockForm({ onAdd }) {

  const [medicine, setMedicine] = useState("");
  const [batch, setBatch] = useState("");
  const [expiry, setExpiry] = useState("");
  const [manufactureDate, setManufactureDate] = useState("");
  const [totalQty, setTotalQty] = useState("");
  const [availableQty, setAvailableQty] = useState("");

  const [medicines, setMedicines] = useState([]);

  // ✅ Fetch Medicines
  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {

    try {

      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/medicines",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      console.log("Medicines API:", res.data);

      setMedicines(
        Array.isArray(res.data)
          ? res.data
          : res.data.medicines || []
      );

    } catch (error) {
      console.log(error);
    }
  };

  // ✅ Submit Form
  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      const token = localStorage.getItem("token");

      const hospitalId = localStorage.getItem("hospitalId");

      const payload = {
        medicine: medicine,
        batchNumber: batch,
        expiryDate: expiry,
        manufactureDate,
        totalQuantity: Number(totalQty),
        availableQty: Number(availableQty),
        currentHospital: hospitalId,
      };

      console.log("Payload:", payload);

      const res = await axios.post(
        "http://localhost:5000/api/batches",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Stock Added Successfully ✅");

      if (onAdd) {
        onAdd(res.data);
      }

      // Reset Form
      setMedicine("");
      setBatch("");
      setExpiry("");
      setManufactureDate("");
      setTotalQty("");
      setAvailableQty("");

    } catch (error) {

      console.log(error);

      alert(
        error.response?.data?.message ||
        "Failed to add stock"
      );
    }
  };

  return (

    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-8 border border-gray-100">

      {/* Header */}
      <div className="mb-6">

        <h2 className="text-3xl font-bold text-gray-800">
          Create Batch Stock
        </h2>

        <p className="text-gray-500 mt-1">
          Add medicine batch inventory into hospital stock
        </p>

      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        {/* Medicine */}
        <div>

          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Medicine
          </label>

          <select
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
            value={medicine}
            onChange={(e) => setMedicine(e.target.value)}
            required
          >

            <option value="">
              Select Medicine
            </option>

            {medicines.map((med) => (

              <option
                key={med._id}
                value={med._id}
              >
                {med.medicineName}
              </option>

            ))}

          </select>

        </div>

        {/* Batch Number */}
        <div>

          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Batch Number
          </label>

          <input
            type="text"
            placeholder="Enter Batch Number"
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
            value={batch}
            onChange={(e) => setBatch(e.target.value)}
            required
          />

        </div>

        {/* Expiry + Manufacturing */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {/* Expiry */}
          <div>

            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Expiry Date
            </label>

            <input
              type="date"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              required
            />

          </div>

          {/* Manufacturing */}
          <div>

            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Manufacturing Date
            </label>

            <input
              type="date"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
              value={manufactureDate}
              onChange={(e) => setManufactureDate(e.target.value)}
              required
            />

          </div>

        </div>

        {/* Total Qty + Available Qty */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {/* Total Qty */}
          <div>

            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Total Quantity
            </label>

            <input
              type="number"
              placeholder="Enter Total Quantity"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
              value={totalQty}
              onChange={(e) => setTotalQty(e.target.value)}
              required
            />

          </div>

          {/* Available Qty */}
          <div>

            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Available Quantity
            </label>

            <input
              type="number"
              placeholder="Enter Available Quantity"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
              value={availableQty}
              onChange={(e) => setAvailableQty(e.target.value)}
              required
            />

          </div>

        </div>

        {/* Payload Preview */}
        <div className="bg-gray-900 rounded-xl p-4 overflow-auto">

          <p className="text-green-400 text-sm mb-2 font-semibold">
            Batch Payload Preview
          </p>

          <pre className="text-gray-200 text-sm whitespace-pre-wrap">
{JSON.stringify(
{
  medicine,
  batchNumber: batch,
  expiryDate: expiry,
  manufactureDate,
  totalQuantity: Number(totalQty),
  availableQty: Number(availableQty),
  currentHospital: localStorage.getItem("hospitalId")
},
null,
2
)}
          </pre>

        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition duration-200 shadow-md"
        >
          Save Batch Stock
        </button>

      </form>

    </div>
  );
}

export default AddStockForm;