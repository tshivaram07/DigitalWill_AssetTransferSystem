import React from "react";

const ConnectWallet = ({ walletAddress, setWalletAddress }) => {
  const handleConnect = async () => {
    try {
      if (!window.ethereum) {
        alert("MetaMask not detected.");
        return;
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      setWalletAddress(accounts[0]);
      console.log("Connected:", accounts[0]);
    } catch (err) {
      console.error("Wallet connection failed:", err);
      alert("Wallet connection failed.");
    }
  };

  return (
    <div style={styles.card}>
      <h2>Wallet</h2>
      {walletAddress ? (
        <p>
          Connected:{" "}
          <strong>
            {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
          </strong>
        </p>
      ) : (
        <>
          <p>No wallet connected</p>
          <button style={styles.button} onClick={handleConnect}>
            Connect MetaMask
          </button>
        </>
      )}
    </div>
  );
};

const styles = {
  card: {
    background: "rgba(234, 241, 238, 1)",
    padding: "1.5rem",
    borderRadius: "0.9rem",
    width: "100%",
    color: "#111827",
    // maxWidth: "420px",
    border: "1px solid rgba(148, 163, 184, 0.25)",
    boxShadow: "0 12px 28px rgba(0, 0, 0, 0.45)",
    backdropFilter: "blur(12px)",
    transition: "transform 0.2s ease, box-shadow 0.25s ease",

    // Mobile responsiveness
    "@media (max-width: 640px)": {
      padding: "1rem",
      marginBottom: "1rem",
    },
  },

  button: {
    padding: "0.75rem",
    borderRadius: "0.5rem",
    border: "none",
    background: "#f59e0b",
    color: "#111827",
    cursor: "pointer",
    fontWeight: "700",
    width: "100%",
    fontSize: "1rem",
    marginTop: "1rem",
    transition: "0.2s ease",

    ":hover": {
      background: "#d97706",
      boxShadow: "0 8px 18px rgba(245, 158, 11, 0.35)",
      transform: "translateY(-1px)",
    },

    ":active": {
      transform: "translateY(0)",
      boxShadow: "none",
    },

    ":disabled": {
      opacity: 0.55,
      cursor: "not-allowed",
      boxShadow: "none",
      transform: "none",
    },
  },
};

export default ConnectWallet;
