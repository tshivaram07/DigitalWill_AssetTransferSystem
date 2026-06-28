// import { ethers } from "ethers";
// import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../config/contractConfig";
// import { getProvider, getSigner } from "./ethereum";

// /**
//  * Read-only contract
//  */
// export const getReadContract = () => {
//   const provider = getProvider();
//   return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
// };

// // /**
// //  * Write-enabled contract
// //  */
// // export const getWriteContract = async () => {
// //   const signer = await getSigner();
// //   return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
// // };
