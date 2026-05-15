import { useState, useEffect } from "react"
import { FaSearch, FaBell, FaEnvelope, FaChevronDown, FaBars, FaTimes } from "react-icons/fa"

function Header({ toggleSidebar }) {
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [user, setUser] = useState(null)
  const [notifications, setNotifications] = useState([])
  const [showAlert, setShowAlert] = useState(false)
  const [alertMessage, setAlertMessage] = useState("")

  // Load user data from localStorage on component mount
  useEffect(() => {
    const loadUserData = () => {
      try {
        const userData = localStorage.getItem("user")
        if (userData) {
          setUser(JSON.parse(userData))
        } else {
          // Fallback data if no user in localStorage
          setUser({
            name: "Admin User",
            email: "admin@medicitrack.com"
          })
        }
      } catch (error) {
        console.error("Error loading user data:", error)
        setUser({
          name: "Admin User",
          email: "admin@medicitrack.com"
        })
      }
    }
    
    loadUserData()
    
    // Load notifications from localStorage or use default
    const loadNotifications = () => {
      const savedNotifications = localStorage.getItem("notifications")
      if (savedNotifications) {
        setNotifications(JSON.parse(savedNotifications))
      } else {
        // Default notifications
        const defaultNotifications = [
          { id: 1, title: "Stock Alert", message: "Paracetamol running low (Only 50 units left)", time: "5 min ago", color: "#e68a5e", read: false },
          { id: 2, title: "Transfer Approved", message: "Amoxicillin to Hospital D has been approved", time: "1 hour ago", color: "#7cb342", read: false },
          { id: 3, title: "Expiry Warning", message: "12 medicines expiring in next 30 days", time: "3 hours ago", color: "#e89b6e", read: false },
          { id: 4, title: "New Order Received", message: "City Hospital placed an order for 500 units", time: "5 hours ago", color: "#4299e1", read: true }
        ]
        setNotifications(defaultNotifications)
        localStorage.setItem("notifications", JSON.stringify(defaultNotifications))
      }
    }
    
    loadNotifications()
  }, [])

  // Show alert function
  const showAlertMessage = (message, type = "success") => {
    setAlertMessage(message)
    setShowAlert(true)
    setTimeout(() => {
      setShowAlert(false)
    }, 3000)
  }

  // Fixed logout function
  const handleLogout = () => {
    try {
      // Clear all localStorage items
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      localStorage.removeItem("userData")
      
      // Show logout message
      showAlertMessage("Logged out successfully!", "success")
      
      // Redirect to login page after short delay
      setTimeout(() => {
        window.location.href = "/login"
      }, 500)
    } catch (error) {
      console.error("Logout error:", error)
      showAlertMessage("Error logging out!", "error")
    }
  }

  // Mark notification as read
  const markAsRead = (notificationId) => {
    const updatedNotifications = notifications.map(notif =>
      notif.id === notificationId ? { ...notif, read: true } : notif
    )
    setNotifications(updatedNotifications)
    localStorage.setItem("notifications", JSON.stringify(updatedNotifications))
    showAlertMessage("Notification marked as read", "info")
  }

  // Get unread count
  const getUnreadCount = () => {
    return notifications.filter(notif => !notif.read).length
  }

  // Get user initials
  const getUserInitials = () => {
    if (user?.name) {
      return user.name.charAt(0).toUpperCase()
    }
    return "U"
  }

  // Handle profile menu actions
  const handleProfileAction = (action) => {
    setShowProfileMenu(false)
    switch(action) {
      case "profile":
        showAlertMessage("Profile page coming soon!", "info")
        break
      case "settings":
        showAlertMessage("Settings page coming soon!", "info")
        break
      case "theme":
        showAlertMessage("Theme customization coming soon!", "info")
        break
      default:
        break
    }
  }

  return (
    <>
      {/* Alert Popup */}
      {showAlert && (
        <div style={{
          position: "fixed",
          top: 80,
          right: 20,
          zIndex: 9999,
          animation: "slideIn 0.3s ease-out"
        }}>
          <div style={{
            background: alertMessage.includes("Error") ? "#ef4444" : "#10b981",
            color: "#fff",
            padding: "12px 20px",
            borderRadius: 12,
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            display: "flex",
            alignItems: "center",
            gap: 12,
            minWidth: 250
          }}>
            <span>{alertMessage.includes("Error") ? "❌" : "✅"}</span>
            <span style={{ fontSize: 14 }}>{alertMessage}</span>
            <button
              onClick={() => setShowAlert(false)}
              style={{
                background: "none",
                border: "none",
                color: "#fff",
                cursor: "pointer",
                marginLeft: "auto"
              }}
            >
              <FaTimes size={14} />
            </button>
          </div>
        </div>
      )}

      <header style={{
        background: "#fff",
        padding: "14px 32px",
        borderBottom: "1px solid #eef2f7",
        display: "flex",
        alignItems: "center",
        boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
        position: "sticky",
        top: 0,
        zIndex: 100
      }}>
        {/* LEFT SECTION */}
        <div style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          gap: 12
        }}>
         

          {/* Logo */}
          <div style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            background: "linear-gradient(135deg, #e68a5e 0%, #e89b6e 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontWeight: 700,
            fontSize: 20,
            flexShrink: 0
          }}>
            M
          </div>

          {/* Title */}
          <div>
            <div style={{
              fontSize: 26,
              fontWeight: 700,
              color: "#1a2a3a",
              lineHeight: 1.2
            }}>
              Dashboard
            </div>
            <div style={{
              fontSize: 12,
              color: "#8a9aaa",
              marginTop: 2
            }}>
              Welcome back! {user?.name?.split(" ")[0] || "User"} 👋
            </div>
          </div>
        </div>

        {/* CENTER SECTION - Search */}
        <div style={{
          flex: 1,
          display: "flex",
          justifyContent: "center"
        }}>
          <div style={{
            width: "100%",
            maxWidth: 300,
            position: "relative"
          }}>
            <FaSearch style={{
              position: "absolute",
              left: 12,
              top: "50%",
              transform: "translateY(-50%)",
              color: "#9aaaba",
              fontSize: 14
            }} />
            <input
              type="text"
              placeholder="Search medicines, transfers, hospitals..."
              style={{
                width: "100%",
                padding: "9px 14px 9px 38px",
                border: "1px solid #e6edf5",
                borderRadius: 10,
                fontSize: 13,
                outline: "none",
                background: "#f8fafc",
                transition: "all 0.25s ease"
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#e68a5e"
                e.target.style.boxShadow = "0 2px 8px rgba(230,138,94,0.15)"
                e.target.style.background = "#fff"
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#e6edf5"
                e.target.style.boxShadow = "none"
                e.target.style.background = "#f8fafc"
              }}
              onChange={(e) => {
                if (e.target.value) {
                  showAlertMessage(`Searching for: ${e.target.value}`, "info")
                }
              }}
            />
          </div>
        </div>

        {/* RIGHT SECTION */}
        <div style={{
          flex: 1,
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          gap: 16
        }}>
          {/* Notifications */}
          <div style={{ position: "relative" }}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 8,
                borderRadius: 8,
                position: "relative",
                transition: "all 0.2s"
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#f4f7fb"}
              onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
            >
              <FaBell size={18} color="#7a8a9a" />
              {getUnreadCount() > 0 && (
                <span style={{
                  position: "absolute",
                  top: 4,
                  right: 4,
                  minWidth: 16,
                  height: 16,
                  background: "#ef4444",
                  borderRadius: "50%",
                  boxShadow: "0 0 0 2px #fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontSize: 10,
                  fontWeight: 600,
                  padding: "0 4px"
                }}>
                  {getUnreadCount()}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}
            {showNotifications && (
              <>
                <div
                  onClick={() => setShowNotifications(false)}
                  style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 98
                  }}
                />
                <div style={{
                  position: "absolute",
                  top: 45,
                  right: 0,
                  width: 350,
                  background: "#fff",
                  borderRadius: 16,
                  boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
                  zIndex: 99,
                  overflow: "hidden",
                  border: "1px solid #eef2f7"
                }}>
                  <div style={{
                    padding: "16px 20px",
                    borderBottom: "1px solid #f0f4f8",
                    background: "linear-gradient(135deg, rgba(230,138,94,0.05) 0%, rgba(232,155,110,0.02) 100%)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}>
                    <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#1a2a3a" }}>
                      Notifications
                    </h3>
                    {getUnreadCount() > 0 && (
                      <span style={{
                        background: "#e68a5e",
                        color: "#fff",
                        padding: "2px 8px",
                        borderRadius: 12,
                        fontSize: 11,
                        fontWeight: 600
                      }}>
                        {getUnreadCount()} new
                      </span>
                    )}
                  </div>
                  <div style={{ maxHeight: 400, overflowY: "auto" }}>
                    {notifications.length > 0 ? (
                      notifications.map(notif => (
                        <div
                          key={notif.id}
                          onClick={() => markAsRead(notif.id)}
                          style={{
                            padding: "14px 20px",
                            borderBottom: "1px solid #f0f4f8",
                            cursor: "pointer",
                            transition: "background 0.2s",
                            background: notif.read ? "#fff" : "#fefaf8",
                            opacity: notif.read ? 0.8 : 1
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.background = "#f8fafc"}
                          onMouseLeave={(e) => e.currentTarget.style.background = notif.read ? "#fff" : "#fefaf8"}
                        >
                          <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                            <div style={{
                              width: 8,
                              height: 8,
                              borderRadius: "50%",
                              background: notif.color,
                              marginTop: 6,
                              boxShadow: !notif.read ? `0 0 0 3px ${notif.color}40` : "none"
                            }} />
                            <div style={{ flex: 1 }}>
                              <div style={{ fontWeight: 600, fontSize: 13, color: "#1a2a3a", marginBottom: 4 }}>
                                {notif.title}
                                {!notif.read && (
                                  <span style={{
                                    marginLeft: 8,
                                    fontSize: 10,
                                    background: "#e68a5e20",
                                    color: "#e68a5e",
                                    padding: "2px 6px",
                                    borderRadius: 4
                                  }}>
                                    New
                                  </span>
                                )}
                              </div>
                              <div style={{ fontSize: 12, color: "#8a9aaa", marginBottom: 4 }}>
                                {notif.message}
                              </div>
                              <div style={{ fontSize: 11, color: "#aabbcc" }}>
                                {notif.time}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{
                        padding: "40px 20px",
                        textAlign: "center",
                        color: "#8a9aaa"
                      }}>
                        <FaBell size={32} color="#d1d9e6" />
                        <p style={{ marginTop: 12 }}>No notifications</p>
                      </div>
                    )}
                  </div>
                  <div style={{
                    padding: "12px 20px",
                    borderTop: "1px solid #f0f4f8",
                    textAlign: "center"
                  }}>
                    <button
                      onClick={() => {
                        setShowNotifications(false)
                        showAlertMessage("View all notifications feature coming soon!", "info")
                      }}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#e68a5e",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: "pointer"
                      }}
                    >
                      View All Notifications
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Email */}
          <button
            onClick={() => showAlertMessage("Email feature coming soon!", "info")}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 8,
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              transition: "all 0.2s"
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = "#f4f7fb"}
            onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
          >
            <FaEnvelope size={18} color="#7a8a9a" />
          </button>

          {/* Profile */}
          <div style={{ position: "relative" }}>
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "6px 12px",
                borderRadius: 12,
                transition: "all 0.2s"
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#f4f7fb"}
              onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
            >
              <div style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: "linear-gradient(135deg, #e68a5e 0%, #e89b6e 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontWeight: 700,
                fontSize: 16
              }}>
                {getUserInitials()}
              </div>
              <div style={{ textAlign: "left" }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: "#1a2a3a" }}>
                  {user?.name || "Admin User"}
                </div>
                <div style={{ fontSize: 11, color: "#8a9aaa" }}>
                  {user?.email || "admin@medicitrack.com"}
                </div>
              </div>
              <FaChevronDown size={12} color="#8a9aaa" />
            </button>

            {/* Profile Dropdown */}
            {showProfileMenu && (
              <>
                <div
                  onClick={() => setShowProfileMenu(false)}
                  style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 98
                  }}
                />
                <div style={{
                  position: "absolute",
                  top: 55,
                  right: 0,
                  width: 240,
                  background: "#fff",
                  borderRadius: 16,
                  boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
                  zIndex: 99,
                  overflow: "hidden",
                  border: "1px solid #eef2f7"
                }}>
                  <div style={{ padding: "16px" }}>
                    <div
                      onClick={() => handleProfileAction("profile")}
                      style={{
                        padding: "8px 12px",
                        borderRadius: 10,
                        cursor: "pointer",
                        transition: "background 0.2s",
                        fontSize: 14,
                        color: "#1a2a3a",
                        display: "flex",
                        alignItems: "center",
                        gap: 10
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = "#f8fafc"}
                      onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                    >
                      👤 My Profile
                    </div>
                    <div
                      onClick={() => handleProfileAction("settings")}
                      style={{
                        padding: "8px 12px",
                        borderRadius: 10,
                        cursor: "pointer",
                        transition: "background 0.2s",
                        fontSize: 14,
                        color: "#1a2a3a",
                        display: "flex",
                        alignItems: "center",
                        gap: 10
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = "#f8fafc"}
                      onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                    >
                      ⚙️ Account Settings
                    </div>
                    <div
                      onClick={() => handleProfileAction("theme")}
                      style={{
                        padding: "8px 12px",
                        borderRadius: 10,
                        cursor: "pointer",
                        transition: "background 0.2s",
                        fontSize: 14,
                        color: "#1a2a3a",
                        display: "flex",
                        alignItems: "center",
                        gap: 10
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = "#f8fafc"}
                      onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                    >
                      🎨 Theme
                    </div>
                    <div style={{
                      height: 1,
                      background: "#f0f4f8",
                      margin: "8px 0"
                    }} />
                    <div
                      onClick={handleLogout}
                      style={{
                        padding: "8px 12px",
                        borderRadius: 10,
                        cursor: "pointer",
                        transition: "background 0.2s",
                        fontSize: 14,
                        color: "#ef4444",
                        display: "flex",
                        alignItems: "center",
                        gap: 10
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = "#fef2f2"}
                      onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                    >
                      🚪 Logout
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <style jsx>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </>
  )
}

export default Header