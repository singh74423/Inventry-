import { FaArrowDown, FaArrowUp } from "react-icons/fa"

function TransferCard({ type = "incoming", count = 0, loading = false, onClick }) {
  const isIncoming = type === "incoming"

  const config = {
    title: isIncoming ? "INCOMING TRANSFERS" : "OUTGOING TRANSFERS",
    color: isIncoming ? "#4caf50" : "#2196f3",
    gradient: isIncoming
      ? "linear-gradient(135deg, #4caf50 0%, #66bb6a 100%)"
      : "linear-gradient(135deg, #2196f3 0%, #42a5f5 100%)",
    icon: isIncoming ? <FaArrowDown size={20} color="#fff" /> : <FaArrowUp size={20} color="#fff" />,
    subText: isIncoming ? "📥 Stock coming in" : "📤 Stock going out"
  }

  return (
    <div
      onClick={onClick}
      style={{
        background: "#fff",
        borderRadius: 20,
        padding: "24px",
        border: "1px solid #e8f0fe",
        cursor: "pointer",
        transition: "transform 0.2s"
      }}
      onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-4px)")}
      onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
    >
      {/* Icon */}
      <div style={{ marginBottom: 16 }}>
        <div
          style={{
            width: 48,
            height: 48,
            background: config.gradient,
            borderRadius: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          {config.icon}
        </div>
      </div>

      {/* Title */}
      <div
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: "#8a9aaa",
          marginBottom: 8
        }}
      >
        {config.title}
      </div>

      {/* Count */}
      <div
        style={{
          fontSize: 42,
          fontWeight: 800,
          color: config.color,
          marginBottom: 4
        }}
      >
        {loading ? "..." : count}
      </div>

      {/* Subtext */}
      <div style={{ fontSize: 12, color: config.color }}>
        {config.subText}
      </div>
    </div>
  )
}

export default TransferCard