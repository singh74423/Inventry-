import { useState } from "react";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";

function MedicalSuperitendent() {

  const userData = JSON.parse(localStorage.getItem("user"));

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phoneNumber: "",
    role: "MEDICAL_SUPERINTENDENT", // ✅ SAME AS BACKEND
    hospitalId: userData?.hospitalId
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
        body: JSON.stringify(formData) // ✅ CLEAN
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "User creation failed ❌");
        return;
      }

      alert("User Created Successfully ✅");

      // ✅ reset
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        phoneNumber: "",
        role: "MEDICAL_SUPERINTENDENT",
        hospitalId: userData?.hospitalId
      });

    } catch (err) {
      console.log(err);
      alert("Server error ❌");
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar/>

      <div className="flex-1">
        <Header/>

        <div className="p-8 flex justify-center">
          <div className="bg-white p-8 rounded-xl shadow w-full max-w-2xl">

            <h2 className="text-2xl font-bold mb-6">
              Create Medical Superintendent
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">

              <input
                type="text"
                name="firstName"
                placeholder="First Name"
                value={formData.firstName}
                onChange={handleChange}
                className="w-full p-3 border rounded"
                required
              />

              <input
                type="text"
                name="lastName"
                placeholder="Last Name"
                value={formData.lastName}
                onChange={handleChange}
                className="w-full p-3 border rounded"
                required
              />

              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                className="w-full p-3 border rounded"
                required
              />

              <input
                type="tel"
                name="phoneNumber"
                placeholder="Phone Number"
                value={formData.phoneNumber}
                onChange={handleChange}
                className="w-full p-3 border rounded"
                required
              />

              <input
                type="password"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                className="w-full p-3 border rounded"
                required
              />

              <input
                type="text"
                value="Medical Superintendent"
                disabled
                className="w-full p-3 bg-gray-100 rounded"
              />

              <button
                type="submit"
                className="w-full bg-orange-500 text-white p-3 rounded"
              >
                Create User
              </button>

            </form>

          </div>
        </div>
      </div>
    </div>
  );
}

export default MedicalSuperitendent;