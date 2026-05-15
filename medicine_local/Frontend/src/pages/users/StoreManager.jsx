import { useState } from "react";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";

function StoreManager() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phoneNumber: "",
    role: "STORE_MANAGER",
    hospitalId: null
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Please login first ❌");
        return;
      }

      const res = await fetch("http://localhost:5000/api/hospital-team", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
          phoneNumber: formData.phoneNumber,
          role: formData.role,
          hospitalId: formData.hospitalId
        }),
      });

      const data = await res.json();

      console.log("CREATE USER RESPONSE:", data);

      if (!res.ok) {
        alert(data.message || "User creation failed ❌");
        return;
      }

      alert("Store Manager Created Successfully ✅");

      // Reset form after successful creation
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        phoneNumber: "",
        role: "STORE_MANAGER",
        hospitalId: formData.hospitalId
      });

    } catch (err) {
      console.log("ERROR:", err);
      alert("Server error ❌");
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-gray-50">
      <Sidebar/>

      <div className="flex-1 flex flex-col w-full min-w-0">
        <Header/>

        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="min-h-full flex items-center justify-center">
            <div className="w-full max-w-3xl mx-auto">

              <div className="bg-white rounded-2xl shadow-lg border border-gray-100">

                <div className="px-8 pt-8 pb-4 border-b border-gray-100">
                  <h2 className="text-2xl font-bold text-gray-800">
                    Create Store Manager
                  </h2>
                  <p className="text-gray-500 text-sm mt-1">
                    Role is automatically assigned
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="px-8 py-6">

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

                  {/* ✅ ROLE DISPLAY */}
                  <div className="mb-8">
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Role
                    </label>
                    <input
                      type="text"
                      value="Store Manager"
                      disabled
                      className="w-full px-4 py-3 rounded-xl bg-gray-100"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-orange-500 to-orange-600"
                  >
                    Register Store Manager
                  </button>

                </form>

                <div className="px-8 py-4 border-t border-gray-100 text-center">
                  <p className="text-xs text-gray-400">
                    All fields are required • User will receive a welcome email
                  </p>
                </div>

              </div>

            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default StoreManager;