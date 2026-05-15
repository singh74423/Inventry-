import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

function ResetPassword() {

  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async () => {

    // ✅ validation
    if (!password || !confirmPassword) {
      alert("All fields required ❌");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match ❌");
      return;
    }

    try {

      // 🔥 TRY HOSPITAL TEAM API FIRST
      let res = await fetch("http://localhost:5000/api/hospital-team/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          token,
          password
        })
      });

      let data = await res.json();

      // 🔥 अगर fail हुआ → auth API try करो
      if (!res.ok) {

        res = await fetch(`http://localhost:5000/api/auth/reset-password/${token}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ password })
        });

        data = await res.json();
      }

      // ❌ अगर दोनों fail
      if (!res.ok) {
        alert(data.message || "Reset failed ❌");
        return;
      }

      // ✅ SUCCESS
      alert("Password reset successfully ✅");
      navigate("/login");

    } catch (err) {
      console.log(err);
      alert("Server error ❌");
    }
  };

  return (
    <div className="h-screen flex justify-center items-center bg-gray-100">

      <div className="bg-white p-8 rounded-xl shadow-xl w-[400px]">

        <h2 className="text-2xl font-bold mb-4 text-center">
          Reset Password
        </h2>

        {/* NEW PASSWORD */}
        <input
          type="password"
          placeholder="Enter new password"
          value={password}
          onChange={(e)=>setPassword(e.target.value)}
          className="border p-3 w-full mb-4 rounded"
        />

        {/* CONFIRM PASSWORD */}
        <input
          type="password"
          placeholder="Confirm password"
          value={confirmPassword}
          onChange={(e)=>setConfirmPassword(e.target.value)}
          className="border p-3 w-full mb-4 rounded"
        />

        <button
          onClick={handleSubmit}
          className="bg-green-600 text-white w-full p-3 rounded"
        >
          Submit
        </button>

      </div>

    </div>
  );
}

export default ResetPassword;












// import { useParams, useNavigate } from "react-router-dom";
// import { useState } from "react";

// function ResetPassword() {

//   const { token } = useParams();
//   const navigate = useNavigate();

//   const [password, setPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");

//   const handleSubmit = async () => {

//     // ✅ validation
//     if(password !== confirmPassword){
//       alert("Passwords do not match ❌");
//       return;
//     }

//     const res = await fetch(`http://localhost:5000/api/auth/reset-password/${token}`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json"
//       },
//       body: JSON.stringify({ password })
//     });

//     const data = await res.json();

//     alert(data.message);

//     if(res.ok){
//       navigate("/login");
//     }
//   };

//   return (
//     <div className="h-screen flex justify-center items-center">
//       <div className="bg-white p-6 rounded-xl shadow-md w-80">

//         <h2 className="text-xl mb-4">Reset Password</h2>

//         {/* NEW PASSWORD */}
//         <input
//           type="password"
//           placeholder="Enter New Password"
//           value={password}
//           onChange={(e)=>setPassword(e.target.value)}
//           className="w-full p-2 border mb-3"
//         />

//         {/* CONFIRM PASSWORD */}
//         <input
//           type="password"
//           placeholder="Confirm Password"
//           value={confirmPassword}
//           onChange={(e)=>setConfirmPassword(e.target.value)}
//           className="w-full p-2 border mb-3"
//         />

//         <button
//           onClick={handleSubmit}
//           className="w-full bg-green-600 text-white py-2"
//         >
//           Reset Password
//         </button>

//       </div>
//     </div>
//   );
// }

// export default ResetPassword;