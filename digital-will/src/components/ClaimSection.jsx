import React, { useState, useRef } from "react";
import { ethers } from "ethers";
import { CONTRACT_ABI } from "../config/contractConfig";
import { useWillAddress } from "../hooks/useWillAddress";

/* ================= POPUP ================= */

const BottomPopup = ({ visible, type, title, message, onClose }) => {
  if (!visible) return null;

  const map = {
    loading: { src: "/videos/loading.mp4", loop: true },
    success: { src: "/videos/success.mp4", loop: false },
    error: { src: "/videos/error.mp4", loop: true },
  };

  const media = map[type] || map.loading;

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
        </div>

        <button onClick={onClose} style={pvStyles.closeBtn}>
          ✕
        </button>
      </div>
    </div>
  );
};

/* ================= CLAIM SECTION ================= */

const ClaimSection = ({ walletAddress }) => {
  const cleanWallet = walletAddress?.trim() || "";

  // 🔑 Resolve will address via factory
  const { willAddress, loading } = useWillAddress(cleanWallet);

  const [popup, setPopup] = useState({
    visible: false,
    type: "loading",
    title: "",
    message: "",
  });

  const hideTimerRef = useRef(null);

  /* ================= POPUP HELPERS ================= */

  const showPopup = ({ type, title, message, autoHideMs = 4000 }) => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);

    setPopup({ visible: true, type, title, message });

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

  /* ================= CLAIM HANDLER ================= */

  const handleClaim = async () => {
    try {
      if (!window.ethereum) {
        showPopup({
          type: "error",
          title: "MetaMask not found",
          message: "Please install or enable MetaMask.",
          autoHideMs: 0,
        });
        return;
      }

      if (!ethers.isAddress(cleanWallet)) {
        showPopup({
          type: "error",
          title: "Invalid wallet",
          message: "Connected wallet address is invalid.",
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
          message: "No ETH is scheduled for this wallet.",
          autoHideMs: 0,
        });
        return;
      }

      showPopup({
        type: "loading",
        title: "Checking eligibility",
        message: "Verifying claim conditions...",
        autoHideMs: 0,
      });

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      const contract = new ethers.Contract(willAddress, CONTRACT_ABI, signer);

      // 🔍 Read transfer meant for THIS wallet
      const transfer = await contract.getMyTransfer();

      if (transfer.amount === 0n) {
        showPopup({
          type: "error",
          title: "Nothing to claim",
          message: "No ETH is scheduled for this wallet.",
          autoHideMs: 0,
        });
        return;
      }

      if (transfer.claimed) {
        showPopup({
          type: "error",
          title: "Already claimed",
          message: "This transfer has already been claimed.",
          autoHideMs: 0,
        });
        return;
      }

      const now = Math.floor(Date.now() / 1000);
      const unlockTime = Number(transfer.unlockTime);

      if (now < unlockTime) {
        const minsLeft = Math.ceil((unlockTime - now) / 60);
        showPopup({
          type: "error",
          title: "Too early",
          message: `Funds unlock in ${minsLeft} minute(s).`,
          autoHideMs: 0,
        });
        return;
      }

      // ✅ Claim
      showPopup({
        type: "loading",
        title: "Claiming ETH",
        message: "Confirm the transaction in your wallet...",
        autoHideMs: 0,
      });

      const tx = await contract.claim();

      showPopup({
        type: "loading",
        title: "Claim submitted",
        message: `Tx ${tx.hash.slice(0, 12)}… waiting`,
        autoHideMs: 0,
      });

      await tx.wait();

      showPopup({
        type: "success",
        title: "Claim successful",
        message: "ETH has been transferred to your wallet.",
        autoHideMs: 3500,
      });
    } catch (err) {
      const msg =
        err?.reason || err?.shortMessage || err?.message || "Claim failed";

      showPopup({
        type: "error",
        title: "Claim failed",
        message: msg,
        autoHideMs: 0,
      });
    }
  };

  /* ================= UI ================= */

  return (
    <div style={styles.card}>
      <h2 style={styles.heading}>Claim Funds</h2>
      <p style={styles.helper}>
        Connect as the recipient to claim your scheduled ETH.
      </p>

      <button style={styles.button} onClick={handleClaim} disabled={loading}>
        {loading ? "Loading..." : "Claim"}
      </button>

      <BottomPopup
        visible={popup.visible}
        type={popup.type}
        title={popup.title}
        message={popup.message}
        onClose={hidePopup}
      />
    </div>
  );
};

/* ================= STYLES ================= */

const pvStyles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.22)",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-end",
    zIndex: 9999,
  },
  card: {
    display: "flex",
    gap: 12,
    alignItems: "center",
    background: "#fff",
    borderRadius: 14,
    padding: 14,
    boxShadow: "0 12px 36px rgba(2,6,23,0.22)",
  },
  mediaWrap: { width: 112, height: 112 },
  video: { width: 112, height: 112, objectFit: "cover" },
  content: { flex: 1 },
  title: { fontSize: 15, fontWeight: 700 },
  msg: { fontSize: 13, marginTop: 6 },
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
    padding: "3rem",
    borderRadius: "0.5rem",
    boxShadow: "0 14px 28px rgba(0,0,0,0.35)",
  },
  heading: { fontSize: 36, marginBottom: 8 },
  helper: { marginBottom: 12 },
  button: {
    padding: "1rem 1.8rem",
    background: "#22c55e",
    border: "none",
    fontWeight: 700,
    cursor: "pointer",
  },
};

export default ClaimSection;
