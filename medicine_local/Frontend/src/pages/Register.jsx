import { useState } from "react"
import { useNavigate } from "react-router-dom"

function Register(){

const navigate = useNavigate()

const [form,setForm] = useState({
  name:"",
  email:"",
  password:"",
  role:"",
  stateId:"",
  districtId:"",
  hospitalId:""
})

const handleChange = (e)=>{
  setForm({...form,[e.target.name]:e.target.value})
}

const handleRegister = async ()=>{

  if(!form.name || !form.email || !form.password || !form.role){
    alert("Please fill required fields")
    return
  }

  try {

    const res = await fetch("http://localhost:5000/api/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        stateId: form.stateId || undefined,
        districtId: form.districtId || undefined,
        hospitalId: form.hospitalId || undefined
      })
    })

    const data = await res.json()

    console.log("RESPONSE:", data)

    if(!res.ok){
      alert(data.message || "Registration failed ❌")
      return
    }

    alert("User Registered Successfully ✅")

    navigate("/")

  } catch (err) {
    console.log("ERROR:", err)
    alert("Server error ❌")
  }

}

return(

<div className="h-screen flex justify-center items-center bg-gray-100">

<div className="bg-white p-10 rounded-xl shadow-xl w-[420px]">

<h2 className="text-3xl font-bold text-center mb-6">
Register User
</h2>

<input
name="name"
placeholder="Full Name"
onChange={handleChange}
className="border p-3 w-full mb-4 rounded"
/>

<input
name="email"
placeholder="Email"
onChange={handleChange}
className="border p-3 w-full mb-4 rounded"
/>

<input
type="password"
name="password"
placeholder="Password"
onChange={handleChange}
className="border p-3 w-full mb-4 rounded"
/>

{/* ROLE */}

<select
name="role"
onChange={handleChange}
className="border p-3 w-full mb-4 rounded"
>
<option value="">Select Role</option>
<option value="central_admin">Central Admin</option>
<option value="state_admin">State Admin</option>
<option value="district_admin">District Admin</option>
<option value="hospital_admin">Hospital Admin</option>
<option value="pharmacist">Pharmacist</option>
</select>


{/* STATE */}

{form.role !== "central_admin" && form.role !== "" && (

<input
name="stateId"
placeholder="State ID"
onChange={handleChange}
className="border p-3 w-full mb-4 rounded"
/>

)}


{/* DISTRICT */}

{(form.role === "district_admin" || form.role === "hospital_admin" || form.role === "pharmacist") && (

<input
name="districtId"
placeholder="District ID"
onChange={handleChange}
className="border p-3 w-full mb-4 rounded"
/>

)}


{/* HOSPITAL */}

{(form.role === "hospital_admin" || form.role === "pharmacist") && (

<input
name="hospitalId"
placeholder="Hospital ID"
onChange={handleChange}
className="border p-3 w-full mb-4 rounded"
/>

)}

<button
onClick={handleRegister}
className="bg-green-700 text-white p-3 w-full rounded-lg"
>
Register
</button>

<p className="text-center mt-4 text-sm">

Already have account?

<span
onClick={()=>navigate("/")}
className="text-green-600 cursor-pointer ml-1"
>
Login
</span>

</p>

</div>

</div>

)

}

export default Register