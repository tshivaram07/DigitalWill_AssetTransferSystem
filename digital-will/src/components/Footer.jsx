import React from "react";

export default function Footer() {
  return (
    <footer style={styles.footer}>
      <p style={styles.text}>
        © {new Date().getFullYear()} Claimable ETH Pay • All Rights Reserved
      </p>
    </footer>
  );
}

const styles = {
  footer: {
    width: "100%",
    padding: "1rem 0",
    marginBottom: "0",

    /* Light translucent background */
    background: "rgba(0, 0, 0, 1)",
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
    borderTop: "1px solid rgba(255, 255, 255, 0.25)",

    /* Center content */
    display: "flex",
    justifyContent: "center",
    alignItems: "center",

    color: "#f0f4f8",
    fontSize: "0.9rem",
  },

  text: {
    margin: 0,
    textAlign: "center",
  },
};
