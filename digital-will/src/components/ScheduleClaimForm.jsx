import React, { useState, useRef } from "react";
import { ethers } from "ethers";
import { CONTRACT_ABI } from "../config/contractConfig";
import { useWillAddress } from "../hooks/useWillAddress";

/* ================= POPUP VIDEO ================= */

const PopupVideo = ({
  visible,
  type = "loading",
  title,
  message,
  txHash,
  onClose,
}) => {
  if (!visible) return null;

  const mapping = {
    loading: { src: "/videos/loading.mp4", loop: true },
    success: { src: "/videos/success.mp4", loop: false },
    error: { src: "/videos/error.mp4", loop: true },
  };

  const media = mapping[type] || mapping.loading;

  return (
    <div style={pvStyles.overlay}>
      <div style={pvStyles.card}>
        <div style={pvStyles.mediaWrap}>
          <video
            src={media.src}
            autoPlay
            muted
            playsInline
            loop={media.loop}
            style={pvStyles.video}
          />
        </div>

        <div style={pvStyles.content}>
          <div style={pvStyles.title}>{title}</div>
          <div style={pvStyles.msg}>{message}</div>

          {txHash && (
            <a
              href={`https://etherscan.io/tx/${txHash}`}
              target="_blank"
              rel="noreferrer"
              style={pvStyles.txLink}
            >
              View Tx
            </a>
          )}
        </div>

        <button onClick={onClose} style={pvStyles.closeBtn}>
          ✕
        </button>
      </div>
    </div>
  );
};

/* ================= SCHEDULE CLAIM FORM ================= */

const ScheduleClaimForm = ({ walletAddress }) => {
  const cleanWallet = walletAddress?.trim() || "";
  const { willAddress, loading } = useWillAddress(cleanWallet);

  const [recipient, setRecipient] = useState("");
  const [amountEth, setAmountEth] = useState("");
  const [delayMinutes, setDelayMinutes] = useState("");

  const [popup, setPopup] = useState({
    visible: false,
    type: "loading",
    title: "",
    message: "",
    txHash: null,
  });

  const hideTimerRef = useRef(null);

  const showPopup = ({
    type,
    title,
    message,
    txHash = null,
    autoHideMs = 4000,
  }) => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    setPopup({ visible: true, type, title, message, txHash });

    if (autoHideMs && type !== "error") {
      hideTimerRef.current = setTimeout(() => {
        setPopup((p) => ({ ...p, visible: false }));
      }, autoHideMs);
    }
  };

  const hidePopup = () => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    setPopup((p) => ({ ...p, visible: false }));
  };

  const handleSchedule = async (e) => {
    e.preventDefault();

    if (!recipient || !amountEth || !delayMinutes) {
      showPopup({
        type: "error",
        title: "Missing fields",
        message: "Fill recipient, amount and delay.",
        autoHideMs: 0,
      });
      return;
    }

    if (!ethers.isAddress(recipient)) {
      showPopup({
        type: "error",
        title: "Invalid address",
        message: "Recipient address is invalid.",
        autoHideMs: 0,
      });
      return;
    }

    if (!window.ethereum || !cleanWallet) {
      showPopup({
        type: "error",
        title: "Wallet error",
        message: "Connect MetaMask first.",
        autoHideMs: 0,
      });
      return;
    }

    if (loading) {
      showPopup({
        type: "loading",
        title: "Loading will",
        message: "Resolving digital will...",
        autoHideMs: 0,
      });
      return;
    }

    if (!willAddress) {
      showPopup({
        type: "error",
        title: "No will found",
        message: "Create your digital will first.",
        autoHideMs: 0,
      });
      return;
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(willAddress, CONTRACT_ABI, signer);

      const tx = await contract.scheduleClaim(recipient, Number(delayMinutes), {
        value: ethers.parseEther(amountEth),
      });

      showPopup({
        type: "loading",
        title: "Transaction sent",
        message: "Waiting for confirmation...",
        txHash: tx.hash,
        autoHideMs: 0,
      });

      await tx.wait();

      showPopup({
        type: "success",
        title: "Scheduled",
        message: "ETH locked successfully.",
        txHash: tx.hash,
      });

      setRecipient("");
      setAmountEth("");
      setDelayMinutes("");
    } catch (err) {
      showPopup({
        type: "error",
        title: "Transaction failed",
        message: err?.reason || err?.shortMessage || err?.message || "Failed",
        autoHideMs: 0,
      });
    }
  };

  return (
    <div style={styles.card}>
      <PopupVideo {...popup} onClose={hidePopup} />

      <h2 style={styles.heading}>Schedule Transfer</h2>
      <p style={styles.helper}>Lock ETH in your digital will.</p>

      <form onSubmit={handleSchedule} style={styles.form}>
        <input
          style={styles.input}
          placeholder="Recipient address (0x...)"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value.trim())}
        />
        <input
          style={styles.input}
          placeholder="Amount in ETH"
          type="number"
          step="0.0001"
          value={amountEth}
          onChange={(e) => setAmountEth(e.target.value)}
        />
        <input
          style={styles.input}
          placeholder="Delay in minutes"
          type="number"
          value={delayMinutes}
          onChange={(e) => setDelayMinutes(e.target.value)}
        />

        <button style={styles.button} type="submit" disabled={loading}>
          {loading ? "Loading..." : "Schedule"}
        </button>
      </form>
    </div>
  );
};

/* ================= STYLES ================= */

const pvStyles = {
  overlay: {
    position: "fixed",
    inset: 0,
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-end",
    background: "rgba(0,0,0,0.28)",
    zIndex: 9999,
  },
  card: {
    display: "flex",
    gap: 14,
    background: "#fff",
    borderRadius: 16,
    padding: 18,
    boxShadow: "0 14px 40px rgba(2,6,23,0.28)",
  },
  mediaWrap: { width: 140, height: 140 },
  video: { width: "100%", height: "100%", objectFit: "cover" },
  content: { flex: 1 },
  title: { fontWeight: 700 },
  msg: { fontSize: 13, marginTop: 6 },
  txLink: { marginTop: 8, fontWeight: 700, color: "#2563eb" },
  closeBtn: {
    background: "#ef4444",
    color: "#fff",
    border: "none",
    padding: "8px 10px",
    borderRadius: 8,
    cursor: "pointer",
  },
};

const styles = {
  card: {
    padding: "1.4rem",
    borderRadius: "0.75rem",
    maxWidth: "520px",
    margin: "0 auto",
    boxShadow: "0 14px 28px rgba(0,0,0,0.35)",
  },
  heading: { fontSize: 28, marginBottom: 6 },
  helper: { fontSize: "0.9rem", marginBottom: 12 },
  form: { display: "flex", flexDirection: "column", gap: 10 },
  input: {
    padding: "0.7rem",
    borderRadius: "0.45rem",
    border: "1px solid #4b5563",
  },
  button: {
    padding: "0.75rem",
    borderRadius: "0.5rem",
    background: "#22c55e",
    border: "none",
    fontWeight: 700,
    cursor: "pointer",
  },
};

export default ScheduleClaimForm;
