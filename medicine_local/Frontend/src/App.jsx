import { BrowserRouter, Routes, Route } from "react-router-dom"
import Login from "./pages/Login"
import Register from "./pages/Register"
import Dashboard from "./pages/Dashboard"
import Medicines from "./pages/Medicines"
import Inventory from "./pages/Inventory"
import Hospitals from "./pages/Hospitals"
import Alerts from "./pages/Alerts"
import Reports from "./pages/Reports"
import Settings from "./pages/Settings"
import ProtectedRoute from "./components/ProtectedRoute"
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

// ✅ NEW IMPORTS
import AddTransfer from "./pages/AddTransfer"
import Transfers from "./pages/Transfers"
import DistrictDashboard from "./components/DistrictDashboard"
import HospitalList from "./components/HospitalList";
import Dash from "./pages/Dash"
import MedicalAdmin from "./pages/users/MedicalAdmin"
import MedicalSuperitendent from "./pages/users/MedicalSuperintendent"
import StoreManager from "./pages/users/StoreManager"
import Pharmacist from "./pages/users/Pharmacist"
import Auditor from "./pages/users/Auditor"
import MSDashboard from "./pages/hospital dash/MSDashboard"
import StoreDashboard from "./pages/hospital dash/StoreDashboard"
import PharmaDashboard from "./pages/hospital dash/PharmaDashboard"
import AuditorDashboard from "./pages/hospital dash/AuditDashboard"
import CreateInventoryOfficer from "./pages/DistrictUsers/CreateInventoryOfficer"
import CreateApprover from "./pages/DistrictUsers/CreateApprover"
import DistrictInventoryDashboard from "./pages/District/DistrictInventoryDashboard"
import DistrictApproverDashboard from "./pages/District/DistrictApproverDashboard"
import DistrictUserManagement from "./pages/DistrictUsers/DistrictUserAdmin"
import HospitalsDistrict from "./components/DistrictComponent/Hospitals"
import TransfersDistrict from "./components/DistrictComponent/Transfersdistrict"
import StockOverviewDistrict from "./components/DistrictComponent/StockOverview"
import AlertsDistrict from "./components/DistrictComponent/Alerts"
import ReportsDistrict from "./components/DistrictComponent/Reports"
import PendingApprovals from "./components/DistrictComponent/PendingApprovals"
import TransferDecisions from "./components/DistrictComponent/TransferDecisions"
import ApprovalHistory from "./components/DistrictComponent/ApprovalHistory"
import DistrictView from "./components/DistrictComponent/DistrictView"
import DistrictSettings from "./components/DistrictComponent/DistrictSettings"


function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Dashbord */}
        {/* <Route path="/district" element={<DistrictDashboard />} /> */}
        {/* <Route
          path="/district"
          element={
            <ProtectedRoute>
              <DistrictDashboard />
            </ProtectedRoute>
          }


        /> */}

           <Route
    path="/district"
    element={
      <ProtectedRoute>
        <DistrictDashboard />
      </ProtectedRoute>
    }
  />
          


        <Route
          path="/district/hospitals/:id"
          element={
            <ProtectedRoute>
              <HospitalList />
            </ProtectedRoute>
          }
        />

<Route path="/users/medical-Admin" element={<MedicalAdmin/>} />
        <Route path="/users/medical-superintendent" element={<MedicalSuperitendent/>} />
   <Route path="/users/store-manager" element={<StoreManager/>} />
<Route path="/users/pharmacist" element={<Pharmacist/>} />
<Route path="/users/auditor" element={<Auditor/>} />

{/* role-wise */}


<Route path="/ms-dashboard" element={<MSDashboard/>} />
<Route path="/store-dashboard" element={<StoreDashboard/>} />
<Route path="/pharma-dashboard" element={<PharmaDashboard/>} />
<Route path="/audit-dashboard" element={<AuditorDashboard/>} />

{/* District user */}
<Route path="/district/users/inventory-officer" element={<CreateInventoryOfficer/>} />
<Route path="/district/users/approver" element={<CreateApprover/>} />
<Route path="/district/users/district-admin" element={<DistrictUserManagement/>} />

{/* SIDE BAR OF DISTRCIT */}
{/* district sidebar  pages*/}
<Route path="/district/hospitals" element={<HospitalsDistrict/>} />
<Route path="/district/transfers" element={<TransfersDistrict/>} />
<Route path="/district/stock-overview" element={<StockOverviewDistrict/>} />
<Route path="/district/alerts" element={<AlertsDistrict/>} />
<Route path="/district/reports" element={<ReportsDistrict/>} />
<Route path="/district/reports" element={<ReportsDistrict/>} />
<Route path="/district-approver/pending-approvals" element={<PendingApprovals/>} />
<Route path="/district-approver/transfer-decisions" element={<TransferDecisions/>} />
<Route path="/district-approver/approval-history" element={<ApprovalHistory/>} />
<Route path="/district-approver/alerts" element={<AlertsDistrict/>} />
<Route path="/district-approver/district-view" element={<DistrictView/>} />
<Route path="/district/settings" element={<DistrictSettings/>} />
<Route path="/district/transfers" element={<TransfersDistrict/>} />
{/* district users form */}
<Route path="/district/users/inventory-officer" element={<CreateInventoryOfficer/>} />
<Route path="/district/users/approver" element={<CreateApprover/>} />
<Route path="/district/users/district-admin" element={<DistrictUserManagement/>} />




        {/* AUTH ROUTES */}

        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* PROTECTED ROUTES */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              {/* <Dashboard /> */}
              <Dash />
            </ProtectedRoute>
          }
        />

        <Route
          path="/medicines"
          element={
            <ProtectedRoute>
              <Medicines />
            </ProtectedRoute>
          }
        />

        <Route
          path="/inventory"
          element={
            <ProtectedRoute>
              <Inventory />
            </ProtectedRoute>
          }
        />

        {/* ❌ OLD TRANSFER REMOVED */}
        {/* <Route path="/transfer" ... /> */}

        {/* ✅ NEW TRANSFER ROUTES */}

        <Route
          path="/transfers"
          element={
            <ProtectedRoute>
              <Transfers />
            </ProtectedRoute>
          }
        />


{/* //district dashboard */}
<Route
  path="/DistrictInventoryDashboard"
  element={
    <ProtectedRoute allowedRoles={["DISTRICT_INVENTORY_MANAGER"]}>
      <DistrictInventoryDashboard/>
    </ProtectedRoute>
  }
/>

<Route
  path="/DistrictApproverDashboard"
  element={
    <ProtectedRoute allowedRoles={["DISTRICT_APPROVER"]}>
      <DistrictApproverDashboard />
    </ProtectedRoute>
  }
/>




        <Route
          path="/hospitals"
          element={
            <ProtectedRoute>
              <Hospitals />
            </ProtectedRoute>
          }
        />

        <Route
          path="/alerts"
          element={
            <ProtectedRoute>
              <Alerts />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <Reports />
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  )
}

export default App