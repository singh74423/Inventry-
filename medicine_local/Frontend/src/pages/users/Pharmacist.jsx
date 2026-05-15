import { useState } from "react";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import {
  Package,
  AlertTriangle,
  Clock3,
  ClipboardList,
  Eye,
  X
} from "lucide-react";

function Pharmacist() {

  const userData = JSON.parse(
    localStorage.getItem("user")
  );

  // ============================================
  // FORM STATE
  // ============================================

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phoneNumber: "",
    role: "pharmacist",
  });

  // ============================================
  // DASHBOARD DATA
  // ============================================

  const dashboardCards = [
    {
      title: "Total Stock",
      value: 520,
      icon: <Package size={24} />,
      color: "bg-blue-100 text-blue-600",
      details: "Total available medicine stock in inventory"
    },
    {
      title: "Low Stock",
      value: 8,
      icon: <AlertTriangle size={24} />,
      color: "bg-yellow-100 text-yellow-600",
      details: "Medicines below minimum threshold"
    },
    {
      title: "Near Expiry",
      value: 4,
      icon: <Clock3 size={24} />,
      color: "bg-red-100 text-red-600",
      details: "Medicines expiring within 30 days"
    },
    {
      title: "Receive Requests",
      value: 3,
      icon: <ClipboardList size={24} />,
      color: "bg-green-100 text-green-600",
      details: "Dispatched medicines waiting for receive"
    },
  ];

  // ============================================
  // MODAL
  // ============================================

  const [selectedCard, setSelectedCard] =
    useState(null);

  // ============================================
  // HANDLE CHANGE
  // ============================================

  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]:
        e.target.value,
    });
  };

  // ============================================
  // CREATE PHARMACIST
  // ============================================

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      const token =
        localStorage.getItem("token");

      if (!token) {

        alert(
          "Please login first ❌"
        );

        return;
      }

      const res = await fetch(
        "http://localhost:5000/api/hospital-team",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`,
          },

          body: JSON.stringify({
            firstName:
              formData.firstName,

            lastName:
              formData.lastName,

            email:
              formData.email,

            password:
              formData.password,

            phoneNumber:
              formData.phoneNumber,

            role:
              formData.role,

            hospitalId:
              userData?.hospitalId
          }),
        }
      );

      const data =
        await res.json();

      console.log(
        "CREATE USER RESPONSE:",
        data
      );

      if (!res.ok) {

        alert(
          data.message ||
          "User creation failed ❌"
        );

        return;
      }

      alert(
        "Pharmacist Created Successfully ✅"
      );

      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        phoneNumber: "",
        role: "pharmacist",
      });

    } catch (err) {

      console.log(
        "ERROR:",
        err
      );

      alert(
        "Server error ❌"
      );
    }
  };

  return (

    <div className="flex h-screen overflow-hidden bg-gray-50">

      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">

        <Header />

        <main className="flex-1 overflow-y-auto p-6 lg:p-8">

          {/* ========================================= */}
          {/* DASHBOARD */}
          {/* ========================================= */}

          <div className="mb-10">

            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-800">
                Pharmacist Dashboard
              </h1>

              <p className="text-gray-500 mt-1">
                Manage inventory, expiry,
                receive requests and medicine stock
              </p>
            </div>

            {/* CARDS */}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">

              {dashboardCards.map(
                (card, index) => (

                  <div
                    key={index}
                    onClick={() =>
                      setSelectedCard(card)
                    }
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 cursor-pointer hover:shadow-lg transition-all duration-300"
                  >

                    <div className="flex items-center justify-between">

                      <div>

                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${card.color}`}>
                          {card.icon}
                        </div>

                        <h3 className="mt-4 text-gray-500 font-medium">
                          {card.title}
                        </h3>

                        <p className="text-3xl font-bold text-gray-800 mt-1">
                          {card.value}
                        </p>
                      </div>

                      <Eye
                        className="text-gray-400"
                        size={22}
                      />

                    </div>

                  </div>
                )
              )}

            </div>
          </div>

          {/* ========================================= */}
          {/* CREATE PHARMACIST */}
          {/* ========================================= */}

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100">

            <div className="px-8 pt-8 pb-4 border-b border-gray-100">

              <h2 className="text-2xl font-bold text-gray-800">
                Create Pharmacist
              </h2>

              <p className="text-gray-500 text-sm mt-1">
                Register pharmacist for hospital inventory operations
              </p>

            </div>

            <form
              onSubmit={handleSubmit}
              className="px-8 py-6"
            >

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    First Name
                  </label>

                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Last Name
                  </label>

                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50"
                    required
                  />
                </div>

              </div>

              <div className="mb-5">

                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50"
                  required
                />
              </div>

              <div className="mb-5">

                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Phone Number
                </label>

                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50"
                  required
                />
              </div>

              <div className="mb-5">

                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Password
                </label>

                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50"
                  required
                />
              </div>

              {/* ROLE */}

              <div className="mb-8">

                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Role
                </label>

                <input
                  type="text"
                  value="Pharmacist"
                  disabled
                  className="w-full px-4 py-3 rounded-xl bg-gray-100"
                />

              </div>

              {/* BUTTON */}

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-orange-500 to-orange-600 hover:opacity-90 transition"
              >
                Register Pharmacist
              </button>

            </form>

          </div>

        </main>
      </div>

      {/* ========================================= */}
      {/* MODAL */}
      {/* ========================================= */}

      {
        selectedCard && (

          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 relative">

              <button
                onClick={() =>
                  setSelectedCard(null)
                }
                className="absolute top-4 right-4 text-gray-500 hover:text-red-500"
              >
                <X size={22} />
              </button>

              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${selectedCard.color}`}>
                {selectedCard.icon}
              </div>

              <h2 className="text-2xl font-bold mt-5 text-gray-800">
                {selectedCard.title}
              </h2>

              <p className="text-4xl font-bold text-orange-500 mt-2">
                {selectedCard.value}
              </p>

              <p className="text-gray-500 mt-4 leading-relaxed">
                {selectedCard.details}
              </p>

            </div>

          </div>
        )
      }

    </div>
  );
}

export default Pharmacist;