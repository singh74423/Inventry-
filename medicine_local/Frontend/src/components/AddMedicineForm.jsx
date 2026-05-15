import { useState } from "react"

function AddMedicineForm({ onAdd }) {

  const [formData, setFormData] = useState({
    medicineCode: "",
    medicineName: "",
    genericName: "",
    brandName: "",
    category: "",
    dosageForm: "",
    strength: "",
    unitOfMeasure: "",
    packSize: "",
    minStockLevel: "",
    reorderLevel: "",
    maxStockLevel: ""
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onAdd(formData)
  }

  const inputStyle = {
    padding: "12px 14px",
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
    fontSize: "13px",
    outline: "none",
    width: "100%",
    background: "#fff",
    transition: "all 0.2s",
    fontFamily: "'Inter', 'DM Sans', sans-serif"
  }

  const labelStyle = {
    fontSize: "12px",
    fontWeight: "600",
    color: "#334155",
    marginBottom: "6px",
    display: "block",
    letterSpacing: "0.3px"
  }

  const sectionTitleStyle = {
    fontSize: "14px",
    fontWeight: "700",
    color: "#1a2a3a",
    marginBottom: "16px",
    paddingBottom: "8px",
    borderBottom: "2px solid #e68a5e",
    display: "inline-block"
  }

  return (
    <form onSubmit={handleSubmit} style={{ padding: "8px 0" }}>
      
      {/* Section 1: Basic Information */}
      <div style={{ marginBottom: "24px" }}>
        <h3 style={sectionTitleStyle}>Basic Information</h3>
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "16px",
          marginTop: "16px"
        }}>
          <div>
            <label style={labelStyle}>Medicine Code *</label>
            <input
              style={inputStyle}
              name="medicineCode"
              placeholder="e.g., MED001"
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label style={labelStyle}>Medicine Name *</label>
            <input
              style={inputStyle}
              name="medicineName"
              placeholder="e.g., Paracetamol"
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label style={labelStyle}>Generic Name</label>
            <input
              style={inputStyle}
              name="genericName"
              placeholder="e.g., Acetaminophen"
              onChange={handleChange}
            />
          </div>
          <div>
            <label style={labelStyle}>Brand Name</label>
            <input
              style={inputStyle}
              name="brandName"
              placeholder="e.g., Crocin, Dolo"
              onChange={handleChange}
            />
          </div>
        </div>
      </div>

      {/* Section 2: Classification */}
      <div style={{ marginBottom: "24px" }}>
        <h3 style={sectionTitleStyle}>Classification</h3>
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "16px",
          marginTop: "16px"
        }}>
          <div>
            <label style={labelStyle}>Category</label>
            <input
              style={inputStyle}
              name="category"
              placeholder="e.g., Antibiotic, Analgesic"
              onChange={handleChange}
            />
          </div>
          <div>
            <label style={labelStyle}>Dosage Form</label>
            <input
              style={inputStyle}
              name="dosageForm"
              placeholder="e.g., Tablet, Capsule, Syrup"
              onChange={handleChange}
            />
          </div>
        </div>
      </div>

      {/* Section 3: Specifications */}
      <div style={{ marginBottom: "24px" }}>
        <h3 style={sectionTitleStyle}>Specifications</h3>
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "16px",
          marginTop: "16px"
        }}>
          <div>
            <label style={labelStyle}>Strength</label>
            <input
              style={inputStyle}
              name="strength"
              placeholder="e.g., 500mg, 250mg/5ml"
              onChange={handleChange}
            />
          </div>
          <div>
            <label style={labelStyle}>Unit of Measure</label>
            <input
              style={inputStyle}
              name="unitOfMeasure"
              placeholder="e.g., mg, ml, tablet"
              onChange={handleChange}
            />
          </div>
          <div>
            <label style={labelStyle}>Pack Size</label>
            <input
              style={inputStyle}
              name="packSize"
              placeholder="e.g., 10 tablets/strip"
              onChange={handleChange}
            />
          </div>
        </div>
      </div>

      {/* Section 4: Stock Levels */}
      <div style={{ marginBottom: "24px" }}>
        <h3 style={sectionTitleStyle}>Stock Management</h3>
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "16px",
          marginTop: "16px"
        }}>
          <div>
            <label style={labelStyle}>Min Stock Level</label>
            <input
              style={inputStyle}
              name="minStockLevel"
              type="number"
              placeholder="e.g., 50"
              onChange={handleChange}
            />
          </div>
          <div>
            <label style={labelStyle}>Reorder Level</label>
            <input
              style={inputStyle}
              name="reorderLevel"
              type="number"
              placeholder="e.g., 100"
              onChange={handleChange}
            />
          </div>
          <div>
            <label style={labelStyle}>Max Stock Level</label>
            <input
              style={inputStyle}
              name="maxStockLevel"
              type="number"
              placeholder="e.g., 500"
              onChange={handleChange}
            />
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        style={{
          width: "100%",
          background: "linear-gradient(135deg, #e68a5e 0%, #e89b6e 100%)",
          color: "#fff",
          padding: "12px 20px",
          border: "none",
          borderRadius: "10px",
          fontWeight: "700",
          fontSize: "14px",
          cursor: "pointer",
          marginTop: "16px",
          transition: "all 0.2s",
          fontFamily: "'Inter', 'DM Sans', sans-serif",
          boxShadow: "0 2px 8px rgba(230,138,94,0.3)"
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "translateY(-2px)"
          e.currentTarget.style.boxShadow = "0 4px 12px rgba(230,138,94,0.4)"
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "translateY(0)"
          e.currentTarget.style.boxShadow = "0 2px 8px rgba(230,138,94,0.3)"
        }}
      >
        + Save Medicine
      </button>
    </form>
  )
}

export default AddMedicineForm