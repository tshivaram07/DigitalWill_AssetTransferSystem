// import { ethers } from "ethers";

// export const getProvider = () => {
//   if (!window.ethereum) throw new Error("MetaMask not found");
//   return new ethers.BrowserProvider(window.ethereum);
// };

// export const getSigner = async () => {
//   const provider = getProvider();
//   return await provider.getSigner();
// };
// simple helper inside each page (or you can centralize later)
// src/utils/wallet.js
import { ethers } from "ethers";

export const getProviderSigner = async () => {
  if (!window.ethereum) {
    throw new Error("MetaMask not installed");
  }

  const provider = new ethers.BrowserProvider(window.ethereum);

  // request account access
  await provider.send("eth_requestAccounts", []);

  const signer = await provider.getSigner();

  return { provider, signer };
};
