import Header from "../components/Header"
import Sidebar from "../components/Sidebar"

function Settings() {
  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <div style={{ flex: 1, background: "#fefaf7", minHeight: "100vh" }}>
        <Header />
        <div style={{ padding: "32px 40px" }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: "#1a1a1a" }}>Settings</h1>
          <p style={{ color: "#666", marginTop: 8 }}>Configure your application settings</p>
        </div>
      </div>
    </div>
  )
}

export default Settings