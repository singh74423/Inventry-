import { useState, useEffect } from "react";
import axios from "axios";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import Table from "../components/Table";
import Modal from "../components/Modal";
import AddStockForm from "../components/AddStockForm";

function Inventory() {

  const columns = [
    "Medicine",
    "Batch No",
    "Expiry Date",
    "Quantity",
    "Action"
  ];

  const [data, setData] = useState([]);
  const [open, setOpen] = useState(false);

  // ✅ Fetch batches on page load
  useEffect(() => {
    fetchBatches();
  }, []);

  // ✅ Fetch batches from backend
  const fetchBatches = async () => {

    try {

      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/batches",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      console.log("BATCHES:", res.data);

      // ✅ Ensure array
      setData(Array.isArray(res.data) ? res.data : []);

    } catch (error) {

      console.log("FETCH ERROR:", error);

      setData([]);

    }
  };

  // ✅ Add stock instantly in UI
  const addStock = (stock) => {

    setData((prev) => [...prev, stock]);

    setOpen(false);

  };

  // ✅ Delete stock from UI
const deleteStock = async (id) => {

  try {

    const token = localStorage.getItem("token");

    await axios.delete(
      `http://localhost:5000/api/batches/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    // ✅ Remove from UI
    const filtered = data.filter(
      (item) => item._id !== id
    );

    setData(filtered);

    alert("Batch Deleted Successfully");

  } catch (error) {

    console.log(error);

    alert(
      error.response?.data?.message ||
      "Delete Failed"
    );

  }
};
  return (

    <div className="flex">

      <Sidebar />

      <div className="flex-1 bg-gray-100 min-h-screen">

        <Header />

        <div className="p-6">

          {/* Heading */}
          <div className="flex justify-between items-center mb-6">

            <h2 className="text-3xl font-bold text-gray-800">
              Inventory Stock
            </h2>

            <button
              className="bg-[#E89B6E] hover:bg-[#d88454] text-white px-5 py-2 rounded-lg shadow"
              onClick={() => setOpen(true)}
            >
              Add Stock
            </button>

          </div>

          {/* Inventory Table */}
          <div className="bg-white rounded-xl shadow overflow-hidden">

            <Table
              columns={columns}
              data={data}
              onDelete={deleteStock}
            />

          </div>

          {/* Add Stock Modal */}
          <Modal
            isOpen={open}
            onClose={() => setOpen(false)}
          >

            <AddStockForm onAdd={addStock} />

          </Modal>

        </div>

      </div>

    </div>

  );
}

export default Inventory;