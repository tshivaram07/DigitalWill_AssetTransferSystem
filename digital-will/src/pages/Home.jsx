// src/pages/Home.jsx
import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import { CONTRACT_ABI } from "../config/contractConfig";
import { getProviderSigner } from "../utils/wallet";
import "../styles/Home.css";
import toast from "react-hot-toast";
const Home = () => {
  const [account, setAccount] = useState("");
  const [balance, setBalance] = useState("0");
  const [willBalance, setWillBalance] = useState("0");
  const [loading, setLoading] = useState(false);

  /* ---------------- LOAD WALLET + BALANCES ---------------- */

  useEffect(() => {
    if (!window.ethereum) return;

    const loadData = async () => {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);

        const accounts = await provider.send("eth_accounts", []);

        if (accounts.length === 0) return;

        const signer = await provider.getSigner();

        const addr = await signer.getAddress();

        setAccount(addr);

        // Wallet balance
        const bal = await provider.getBalance(addr);
        setBalance(ethers.formatEther(bal));

        // Will balance
        const willAddress = localStorage.getItem("willAddress");

        if (willAddress && willAddress !== ethers.ZeroAddress) {
          const willContract = new ethers.Contract(
            willAddress,
            CONTRACT_ABI,
            provider,
          );

          const cb = await willContract.getBalance();

          setWillBalance(ethers.formatEther(cb));
        }
      } catch (err) {
        console.error(err);
      }
    };

    loadData();

    // Listen for account change
    window.ethereum.on("accountsChanged", loadData);

    return () => {
      window.ethereum.removeListener("accountsChanged", loadData);
    };
  }, []);


  /* ---------------- CONNECT WALLET ---------------- */

  const connectWallet = async () => {
    try {
      toast.loading("Connecting wallet...", { id: "wallet" });

      const { provider, signer } = await getProviderSigner();

      const addr = await signer.getAddress();

      setAccount(addr);

      const bal = await provider.getBalance(addr);
      setBalance(ethers.formatEther(bal));

      const willAddress = localStorage.getItem("willAddress");

      if (willAddress && willAddress !== ethers.ZeroAddress) {
        const willContract = new ethers.Contract(
          willAddress,
          CONTRACT_ABI,
          provider,
        );

        const cb = await willContract.getBalance();

        setWillBalance(ethers.formatEther(cb));
      }

      toast.success("Wallet connected!", { id: "wallet" });
    } catch (err) {
      console.error(err);

      toast.error("Failed to connect wallet", { id: "wallet" });
    }
  };

  /* ---------------- HEARTBEAT ---------------- */

  const sendHeartbeat = async () => {
    try {
      const willAddress = localStorage.getItem("willAddress");
      if (!willAddress || willAddress === ethers.ZeroAddress) {
        toast.error(" No Digital Will found. Deploy first.");
        return;
      }

      const { signer } = await getProviderSigner();

      const contract = new ethers.Contract(willAddress, CONTRACT_ABI, signer);

      setLoading(true);
      toast.loading("❤️ Confirm heartbeat in MetaMask", { id: "heartbeat" });

      const tx = await contract.heartbeat();
      await tx.wait();

      toast.success(" Heartbeat recorded! Timer reset.", { id: "heartbeat" });
    } catch (err) {
      console.error(err);

      if (err?.message?.includes("user rejected")) {
        toast.error(" Transaction rejected", { id: "heartbeat" });
      } else if (err?.message?.includes("Not contract owner")) {
        toast.error(" Only owner can send heartbeat", { id: "heartbeat" });
      } else {
        toast.error(" Heartbeat failed", { id: "heartbeat" });
      }
    } finally {
      setLoading(false);
    }
  };

  // return (
  //   <div>
  //     <h2>🏠 Home</h2>

  //     <button onClick={connectWallet}>Connect Wallet</button>

  //     {account && (
  //       <>
  //         <p>
  //           <b>Wallet:</b> {account}
  //         </p>

  //         <p>
  //           <b>Your Balance:</b> {balance} ETH
  //         </p>

  //         <p>
  //           <b>Your Digital Will Balance:</b> {willBalance} ETH
  //         </p>

  //         <button
  //           onClick={sendHeartbeat}
  //           disabled={loading}
  //           style={{
  //             marginTop: "1rem",
  //             padding: "0.7rem 1.2rem",
  //             background: "#ef4444",
  //             color: "#fff",
  //             border: "none",
  //             borderRadius: "0.5rem",
  //             cursor: "pointer",
  //             fontWeight: "bold",
  //           }}
  //         >
  //           {loading ? "Sending heartbeat..." : "❤️ I’m Alive (Heartbeat)"}
  //         </button>
  //       </>
  //     )}
  //   </div>
  // );
  return (
    <div className="home-container card-theme">
      <h2 className="home-title">🏠 Home</h2>

      <button className="connect-btn" onClick={connectWallet}>
        Connect Wallet
      </button>

      {account && (
        <>
          <p className="info-card wallet">
            <b>Wallet:</b> {account}
          </p>

          <p className="info-card balance">
            <b>Your Balance:</b> {balance} ETH
          </p>

          <p className="info-card will-balance">
            <b>Your Digital Will Balance:</b> {willBalance} ETH
          </p>

          <button
            className="heartbeat-btn"
            onClick={sendHeartbeat}
            disabled={loading}
          >
            {loading ? "Sending heartbeat..." : "❤️ I’m Alive (Heartbeat)"}
          </button>
        </>
      )}
    </div>
  );

};

export default Home;
