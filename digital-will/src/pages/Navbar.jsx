import React from "react";
import { Link } from "react-router-dom";
import { sendHeartbeat } from "../utils/heartbeat";
import "../styles/navbar.css";
// const styles = {
//   navbar: {
//     width: "96.5vw",
//     backgroundColor: "#ffffffff",
//     padding: "16px 32px",
//     display: "flex",
//     justifyContent: "space-between",
//     alignItems: "center",
//     boxShadow: "0 2px 6px rgba(0, 0, 0, 0.1)",
//     position: "sticky",
//     top: 0,
//     zIndex: 50,
//   },
//   image: {
//    width: "45px",
//    borderRadius: "50px",

//   },

//   title: {
//     fontSize: "28px",
//     fontWeight: 700,
//     letterSpacing: "1px",
//     color: "#111827",
//     display: "flex",
//     alignItems : "center",
//     gap: "10px",

//   },

//   menu: {
//     display: "flex",
//     gap: "32px",
//     fontSize: "18px",
//     fontWeight: 500,
//     alignItems: "center",
//   },

//   link: {
//     color: "#111827",
//     textDecoration: "none",
//     transition: "color 0.3s ease",
//     cursor: "pointer",
//   },

//   linkHover: {
//     color: "#009dffff",
//   },
//   para: {
//     margin: 0,
//     padding: 0,
//   },    

//   logoutBtn: {
//     padding: "6px 14px",
//     backgroundColor: "#111827",
//     color: "#fff",
//     border: "none",
//     borderRadius: "6px",
//     cursor: "pointer",
//     fontSize: "16px",
//     fontWeight: 500,
//     transition: "background 0.3s ease",
//   },

//   logoutBtnHover: {
//     backgroundColor: "#ff0303ff",
//   },
// };

const Navbar = ({ onLogout }) => {
  // return (
  //   <nav style={styles.navbar}>
  //     <div style={styles.title}>
  //       <img style={styles.image} src="/img.jpg" alt="dw" />
  //       <p style={styles.para}>Digital Will Transfer</p>
  //     </div>

  //     <div style={styles.menu}>
  //       <Link
  //         to="/"
  //         style={styles.link}
  //         onMouseEnter={(e) => (e.target.style.color = styles.linkHover.color)}
  //         onMouseLeave={(e) => (e.target.style.color = styles.link.color)}
  //       >
  //         Home
  //       </Link>
  //       <Link to="/deploy" className="nav-link">
  //         Deploy Will
  //       </Link>

  //       <Link
  //         to="/schedule"
  //         style={styles.link}
  //         onMouseEnter={(e) => (e.target.style.color = styles.linkHover.color)}
  //         onMouseLeave={(e) => (e.target.style.color = styles.link.color)}
  //       >
  //         Service
  //       </Link>

  //       <Link
  //         to="/claim"
  //         style={styles.link}
  //         onMouseEnter={(e) => (e.target.style.color = styles.linkHover.color)}
  //         onMouseLeave={(e) => (e.target.style.color = styles.link.color)}
  //       >
  //         Claim
  //       </Link>

  //       <Link
  //         to="/profile"
  //         style={styles.link}
  //         onMouseEnter={(e) => (e.target.style.color = styles.linkHover.color)}
  //         onMouseLeave={(e) => (e.target.style.color = styles.link.color)}
  //       >
  //         Profile
  //       </Link>

  //       {/* Logout Button */}
  //       <button
  //         style={styles.logoutBtn}
  //         onMouseEnter={(e) =>
  //           (e.target.style.backgroundColor =
  //             styles.logoutBtnHover.backgroundColor)
  //         }
  //         onMouseLeave={(e) =>
  //           (e.target.style.backgroundColor = styles.logoutBtn.backgroundColor)
  //         }
  //         onClick={onLogout}
  //       >
  //         Logout
  //       </button>
  //     </div>
  //   </nav>
  // );
  return (
    <nav className="navbar">
      <div className="navbar-title">
        <img className="navbar-image" src="/img.jpg" alt="dw" />
        <p className="navbar-text">Digital Will Transfer</p>
      </div>

      <div className="navbar-menu">
        <Link to="/" className="nav-link">
          Home
        </Link>

        <Link to="/deploy" className="nav-link">
          Deploy Will
        </Link>

        <Link to="/schedule" className="nav-link">
          Service
        </Link>

        <Link to="/claim" className="nav-link">
          Claim
        </Link>

        <Link to="/profile" className="nav-link">
          Profile
        </Link>

        {/* Logout Button */}
        <button className="logout-btn" onClick={onLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
