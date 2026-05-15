import { useState } from "react"

function AddTransfer() {
  const [medicine, setMedicine] = useState("")
  const [toHospital, setToHospital] = useState("")
  const [quantity, setQuantity] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess(false)

    try {
      const res = await fetch("http://localhost:5000/api/transfers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ medicine, toHospital, quantity }),
      })

      const data = await res.json()

      if (!res.ok) throw new Error(data.message || "Transfer failed")

      setSuccess(true)
      setMedicine("")
      setToHospital("")
      setQuantity("")
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>

        {/* Header */}
        <div style={styles.cardHeader}>
          <div style={styles.iconWrap}>
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#f97316" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </div>
          <div>
            <h2 style={styles.title}>Add Transfer</h2>
            <p style={styles.subtitle}>Transfer medicine stock to a hospital</p>
          </div>
        </div>

        <div style={styles.divider} />

        {/* Success Banner */}
        {success && (
          <div style={styles.successBox}>
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#4ade80" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            Transfer created successfully!
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div style={styles.errorBox}>
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#f87171" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={styles.form}>

          {/* Medicine ID */}
          <div style={styles.fieldGroup}>
            <label style={styles.label}>MEDICINE ID</label>
            <div style={styles.inputWrap}>
              <svg style={styles.inputIcon} width="15" height="15" fill="none" viewBox="0 0 24 24"
                stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2
                  M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <input
                style={styles.input}
                placeholder="e.g. MED001"
                value={medicine}
                onChange={(e) => setMedicine(e.target.value)}
                required
                onFocus={(e) => Object.assign(e.target.style, styles.inputFocus)}
                onBlur={(e) => Object.assign(e.target.style, { borderColor: "#1e2d45", boxShadow: "none" })}
              />
            </div>
          </div>

          {/* To Hospital ID */}
          <div style={styles.fieldGroup}>
            <label style={styles.label}>TO HOSPITAL ID</label>
            <div style={styles.inputWrap}>
              <svg style={styles.inputIcon} width="15" height="15" fill="none" viewBox="0 0 24 24"
                stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5
                  m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2
                  a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <input
                style={styles.input}
                placeholder="e.g. HOSP042"
                value={toHospital}
                onChange={(e) => setToHospital(e.target.value)}
                required
                onFocus={(e) => Object.assign(e.target.style, styles.inputFocus)}
                onBlur={(e) => Object.assign(e.target.style, { borderColor: "#1e2d45", boxShadow: "none" })}
              />
            </div>
          </div>

          {/* Quantity */}
          <div style={styles.fieldGroup}>
            <label style={styles.label}>QUANTITY</label>
            <div style={styles.inputWrap}>
              <svg style={styles.inputIcon} width="15" height="15" fill="none" viewBox="0 0 24 24"
                stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
              </svg>
              <input
                style={styles.input}
                placeholder="e.g. 50"
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
                onFocus={(e) => Object.assign(e.target.style, styles.inputFocus)}
                onBlur={(e) => Object.assign(e.target.style, { borderColor: "#1e2d45", boxShadow: "none" })}
              />
            </div>
          </div>

          {/* Info box */}
          <div style={styles.infoBox}>
            <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="#60a5fa" strokeWidth="2"
              style={{ flexShrink: 0, marginTop: "1px" }}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Stock will be deducted from central inventory and allocated to the selected hospital.</span>
          </div>

          {/* Actions */}
          <div style={styles.actions}>
            <button
              type="button"
              style={styles.btnSecondary}
              onClick={() => { setMedicine(""); setToHospital(""); setQuantity(""); setError(""); setSuccess(false) }}
              onMouseEnter={(e) => e.target.style.borderColor = "#f97316"}
              onMouseLeave={(e) => e.target.style.borderColor = "#1e2d45"}
            >
              Clear
            </button>

            <button
              type="submit"
              style={{ ...styles.btnPrimary, opacity: loading ? 0.7 : 1 }}
              disabled={loading}
              onMouseEnter={(e) => !loading && (e.target.style.background = "#fb923c")}
              onMouseLeave={(e) => e.target.style.background = "#f97316"}
            >
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"
                    style={{ animation: "spin 0.8s linear infinite" }}>
                    <path strokeLinecap="round" d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83
                    M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                  </svg>
                  Creating…
                </span>
              ) : (
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  Create Transfer
                </span>
              )}
            </button>
          </div>

        </form>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
      `}</style>
    </div>
  )
}

// ─── Styles ────────────────────────────────────────────────────────────────────
const styles = {
  page: {
    minHeight: "100vh",
    background: "#0a0e1a",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    padding: "32px",
    fontFamily: "'DM Sans', sans-serif",
  },
  card: {
    background: "#111827",
    border: "1px solid #1e2d45",
    borderRadius: "14px",
    padding: "28px",
    width: "100%",
    maxWidth: "520px",
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    marginBottom: "20px",
  },
  iconWrap: {
    width: "44px",
    height: "44px",
    borderRadius: "10px",
    background: "rgba(249,115,22,0.12)",
    border: "1px solid rgba(249,115,22,0.2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "1.2rem",
    fontWeight: 800,
    color: "#e8edf5",
    margin: 0,
  },
  subtitle: {
    fontSize: "0.8rem",
    color: "#7a8ba3",
    margin: "2px 0 0",
  },
  divider: {
    borderTop: "1px solid #1e2d45",
    margin: "0 0 22px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
  },
  label: {
    fontSize: "0.7rem",
    fontWeight: 600,
    color: "#7a8ba3",
    letterSpacing: "0.8px",
  },
  inputWrap: {
    position: "relative",
  },
  inputIcon: {
    position: "absolute",
    left: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#7a8ba3",
    pointerEvents: "none",
  },
  input: {
    width: "100%",
    background: "#1a2236",
    border: "1px solid #1e2d45",
    borderRadius: "8px",
    padding: "11px 14px 11px 36px",
    color: "#e8edf5",
    fontSize: "0.88rem",
    fontFamily: "'DM Sans', sans-serif",
    outline: "none",
    transition: "border 0.15s, box-shadow 0.15s",
  },
  inputFocus: {
    borderColor: "#f97316",
    boxShadow: "0 0 0 3px rgba(249,115,22,0.15)",
  },
  infoBox: {
    background: "rgba(59,130,246,0.07)",
    border: "1px solid rgba(59,130,246,0.18)",
    borderRadius: "8px",
    padding: "11px 14px",
    display: "flex",
    alignItems: "flex-start",
    gap: "9px",
    fontSize: "0.78rem",
    color: "#93c5fd",
    lineHeight: 1.5,
  },
  successBox: {
    background: "rgba(34,197,94,0.08)",
    border: "1px solid rgba(34,197,94,0.2)",
    borderRadius: "8px",
    padding: "11px 14px",
    display: "flex",
    alignItems: "center",
    gap: "9px",
    fontSize: "0.82rem",
    color: "#4ade80",
    marginBottom: "16px",
    fontWeight: 500,
  },
  errorBox: {
    background: "rgba(239,68,68,0.08)",
    border: "1px solid rgba(239,68,68,0.2)",
    borderRadius: "8px",
    padding: "11px 14px",
    display: "flex",
    alignItems: "center",
    gap: "9px",
    fontSize: "0.82rem",
    color: "#f87171",
    marginBottom: "16px",
    fontWeight: 500,
  },
  actions: {
    display: "flex",
    gap: "10px",
    justifyContent: "flex-end",
    marginTop: "4px",
  },
  btnSecondary: {
    background: "transparent",
    border: "1px solid #1e2d45",
    borderRadius: "8px",
    padding: "10px 20px",
    color: "#7a8ba3",
    fontSize: "0.86rem",
    fontWeight: 500,
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    transition: "border 0.15s",
  },
  btnPrimary: {
    background: "#f97316",
    border: "none",
    borderRadius: "8px",
    padding: "10px 22px",
    color: "#fff",
    fontSize: "0.86rem",
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    transition: "background 0.15s, box-shadow 0.15s",
    boxShadow: "0 0 0 0 rgba(249,115,22,0.3)",
  },
}

export default AddTransfer