
// export default function Profile({
//   name,
//   email,
//   mobile,
//   username,
//   currentUser,
//   walletAddress,
// }) {
//   return (
//     <div style={styles.container}>
//       <div style={styles.card}>
//         <h2 style={styles.heading}>{name +" Profile"}</h2>

//         <div style={styles.row}>
//           <span style={styles.label}>Full Name</span>
//           <span style={styles.value}>{name || "Not provided"}</span>
//         </div>

//         <div style={styles.row}>
//           <span style={styles.label}>Username</span>
//           <span style={styles.value}>{username || currentUser || "—"}</span>
//         </div>

//         <div style={styles.row}>
//           <span style={styles.label}>Email</span>
//           <span style={styles.value}>{email || "Not provided"}</span>
//         </div>

//         <div style={styles.row}>
//           <span style={styles.label}>Mobile</span>
//           <span style={styles.value}>{mobile || "Not provided"}</span>
//         </div>

//         <div style={styles.row}>
//           <span style={styles.label}>Wallet Address</span>
//           <span style={styles.value}>{walletAddress || "Not connected"}</span>
//         </div>

//         <div style={styles.divider} />

//       </div>
//     </div>
//   );
// }

// const styles = {
//   container: {
//     width: "100%",
//     minHeight: "86vh",
//     display: "flex",
//     justifyContent: "center",
//     alignItems: "flex-start",
//     padding: "2rem 1rem",
//     // background: "linear-gradient(135deg,#0f172a,#1e293b)",
//     boxSizing: "border-box",
//   },
//   card: {
//     width: "100%",
//     maxWidth: "560px",
//     background: "rgba(255, 255, 255, 0.15)",
//     backdropFilter: "blur(10px)",
//     WebkitBackdropFilter: "blur(10px)",
//     borderRadius: "0.75rem",
//     padding: "1.5rem",
//     border: "1px solid rgba(255,255,255,0.06)",
//     boxShadow: "0 12px 32px rgba(0,0,0,0.35)",
//     color: "#e2e8f0",
//   },
//   heading: {
//     textAlign: "center",
//     fontSize: "1.5rem",
//     marginBottom: "1rem",
//   },
//   row: {
//     display: "flex",
//     justifyContent: "space-between",
//     padding: "0.6rem 0",
//     borderBottom: "1px dashed rgba(255,255,255,0.03)",
//   },
//   label: {
//     color: "#ffffffff",
//     fontWeight: 600,
//     backgroundColor: "#211b1bff",
//     padding: "1rem 1rem",
//     borderRadius: "1rem",
//     minWidth: "20%",
//   },
//   value: {
//     color: "#fdfdfdff",
//     fontWeight: 700,
//     maxWidth: "60%",
//     textAlign: "right",
//     wordBreak: "break-word",
//     display: "flex",
//     alignItems: "center",
//   },
//   divider: {
//     height: "1px",
//     margin: "1rem 0",
//     background: "rgba(0, 0, 0, 0.05)",
//   },
//   button: {
//     width: "100%",
//     padding: "0.75rem",
//     borderRadius: "0.5rem",
//     background: "#3b82f6",
//     color: "#fff",
//     border: "none",
//     fontWeight: 700,
//     cursor: "pointer",
//   },
// };
import "../styles/Profile.css";

export default function Profile({
  name,
  email,
  mobile,
  username,
  currentUser,
  walletAddress,
}) {
  return (
    <div className="profile-container">
      <div className="profile-card">
        <h2 className="profile-heading">{name + " Profile"}</h2>

        <div className="profile-row">
          <span className="profile-label">Full Name</span>
          <span className="profile-value">{name || "Not provided"}</span>
        </div>

        <div className="profile-row">
          <span className="profile-label">Username</span>
          <span className="profile-value">
            {username || currentUser || "—"}
          </span>
        </div>

        <div className="profile-row">
          <span className="profile-label">Email</span>
          <span className="profile-value">{email || "Not provided"}</span>
        </div>

        <div className="profile-row">
          <span className="profile-label">Mobile</span>
          <span className="profile-value">{mobile || "Not provided"}</span>
        </div>

        <div className="profile-row">
          <span className="profile-label">Wallet Address</span>
          <span className="profile-value">
            {walletAddress || "Not connected"}
          </span>
        </div>

        <div className="profile-divider" />
      </div>
    </div>
  );
}
