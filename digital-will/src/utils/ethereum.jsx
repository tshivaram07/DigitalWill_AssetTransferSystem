// src/utils/ethereum.js
import { ethers } from "ethers";

/**
 * Read-only provider (NO popup)
 */
export const getProvider = () => {
  if (!window.ethereum) {
    throw new Error("MetaMask not installed");
  }
  return new ethers.BrowserProvider(window.ethereum);
};

/**
 * Get connected wallet WITHOUT popup
 */
export const getConnectedAccount = async () => {
  if (!window.ethereum) return null;

  const accounts = await window.ethereum.request({
    method: "eth_accounts",
  });

  return accounts.length > 0 ? accounts[0] : null;
};
