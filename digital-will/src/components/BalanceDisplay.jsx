import React, { useState } from "react";
import { ethers } from "ethers";
// import { CONTRACT_ABI, CONTRACT_ADDRESS } from "../config/contractConfig";

const BalanceDisplay = ({ walletAddress }) => {
  const [balanceEth, setBalanceEth] = useState(null);

  const handleFetchBalance = async () => {
    try {
      if (!window.ethereum) {
        alert("MetaMask not detected.");
        return;
      }

      if (
        !walletAddress ||
        typeof walletAddress !== "string" ||
        !walletAddress.startsWith("0x") ||
        !ethers.isAddress(walletAddress)
      ) {
        alert("Invalid or missing wallet address");
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const balanceWei = await provider.getBalance(walletAddress);
      setBalanceEth(ethers.formatEther(balanceWei));
    } catch (err) {
      console.error("Balance error:", err);
    }
  };


  return (
    <div style={styles.card}>
      <h2>Wallet Balance</h2>
      <button style={styles.button} onClick={handleFetchBalance}>
        Get Balance
      </button>
      {balanceEth !== null && <p style={styles.value}>{balanceEth} ETH</p>}
    </div>
  );
};

const styles = {
  card: {
    background: "rgba(234, 241, 238, 1)",
    padding: "1.1rem",
    borderRadius: "0.9rem",
    color: "#111827",
    width: "100%",
    maxWidth: "420px",
    border: "1px solid rgba(148, 163, 184, 0.25)",
    boxShadow: "0 12px 28px rgba(0, 0, 0, 0.45)",
    backdropFilter: "blur(12px)",
    transition: "transform 0.2s ease, box-shadow 0.25s ease",

    ":hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 15px 35px rgba(0, 0, 0, 0.55)",
      borderColor: "rgba(99, 102, 241, 0.7)",
    },

    // Mobile responsiveness
    "@media (max-width: 640px)": {
      padding: "1rem 1.1rem",
      marginTop: "1rem",
      maxWidth: "100%",
    },
  },

  button: {
    padding: "0.75rem",
    borderRadius: "0.5rem",
    border: "none",
    background: "#6366f1",
    color: "white",
    cursor: "pointer",
    fontWeight: "700",
    width: "100%",
    fontSize: "1rem",
    marginTop: "1rem",
    transition: "0.2s ease",

    ":hover": {
      background: "#4f46e5",
      boxShadow: "0 10px 22px rgba(99, 102, 241, 0.35)",
      transform: "translateY(-1px)",
    },

    ":active": {
      transform: "translateY(0)",
      boxShadow: "none",
    },

    ":disabled": {
      opacity: 0.55,
      cursor: "not-allowed",
      transform: "none",
      boxShadow: "none",
    },
  },

  value: {
    fontSize: "1.1rem",
    marginTop: "0.8rem",
    fontWeight: 600,
    color: "#000000ff",

    "@media (max-width: 640px)": {
      fontSize: "0.95rem",
    },
  },
};

export default BalanceDisplay;
