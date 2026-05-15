import React from 'react'
import Dashboard from './Dashboard'
import DistrictDashboard from '../components/DistrictDashboard'
import MSDashboard from './hospital dash/MSDashboard'
import StoreDashboard from './hospital dash/StoreDashboard'
import PharmaDashboard from './hospital dash/PharmaDashboard'
import AuditorDashboard from './hospital dash/AuditDashboard'


function Dash() {

  const user = JSON.parse(localStorage.getItem("user"))   
  const token = localStorage.getItem("token")

    const role = user?.role?.toLowerCase()

  return (
    <div>

      {/* existing */}
      {role === "district_admin" && <DistrictDashboard />}
      {role === "hospital_admin" && <Dashboard />}

      {/* 🔥 new sub roles */}
      {role === "MEDICAL_SUPERINTENDENT" && <MSDashboard />}
      {role === "STORE_MANAGER" && <StoreDashboard />}
      {role === "PHARMACIST" && <PharmaDashboard />}
      {role === "AUDITOR" && <AuditorDashboard />}

    </div>
  )
}

export default Dash





















// import React from 'react'
// import Dashboard from './Dashboard'
// import DistrictDashboard from '../components/DistrictDashboard'



// function Dash() {

//   const user = JSON.parse(localStorage.getItem("user"))   
//   const token = localStorage.getItem("token")

//   const role = user?.role  


//   return (
//     <div>

    
//       {role === "district_admin" && <DistrictDashboard />}
//       {role === "hospital_admin" && <Dashboard />}

//     </div>
//   )
// }

// export default Dash