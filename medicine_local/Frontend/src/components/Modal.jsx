function Modal({ isOpen, onClose, children, title = "Modal Title", subtitle = "" }) {
  if (!isOpen) return null

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        backdropFilter: "blur(4px)"
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: "24px",
          width: "90%",
          maxWidth: "1000px",
          maxHeight: "85vh",
          overflow: "auto",
          boxShadow: "0 20px 40px rgba(0,0,0,0.15)",
          animation: "modalFadeIn 0.2s ease"
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: "24px 32px",
            borderBottom: "1px solid #f0f4f8",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            position: "sticky",
            top: 0,
            background: "#fff",
            zIndex: 10
          }}
        >
          <div>
            <h2
              style={{
                fontSize: "22px",
                fontWeight: "800",
                color: "#1a2a3a",
                margin: 0,
                letterSpacing: "-0.3px"
              }}
            >
              {title}
            </h2>
            {subtitle && (
              <p
                style={{
                  fontSize: "13px",
                  color: "#8a9aaa",
                  marginTop: "6px",
                  marginBottom: 0
                }}
              >
                {subtitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "10px",
              background: "#f5f7fa",
              border: "none",
              cursor: "pointer",
              fontSize: "18px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.2s",
              color: "#64748b"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#eef2f6"
              e.currentTarget.style.color = "#e68a5e"
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "#f5f7fa"
              e.currentTarget.style.color = "#64748b"
            }}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: "24px 32px" }}>
          {children}
        </div>

        {/* Footer - Optional, only shows if you pass footer prop */}
        <style>{`
          @keyframes modalFadeIn {
            from {
              opacity: 0;
              transform: scale(0.95);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }
        `}</style>
      </div>
    </div>
  )
}

export default Modal