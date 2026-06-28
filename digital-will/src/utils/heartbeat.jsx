// src/utils/heartbeat.js
import { ethers } from "ethers";
import { CONTRACT_ABI } from "../config/contractConfig";

export const sendHeartbeat = async () => {
  try {
    if (!window.ethereum) return;

    const willAddress = localStorage.getItem("willAddress");
    if (!willAddress || willAddress === ethers.ZeroAddress) return;

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();

    const contract = new ethers.Contract(willAddress, CONTRACT_ABI, signer);

    await contract.heartbeat();
  } catch (err) {
    // silent fail (heartbeat should never break UI)
    console.warn("Heartbeat skipped:", err?.message);
  }
};
