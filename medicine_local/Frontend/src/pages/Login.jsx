
import { useNavigate } from "react-router-dom"
import { useState } from "react"
import { jwtDecode } from "jwt-decode"

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Please fill all fields")
      return
    }

    setLoading(true)

    try {
      // ✅ Try both APIs - First hospital-team, then auth
      const tryLogin = async (url) => {
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email, password })
        });

        if (res.ok) {
          return await res.json();
        }
        return null;
      };

      // 👉 First try hospital team login
      let data = await tryLogin("http://localhost:5000/api/hospital-team/login");

      // 👉 If failed, try main auth login
      if (!data) {
        data = await tryLogin("http://localhost:5000/api/auth/login");
      }

      if (!data || !data.token) {
        alert("Login failed - Invalid credentials")
        setLoading(false)
        return
      }

      // ✅ Save token
      localStorage.setItem("token", data.token)

      // ✅ Get role - from user object first, then from token
      let role = data.user?.role

      if (!role) {
        try {
          const decoded = jwtDecode(data.token)
          role = decoded.role
        } catch (e) {
          console.error("Token decode failed", e)
        }
      }

      // ✅ Save user to localStorage if available
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user))
        
        // ✅ Extract and save hospitalId if present
        if (data.user.hospitalId) {
          localStorage.setItem("hospitalId", data.user.hospitalId)
        }
      } else {
        // Try to get hospitalId from token if not in user object
        try {
          const decoded = jwtDecode(data.token)
          if (decoded.hospitalId) {
            localStorage.setItem("hospitalId", decoded.hospitalId)
          }
        } catch (e) {}
      }

      console.log("Login Successful, Role:", role)

      // ✅ Normalize role (handle both uppercase and lowercase)
      const normalizedRole = role?.toUpperCase()?.trim()

      // ✅ Role-based redirect (complete list from both versions)
      if (normalizedRole === "HOSPITAL_ADMIN") {
        navigate("/dashboard")
      } else if (normalizedRole === "MEDICAL_SUPERINTENDENT") {
        navigate("/ms-dashboard")
      } else if (normalizedRole === "STORE_MANAGER") {
        navigate("/store-dashboard")
      } else if (normalizedRole === "PHARMACIST") {
        navigate("/pharma-dashboard")
      } else if (normalizedRole === "AUDITOR") {
        navigate("/audit-dashboard")
      } else if (normalizedRole === "DISTRICT_ADMIN") {
        navigate("/district")
      } else if (normalizedRole === "DISTRICT_INVENTORY_MANAGER") {
        navigate("/DistrictInventoryDashboard")
      } else if (normalizedRole === "DISTRICT_APPROVER") {
        navigate("/DistrictApproverDashboard")
      } else if (normalizedRole === "STATE_ADMIN") {
        navigate("/state")
      } else {
        navigate("/dashboard") // fallback
      }

      alert("Login Successful ✅")

    } catch (err) {
      console.error("Login error:", err)
      alert("Server Error ❌")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-screen flex">

      {/* LEFT SIDE */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white flex-col justify-center items-center p-12 relative overflow-hidden">
        <img
          src="/Medi2.png"
          className="w-48 h-48 object-contain mb-8"
          alt="Logo"
        />
        <h1 className="text-5xl font-bold mb-4 text-center">
          Hospital Medicine
        </h1>
        <h2 className="text-3xl text-green-400 mb-6 text-center">
          Inventory Management System
        </h2>
        <p className="text-gray-300 text-center max-w-md leading-relaxed text-lg">
          Manage medicine stock, track inventory, monitor transfers and control hospital supply easily with a centralized system.
        </p>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex-1 flex justify-center items-center bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-10">

            <h2 className="text-3xl font-bold text-center mb-8">
              Welcome Back
            </h2>

            {/* EMAIL */}
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl mb-4 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
            />

            {/* PASSWORD */}
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              className="w-full p-3 border border-gray-300 rounded-xl mb-4 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
            />

            <p
              onClick={() => navigate("/forgot-password")}
              className="text-right text-sm text-blue-600 cursor-pointer mb-4 hover:text-blue-700"
            >
              Forgot Password?
            </p>

            <button
              type="button"
              onClick={handleLogin}
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white py-3 rounded-xl text-lg font-semibold transition duration-200"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

            {/* REGISTER LINK */}
            <p className="text-center mt-6 text-sm text-gray-600">
              Don't have an account?
              <span
                onClick={() => navigate("/register")}
                className="text-green-600 ml-1 cursor-pointer font-semibold hover:text-green-700"
              >
                Register
              </span>
            </p>

          </div>
        </div>
      </div>

    </div>
  )
}

export default Login










//--------------------------------------------------------------------------------
