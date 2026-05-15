import { useState } from "react";

function ForgotPassword() {

  const [email, setEmail] = useState("");

  const handleSubmit = async () => {
    const res = await fetch("http://localhost:5000/api/auth/forgot-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email })
    });

    const data = await res.json();

    alert(data.message);
    console.log(data.resetLink); // 👈 yahi link use hogi
  };

  return (
    <div className="h-screen flex justify-center items-center">
      <div className="bg-white p-6 rounded-xl shadow-md w-80">
        <h2 className="text-xl mb-4">Forgot Password</h2>

        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
          className="w-full p-2 border mb-3"
        />

        <button
          onClick={handleSubmit}
          className="w-full bg-blue-600 text-white py-2"
        >
          Send Reset Link
        </button>
      </div>
    </div>
  );
}

export default ForgotPassword;